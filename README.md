# VoltWorks Studio

**Forecast the next hour of electricity use at a steel mill.** Replay a shift, compare your estimate with a real meter reading and see how five classifiers detect high-use hours.

[Download ZIP](https://github.com/vhmedagiza/VoltWorks-Studio/archive/refs/heads/main.zip) · [Introductory notebook](Intro.ipynb) · [Advanced notebook](Start_Here.ipynb) · [Team guide in Egyptian Arabic](docs/TEAM_AR.md) · [Presentation plan in Egyptian Arabic](docs/PLAN.md)

![Dark shift replay with a selected hour, cost estimate and historical meter curve](docs/overview.png)

| Source readings | Forecast horizon | Linear MAE | Default alert F1 |
|---:|---:|---:|---:|
| 35,040 | 1 hour | 27.96 kWh | 83.79% |

## Download and run

1. Select **Code → Download ZIP** or use the download link above. On Windows, select **Extract All**. On macOS, double-click the archive. Open the folder containing `launch.py` and keep the folder structure intact.
2. **For offline reading in Egyptian Arabic**, open `Study.html` in your browser and select a team card. The advanced walkthrough is in `docs/Walkthrough.html`. Neither requires Python.
3. **For the interactive project**, install [Python](https://www.python.org/downloads/) 3.12, 3.13 or 3.14 with pip. On Windows, enable the PATH option if offered. Use the launcher below or open a terminal in the extracted folder.

| Platform | Launcher | Terminal command |
|---|---|---|
| Windows | Run.bat | `py -3 launch.py` or `python launch.py` |
| macOS | Run.command | `python3 launch.py` |
| Linux | Terminal | `python3 launch.py` |

Enter a number and press Enter. The first setup and first notebook launch require internet access to install dependencies in a local virtual environment.

| Option | What opens |
|---|---|
| **1** | Interactive dashboard at http://127.0.0.1:8510 |
| **2** | Introductory notebook with 13 short code cells. Start here for the course. |
| **3** | Nine automated checks. A successful run ends with OK. |
| **4** | Model training and report generation in `reports/` |
| **5** | Advanced notebook with regression and five classifiers |

Keep the terminal open. Use Ctrl+C to stop the server. To use Jupyter and the dashboard together, start the launcher in two terminals. In Jupyter, choose **Run All** or press **Shift + Enter** for each cell in order.

**Quick check.** The first hour should total 13.72 kWh. The introductory notebook should report an MAE of 27.96 kWh. If a file is missing, check that `data/energy.csv` is inside the extracted project and the notebook is at the project root. For missing Python packages, use launcher option 2.

### Manual setup

Run from the directory containing `app.py`. Use either launcher or manual setup.

macOS / Linux

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r classroom.txt
```

Windows Command Prompt

```bat
py -3 -m venv .venv
.venv\Scripts\activate.bat
python -m pip install -r classroom.txt
```

| What you want | Command inside the environment |
|---|---|
| Run the dashboard | `python app.py` |
| Run the course notebook | `python -m notebook Intro.ipynb` |
| Explore five classifiers | `python -m notebook Start_Here.ipynb` |
| Check the pipeline and HTTP routes | `python -m unittest discover -s tests -v` |
| Recreate CSVs, example inputs and local model bundle | `python train.py` |

For a dashboard-only install use `requirements.txt` instead of `classroom.txt`. The Python launcher does not require Node.js. If the port is occupied, stop any earlier VoltWorks Studio terminal before starting another instance.

## Three-minute demo

1. **Overview** → Nov 12 at 15:00. The estimate is 233.68 kWh and the alert says high use. Click **Reveal actual**. The meter shows 334.48 kWh. The alert was right even though the amount missed by about 101 kWh. Scrub the timeline or press play to step through the rest of the shift.
2. **Scenario lab** → change the previous hour from 255.95 to 100 and run the scenario. Reset, then change only the price in **Settings**. Cost moves but consumption stays fixed. No data is written back.
3. **Beat the model** → ask someone to guess before revealing the reading. The closer estimate wins. Each round is independent of the date picker and sampled from the held-out test period.
4. **Model scores** → compare validation with test, switch classifiers and inspect missed alerts. The quantity always comes from linear regression.
5. **Data quality** → explain the midnight repair and time split. **CSV forecasts** → download the template and export a scored list. The app never saves uploaded rows as training data.

## Follow the code

```text
data/energy.csv
    ↓ src/data.py        repair clock → sum to hours
    ↓ src/features.py    previous readings + calendar
    ↓ src/models.py      train → validate → test
    ├── train.py         export reproducible reports
    └── app.py           serve the dashboard locally
        ├── src/advice.py   explain the planning prompt
        ├── src/batch.py    validate input and calculate cost
        └── templates/ + static/   present the result
```

| Location | Responsibility |
|---|---|
| [Start_Here.ipynb](Start_Here.ipynb) | Advanced analysis with executed examples and model comparisons |
| [data/](data/) | Original CSV and 24-row upload example |
| [src/](src/) | Data science functions. Importing these modules does not fit a model |
| [app.py](app.py) | Flask routes, local server, preparation of the historical replay |
| [templates/index.html](templates/index.html) | Screen structure and user-facing text |
| [static/](static/) | Night palette, layout, local SVG artwork and browser interaction |
| [reports/](reports/) | [Validation](reports/validation.csv), [test scores](reports/scores.csv), [regression errors](reports/errors.csv) and [hourly predictions](reports/test_hours.csv) |
| [tests/](tests/) | Nine checks for data quality, feature timing, metrics, alerts and API behavior |
| [docs/](docs/) | Offline lesson, team guide and dashboard screenshots |

### CSV contract

Use [data/example.csv](data/example.csv) exactly. One row is a separate forecast at time *t*. All five energy inputs are measured kWh over **completed** hours.

| Column | Meaning |
|---|---|
| timestamp | Target hour start, local factory time, e.g. `2018-11-01 09:00` |
| previous, two_hours, three_hours | Energy in hours starting at *t* − 1, 2 and 3 hours |
| yesterday, last_week | Same hour yesterday and seven days earlier |

Use distinct whole hours, UTF-8, fewer than 2 MB, 1–10,000 rows, finite readings in [0, 10,000]. This input guard is not a guarantee of reliability far from the training range. The output adds forecast kWh, a Boolean alert, illustrative cost, flat price and model name. A file of 24 rows requires separate histories for all 24 hours.

## Evidence and limits

The original log has no missing cells or duplicate rows. Its final midnight reading appears on the previous date 365 times. Treating timestamps as interval ends resolves all backward jumps. Every gap becomes 15 minutes and total energy remains **959,636.71 kWh** over 8,760 hours. We keep the zero reading. Its cause is unknown.

The first 168 hours supply lag history. The alert threshold is the 75th percentile of eligible January–August hours, **218.645 kWh**. Five classifiers train through August. September–October validation F1 selects Random forest. All classifiers then refit through October. Linear regression also fits through October. November–December supply 1,464 test hours. The model uses actual past readings as they become available. No same-hour load labels, emissions or electrical measurements enter training features.

| Alert model | Accuracy | Precision | Recall | F1 |
|---|---:|---:|---:|---:|
| Logistic regression | 91.80% | **87.94%** | 71.75% | 79.02% |
| KNN | 91.39% | 80.58% | 79.05% | 79.81% |
| Decision tree | 92.28% | 80.06% | 85.40% | 82.64% |
| Random forest · default | 92.76% | 80.83% | 86.98% | 83.79% |
| Gradient boosting | **92.96%** | 81.36% | **87.30%** | **84.23%** |

Gradient boosting got three more test decisions right than Random forest. Selection remained fixed before test evaluation. Regression reduced MAE by **31.79%** relative to repeating the last reading (41.00 to 27.96 kWh). RMSE was 48.06 kWh and R² was 0.842.

Only one site and one year are represented. No live meters, tariff schedules or equipment controls are connected. High use is a statistical category. The price defaults to an example EGP 2/kWh, unrelated to the actual factory tariff. The notes use explicit rules for discussion and do not establish savings. The app fits from source on startup, ignoring serialized files. Rebuild the optional local bundle using option 4.

## Data credit

Sathishkumar V E, Changsun Shin and Yongyun Cho (2021). [Steel Industry Energy Consumption](https://doi.org/10.24432/C52G8C), UCI Machine Learning Repository. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The original CSV is redistributed as energy.csv without editing its contents. Derived files apply timestamp repair, aggregation, historical features and model predictions.
