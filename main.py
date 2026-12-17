from fastapi import FastAPI
from pydantic import BaseModel
from datetime import datetime
from sqlalchemy import text
from database import engine
from services.priority_engine import calculate_priority
from services.optimizer import optimize_schedule
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="RailSync AI Block Planning System"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class MaintenanceRequest(BaseModel):

    section_id: int

    department_id: int

    asset_id: int

    severity: int

    description: str

    requested_start: datetime

    requested_end: datetime

    duration_mins: int

    urgency_score: float

@app.get("/")
def home():
    return {
        "message": "RailSync Backend is Running!"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy"
    }


@app.get("/database-test")
def database_test():

    try:

        with engine.connect() as connection:

            result = connection.execute(
                text("SELECT current_database();")
            )

            database_name = result.scalar()

        return {
            "status": "connected",
            "database": database_name
        }

    except Exception as e:

        return {
            "status": "error",
            "message": str(e)
        }
@app.get("/sections")
def get_sections():

    try:
        with engine.connect() as connection:

            result = connection.execute(
                text("SELECT * FROM sections")
            )

            return [
                dict(row._mapping)
                for row in result.fetchall()
            ]

    except Exception as e:
        return {"error": str(e)}


@app.get("/departments")
def get_departments():

    try:
        with engine.connect() as connection:

            result = connection.execute(
                text("SELECT * FROM departments")
            )

            return [
                dict(row._mapping)
                for row in result.fetchall()
            ]

    except Exception as e:
        return {"error": str(e)}


@app.get("/assets")
def get_assets():

    try:
        with engine.connect() as connection:

            result = connection.execute(
                text("SELECT * FROM assets")
            )

            return [
                dict(row._mapping)
                for row in result.fetchall()
            ]

    except Exception as e:
        return {"error": str(e)}


@app.get("/defects")
def get_defects():

    try:
        with engine.connect() as connection:

            result = connection.execute(
                text("SELECT * FROM defects")
            )

            return [
                dict(row._mapping)
                for row in result.fetchall()
            ]

    except Exception as e:
        return {"error": str(e)}


@app.get("/trains")
def get_trains():

    try:
        with engine.connect() as connection:

            result = connection.execute(
                text("SELECT * FROM trains")
            )

            return [
                dict(row._mapping)
                for row in result.fetchall()
            ]

    except Exception as e:
        return {"error": str(e)}


@app.get("/block-requests")
def get_block_requests():

    try:
        with engine.connect() as connection:

            result = connection.execute(
                text("SELECT * FROM block_requests")
            )

            return [
                dict(row._mapping)
                for row in result.fetchall()
            ]

    except Exception as e:
        return {"error": str(e)}


@app.get("/blocks")
def get_blocks():

    try:
        with engine.connect() as connection:

            result = connection.execute(
                text("SELECT * FROM blocks")
            )

            return [
                dict(row._mapping)
                for row in result.fetchall()
            ]

    except Exception as e:
        return {"error": str(e)}


@app.get("/delay-impact-log")
def get_delay_impact_log():

    try:
        with engine.connect() as connection:

            result = connection.execute(
                text("SELECT * FROM delay_impact_log")
            )

            return [
                dict(row._mapping)
                for row in result.fetchall()
            ]

    except Exception as e:
        return {"error": str(e)}

@app.get("/ai/priorities")
def get_ai_priorities():

    try:

        with engine.connect() as connection:

            query = text("""
                
                SELECT
                    br.request_id,
                    br.section_id,
                    br.department_id,
                    br.defect_id,
                    br.requested_start,
                    br.requested_end,
                    br.duration_mins,
                    br.urgency_score,
                    br.status,

                    d.severity,
                    d.detected_date,
                    d.description,
                    d.resolved,

                    a.asset_id,
                    a.asset_type,
                    a.condition_score,
                    a.last_maintenance_date

                FROM block_requests br

                JOIN defects d
                    ON br.defect_id = d.defect_id

                JOIN assets a
                    ON d.asset_id = a.asset_id

                ORDER BY br.request_id

            """)


            result = connection.execute(query)


            priorities = []


            for row in result.fetchall():

                data = dict(row._mapping)


                priority_result = calculate_priority(

                    severity=data["severity"],

                    condition_score=data["condition_score"],

                    urgency_score=data["urgency_score"],

                    resolved=data["resolved"],

                    last_maintenance_date=data[
                        "last_maintenance_date"
                    ]

                )


                priorities.append({

                    "request_id":
                        data["request_id"],

                    "section_id":
                        data["section_id"],

                    "department_id":
                        data["department_id"],

                    "defect_id":
                        data["defect_id"],

                    "asset_id":
                        data["asset_id"],

                    "asset_type":
                        data["asset_type"],

                    "severity":
                        data["severity"],

                    "condition_score":
                        data["condition_score"],

                    "urgency_score":
                        data["urgency_score"],

                    "duration_mins":
                        data["duration_mins"],

                    "status":
                        data["status"],

                    "priority_score":
                        priority_result["priority_score"],

                    "priority":
                        priority_result["priority"]

                })


            priorities.sort(

                key=lambda x: x["priority_score"],

                reverse=True

            )


            return priorities


    except Exception as e:

        return {

            "error": str(e)

        }

