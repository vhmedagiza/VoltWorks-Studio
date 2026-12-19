"""Transparent planning prompts. No machine control or automatic decisions."""


def recommend(amount, alert, limit, previous):
    if (amount >= limit) != alert:
        return ("Models disagree", "Check the last meter reading and shift plan before budgeting. The alert and the amount come from different models.")
    if alert:
        return ("Review the shift plan", "Check for overlapping equipment starts. Review flexible tasks with the shift lead before changing any schedules.")
    if amount - previous > 50:
        return ("Check the ramp-up", "The estimate is over 50 kWh above the previous hour. Check whether a planned start explains the increase.")
    return ("Routine monitoring", "Compare the next meter reading with the estimate. A normal label does not rule out a sudden spike.")
