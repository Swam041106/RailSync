import { useEffect, useState } from "react";
 
import {

  RefreshCcw,

  BrainCircuit,

  AlertCircle,

  Clock,

  CircleAlert,

  ArrowRight,

  Wrench

} from "lucide-react";
 
function Replanning() {

  const [data, setData] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [refreshing, setRefreshing] = useState(false);
 
  const API_BASE_URL =

    import.meta.env.VITE_API_URL || "http://localhost:8000";
 
  const fetchReplanning = async () => {

    try {

      setError("");
 
      const response = await fetch(

        `${API_BASE_URL}/dashboard/replanning`

      );
 
      if (!response.ok) {

        throw new Error(

          "Unable to load replanning requests"

        );

      }
 
      const result = await response.json();
 
      if (result.error) {

        throw new Error(result.error);

      }
 
      setData(result);

    } catch (error) {

      console.error(error);

      setError(error.message);

    } finally {

      setLoading(false);

      setRefreshing(false);

    }

  };
 
  useEffect(() => {

    fetchReplanning();

  }, []);
 
  const handleRefresh = () => {

    setRefreshing(true);

    fetchReplanning();

  };
 
  if (loading) {

    return (
<div className="loading">

        🤖 RailSync AI is analysing requests that require

        replanning...
</div>

    );

  }
 
  if (error) {

    return (
<div className="error-box">
<h2>Unable to Load Replanning Requests</h2>
 
        <p>{error}</p>
 
        <button onClick={fetchReplanning}>

          Try Again
</button>
</div>

    );

  }
 
  return (
<div className="replanning-page">
 
      {/* HEADER */}
 
      <div className="replanning-header">
 
        <div>
 
          <div className="replanning-label">
<BrainCircuit size={18} />

            AI REPLANNING ENGINE
</div>
 
          <h1>

            Requires Replanning
</h1>
 
          <p>

            Maintenance requests that could not be

            assigned to a feasible maintenance window

            during the current optimization cycle.
</p>
 
        </div>
 
        <button

          className="replanning-refresh-button"

          onClick={handleRefresh}

          disabled={refreshing}
>
<RefreshCcw

            size={18}

            className={

              refreshing ? "rotating" : ""

            }

          />
 
          {refreshing

            ? "Analysing..."

            : "Refresh Analysis"}
</button>
 
      </div>
 
 
      {/* ALERT BANNER */}
 
      {data.length > 0 && (
<div className="replanning-alert">
 
          <div className="replanning-alert-icon">
<AlertCircle size={25} />
</div>
 
          <div className="replanning-alert-content">
 
            <strong>

              {data.length} maintenance{" "}

              {data.length === 1

                ? "request requires"

                : "requests require"}{" "}

              attention
</strong>
 
            <p>

              RailSync AI could not find a feasible

              maintenance window for these requests.

              They should be reviewed during the next

              planning cycle.
</p>
 
          </div>
 
          <div className="replanning-alert-arrow">
<ArrowRight size={22} />
</div>
 
        </div>

      )}
 
 
      {/* SUMMARY */}
 
      <div className="replanning-summary">
 
        <div className="replanning-card">
 
          <div className="replanning-icon orange">
<RefreshCcw size={25} />
</div>
 
          <div>
<p>Requires Replanning</p>
<h2>{data.length}</h2>
</div>
 
        </div>
 
 
        <div className="replanning-card">
 
          <div className="replanning-icon red">
<AlertCircle size={25} />
</div>
 
          <div>
<p>No Feasible Window</p>
<h2>{data.length}</h2>
</div>
 
        </div>
 
 
        <div className="replanning-card">
 
          <div className="replanning-icon purple">
<BrainCircuit size={25} />
</div>
 
          <div>
<p>AI Engine</p>
<h2 className="active-text">

              Active
</h2>
</div>
 
        </div>
 
      </div>
 
 
      {/* REQUESTS */}
 
      <div className="replanning-panel">
 
        <div className="replanning-panel-header">
 
          <div>
 
            <h2>
<Wrench size={21} />

              Requests Requiring Attention
</h2>
 
            <p>

              Review the requests that could not be

              accommodated in the current maintenance

              plan.
</p>
 
          </div>
 
          <div className="replanning-ai-badge">
<BrainCircuit size={15} />

            AI Analysis
</div>
 
        </div>
 
 
        {data.length === 0 ? (
 
          /* EMPTY STATE */
 
          <div className="replanning-empty">
 
            <div className="replanning-empty-icon">
<CircleAlert size={42} />
</div>
 
            <h3>

              No Replanning Required
</h3>
 
            <p>

              All maintenance requests have been

              successfully assigned to feasible

              maintenance windows.
</p>
 
          </div>
 
        ) : (
 
          /* REQUEST CARDS */
 
          <div className="replanning-list">
 
            {data.map((item) => (
 
              <div

                className="replanning-request"

                key={item.request_id}
>
 
                {/* TOP */}
 
                <div className="request-top">
 
                  <div className="request-id">
 
                    <div className="request-warning">
<AlertCircle size={20} />
</div>
 
                    <div>
 
                      <span>

                        MAINTENANCE REQUEST
</span>
 
                      <h3>

                        #{item.request_id}
</h3>
 
                    </div>
 
                  </div>
 
 
                  <div className="request-priority">
 
                    <span

                      className={`priority-badge ${

                        item.priority?.toLowerCase()

                      }`}
>

                      {item.priority}
</span>
 
                    <strong>

                      {item.priority_score}
</strong>
 
                  </div>
 
                </div>
 
 
                {/* DETAILS */}
 
                <div className="request-details">
 
                  <div className="request-detail">
 
                    <span>

                      SECTION
</span>
 
                    <strong>

                      Section {item.section_id}
</strong>
 
                  </div>
 
 
                  <div className="request-detail">
 
                    <span>

                      ASSET
</span>
 
                    <strong>

                      {item.asset_type}
</strong>
 
                  </div>
 
 
                  <div className="request-detail">
 
                    <span>

                      DURATION
</span>
 
                    <strong className="duration-value">
<Clock size={15} />

                      {item.duration_mins} min
</strong>
 
                  </div>
 
 
                  <div className="request-detail">
 
                    <span>

                      PRIORITY SCORE
</span>
 
                    <strong>

                      {item.priority_score}/100
</strong>
 
                  </div>
 
                </div>
 
 
                {/* REASON */}
 
                <div className="request-reason">
 
                  <AlertCircle size={18} />
 
                  <div>
 
                    <span>

                      WHY IT WAS NOT SCHEDULED
</span>
 
                    <strong>

                      {item.reason ||

                        "No feasible available maintenance window"}
</strong>
 
                  </div>
 
                </div>
 
              </div>
 
            ))}
 
          </div>
 
        )}
 
      </div>
 
 
      {/* AI EXPLANATION */}
 
      <div className="replanning-ai-info">
 
        <div className="replanning-info-icon">
<BrainCircuit size={28} />
</div>
 
        <div>
 
          <h3>

            How RailSync AI Handles Replanning
</h3>
 
          <p>

            Requests that cannot be assigned to a

            feasible maintenance window are

            automatically flagged instead of being

            forced into an invalid schedule. They can

            be reconsidered during the next planning

            cycle when new maintenance windows become

            available.
</p>
 
        </div>
 
      </div>
 
    </div>

  );

}
 
export default Replanning;
 