@app.get("/ai/optimized-schedule")
def get_optimized_schedule():

    try:

        with engine.connect() as connection:

            # ---------------------------------
            # GET BLOCK REQUESTS
            # ---------------------------------

            request_query = text("""

                SELECT

                    br.request_id,
                    br.section_id,
                    br.department_id,
                    br.defect_id,

                    br.requested_start,
                    br.requested_end,

                    br.duration_mins,
                    br.urgency_score,

                    d.severity,
                    d.resolved,

                    a.asset_id,
                    a.asset_type,
                    a.condition_score,
                    a.last_maintenance_date

                FROM block_requests br

                JOIN defects d
                    ON br.defect_id = d.defect_id

                JOIN assets a
                    ON d.asset_id = a.asset_id

                WHERE br.status = 'pending'
            """)

            request_result = connection.execute(
                request_query
            )

            requests = []

            for row in request_result.fetchall():

                data = dict(row._mapping)

                priority_result = calculate_priority(

                    severity=data["severity"],

                    condition_score=data["condition_score"],

                    urgency_score=data["urgency_score"],

                    resolved=data["resolved"],

                    last_maintenance_date=data[
                        "last_maintenance_date"
                    ]

                )

                requests.append({

                    "request_id":
                        data["request_id"],

                    "section_id":
                        data["section_id"],

                    "department_id":
                        data["department_id"],

                    "asset_id":
                        data["asset_id"],

                    "asset_type":
                        data["asset_type"],

                    "duration_mins":
                        data["duration_mins"],

                    "priority_score":
                        priority_result["priority_score"],

                    "priority":
                        priority_result["priority"]

                })

            # ---------------------------------
            # GET AVAILABLE WINDOWS
            # ---------------------------------

            window_query = text("""

                SELECT

                    window_id,
                    section_id,

                    window_start,
                    window_end,

                    max_duration_mins,

                    traffic_level

                FROM available_windows

                WHERE status = 'available'

                ORDER BY window_start

            """)

            window_result = connection.execute(
                window_query
            )

            windows = []

            for row in window_result.fetchall():

                windows.append(
                    dict(row._mapping)
                )

            # ---------------------------------
            # RUN OPTIMIZER
            # ---------------------------------

            result = optimize_schedule(
                requests,
                windows
            )

            # ---------------------------------
            # RETURN RESULTS
            # ---------------------------------

            return {
    "total_requests": len(requests),
    "available_windows": len(windows),
    "scheduled_requests": len(result["scheduled"]),
    "unscheduled_requests": len(result["unscheduled"]),
    "scheduled": result["scheduled"],
    "unscheduled": result["unscheduled"],
    "integrated_blocks": result.get("integrated_blocks", [])
}

    except Exception as e:

        return {

            "error": str(e)

        }

@app.post("/ai/save-optimized-plan")

