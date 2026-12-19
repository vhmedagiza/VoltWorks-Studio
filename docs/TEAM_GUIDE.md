# VoltWorks Studio | Team guide

[Project overview](../README.md) · [Introductory notebook](../Intro.ipynb) · [Rehearsal plan](PLAN.md)

## The opening question

Can an alert be correct when the energy forecast misses by 100 kWh? In **Overview**, choose November 12, 2018 at 15:00. Ask the audience to compare 233.7 kWh with the threshold of 218.645 kWh. Click **Reveal actual**. The meter recorded 334.5 kWh. Both values exceed the threshold. The classifier identified a high-use hour while the regression underestimated the amount.

## Trace a prediction

1. **Read the log.** In [data.py](../src/data.py), `read_log` parses the timestamps. `fix_clock` corrects trailing midnight dates and verifies the intervals. `make_hourly` sums four readings.
2. **Build the inputs.** In [features.py](../src/features.py), `history` retrieves earlier measurements. `energy_inputs` encodes the hour and weekend flag. `alert_inputs` adds measurements and calendar information for classification.
3. **Fit and evaluate.** In [models.py](../src/models.py), `compare` evaluates each classifier. `train_models` selects the highest validation F1. The `predict` function returns an amount and a separate alert.
4. **Estimate cost.** In [batch.py](../src/batch.py), `parse_rows` checks input values and timestamps. The `calculate` function multiplies the forecast by the chosen price.
5. **Explain the result.** In [advice.py](../src/advice.py), `recommend` returns a heading and a planning prompt. The first matching condition wins.

| Condition, in order | Prompt |
|---|---|
| The alert disagrees with the forecast relative to the threshold | Review the reading and shift plan |
| Both signals indicate high use | Check for overlapping equipment starts |
| Use is normal but the estimate rises by more than 50 kWh | Check for a planned ramp-up |
| None of the above | Continue monitoring |

The 50 kWh change is a demonstration rule. These prompts neither operate equipment nor measure savings.

## Follow a click through the application

In **Scenario lab**, change the previous hour to 100 and select **Run scenario**. The browser collects readings in `static/tools.js`. The request goes through `static/common.js` to the Flask route in `app.py`. Python validates the inputs, calls both models and returns the amount, alert, cost and advice. Select **Reset** to restore the original readings.

| Change | File |
|---|---|
| Palette and layout | `static/night.css`, `static/style.css` |
| Navigation and text | `templates/index.html`, `static/start.js` |
| Illustration and chart | `static/plant.svg`, `static/overview.js` |
| Scenarios, challenge and CSV export | `static/tools.js` |
| Model comparison and data audit | `static/analysis.js` |
| Training and report generation | `train.py` |

Restart the server after editing Python. After changing the model, run option 3 to check the pipeline, option 4 to regenerate reports and both notebooks from the first cell. Refresh the browser after visual edits.

## Questions to rehearse

**Why exclude other meter columns?** Their values for the target hour are unavailable when we issue the forecast. Using them could leak future information.

**Why select by validation F1?** Precision and recall both matter. We use September and October for selection and reserve the final two months for evaluation. Choosing the winner after testing would compromise that separation.

**Why standardize only some inputs?** KNN uses distances, and logistic regression uses regularization. Their pipelines learn scaling parameters on training data. Trees split on thresholds. Ordinary least squares here uses the original units.

**Can we forecast an entire day in advance?** Each row requires five observed historical measurements. The example file contains 24 separate hourly predictions. A full day-ahead forecast requires a different design.
