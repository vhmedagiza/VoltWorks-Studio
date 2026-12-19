"""Regenerate reports and optional local model files with: python train.py"""
import joblib
import numpy as np
import pandas as pd
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from src.data import ROOT, read_log, make_hourly
from src.features import history
from src.models import train_models, predict


def experiment():
    hourly = make_hourly(read_log())
    rows = history(hourly)
    target = hourly.loc[rows.index]
    bundle = train_models(rows, target)
    test = rows.loc["2018-11-01":].copy()
    test["actual"] = target.loc[test.index]
    test["forecast"] = predict(bundle, test, bundle["winner"])["forecast_kWh"]
    errors = {}
    for name in ["forecast", "previous"]:
        errors[name] = {
            "MAE": mean_absolute_error(test.actual, test[name]),
            "RMSE": np.sqrt(mean_squared_error(test.actual, test[name])),
            "R2": r2_score(test.actual, test[name]),
        }
    bundle["errors"] = pd.DataFrame(errors).T
    return bundle, test, hourly


if __name__ == "__main__":
    bundle, test, hourly = experiment()
    folder = ROOT / "reports"
    folder.mkdir(exist_ok=True)
    for name in ["validation", "scores", "errors"]:
        bundle[name].to_csv(folder / f"{name}.csv", float_format="%.6f")
    test.to_csv(folder / "test_hours.csv", float_format="%.4f")
    test.iloc[:24, :5].to_csv(ROOT / "data/example.csv", index_label="timestamp",
                               float_format="%.2f", date_format="%Y-%m-%d %H:%M")
    joblib.dump(bundle, folder / "models.joblib", compress=3)
    print("Selected by validation F1:", bundle["winner"])
    print(bundle["scores"].round(4))
    print(bundle["errors"].round(3))
