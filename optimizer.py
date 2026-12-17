from ortools.sat.python import cp_model


def optimize_schedule(requests, windows):

    model = cp_model.CpModel()

    assignments = {}

    valid_assignments = []

    # ---------------------------------
    # CREATE POSSIBLE ASSIGNMENTS
    # ---------------------------------

    for request in requests:

        for window in windows:

            # Same railway section
            if request["section_id"] != window["section_id"]:
                continue

            # Request duration must fit
            if request["duration_mins"] > window["max_duration_mins"]:
                continue

            request_id = request["request_id"]
            window_id = window["window_id"]

            variable = model.NewBoolVar(
                f"request_{request_id}_window_{window_id}"
            )

            assignments[
                (request_id, window_id)
            ] = variable

            valid_assignments.append(
                (request, window, variable)
            )

    # ---------------------------------
    # EACH REQUEST:
    # MAXIMUM ONE WINDOW
    # ---------------------------------

    for request in requests:

        request_variables = []

        for window in windows:

            key = (
                request["request_id"],
                window["window_id"]
            )

            if key in assignments:

                request_variables.append(
                    assignments[key]
                )

        if request_variables:

            model.Add(
                sum(request_variables) <= 1
            )

    # ---------------------------------
    # EACH WINDOW:
    # MAXIMUM ONE REQUEST
    # ---------------------------------

    for window in windows:

        window_variables = []

        for request in requests:

            key = (
                request["request_id"],
                window["window_id"]
            )

            if key in assignments:

                window_variables.append(
                    assignments[key]
                )

        if window_variables:

            model.Add(
                sum(window_variables) <= 1
            )

    # ---------------------------------
    # OBJECTIVE
    #
    # MAXIMIZE PRIORITY
    # PREFER LOW TRAFFIC WINDOWS
    # ---------------------------------

    objective_terms = []

    for request, window, variable in valid_assignments:

        priority_score = int(
            request["priority_score"] * 100
        )

        traffic_bonus = 0

        if window["traffic_level"] == "LOW":
            traffic_bonus = 500

        elif window["traffic_level"] == "MEDIUM":
            traffic_bonus = 200

        objective_value = (
            priority_score
            + traffic_bonus
        )

        objective_terms.append(
            objective_value * variable
        )

    model.Maximize(
        sum(objective_terms)
    )

    # ---------------------------------
    # SOLVE
    # ---------------------------------

    solver = cp_model.CpSolver()

    solver.parameters.max_time_in_seconds = 10

    status = solver.Solve(model)

    scheduled = []

    unscheduled = []

    if status in [
        cp_model.OPTIMAL,
        cp_model.FEASIBLE
    ]:

        scheduled_request_ids = set()

        for request, window, variable in valid_assignments:

            if solver.Value(variable) == 1:

                scheduled.append({

                    "request_id":
                        request["request_id"],

                    "section_id":
                        request["section_id"],

                    "department_id":
                        request["department_id"],

                    "asset_id":
                        request["asset_id"],

                    "asset_type":
                        request["asset_type"],

                    "duration_mins":
                        request["duration_mins"],

                    "priority_score":
                        request["priority_score"],

                    "priority":
                        request["priority"],

                    "window_id":
                        window["window_id"],

                    "scheduled_start":
                        window["window_start"],

                    "scheduled_end":
                        window["window_end"],

                    "traffic_level":
                        window["traffic_level"]

                })

                scheduled_request_ids.add(
                    request["request_id"]
                )

        # ---------------------------------
        # UNSCHEDULED REQUESTS
        # ---------------------------------

        for request in requests:

            if request["request_id"] not in scheduled_request_ids:

                unscheduled.append({

                    "request_id":
                        request["request_id"],

                    "section_id":
                        request["section_id"],

                    "duration_mins":
                        request["duration_mins"],

                    "priority_score":
                        request["priority_score"],

                    "priority":
                        request["priority"]

                })

    return {

        "scheduled": scheduled,

        "unscheduled": unscheduled

    }