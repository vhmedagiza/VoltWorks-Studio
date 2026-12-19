# ⚡ VoltWorks Studio

**مشروع مقدمة في علوم البيانات** · بنتوقّع استهلاك مصنع صلب للساعة الجاية، وبنقارن التوقع بقراءة العداد الحقيقية.

[⬇ تحميل المشروع كامل ZIP](https://github.com/vhmedagiza/VoltWorks-Studio/archive/refs/heads/main.zip)　·　[النوتبوك البسيطة](Intro.ipynb)　·　[تقسيمة التيم وخطة المذاكرة](docs/PLAN.md)

## أبدأ منين؟

1. من زر **Code** الأخضر اختار **Download ZIP** أو استخدم رابط التحميل فوق. فك الضغط بالكامل باستخدام **Extract All** على ويندوز أو دبل كليك على الماك. افتح الفولدر اللي فيه `launch.py` وسيب كل الملفات في أماكنها.
2. **للمذاكرة بس** افتح `Study.html` في المتصفح بعد فك الضغط، واختار اسمك فوق. كل واحد كمان له ملف في `Team` فيه أسئلة وإجابات. مش محتاج Python أو حساب GitHub للقراءة.
3. **للتشغيل** ثبّت [Python](https://www.python.org/downloads/) إصدار 3.12 أو 3.13 أو 3.14. على ويندوز فعّل Add Python to PATH لو ظهر في التثبيت. افتح الملف المناسب لجهازك من الجدول.
4. اكتب رقم الاختيار واضغط Enter. أول تشغيل وأول فتح للنوتبوك محتاجين إنترنت لتنزيل المكتبات. سيب نافذة الأوامر مفتوحة طول ما بتشتغل. لإيقاف التشغيل اضغط Ctrl+C.

| جهازك | التشغيل | لو الدبل كليك مشتغلش، افتح التيرمنال داخل فولدر المشروع |
|---|---|---|
| Windows | `Run.bat` | `py -3 launch.py` أو `python launch.py` |
| macOS | `Run.command` | `python3 launch.py` |
| Linux | Terminal | `python3 launch.py` |

| الاختيار | بيعمل إيه؟ |
|---|---|
| **1** | الداشبورد. لو المتصفح مفتحش، افتح http://127.0.0.1:8510 على نفس الجهاز بعد ظهور رسالة التشغيل |
| **2** | **ابدأ هنا للمادة**. افتح Intro.ipynb وشغّل الخلايا من الأول بـ Shift + Enter أو Run All |
| **3** | تشغيل ٩ اختبارات. المفروض تظهر OK |
| **4** | تدريب الموديلات وتصدير تقارير جديدة في reports |
| **5** | النوتبوك المتقدمة Start_Here.ipynb لمقارنة خمس خوارزميات للتنبيه |

**تأكد إنك ماشي صح** — أول ساعة 13.72 kWh، وبعد التجميع 8,760 ساعة. آخر نتيجة في النوتبوك البسيطة Model MAE = 27.96 تقريبًا. لو ظهر FileNotFoundError اتأكد إنك فاكك الضغط وإن `data/energy.csv` موجود جنب النوتبوك داخل فولدر data. لو ظهر ModuleNotFoundError ارجع شغّل اختيار 2 من القائمة. لو عايز تفتح الداشبورد والنوتبوك مع بعض شغّل القائمة مرتين في نافذتين مختلفتين.

## Project overview

**Can you forecast a steel mill’s next hour better than a model?** Replay a shift, guess what the meter will read and check the result against a real year of electricity data.

[ابدأ هنا بالمصري](docs/TEAM_AR.md)　·　[Notebook](Start_Here.ipynb)　·　[Model comparison](docs/scores.png)　·　[Data source](https://doi.org/10.24432/C52G8C)

![Dark shift replay with a selected hour, cost estimate and historical meter curve](docs/overview.png)

| Source readings | Forecast horizon | Linear MAE | Default alert F1 |
|---:|---:|---:|---:|
| 35,040 | 1 hour | 27.96 kWh | 83.79% |

## Start in two steps

1. Install **Python 3.12–3.14** with pip. Extract the whole project before opening it. On macOS run **Run.command**, on Windows run **Run.bat**, or run `python3 launch.py` from this directory on Linux. On macOS you can also use `python3 launch.py` in Terminal if the launcher is blocked.
2. Choose **1** for the dashboard, **2** for the introductory notebook, **3** for tests **4** to rebuild reports or **5** for the advanced notebook. The launcher creates a local virtual environment. The first setup and first notebook launch need internet to install packages. Thereafter, all data, charts, fonts and inference work locally.

The dashboard opens at [127.0.0.1:8510](http://127.0.0.1:8510). Keep the terminal open. Stop with Ctrl+C. The notebook opens in Jupyter on its own local port. For a read-only walkthrough, open **docs/Walkthrough.html** directly in your browser. No installation needed for that file.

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
| [Start_Here.ipynb](Start_Here.ipynb) | Egyptian Arabic lesson from raw CSV to one decision, with executed outputs |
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

Gradient boosting got three more test decisions right than Random forest. Selection remained fixed before test evaluation. The two models answer different questions when comparing regression and classification. Regression reduced MAE by **31.79%** relative to repeating the last reading (41.00 to 27.96 kWh). RMSE was 48.06 kWh and R² was 0.842.

Only one site and one year are represented. No live meters, tariff schedules or equipment controls are connected. High use is a statistical category. The price defaults to an example EGP 2/kWh, unrelated to the actual factory tariff. The notes use explicit rules for discussion and do not establish savings. The app fits from source on startup, ignoring serialized files. Rebuild the optional local bundle using option 4.

## Data credit

Sathishkumar V E, Changsun Shin and Yongyun Cho (2021). [Steel Industry Energy Consumption](https://doi.org/10.24432/C52G8C), UCI Machine Learning Repository. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The original CSV is redistributed as energy.csv without editing its contents. Derived files apply timestamp repair, aggregation, historical features and model predictions.
