"""Train separate models for the amount and the high-use label."""
import pandas as pd
from sklearn.ensemble import GradientBoostingClassifier, RandomForestClassifier
from sklearn.linear_model import LinearRegression, LogisticRegression
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.tree import DecisionTreeClassifier

from .features import energy_inputs, alert_inputs


def classifiers():
    # Pipelines fit the scaler on training examples only.
    return {
        "Logistic regression": make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000)),
        "KNN": make_pipeline(StandardScaler(), KNeighborsClassifier(n_neighbors=21)),
        "Decision tree": DecisionTreeClassifier(max_depth=6, min_samples_leaf=15, random_state=42),
        "Random forest": RandomForestClassifier(n_estimators=100, min_samples_leaf=4, random_state=42),
        "Gradient boosting": GradientBoostingClassifier(n_estimators=70, max_depth=3, random_state=42),
    }


def compare(x_train, y_train, x_eval, y_eval):
    models = classifiers()
    scores = {}
    for name, model in models.items():
        model.fit(x_train, y_train)
        guesses = model.predict(x_eval)
        scores[name] = {
            "Accuracy": accuracy_score(y_eval, guesses),
            "Precision": precision_score(y_eval, guesses, zero_division=0),
            "Recall": recall_score(y_eval, guesses, zero_division=0),
            "F1": f1_score(y_eval, guesses, zero_division=0),
        }
    return models, pd.DataFrame(scores).T


def train_models(rows, target):
    first = rows.index < "2018-09-01"
    train = rows.index < "2018-11-01"
    validation = train & ~first
    test = ~train

    x = energy_inputs(rows)
    linear = LinearRegression()
    linear.fit(x[train], target[train])

    limit = target[first].quantile(0.75)
    high = target >= limit
    z = alert_inputs(rows)
    _, valid_scores = compare(z[first], high[first], z[validation], high[validation])
    winner = valid_scores["F1"].idxmax()
    models, scores = compare(z[train], high[train], z[test], high[test])
    return dict(linear=linear, models=models, winner=winner, limit=limit,
                validation=valid_scores, scores=scores)


def predict(bundle, rows, model_name):
    amount = bundle["linear"].predict(energy_inputs(rows)).clip(min=0)
    alert = bundle["models"][model_name].predict(alert_inputs(rows))
    return pd.DataFrame({"forecast_kWh": amount, "high_use": alert}, index=rows.index)
