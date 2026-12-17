import { useEffect, useState } from "react";

import {

  AlertTriangle,

  BrainCircuit,

  ShieldAlert,

  RefreshCw,

  Activity,

  Zap,

  Clock3,

} from "lucide-react";
 
import "./Critical.css";
 
const API_BASE_URL =

  import.meta.env.VITE_API_URL || "http://localhost:8000";
 
function Critical() {

  const [data, setData] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [refreshing, setRefreshing] = useState(false);
 
  // =========================================================

  // FETCH CRITICAL REQUESTS

  // =========================================================
 
  const fetchCriticalRequests = async () => {

    try {

      setError("");
 
      const response = await fetch(

        `${API_BASE_URL}/dashboard/critical-requests`

      );
 
      if (!response.ok) {

        throw new Error(

          "Unable to load critical requests"

        );

      }
 
      const result = await response.json();
 
      if (result.error) {

        throw new Error(result.error);

      }
 
      setData(Array.isArray(result) ? result : []);

    } catch (err) {

      console.error(err);

      setError(

        err.message ||

          "Unable to load critical requests"

      );

    } finally {

      setLoading(false);

      setRefreshing(false);

    }

  };
 
  // =========================================================

  // INITIAL LOAD

  // =========================================================
 
  useEffect(() => {

    fetchCriticalRequests();

  }, []);
 
  // =========================================================

  // REFRESH

  // =========================================================
 
  const handleRefresh = () => {

    setRefreshing(true);

    fetchCriticalRequests();

  };
 
  // =========================================================

  // LOADING

  // =========================================================
 
  if (loading) {

    return (
<div className="critical-page">
<div className="critical-loading">
<div className="critical-loading-icon">
<BrainCircuit size={28} />
</div>
 
          <h2>

            RailSync AI is analyzing

            critical requests
</h2>
 
          <p>

            Evaluating severity, urgency and

            asset condition...
</p>
</div>
</div>

    );

  }
 
  // =========================================================

  // ERROR

  // =========================================================
 
  if (error) {

    return (
<div className="critical-page">
<div className="critical-error">
 
          <div className="critical-error-icon">
<ShieldAlert size={28} />
</div>
 
          <div>
<h2>

              Unable to Load Critical Requests
</h2>
 
            <p>{error}</p>
 
            <button

              className="critical-retry-button"

              onClick={fetchCriticalRequests}
>

              Try Again
</button>
</div>
 
        </div>
</div>

    );

  }
 
  // =========================================================

  // MAIN PAGE

  // =========================================================
 
  return (
<div className="critical-page">
 
      {/* =====================================================

          HEADER

      ===================================================== */}
 
      <div className="critical-header">
 
        <div className="critical-header-content">
 
          <div className="critical-label">
<BrainCircuit size={16} />

            AI PRIORITY ANALYSIS
</div>
 
          <h1>

            Critical Maintenance Requests
</h1>
 
          <p>

            High-risk maintenance activities

            identified by the RailSync AI

            priority engine.
</p>
 
        </div>
 
        <button

          className="critical-refresh-button"

          onClick={handleRefresh}

          disabled={refreshing}
>
<RefreshCw

            size={17}

            className={

              refreshing ? "rotating" : ""

            }

          />
 
          {refreshing

            ? "Analyzing..."

            : "Refresh Analysis"}
</button>
 
      </div>
 
 
      {/* =====================================================

          SUMMARY CARDS

      ===================================================== */}
 
      <div className="critical-summary">
 
        {/* CRITICAL */}
 
        <div className="critical-summary-card">
 
          <div className="critical-summary-icon red">
<AlertTriangle size={22} />
</div>
 
          <div className="critical-summary-content">
 
            <span>

              Critical Requests
</span>
 
            <strong>

              {data.length}
</strong>
 
            <small>

              Require immediate attention
</small>
 
          </div>
 
        </div>
 
 
        {/* IMMEDIATE */}
 
        <div className="critical-summary-card">
 
          <div className="critical-summary-icon orange">
<Clock3 size={22} />
</div>
 
          <div className="critical-summary-content">
 
            <span>

              Immediate Attention
</span>
 
            <strong>

              {data.length}
</strong>
 
            <small>

              Highest-risk maintenance
</small>
 
          </div>
 
        </div>
 
 
        {/* AI ENGINE */}
 
        <div className="critical-summary-card">
 
          <div className="critical-summary-icon purple">
<Activity size={22} />
</div>
 
          <div className="critical-summary-content">
 
            <span>

              AI Priority Engine
</span>
 
            <strong className="active-text">

              Active
</strong>
 
            <small>

              Automated risk analysis
</small>
 
          </div>
 
        </div>
 
      </div>
 
 
      {/* =====================================================

          CRITICAL REQUEST TABLE

      ===================================================== */}
 
      <div className="critical-panel">
 
        <div className="critical-panel-header">
 
          <div className="critical-panel-title">
 
            <div className="critical-panel-icon">
<Zap size={19} />
</div>
 
            <div>
<h2>

                Critical Request Analysis
</h2>
 
              <p>

                Requests ranked by their

                calculated priority score.
</p>
</div>
 
          </div>
 
          <div className="critical-ai-badge">
<BrainCircuit size={14} />

            AI RANKED
</div>
 
        </div>
 
 
        {/* =================================================

            EMPTY STATE

        ================================================= */}
 
        {data.length === 0 ? (
 
          <div className="critical-empty">
 
            <div className="critical-empty-icon">
<ShieldAlert size={32} />
</div>
 
            <h3>

              No Critical Requests
</h3>
 
            <p>

              RailSync AI has not identified

              any critical maintenance requests.
</p>
 
          </div>
 
        ) : (
 
          /* =================================================

             TABLE

          ================================================= */
 
          <div className="critical-table-wrapper">
 
            <table className="critical-table">
 
              <thead>
<tr>
 
                  <th>REQUEST</th>
 
                  <th>SECTION</th>
 
                  <th>ASSET</th>
 
                  <th>SEVERITY</th>
 
                  <th>URGENCY</th>
 
                  <th>PRIORITY SCORE</th>
 
                  <th>STATUS</th>
 
                </tr>
</thead>
 
 
              <tbody>
 
                {data.map((item) => (
 
                  <tr

                    key={item.request_id}
>
 
                    {/* REQUEST */}
 
                    <td>
 
                      <div className="request-id">

                        #{item.request_id}
</div>
 
                    </td>
 
 
                    {/* SECTION */}
 
                    <td>
 
                      <span className="section-name">

                        Section{" "}

                        {item.section_id}
</span>
 
                    </td>
 
 
                    {/* ASSET */}
 
                    <td>
 
                      <div className="asset-cell">
 
                        <div className="asset-icon">
<Activity size={15} />
</div>
 
                        <span>

                          {item.asset_type ||

                            "Maintenance"}
</span>
 
                      </div>
 
                    </td>
 
 
                    {/* SEVERITY */}
 
                    <td>
 
                      <span className="severity-value">
<span className="severity-dot" />

                        {item.severity}/5
</span>
 
                    </td>
 
 
                    {/* URGENCY */}
 
                    <td>
 
                      <div className="urgency-cell">
 
                        <span>

                          {item.urgency_score}
</span>
 
                        <div className="urgency-bar">
<div

                            className="urgency-fill"

                            style={{

                              width: `${Math.min(

                                Number(

                                  item.urgency_score

                                ) || 0,

                                100

                              )}%`,

                            }}

                          />
</div>
 
                      </div>
 
                    </td>
 
 
                    {/* PRIORITY */}
 
                    <td>
 
                      <strong className="priority-score">

                        {item.priority_score}
</strong>
 
                    </td>
 
 
                    {/* STATUS */}
 
                    <td>
 
                      <span className="critical-status">
<span className="status-dot" />

                        CRITICAL
</span>
 
                    </td>
 
                  </tr>
 
                ))}
 
              </tbody>
 
            </table>
 
          </div>
 
        )}
 
      </div>
 
 
      {/* =====================================================

          AI EXPLANATION

      ===================================================== */}
 
      <div className="critical-ai-info">
 
        <div className="critical-ai-info-icon">
<BrainCircuit size={25} />
</div>
 
        <div className="critical-ai-info-content">
 
          <div className="critical-ai-info-title">
 
            <h3>

              How RailSync Identifies

              Critical Requests
</h3>
 
            <span>

              PRIORITY ENGINE
</span>
 
          </div>
 
          <p>

            The AI priority engine evaluates

            defect severity, asset condition,

            maintenance urgency and unresolved

            status to calculate a priority score.

            Requests with the highest risk are

            automatically classified as
<strong> CRITICAL</strong>.
</p>
 
        </div>
 
      </div>
 
    </div>

  );

}
 
export default Critical;
 