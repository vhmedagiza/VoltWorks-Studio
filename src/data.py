"""Read the original log and repair the clock before making hourly totals."""
from pathlib import Path
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]


def read_log():
    log = pd.read_csv(ROOT / "data/energy.csv")
    log["date"] = pd.to_datetime(log["date"], format="%d/%m/%Y %H:%M")
    return log


def fix_clock(log):
    # Each group of 96 rows ends with 00:00 stamped with the previous date.
    dates = log["date"].copy()
    backwards = dates.diff() < pd.Timedelta(0)
    if not dates[backwards].dt.strftime("%H:%M").eq("00:00").all():
        raise ValueError("Unexpected clock reversal. Inspect the raw meter log.")
    dates.loc[backwards] += pd.Timedelta(days=1)
    if not dates.diff().iloc[1:].eq(pd.Timedelta(minutes=15)).all():
        raise ValueError("Missing or repeated 15-minute interval.")
    return dates


def make_hourly(log):
    end = fix_clock(log)
    if log["Usage_kWh"].isna().any() or (log["Usage_kWh"] < 0).any():
        raise ValueError("Check missing or negative energy readings.")
    # A reading at 10:00 belongs to 09:45–10:00, hence the 09:00 hour.
    start = end - pd.Timedelta(minutes=15)
    return log.groupby(start.dt.floor("h"))["Usage_kWh"].sum()
