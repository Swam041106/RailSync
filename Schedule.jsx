import { useEffect, useState } from "react";
 
import {

  CalendarDays,

  BrainCircuit,

  CheckCircle,

  AlertCircle,

  RefreshCw

} from "lucide-react";
 
const API_BASE_URL =

  import.meta.env.VITE_API_URL || "http://localhost:8000";
 
 
function Schedule() {
 
  const [data, setData] = useState(null);
 
  const [loading, setLoading] = useState(true);
 
  const [error, setError] = useState("");
 
  const [refreshing, setRefreshing] = useState(false);
 
  const [saveMessage, setSaveMessage] = useState("");
 
  const [saving, setSaving] = useState(false);
 
 
  // =========================================================

  // FETCH + SAVE OPTIMIZED SCHEDULE

  // =========================================================
 
  const fetchSchedule = async () => {
 
    try {
 
      setError("");
 
      setSaveMessage("");
 
      // -------------------------------------------------------

      // STEP 1: RUN AI OPTIMIZER

      // -------------------------------------------------------
 
      const response = await fetch(

        `${API_BASE_URL}/ai/optimized-schedule`

      );
 
 
      if (!response.ok) {
 
        throw new Error(

          "Unable to generate optimized schedule"

        );
 
      }
 
 
      const result = await response.json();
 
 
      if (result.error) {
 
        throw new Error(result.error);
 
      }
 
 
      // -------------------------------------------------------

      // STEP 2: SHOW OPTIMIZED RESULT

      // -------------------------------------------------------
 
      setData(result);
 
 
      // -------------------------------------------------------

      // STEP 3: SAVE OPTIMIZED PLAN

      // -------------------------------------------------------
 
      if (

        result.scheduled &&

        result.scheduled.length > 0

      ) {
 
        setSaving(true);
 
 
        const saveResponse = await fetch(

          `${API_BASE_URL}/ai/save-optimized-plan`,

          {

            method: "POST"

          }

        );
 
 
        if (!saveResponse.ok) {
 
          throw new Error(

            "Schedule generated but could not be saved"

          );
 
        }
 
 
        const saveResult = await saveResponse.json();
 
console.log("SAVE RESPONSE:", saveResult);
 
if (saveResult.error) {

  throw new Error(saveResult.error);

}
 
setSaveMessage(

  `✓ ${saveResult.scheduled_blocks_saved || 0} scheduled requests saved successfully.`

);
 
 
 
        setSaveMessage(

          `${saveResult.scheduled_blocks_saved || result.scheduled.length} scheduled requests saved successfully.`

        );
 
      }

      else {
 
        setSaveMessage(

          "No requests could be scheduled."

        );
 
      }
 
    }
 
    catch (error) {
 
      console.error(error);
 
      setError(error.message);
 
    }
 
    finally {
 
      setLoading(false);
 
      setRefreshing(false);
 
      setSaving(false);
 
    }
 
  };
 
 
  // =========================================================

  // INITIAL LOAD

  // =========================================================
 
  useEffect(() => {
 
    fetchSchedule();
 
  }, []);
 
 
  // =========================================================

  // REFRESH

  // =========================================================
 
  const handleRefresh = () => {
 
    setRefreshing(true);
 
    setLoading(true);
 
    fetchSchedule();
 
  };
 
 
  // =========================================================

  // LOADING

  // =========================================================
 
  if (loading && !data) {
 
    return (
 
      <div className="loading">
 
        🤖 RailSync AI is generating

        the optimized schedule...
 
      </div>
 
    );
 
  }
 
 
  // =========================================================

  // ERROR

  // =========================================================
 
  if (error) {
 
    return (
 
      <div className="error-box">
 
        <h2>

          Unable to Generate Optimized Schedule
</h2>
 
        <p>

          {error}
</p>
 
        <button

          onClick={fetchSchedule}
>

          Try Again
</button>
 
      </div>
 
    );
 
  }
 
 
  // =========================================================

  // MAIN UI

  // =========================================================
 
  return (
 
    <div className="schedule-page">
 
 
      {/* =====================================================

          HEADER

      ===================================================== */}
 
      <div className="schedule-header">
 
        <div>
 
          <div className="ai-label">
 
            <BrainCircuit size={18} />
 
            AI OPTIMIZATION ENGINE
 
          </div>
 
 
          <h1>

            Optimized Maintenance Schedule
</h1>
 
 
          <p>
 
            AI-generated maintenance block plan

            based on priority and available

            railway maintenance windows.
 
          </p>
 
        </div>
 
 
        <button

          className="refresh-button"

          onClick={handleRefresh}

          disabled={refreshing || saving}
>
 
          <RefreshCw

            size={18}

            className={

              refreshing

                ? "rotating"

                : ""

            }

          />
 
          {refreshing

            ? "Optimizing..."

            : saving

            ? "Saving Plan..."

            : "Refresh Plan"}
 
        </button>
 
      </div>
 
 
      {/* =====================================================

          SAVE MESSAGE

      ===================================================== */}
 
      {saveMessage && (
 
        <div

          style={{

            marginBottom: "20px",

            padding: "12px 16px",

            borderRadius: "10px",

            background: "#ecfdf5",

            border: "1px solid #bbf7d0",

            color: "#166534",

            fontSize: "13px",

            fontWeight: "600"

          }}
>
 
          ✓ {saveMessage}
 
        </div>
 
      )}
 
 
      {/* =====================================================

          SUMMARY CARDS

      ===================================================== */}
 
      <div className="schedule-summary">
 
 
        <div className="schedule-card">
 
          <div className="schedule-icon blue">
 
            <CalendarDays size={24} />
 
          </div>
 
 
          <div>
 
            <p>

              Requests Pending Optimization
</p>
 
            <h2>

              {data.total_requests}
</h2>
 
          </div>
 
        </div>
 
 
        <div className="schedule-card">
 
          <div className="schedule-icon green">
 
            <CheckCircle size={24} />
 
          </div>
 
 
          <div>
 
            <p>

              Successfully Scheduled
</p>
 
            <h2>

              {data.scheduled_requests}
</h2>
 
          </div>
 
        </div>
 
 
        <div className="schedule-card">
 
          <div className="schedule-icon orange">
 
            <CalendarDays size={24} />
 
          </div>
 
 
          <div>
 
            <p>

              Available Windows
</p>
 
            <h2>

              {data.available_windows}
</h2>
 
          </div>
 
        </div>
 
 
        <div className="schedule-card">
 
          <div className="schedule-icon red">
 
            <AlertCircle size={24} />
 
          </div>
 
 
          <div>
 
            <p>

              Requires Replanning
</p>
 
            <h2>

              {data.unscheduled_requests}
</h2>
 
          </div>
 
        </div>
 
      </div>
 
 
      {/* =====================================================

          SCHEDULE PANEL

      ===================================================== */}
 
      <div className="schedule-panel">
 
 
        <div className="schedule-panel-header">
 
          <div>
 
            <h2>
 
              <CalendarDays size={22} />
 
              Optimized Maintenance Blocks
 
            </h2>
 
 
            <p>
 
              Maintenance requests assigned to

              feasible railway maintenance windows.
 
            </p>
 
          </div>
 
 
          <div className="ai-badge">
 
            🤖 AI Optimized
 
          </div>
 
        </div>
 
 
        {/* =================================================

            TABLE

        ================================================= */}
 
        {data.scheduled &&

        data.scheduled.length > 0 ? (
 
          <div className="table-container">
 
            <table>
 
              <thead>
 
                <tr>
 
                  <th>

                    Request ID
</th>
 
                  <th>

                    Section
</th>
 
                  <th>

                    Asset
</th>
 
                  <th>

                    Priority
</th>
 
                  <th>

                    Start
</th>
 
                  <th>

                    End
</th>
 
                  <th>

                    Status
</th>
 
                </tr>
 
              </thead>
 
 
              <tbody>
 
                {data.scheduled.map(

                  (item) => (
 
                    <tr

                      key={item.request_id}
>
 
                      <td>

                        #{item.request_id}
</td>
 
                      <td>

                        Section{" "}

                        {item.section_id}
</td>
 
                      <td>

                        {item.asset_type ||

                          "Maintenance"}
</td>
 
                      <td>
 
                        <strong>

                          {item.priority ||

                            "-"}
</strong>
 
                      </td>
 
                      <td>

                        {item.scheduled_start}
</td>
 
                      <td>

                        {item.scheduled_end}
</td>
 
                      <td>
 
                        <span

                          style={{

                            color: "#16a34a",

                            fontWeight: "700"

                          }}
>

                          ● SCHEDULED
</span>
 
                      </td>
 
                    </tr>
 
                  )

                )}
 
              </tbody>
 
            </table>
 
          </div>
 
        ) : (
 
          <div className="empty-state">
 
            <AlertCircle size={45} />
 
            <h3>

              No Requests Scheduled
</h3>
 
            <p>

              RailSync AI could not assign

              any pending requests to the

              available maintenance windows.
</p>
 
          </div>
 
        )}
 
      </div>
 
 
      {/* =====================================================

          AI EXPLANATION

      ===================================================== */}
 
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
 
 
export default Schedule;
 