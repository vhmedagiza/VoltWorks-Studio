"""End-to-end checks for the classroom demo and the web app."""
import unittest
from io import BytesIO
import numpy as np
import pandas as pd
from app import app, bundle, test, hourly, limit
from src.data import read_log, fix_clock, ROOT
from src.features import LAGS
from src.advice import recommend
from src.models import predict


class VoltWorksTests(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()
        self.settings = {"model": bundle["winner"], "rate": 2}
        self.sample = pd.read_csv(ROOT / "data/example.csv")

    def test_clock_and_energy(self):
        raw = read_log()
        self.assertEqual((fix_clock(raw) != raw.date).sum(), 365)
        self.assertEqual(len(hourly), 8760)
        self.assertAlmostEqual(hourly.sum(), raw.Usage_kWh.sum())
        self.assertAlmostEqual(hourly.iloc[0], raw.Usage_kWh.iloc[:4].sum())

    def test_missing_interval_rejected(self):
        with self.assertRaises(ValueError):
            fix_clock(read_log().drop(index=20))

    def test_only_past_readings(self):
        self.assertEqual(len(test), 1464)
        for name, offset in LAGS.items():
            np.testing.assert_allclose(test[name], hourly.shift(offset).loc[test.index])

    def test_selection(self):
        self.assertEqual(len(bundle["models"]), 5)
        self.assertEqual(bundle["winner"], bundle["validation"].F1.idxmax())
        self.assertAlmostEqual(limit, 218.645)
        self.assertLess(bundle["errors"].MAE.forecast, bundle["errors"].MAE.previous)

    def test_dashboard_scores(self):
        data = self.client.get("/api/dashboard").get_json()
        self.assertEqual(self.client.get("/").status_code, 200)
        for name in data["scores"]:
            hits = [r[name] == (r["actual"] >= limit) for r in data["records"]]
            self.assertAlmostEqual(np.mean(hits), data["scores"][name]["Accuracy"])

    def test_replay_and_price(self):
        row = self.sample.iloc[0].to_dict()
        for rate in [0, 2, 3]:
            response = self.client.post("/api/scenario", json=dict(self.settings, row=row, rate=rate))
            actual = response.get_json()
            self.assertAlmostEqual(actual["energy"], test.forecast.iloc[0], places=3)
            self.assertAlmostEqual(actual["cost"], rate * test.forecast.iloc[0], places=3)

    def test_csv_matches_model(self):
        source = BytesIO(self.sample.to_csv(index=False).encode())
        response = self.client.post("/api/export", data=dict(self.settings, file=(source, "demo.csv")))
        output = pd.read_csv(BytesIO(response.data))
        expected = predict(bundle, test.iloc[:24], bundle["winner"])
        np.testing.assert_allclose(output.forecast_kWh, expected.forecast_kWh, atol=.001)
        np.testing.assert_array_equal(output.high_use, expected.high_use)

    def test_bad_input(self):
        row = self.sample.iloc[0].to_dict()
        for changes in [{"timestamp": "bad"}, {"previous": -1}, {"yesterday": None}]:
            data = dict(self.settings, row={**row, **changes})
            self.assertEqual(self.client.post("/api/scenario", json=data).status_code, 400)
        broken = BytesIO(b"foo,bar\n3,4")
        data = dict(self.settings, file=(broken, "bad.csv"))
        self.assertEqual(self.client.post("/api/export", data=data).status_code, 400)

    def test_notes(self):
        self.assertEqual(recommend(120, True, limit, 90)[0], "Models disagree")
        self.assertEqual(recommend(320, True, limit, 250)[0], "Review the shift plan")
        self.assertEqual(recommend(100, False, limit, 10)[0], "Check the ramp-up")
        self.assertEqual(recommend(20, False, limit, 19)[0], "Routine monitoring")
