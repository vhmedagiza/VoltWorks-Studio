"""The same transformations apply to historical records and new CSV rows."""
import pandas as pd

LAGS = {"previous": 1, "two_hours": 2, "three_hours": 3, "yesterday": 24, "last_week": 168}


def history(hourly):
    rows = pd.DataFrame(index=hourly.index)
    for name, hours in LAGS.items():
        rows[name] = hourly.shift(hours)
    # A previous week does not exist yet in the first 168 rows.
    return rows.dropna()


def energy_inputs(rows):
    x = rows[["previous", "yesterday", "last_week"]].copy()
    x["weekend"] = (rows.index.dayofweek >= 5).astype(int)
    # Hour 0 is the reference. Always produce the same columns, even for one row.
    for h in range(1, 24):
        x[f"hour_{h}"] = (rows.index.hour == h).astype(int)
    return x


def alert_inputs(rows):
    x = energy_inputs(rows)
    x["two_hours"] = rows["two_hours"]
    x["three_hours"] = rows["three_hours"]
    x["trend"] = rows["previous"] - rows["two_hours"]
    x["mean3"] = (rows["previous"] + rows["two_hours"] + rows["three_hours"]) / 3
    x["weekday_number"] = rows.index.dayofweek
    x["month"] = rows.index.month
    return x
