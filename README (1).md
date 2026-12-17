# 🚆 RailSync — AI-Powered Automatic Railway Block Planning

**Intelligent maintenance prioritization. Constraint-based scheduling. Data-driven railway planning.**

RailSync is a full-stack railway maintenance planning prototype designed for the Indian Railways context. It transforms maintenance requests into prioritized, optimization-driven block schedules by considering infrastructure condition, defect severity, maintenance urgency, available time windows, and traffic levels.

A railway maintenance block is a designated time window reserved for maintenance work on a section of the railway network. RailSync provides a centralized decision-support interface for organizing these requests, allocating suitable windows, identifying deferred work, and visualizing proposed maintenance schedules.

## 🎯 Problem Statement

Railway maintenance planning involves balancing infrastructure upkeep with the need to maintain train operations. Manually coordinating requests from different departments can make it difficult to prioritize urgent defects, match work to suitable maintenance opportunities, and track requests that remain unscheduled.

RailSync addresses this planning problem through:

- A centralized maintenance request workflow.
- An interpretable, weighted risk-prioritization engine.
- Mathematical optimization of request-to-window assignments.
- A visual timeline of proposed maintenance blocks.
- Dashboards for critical requests, scheduled work, and replanning.

## ✨ Key Features

| Feature | Description |
| --- | --- |
| **Maintenance Request Management** | Submit section, department, asset, defect severity, urgency, requested dates, and maintenance duration. |
| **Intelligent Priority Engine** | Calculate a risk-based priority score using defect severity, condition, urgency, unresolved status, and maintenance age. |
| **Automated Block Scheduling** | Allocate maintenance requests to compatible windows using Google OR-Tools CP-SAT optimization. |
| **Traffic-Aware Optimization** | Prefer lower-traffic windows through weighted objective incentives. |
| **Constraint-Based Conflict Prevention** | Restrict each request to at most one window and each window to at most one request, with section and duration compatibility checks. |
| **Critical Requests Dashboard** | Surface high-risk requests ranked by calculated priority. |
| **Replanning Dashboard** | Display work that is not present in the saved optimized schedule. |
| **Gantt Timeline** | Visualize proposed blocks by railway section, start time, end time, and priority. |
| **Schedule Persistence** | Save generated plans in PostgreSQL and replace previously generated AI schedules transactionally. |
| **Operational Dashboard** | Track total requests, scheduled blocks, available windows, and registered assets. |

## 🧠 Intelligent Priority Engine

The priority engine implements an explainable, rule-based scoring model that converts maintenance information into a numerical priority score.

| Priority factor | Maximum contribution | Scoring logic |
| --- | ---: | --- |
| Defect severity | 35 | Severity on a 1–5 scale |
| Asset condition | 20 | Lower condition scores receive higher risk points |
| Urgency | 25 | Higher urgency scores receive more points |
| Unresolved defect | 10 | Additional points for unresolved defects |
| Maintenance age | 10 | 5 points if maintenance was over 180 days ago; 10 if over 365 days ago |
| **Total** | **100** | Combined weighted score |

```text
Priority Score = min(100,
    (Severity / 5) × 35
    + ((100 - Condition Score) / 100) × 20
    + (Urgency Score / 100) × 25
    + Unresolved Defect Points
    + Maintenance Age Points
)
```

The resulting score is categorized as follows:

| Score | Priority |
| --- | --- |
| 80–100 | 🔴 Critical |
| 60 to below 80 | 🟠 High |
| 40 to below 60 | 🟡 Medium |
| Below 40 | 🟢 Low |

### Illustrative example

Consider a maintenance request with severity 5, asset condition 40/100, urgency 80/100, an unresolved defect, and maintenance age greater than 365 days.

```text
Priority Score = 35 + 12 + 20 + 10 + 10
               = 87 / 100
Priority       = CRITICAL
```

This model provides a transparent explanation of why a request receives a particular priority. It is an expert-rule scoring system, not a trained machine learning model.

