from datetime import date


def calculate_priority(
    severity,
    condition_score,
    urgency_score,
    resolved,
    last_maintenance_date
):

    score = 0


    # -----------------------------------
    # 1. DEFECT SEVERITY
    # Maximum = 35 points
    # -----------------------------------

    severity_score = (float(severity) / 5) * 35

    score += severity_score


    # -----------------------------------
    # 2. ASSET CONDITION
    # Lower condition = Higher risk
    # Maximum = 20 points
    # -----------------------------------

    condition_risk = ((100 - float(condition_score)) / 100) * 20

    score += condition_risk


    # -----------------------------------
    # 3. URGENCY SCORE
    # Maximum = 25 points
    # -----------------------------------

    urgency_points = (float(urgency_score) / 100) * 25

    score += urgency_points


    # -----------------------------------
    # 4. UNRESOLVED DEFECT
    # Maximum = 10 points
    # -----------------------------------

    if resolved == 0:
        score += 10


    # -----------------------------------
    # 5. MAINTENANCE AGE
    # Maximum = 10 points
    # -----------------------------------

    if last_maintenance_date:

        maintenance_age = (
            date.today() - last_maintenance_date
        ).days


        if maintenance_age > 365:

            score += 10

        elif maintenance_age > 180:

            score += 5


    # -----------------------------------
    # LIMIT SCORE
    # -----------------------------------

    score = min(score, 100)


    # -----------------------------------
    # PRIORITY CATEGORY
    # -----------------------------------

    if score >= 80:

        priority = "CRITICAL"

    elif score >= 60:

        priority = "HIGH"

    elif score >= 40:

        priority = "MEDIUM"

    else:

        priority = "LOW"


    return {

        "priority_score": round(score, 2),

        "priority": priority

    }