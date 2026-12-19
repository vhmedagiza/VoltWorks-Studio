"""Run locally with python app.py. No cloud, API keys or saved models required."""
from io import BytesIO
import sys
import webbrowser
from threading import Timer

from flask import Flask, jsonify, request, render_template, send_file
import pandas as pd

from train import experiment
from src.data import ROOT, read_log
from src.features import alert_inputs
from src.advice import recommend
from src.batch import parse_rows, calculate

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 2_000_000
app.json.sort_keys = False
bundle, test, hourly = experiment()
limit = bundle["limit"]


def make_dashboard():
    # Prepare the replay once, instead of refitting on every button click.
    records = test.round(4).copy()
    records["time"] = test.index.strftime("%Y-%m-%d %H:%M")
    inputs = alert_inputs(test)
    for name, model in bundle["models"].items():
        records[name] = model.predict(inputs)
    log = read_log()
    audit = dict(readings=len(log), reversals=int((log.date.diff() < pd.Timedelta(0)).sum()),
                 missing=int(log.isna().sum().sum()), duplicates=int(log.duplicated().sum()),
                 energy=round(hourly.sum(), 2))
    return dict(records=records.to_dict("records"), limit=limit, winner=bundle["winner"],
                scores=bundle["scores"].to_dict("index"), validation=bundle["validation"].to_dict("index"),
                errors=bundle["errors"].to_dict("index"), audit=audit,
                monthly=hourly.groupby(hourly.index.month).sum().round(2).tolist())


dashboard = make_dashboard()


@app.get("/")
def home():
    return render_template("index.html")


@app.get("/api/dashboard")
def data():
    return jsonify(dashboard)


def options(values):
    name = values.get("model")
    rate = float(values.get("rate", -1))
    if name not in bundle["models"] or not 0 <= rate <= 10000:
        raise ValueError("Select a model and a valid rate between 0 and 10,000.")
    return name, rate


@app.post("/api/scenario")
def scenario():
    try:
        values = request.get_json()
        name, rate = options(values)
        rows = parse_rows(pd.DataFrame([values["row"]]))
        result = calculate(bundle, rows, name, rate).iloc[0]
        advice = recommend(result.forecast_kWh, result.high_use, limit, result.previous)
        return jsonify(energy=float(result.forecast_kWh), high=bool(result.high_use),
                       cost=float(result.cost_EGP), advice=advice)
    except (KeyError, ValueError, TypeError, AttributeError):
        return jsonify(error="Check the target hour, tariff and all five readings."), 400


@app.post("/api/export")
def export():
    try:
        name, rate = options(request.form)
        table = pd.read_csv(request.files["file"], nrows=10001, encoding="utf-8-sig")
        rows = parse_rows(table)
        output = calculate(bundle, rows, name, rate)
        csv = output.to_csv(index_label="timestamp", date_format="%Y-%m-%d %H:%M")
        return send_file(BytesIO(csv.encode()), mimetype="text/csv", as_attachment=True,
                         download_name="voltworks-predictions.csv")
    except (KeyError, UnicodeError, pd.errors.ParserError, TypeError):
        return jsonify(error="Upload a UTF-8 CSV using the template."), 400
    except ValueError as error:
        return jsonify(error=str(error)), 400


@app.errorhandler(413)
def too_large(error):
    return jsonify(error="Keep the CSV below 2 MB."), 413


@app.get("/example.csv")
def example():
    return send_file(ROOT / "data/example.csv", as_attachment=True)


if __name__ == "__main__":
    from werkzeug.serving import make_server
    # Bind first so a busy port never opens the wrong app.
    server = make_server("127.0.0.1", 8510, app, threaded=True)
    url = "http://127.0.0.1:8510"
    print(f"VoltWorks is running at {url}  |  Stop with Ctrl+C", flush=True)
    if "--no-browser" not in sys.argv:
        Timer(0.5, webbrowser.open, args=[url]).start()
    server.serve_forever()