def save_optimized_plan():

    try:

        with engine.begin() as connection:
 
            # ---------------------------------

            # REMOVE PREVIOUS AI PLAN

            # ---------------------------------

            connection.execute(

                text("""

                    DELETE FROM blocks

                    WHERE status = 'AI_SCHEDULED'

                """)

            )
 
            # ---------------------------------

            # GET PENDING REQUESTS

            # ---------------------------------

            request_query = text("""

                SELECT

                    br.request_id,

                    br.section_id,

                    br.department_id,

                    br.duration_mins,

                    br.urgency_score,

                    d.severity,

                    d.resolved,

                    a.asset_id,

                    a.asset_type,

                    a.condition_score,

                    a.last_maintenance_date

                FROM block_requests br

                JOIN defects d

                    ON br.defect_id = d.defect_id

                JOIN assets a

                    ON d.asset_id = a.asset_id

                WHERE br.status = 'pending'

            """)
 
            request_result = connection.execute(request_query)
 
            requests = []
 
            for row in request_result.fetchall():

                data = dict(row._mapping)
 
                priority_result = calculate_priority(

                    severity=data["severity"],

                    condition_score=data["condition_score"],

                    urgency_score=data["urgency_score"],

                    resolved=data["resolved"],

                    last_maintenance_date=data["last_maintenance_date"]

                )
 
                requests.append({

                    "request_id": data["request_id"],

                    "section_id": data["section_id"],

                    "department_id": data["department_id"],

                    "asset_id": data["asset_id"],

                    "asset_type": data["asset_type"],

                    "duration_mins": data["duration_mins"],

                    "urgency_score": data["urgency_score"],

                    "priority_score": priority_result["priority_score"],

                    "priority": priority_result["priority"]

                })
 
            # ---------------------------------

            # GET AVAILABLE WINDOWS

            # ---------------------------------

            window_query = text("""

                SELECT

                    window_id,

                    section_id,

                    window_start,

                    window_end,

                    max_duration_mins,

                    traffic_level

                FROM available_windows

                WHERE status = 'available'

                ORDER BY window_start

            """)
 
            window_result = connection.execute(window_query)
 
            windows = [

                dict(row._mapping)

                for row in window_result.fetchall()

            ]
 
            # ---------------------------------

            # RUN OPTIMIZER

            # ---------------------------------

            result = optimize_schedule(

                requests,

                windows

            )
 
            scheduled = result["scheduled"]
 
            # ---------------------------------

            # SAVE OPTIMIZED BLOCKS

            # ---------------------------------

            saved_count = 0
 
            for item in scheduled:
 
                urgency_score = next(

                    (

                        request["urgency_score"]

                        for request in requests

                        if request["request_id"] == item["request_id"]

                    ),

                    0

                )
 
                connection.execute(

                    text("""

                        INSERT INTO blocks (

                            request_id,

                            section_id,

                            department_id,

                            scheduled_start,

                            scheduled_end,

                            urgency_score,

                            estimated_delay_minutes,

                            status,

                            created_by

                        )

                        VALUES (

                            :request_id,

                            :section_id,

                            :department_id,

                            :scheduled_start,

                            :scheduled_end,

                            :urgency_score,

                            :estimated_delay_minutes,

                            :status,

                            :created_by

                        )

                    """),

                    {

                        "request_id": item["request_id"],

                        "section_id": item["section_id"],

                        "department_id": item["department_id"],

                        "scheduled_start": item["scheduled_start"],

                        "scheduled_end": item["scheduled_end"],

                        "urgency_score": urgency_score,

                        "estimated_delay_minutes": 0,

                        "status": "AI_SCHEDULED",

                        "created_by": "RailSync AI"

                    }

                )
 
                saved_count += 1
 
            # ---------------------------------

            # RETURN RESULT

            # ---------------------------------

            return {

                "message": "Optimized plan saved successfully",

                "scheduled_blocks_saved": saved_count,

                "unscheduled_requests": len(result["unscheduled"])

            }
 
    except Exception as e:

        return {

            "error": str(e)

        }
 
@app.get("/dashboard/summary")
def dashboard_summary():

    try:

        with engine.connect() as connection:

            total_requests = connection.execute(
                text("""
                    SELECT COUNT(*)
                    FROM block_requests
                """)
            ).scalar()


            scheduled_blocks = connection.execute(
                text("""
                    SELECT COUNT(*)
                    FROM blocks
                    WHERE status = 'AI_SCHEDULED'
                """)
            ).scalar()


            available_windows = connection.execute(
                text("""
                    SELECT COUNT(*)
                    FROM available_windows
                    WHERE status = 'available'
                """)
            ).scalar()


            total_assets = connection.execute(
                text("""
                    SELECT COUNT(*)
                    FROM assets
                """)
            ).scalar()


            return {

                "total_requests":
                    total_requests,

                "ai_scheduled_blocks":
                    scheduled_blocks,

                "available_windows":
                    available_windows,

                "total_assets":
                    total_assets

            }


    except Exception as e:

        return {
            "error": str(e)
        }
    
@app.get("/dashboard/critical-requests")
def critical_requests():

    try:

        with engine.connect() as connection:

            query = text("""

                SELECT

                    br.request_id,

                    br.section_id,

                    br.department_id,

                    br.duration_mins,

                    br.urgency_score,

                    d.severity,

                    a.asset_id,

                    a.asset_type,

                    a.condition_score,

                    a.last_maintenance_date

                FROM block_requests br

                JOIN defects d
                    ON br.defect_id = d.defect_id

                JOIN assets a
                    ON d.asset_id = a.asset_id

            """)


            result = connection.execute(query)

            critical = []


            for row in result.fetchall():

                data = dict(row._mapping)


                priority_result = calculate_priority(

                    severity=data["severity"],

                    condition_score=data["condition_score"],

                    urgency_score=data["urgency_score"],

                    resolved=False,

                    last_maintenance_date=
                        data["last_maintenance_date"]

                )


                if priority_result["priority"] == "CRITICAL":

                    critical.append({

                        "request_id":
                            data["request_id"],

                        "section_id":
                            data["section_id"],

                        "asset_type":
                            data["asset_type"],

                        "severity":
                            data["severity"],

                        "urgency_score":
                            data["urgency_score"],

                        "priority_score":
                            priority_result[
                                "priority_score"
                            ]

                    })


            critical.sort(

                key=lambda x:
                    x["priority_score"],

                reverse=True

            )


            return critical


    except Exception as e:

        return {
            "error": str(e)
        }