## ⚙️ Scheduling Optimization — Google OR-Tools CP-SAT

RailSync uses the **Constraint Programming SAT (CP-SAT)** solver to determine an advantageous assignment of pending maintenance requests to available block windows.

### Decision Variables

For each compatible request–window pair, the optimizer creates a Boolean variable:

```text
x[r,w] = 1  if maintenance request r is assigned to window w
x[r,w] = 0  otherwise
```

### Constraints

- A maintenance request can be assigned only to a window on the same railway section.
- Its requested duration must fit within the window's maximum permitted duration.
- Each maintenance request is assigned to at most one window.
- Each available window accepts at most one maintenance request.

In the implementation, incompatible pairs are excluded before creating decision variables.

### Objective Function

The optimizer maximizes the combined assignment score of selected requests:

```text
Maximize Σ x[r,w] × (int(Priority Score[r] × 100) + Traffic Bonus[w])
```

| Window traffic level | Objective bonus |
| --- | ---: |
| LOW | 500 |
| MEDIUM | 200 |
| Other levels, including HIGH | 0 |

The solver has a 10-second time limit and returns assignments when it finds an optimal or feasible solution. Requests without assignments are returned separately for review.

This approach combines operations research, constraint programming, and weighted decision-making instead of relying solely on a first-come, first-served scheduling strategy.

## 🏗️ System Architecture

```mermaid
flowchart TD
    U[Maintenance Planner] --> F[React Web Dashboard]
    F -->|REST API / JSON| B[FastAPI Backend]
    B --> D[(PostgreSQL Database)]
    D --> P[Weighted Priority Engine]
    P --> O[OR-Tools CP-SAT Optimizer]
    D -->|Available Windows and Traffic Levels| O
    O --> R[Proposed Schedule]
    O --> X[Unscheduled Requests]
    R --> B
    X --> B
    B -->|Save Optimized Plan| D
    B -->|Schedule and Analytics| F
    F --> G[Gantt Timeline]
    F --> C[Critical Requests and Replanning]
```

### Application Workflow

1. Submit a maintenance request with asset and defect information.
2. Store the defect and pending block request in PostgreSQL.
3. Retrieve pending requests and available maintenance windows.
4. Calculate priority scores for the requests.
5. Generate compatible request–window assignments using CP-SAT.
6. Return scheduled and unscheduled requests.
7. Save the optimized plan and display it through dashboards and the Gantt timeline.
8. Review requests requiring additional planning.

## 🖥️ Application Modules

| Module | Route | Functionality |
| --- | --- | --- |
| Dashboard | `/` | Operational summary and key metrics |
| Add Request | `/add-request` | Create maintenance requests and associated defects |
| AI Schedule | `/schedule` | Generate, display, and save an optimized schedule |
| Critical Requests | `/critical` | Monitor critical defects and priority scores |
| Replanning | `/replanning` | Review requests missing from the saved AI plan |
| Gantt Chart | `/gantt` | Display proposed maintenance blocks on a section-wise timeline |

## 🛠️ Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, Vite 8, React Router, CSS |
| UI & Icons | Lucide React |
| API Communication | Fetch API (Axios also listed in dependencies) |
| Backend | Python, FastAPI |
| Data Validation | Pydantic |
| Optimization | Google OR-Tools, CP-SAT |
| Database | PostgreSQL |
| Database Integration | SQLAlchemy, PostgreSQL driver |
| Development Tools | Uvicorn, npm, Oxlint |

## 🗄️ Database Design

The backend expects a relational database containing the following tables.

| Table | Purpose |
| --- | --- |
| `sections` | Railway sections used for locating maintenance work |
| `departments` | Departments submitting and coordinating requests |
| `assets` | Asset types, condition scores, and maintenance dates |
| `defects` | Defect details, severity, detection dates, and resolution status |
| `trains` | Train-related reference data exposed through the API |
| `block_requests` | Maintenance requests, requested timing, duration, urgency, and status |
| `available_windows` | Candidate block windows, section, duration limits, traffic level, and availability |
| `blocks` | Persisted maintenance schedules |
| `delay_impact_log` | Delay impact records exposed through the API |

