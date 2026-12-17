import { useEffect, useState } from "react";

import {
  ClipboardList,
  CalendarCheck,
  Clock,
  Train,
  Activity,
  BrainCircuit
} from "lucide-react";

const API_BASE_URL =
import.meta.env.VITE_API_URL || "http://localhost:8000";
 


function Dashboard() {

  const [data, setData] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState(false);



  useEffect(() => {

    fetch(
      "http://127.0.0.1:8000/dashboard/summary"
    )

      .then((response) => {

        if (!response.ok) {
          throw new Error("Backend error");
        }

        return response.json();

      })

      .then((result) => {

        setData(result);

        setLoading(false);

      })

      .catch((error) => {

        console.error(error);

        setError(true);

        setLoading(false);

      });

  }, []);



  if (loading) {

    return (

      <div className="loading">

        Loading RailSync AI Dashboard...

      </div>

    );

  }



  if (error) {

    return (

      <div className="error-box">

        <h2>Unable to connect to RailSync AI Backend</h2>

        <p>
          Make sure the FastAPI backend is running.
        </p>

      </div>

    );

  }



  return (

    <div className="dashboard">


      {/* HEADER */}

      <div className="dashboard-header">

        <div>

          <div className="ai-label">

            <BrainCircuit size={18} />

            AI POWERED RAILWAY PLANNING

          </div>


          <h1>
            RailSync AI Dashboard
          </h1>


          <p>

            Intelligent maintenance block planning
            for maximizing railway asset availability.

          </p>

        </div>


        <div className="system-status">

          <span className="status-dot"></span>

          AI System Active

        </div>


      </div>



      {/* STATISTICS */}

      <div className="stats-grid">


        <div className="stat-card">

          <div className="stat-icon blue">

            <ClipboardList size={26} />

          </div>


          <div>

            <p>
              Total Maintenance Requests
            </p>

            <h2>

              {data.total_requests}

            </h2>

          </div>

        </div>



        <div className="stat-card">

          <div className="stat-icon green">

            <CalendarCheck size={26} />

          </div>


          <div>

            <p>
              AI Scheduled Blocks
            </p>

            <h2>

              {data.ai_scheduled_blocks}

            </h2>

          </div>

        </div>



        <div className="stat-card">

          <div className="stat-icon orange">

            <Clock size={26} />

          </div>


          <div>

            <p>
              Available Maintenance Windows
            </p>

            <h2>

              {data.available_windows}

            </h2>

          </div>

        </div>



        <div className="stat-card">

          <div className="stat-icon purple">

            <Train size={26} />

          </div>


          <div>

            <p>
              Total Railway Assets
            </p>

            <h2>

              {data.total_assets}

            </h2>

          </div>

        </div>


      </div>



      {/* MAIN CONTENT */}

      <div className="dashboard-grid">


        {/* AI OVERVIEW */}

        <div className="panel">


          <div className="panel-header">

            <h2>

              <Activity size={22} />

              AI Planning Overview

            </h2>


            <p>

              RailSync analyzes maintenance requests,
              asset conditions and available railway
              maintenance windows.

            </p>

          </div>



          <div className="planning-steps">


            <div className="planning-step">

              <div className="step-number">

                1

              </div>


              <div>

                <h3>
                  Analyze Maintenance Requests
                </h3>

                <p>

                  Evaluate defects, severity,
                  asset condition and urgency.

                </p>

              </div>

            </div>



            <div className="planning-step">

              <div className="step-number">

                2

              </div>


              <div>

                <h3>
                  AI Priority Scoring
                </h3>

                <p>

                  Rank maintenance activities
                  based on operational importance.

                </p>

              </div>

            </div>



            <div className="planning-step">

              <div className="step-number">

                3

              </div>


              <div>

                <h3>
                  Optimized Block Scheduling
                </h3>

                <p>

                  Assign maintenance work to
                  feasible maintenance windows.

                </p>

              </div>

            </div>


          </div>


        </div>



        {/* SYSTEM STATUS */}

        <div className="panel system-panel">


          <h2>
            System Status
          </h2>


          <div className="status-row">

            <span>
              Backend API
            </span>

            <strong className="success">

              ● Connected

            </strong>

          </div>



          <div className="status-row">

            <span>
              Priority Engine
            </span>

            <strong className="success">

              ● Active

            </strong>

          </div>



          <div className="status-row">

            <span>
              Schedule Optimizer
            </span>

            <strong className="success">

              ● Active

            </strong>

          </div>



          <div className="status-row">

            <span>
              Database
            </span>

            <strong className="success">

              ● Connected

            </strong>

          </div>


        </div>


      </div>



      {/* AI ENGINE */}

      <div className="ai-info">

        <BrainCircuit size={32} />


        <div>

          <h3>
            RailSync AI Decision Engine
          </h3>


          <p>

            The system combines maintenance
            priority scoring with available
            maintenance windows to generate
            feasible and optimized railway
            block schedules.

          </p>

        </div>


      </div>


    </div>

  );

}


export default Dashboard;