@app.get("/dashboard/schedule")
def dashboard_schedule():

    try:

        with engine.connect() as connection:

            query = text("""

                SELECT

                    b.block_id,

                    b.request_id,

                    b.section_id,

                    b.department_id,

                    b.scheduled_start,

                    b.scheduled_end,

                    b.urgency_score,

                    b.status,

                    b.created_by,

                    a.asset_type

                FROM blocks b

                JOIN block_requests br
                    ON b.request_id = br.request_id

                JOIN defects d
                    ON br.defect_id = d.defect_id

                JOIN assets a
                    ON d.asset_id = a.asset_id

                WHERE b.status = 'AI_SCHEDULED'

                ORDER BY b.scheduled_start

            """)


            result = connection.execute(query)


            schedule = [

                dict(row._mapping)

                for row in result.fetchall()

            ]


            return schedule


    except Exception as e:

        return {
            "error": str(e)
        }

@app.get("/dashboard/replanning")
def replanning_requests():

    try:

        with engine.connect() as connection:

            query = text("""

                SELECT

                    br.request_id,

                    br.section_id,

                    br.department_id,

                    br.duration_mins,

                    br.urgency_score,

                    d.severity,

                    a.asset_type,

                    a.condition_score

                FROM block_requests br

                JOIN defects d
                    ON br.defect_id = d.defect_id

                JOIN assets a
                    ON d.asset_id = a.asset_id

                WHERE br.request_id NOT IN (

                    SELECT request_id

                    FROM blocks

                    WHERE status = 'AI_SCHEDULED'

                )

            """)


            result = connection.execute(query)


            replanning = []


            for row in result.fetchall():

                data = dict(row._mapping)


                priority_result = calculate_priority(

                    severity=data["severity"],

                    condition_score=data[
                        "condition_score"
                    ],

                    urgency_score=data[
                        "urgency_score"
                    ],

                    resolved=False,

                    last_maintenance_date=None

                )


                replanning.append({

                    "request_id":
                        data["request_id"],

                    "section_id":
                        data["section_id"],

                    "asset_type":
                        data["asset_type"],

                    "duration_mins":
                        data["duration_mins"],

                    "priority_score":
                        priority_result[
                            "priority_score"
                        ],

                    "priority":
                        priority_result[
                            "priority"
                        ],

                    "reason":
                        "No feasible available maintenance window"

                })


            return replanning


    except Exception as e:

        return {
            "error": str(e)
        }

@app.post("/maintenance-request")
def create_maintenance_request(
    request: MaintenanceRequest
):

    try:

        with engine.begin() as connection:


            # --------------------------------
            # STEP 1: CREATE DEFECT
            # --------------------------------

            defect_result = connection.execute(

                text("""

                    INSERT INTO defects (

                        asset_id,
                        severity,
                        detected_date,
                        description,
                        resolved

                    )

                    VALUES (

                        :asset_id,
                        :severity,
                        CURRENT_DATE,
                        :description,
                        0

                    )

                    RETURNING defect_id

                """),

                {

                    "asset_id":
                        request.asset_id,

                    "severity":
                        request.severity,

                    "description":
                        request.description

                }

            )


            defect_id = defect_result.scalar()


            # --------------------------------
            # STEP 2: CREATE BLOCK REQUEST
            # --------------------------------

            request_result = connection.execute(

                text("""

                    INSERT INTO block_requests (

                        section_id,
                        department_id,
                        defect_id,

                        requested_start,
                        requested_end,

                        duration_mins,

                        urgency_score,

                        status

                    )

                    VALUES (

                        :section_id,
                        :department_id,
                        :defect_id,

                        :requested_start,
                        :requested_end,

                        :duration_mins,

                        :urgency_score,

                        'pending'

                    )

                    RETURNING request_id

                """),

                {

                    "section_id":
                        request.section_id,

                    "department_id":
                        request.department_id,

                    "defect_id":
                        defect_id,

                    "requested_start":
                        request.requested_start,

                    "requested_end":
                        request.requested_end,

                    "duration_mins":
                        request.duration_mins,

                    "urgency_score":
                        request.urgency_score

                }

            )


            request_id = request_result.scalar()


            # --------------------------------
            # RETURN SUCCESS
            # --------------------------------

            return {

                "message":
                    "Maintenance request created successfully",

                "request_id":
                    request_id,

                "defect_id":
                    defect_id,

                "status":
                    "pending"

            }


    except Exception as e:

        return {

            "error":
                str(e)

        }