```mermaid
erDiagram
    ASSETS ||--o{ DEFECTS : has
    DEFECTS ||--o{ BLOCK_REQUESTS : motivates
    SECTIONS ||--o{ BLOCK_REQUESTS : locates
    DEPARTMENTS ||--o{ BLOCK_REQUESTS : submits
    SECTIONS ||--o{ AVAILABLE_WINDOWS : contains
    BLOCK_REQUESTS ||--o{ BLOCKS : scheduled_as
    SECTIONS ||--o{ BLOCKS : locates
    DEPARTMENTS ||--o{ BLOCKS : coordinates
```

This is a conceptual representation of the relationships used by the source code; the database DDL is not included in the repository snapshot.

## 📁 Project Structure

```text
RailSync/
├── backend/
│   ├── main.py                    # FastAPI routes and database queries
│   ├── database.py                # PostgreSQL connection
│   ├── models.py                  # Reserved module (currently empty)
│   └── services/
│       ├── priority_engine.py     # Weighted priority scoring
│       ├── optimizer.py           # OR-Tools CP-SAT scheduling
│       └── conflict_detector.py    # Reserved module (currently empty)
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   └── Sidebar.jsx
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── AddRequest.jsx
│   │   │   ├── Schedule.jsx
│   │   │   ├── Critical.jsx
│   │   │   ├── Replanning.jsx
│   │   │   ├── Gantt.jsx
│   │   │   ├── Critical.css
│   │   │   └── Gantt.css
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   ├── package-lock.json
│   ├── index.html
│   └── vite.config.js
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Python 3.11 or 3.12 recommended for broad package compatibility
- Node.js 20.19+ on the 20.x release line, or Node.js 22.12+
- npm
- PostgreSQL
- The RailSync database schema and representative seed data

Clone or download the repository and open a terminal in the project root.

### 1. Configure PostgreSQL

Create the database if it does not already exist:

```bash
psql -U postgres -c 'CREATE DATABASE "RailSync";'
```

The backend currently configures the database URL directly in `backend/database.py`.

```python
DATABASE_URL = "postgresql://YOUR_USER:YOUR_PASSWORD@localhost:5432/RailSync"
```

Update the local connection settings for your PostgreSQL installation. Avoid committing real credentials; use environment-based configuration before deploying publicly.

**Important:** This repository snapshot does not contain the SQL schema, migrations, or database seed files. Restore the original RailSync database dump, or provide a compatible schema and seed data based on the SQL queries in `backend/main.py`, before using database-backed features. A blank database alone is insufficient.

At minimum, populate railway sections, departments, assets, defects, block requests, and available windows to exercise the scheduling workflow. The other tables listed above are also expected by their corresponding endpoints.

### 2. Run the backend

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment:

**Windows (PowerShell):**

```powershell
.\.venv\Scripts\Activate.ps1
```

**macOS / Linux:**

```bash
source .venv/bin/activate
```

Install the packages required by the source code:

```bash
python -m pip install fastapi uvicorn sqlalchemy psycopg2-binary ortools pydantic
```

Start the development server:

```bash
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

| Resource | URL |
| --- | --- |
| Backend | http://127.0.0.1:8000 |
| Health check | http://127.0.0.1:8000/health |
| Database connectivity | http://127.0.0.1:8000/database-test |
| Interactive API documentation | http://127.0.0.1:8000/docs |
| ReDoc | http://127.0.0.1:8000/redoc |

### 3. Run the frontend

Open a separate terminal from the project root:

```bash
cd frontend
npm ci
npm run dev -- --port 5173 --strictPort
```

Open **http://localhost:5173**.

