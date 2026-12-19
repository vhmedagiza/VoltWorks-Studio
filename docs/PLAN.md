# Presentation and rehearsal plan

Start with [Intro.ipynb](../Intro.ipynb). For offline review, extract the full ZIP and open **Study.html** in a browser. The links at the top open the individual study cards. Each card contains the relevant code, sample output, an exercise and two review questions.

## Four-day preparation schedule

| Day | Activity | Completion check |
|---|---|---|
| 1 | Read the introductory notebook together and review individual cards. | Everyone can explain a row and calculate the first hour, 13.72 kWh. |
| 2 | Run each cell and explain its purpose aloud. | Verify 365 corrected timestamps, 8,760 hours and an MAE of 27.96 kWh. |
| 3 | Rehearse on the presentation laptop. Swap questions. | Each speaker answers two questions without notes and introduces the next speaker. |
| 4 | Run the notebook from the beginning and open the dashboard before presenting. | Keep the extracted offline guide and a ZIP backup available. |

## Six-minute presentation

| Time | Speaker | Topic | Offline file in Team/ |
|---|---|---|---|
| 0:00–0:45 | Data presenter | Objective, units and first four readings | 01-Data.html |
| 0:45–1:30 | Ziad | Plot the original time gaps | 02-Ziad.html |
| 1:30–2:30 | Ibrahim | Explain and repair the midnight error | 03-Ibrahim.html |
| 2:30–3:00 | Ziad | Verify the corrected intervals | 02-Ziad.html |
| 3:00–4:30 | Chris | Aggregate, create historical features and encode time | 04-Chris.html |
| 4:30–6:00 | Ahmed | Train, compare MAE and demonstrate one shift | 05-Ahmed.html |

Keep the main presentation focused on linear regression. The [advanced notebook](../Start_Here.ipynb) covers five high-use classifiers. Use the [team guide](TEAM_GUIDE.md) for implementation questions.
