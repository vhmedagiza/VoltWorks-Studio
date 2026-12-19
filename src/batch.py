"""Accept only the template columns. Never return user-provided text as formulas."""
import numpy as np
import pandas as pd
from .features import LAGS
from .models import predict


def parse_rows(frame):
    columns = ["timestamp", *LAGS]
    if set(frame.columns) != set(columns) or not 1 <= len(frame) <= 10000:
        raise ValueError("Use all six template columns and 1–10,000 rows.")
    time = pd.to_datetime(frame["timestamp"], format="%Y-%m-%d %H:%M", errors="coerce")
    if time.isna().any() or time.dt.minute.ne(0).any() or time.duplicated().any():
        raise ValueError("Use unique whole hours like 2018-11-01 09:00.")
    rows = frame[list(LAGS)].apply(pd.to_numeric, errors="coerce")
    if not np.isfinite(rows).all().all() or (rows < 0).any().any() or (rows > 10000).any().any():
        raise ValueError("Each energy input must be a number from 0 to 10,000 kWh.")
    rows.index = pd.DatetimeIndex(time)
    return rows


def calculate(bundle, rows, name, rate):
    output = rows.copy()
    output[["forecast_kWh", "high_use"]] = predict(bundle, rows, name)
    output["cost_EGP"] = output.forecast_kWh * rate
    output["rate_EGP_per_kWh"] = rate
    output["alert_model"] = name
    return output.round(3)