The backend CORS policy currently permits this exact frontend origin. Several frontend pages use `VITE_API_URL` with a localhost fallback, while the dashboard and add-request page contain hardcoded localhost API URLs. Update both the relevant frontend URLs and the backend CORS policy when adapting the application to a different host.

### 4. Build and lint the frontend

```bash
npm run build
npm run lint
```

### 5. Try the application

1. Confirm database connectivity via `/database-test`.
2. Open the dashboard and inspect summary statistics.
3. Create a maintenance request using existing section, department, and asset records.
4. Open AI Schedule to calculate and save a proposed plan.
5. Inspect the Gantt timeline, critical requests, and replanning dashboard.

**Development note:** Opening or refreshing the AI Schedule screen automatically saves the generated plan if assignments exist. The save endpoint recomputes assignments, deletes former `AI_SCHEDULED` blocks, and inserts the new plan within a transaction. Use a test database.

## 📡 REST API Documentation

### System & Reference Data

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/` | Backend welcome response |
| GET | `/health` | Application health check |
| GET | `/database-test` | Test PostgreSQL connection |
| GET | `/sections` | List railway sections |
| GET | `/departments` | List departments |
| GET | `/assets` | List railway assets |
| GET | `/defects` | List detected defects |
| GET | `/trains` | List train records |
| GET | `/block-requests` | List maintenance block requests |
| GET | `/blocks` | List saved maintenance blocks |
| GET | `/delay-impact-log` | Retrieve stored delay impact records |

### Optimization & Request Management

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/maintenance-request` | Create a defect and pending block request |
| GET | `/ai/priorities` | Calculate and rank maintenance priorities |
| GET | `/ai/optimized-schedule` | Generate a proposed schedule without saving it |
| POST | `/ai/save-optimized-plan` | Recompute and persist the optimized plan |

### Dashboard APIs

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/dashboard/summary` | Return dashboard counts |
| GET | `/dashboard/critical-requests` | Return requests classified as critical |
| GET | `/dashboard/schedule` | Retrieve the saved AI schedule |
| GET | `/dashboard/replanning` | List requests absent from the saved AI schedule |

Most database-backed endpoints use an error object of the form `{"error": "..."}`; FastAPI also provides its own validation responses. Interactive API documentation is available at `/docs`.

## 🧪 Current Scope & Limitations

RailSync is an educational decision-support prototype, not a certified railway operational planning or safety system.

- The current optimizer assigns one request per candidate window. Cross-department maintenance bundling is not yet implemented in the solver, although the interface anticipates integrated blocks.
- The optimizer uses existing candidate windows and traffic labels. It does not derive windows from real-time train movements, calculate actual train delays, enforce requested start/end dates, model crews, or enforce global overlap constraints between distinct windows.
- Saved plans currently record estimated delay as zero; this is a placeholder, not a measured delay prediction.
- The critical and replanning dashboards use simplified priority inputs; scores on these screens may differ from the full priority engine's ranking.
- The backend presently has no authentication or role-based authorization, no versioned database migrations, and no automated test suite in the supplied archive.
- The solver limit means returned schedules may be feasible rather than proven optimal.
- Setup documentation is derived from the source code; end-to-end execution requires the missing database schema and seed data.

## 🔮 Future Enhancements

- Cross-department maintenance bundling into integrated blocks
- Crew, equipment, and resource-aware scheduling
- Requested-date and overlapping-window constraints
- Train-timetable integration and delay-impact modelling
- Explainable reasons for each deferred request
- Dynamic replanning for changing window availability
- Role-based authentication and audit trails
- Database migrations, synthetic seed datasets, automated tests, and production deployment configuration

## 💡 What This Project Demonstrates

RailSync integrates full-stack development with **constraint programming, operations research, explainable decision scoring, relational data modelling, and data visualization** to address the complex problem of coordinating railway maintenance requests and limited planning windows.

---

**RailSync | Smarter maintenance planning for a more coordinated railway network.**
