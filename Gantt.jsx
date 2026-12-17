import React, { useEffect, useState } from "react";

import "./Gantt.css";
 
const API_BASE_URL =

  import.meta.env.VITE_API_URL || "http://localhost:8000";
 
function Gantt() {

  const [schedule, setSchedule] = useState([]);

  const [integratedBlocks, setIntegratedBlocks] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");
 
  // =========================================================

  // FETCH OPTIMIZED SCHEDULE

  // =========================================================
 
  useEffect(() => {

    const fetchSchedule = async () => {

      try {

        setLoading(true);

        setError("");
 
        const response = await fetch(

          `${API_BASE_URL}/ai/optimized-schedule`

        );
 
        if (!response.ok) {

          throw new Error(

            `Server returned ${response.status}`

          );

        }
 
        const data = await response.json();
 
        setSchedule(data.scheduled || []);

        setIntegratedBlocks(

          data.integrated_blocks || []

        );

      } catch (err) {

        console.error(err);
 
        setError(

          "Unable to load optimized schedule. Make sure the backend is running."

        );

      } finally {

        setLoading(false);

      }

    };
 
    fetchSchedule();

  }, []);
 
  // =========================================================

  // DATE HELPERS

  // =========================================================
 
  function getDate(value) {

    if (!value) return null;
 
    const date = new Date(value);
 
    if (Number.isNaN(date.getTime())) {

      return null;

    }
 
    return date;

  }
 
  // =========================================================

  // VALID SCHEDULE

  // =========================================================
 
  const validSchedule = schedule.filter((item) => {

    const start = getDate(item.scheduled_start);

    const end = getDate(item.scheduled_end);
 
    return (

      start &&

      end &&

      end > start

    );

  });
 
  // =========================================================

  // TIMELINE START / END

  // =========================================================
 
  let timelineStart = null;

  let timelineEnd = null;
 
  if (validSchedule.length > 0) {

    const startDates = validSchedule

      .map((item) =>

        getDate(item.scheduled_start)

      )

      .filter(Boolean);
 
    const endDates = validSchedule

      .map((item) =>

        getDate(item.scheduled_end)

      )

      .filter(Boolean);
 
    timelineStart = new Date(

      Math.min(

        ...startDates.map((date) =>

          date.getTime()

        )

      )

    );
 
    timelineEnd = new Date(

      Math.max(

        ...endDates.map((date) =>

          date.getTime()

        )

      )

    );
 
    // Add 2 hours of breathing room

    timelineStart.setHours(

      timelineStart.getHours() - 2

    );
 
    timelineEnd.setHours(

      timelineEnd.getHours() + 2

    );

  }
 
  // =========================================================

  // TOTAL TIMELINE DURATION

  // =========================================================
 
  const totalDuration =

    timelineStart && timelineEnd

      ? timelineEnd.getTime() -

        timelineStart.getTime()

      : 1;
 
  // =========================================================

  // DYNAMIC GANTT WIDTH

  //

  // Approximately 100px for every 6 hours.

  // This prevents timeline labels from overlapping.

  // =========================================================
 
  const totalHours =

    totalDuration / (1000 * 60 * 60);
 
  const calculatedGanttWidth = Math.max(

    1800,

    Math.ceil(totalHours / 6) * 100 + 220

  );
 
  // =========================================================

  // BLOCK LEFT POSITION

  // =========================================================
 
  function getLeft(start) {

    if (!timelineStart) {

      return "0%";

    }
 
    const startDate = getDate(start);
 
    if (!startDate) {

      return "0%";

    }
 
    const difference =

      startDate.getTime() -

      timelineStart.getTime();
 
    const percentage =

      (difference / totalDuration) * 100;
 
    return `${Math.max(

      0,

      Math.min(percentage, 100)

    )}%`;

  }
 
  // =========================================================

  // BLOCK WIDTH

  // =========================================================
 
  function getWidth(start, end) {

    if (!timelineStart) {

      return "10%";

    }
 
    const startDate = getDate(start);

    const endDate = getDate(end);
 
    if (!startDate || !endDate) {

      return "10%";

    }
 
    const duration =

      endDate.getTime() -

      startDate.getTime();
 
    const percentage =

      (duration / totalDuration) * 100;
 
    return `${Math.max(

      percentage,

      2

    )}%`;

  }
 
  // =========================================================

  // FULL DATE + TIME

  // =========================================================
 
  function formatDateTime(value) {

    if (!value) return "-";
 
    const date = getDate(value);
 
    if (!date) return "-";
 
    return date.toLocaleString(

      "en-IN",

      {

        day: "2-digit",

        month: "short",

        hour: "2-digit",

        minute: "2-digit",

        hour12: false,

      }

    );

  }
 
  // =========================================================

  // TIME ONLY

  // =========================================================
 
  function formatTime(value) {

    if (!value) return "-";
 
    const date = getDate(value);
 
    if (!date) return "-";
 
    return date.toLocaleTimeString(

      "en-IN",

      {

        hour: "2-digit",

        minute: "2-digit",

        hour12: false,

      }

    );

  }
 
  // =========================================================

  // DATE ONLY

  // =========================================================
 
  function formatDate(value) {

    if (!value) return "-";
 
    const date = getDate(value);
 
    if (!date) return "-";
 
    return date.toLocaleDateString(

      "en-IN",

      {

        day: "2-digit",

        month: "short",

      }

    );

  }
 
  // =========================================================

  // GROUP BY SECTION

  // =========================================================
 
  const sections = {};
 
  validSchedule.forEach((item) => {

    const sectionId = item.section_id;
 
    if (!sections[sectionId]) {

      sections[sectionId] = [];

    }
 
    sections[sectionId].push(item);

  });
 
  // =========================================================

  // FIND INTEGRATED BLOCK

  // =========================================================
 
  function getIntegratedBlock(requestId) {

    return integratedBlocks.find((block) =>

      block.request_ids?.includes(requestId)

    );

  }
 
  // =========================================================

  // CREATE TIME MARKERS

  // =========================================================
 
  const timeMarkers = [];
 
  if (timelineStart && timelineEnd) {

    const current = new Date(timelineStart);
 
    current.setMinutes(0);

    current.setSeconds(0);

    current.setMilliseconds(0);
 
    while (current <= timelineEnd) {

      timeMarkers.push(new Date(current));
 
      current.setHours(

        current.getHours() + 6

      );

    }

  }
 
  // =========================================================

  // LOADING

  // =========================================================
 
  if (loading) {

    return (
<div className="gantt-page">
 
        <div className="gantt-title-section">
 
          <p className="gantt-ai-label">

            AI VISUALIZATION
</p>
 
          <h1>

            Maintenance Gantt Chart
</h1>
 
          <p className="gantt-subtitle">

            Loading optimized maintenance schedule...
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
<div className="gantt-page">
 
        <div className="gantt-title-section">
 
          <p className="gantt-ai-label">

            AI VISUALIZATION
</p>
 
          <h1>

            Maintenance Gantt Chart
</h1>
 
          <p className="gantt-subtitle">

            Visual representation of the

            AI-optimized maintenance schedule.
</p>
 
        </div>
 
        <div className="gantt-error">

          {error}
</div>
 
      </div>

    );

  }
 
  // =========================================================

  // MAIN UI

  // =========================================================
 
  return (
<div className="gantt-page">
 
      {/* =====================================================

          HEADER

      ===================================================== */}
 
      <div className="gantt-title-section">
 
        <p className="gantt-ai-label">

          AI VISUALIZATION
</p>
 
        <h1>

          Maintenance Gantt Chart
</h1>
 
        <p className="gantt-subtitle">

          Visual representation of the AI-optimized

          maintenance schedule.
</p>
 
      </div>
 
 
      {/* =====================================================

          INTEGRATED BLOCK SUMMARY

      ===================================================== */}
 
      {integratedBlocks.length > 0 && (
 
        <div className="integrated-summary">
 
          <div className="integrated-summary-header">
 
            <div>
 
              <h2>

                Integrated Maintenance Blocks
</h2>
 
              <p>

                Multiple maintenance requests

                consolidated into common railway

                maintenance windows.
</p>
 
            </div>
 
            <div className="integrated-count">

              {integratedBlocks.length}
</div>
 
          </div>
 
 
          <div className="integrated-block-list">
 
            {integratedBlocks.map(

              (block) => (
 
                <div

                  className="integrated-block-card"

                  key={`${block.section_id}-${block.window_id}`}
>
 
                  <strong>

                    Section {block.section_id}
</strong>
 
                  <span>

                    {formatDateTime(

                      block.scheduled_start

                    )}
 
                    {" → "}
 
                    {formatDateTime(

                      block.scheduled_end

                    )}
</span>
 
                  <span>

                    Requests:{" "}

                    {block.request_ids?.join(", ") ||

                      "-"}
</span>
 
                  <span>

                    Utilization:{" "}

                    {block.utilization_percent ?? 0}%
</span>
 
                </div>
 
              )

            )}
 
          </div>
 
        </div>
 
      )}
 
 
      {/* =====================================================

          EMPTY STATE

      ===================================================== */}
 
      {validSchedule.length === 0 ? (
 
        <div className="gantt-empty">
 
          <h3>

            No Scheduled Maintenance Activities
</h3>
 
          <p>

            Run the AI optimizer to generate

            an optimized maintenance schedule.
</p>
 
        </div>
 
      ) : (
 
        /* ===================================================

           GANTT

        =================================================== */
 
        <div className="gantt-wrapper">
 
          <div className="gantt-scroll">
 
            <div

              className="gantt-container"

              style={{

                minWidth: `${calculatedGanttWidth}px`,

              }}
>
 
              {/* =================================================

                  TIMELINE HEADER

              ================================================= */}
 
              <div className="gantt-header">
 
                <div className="gantt-section-header">

                  Section
</div>
 
 
                <div className="timeline-header">
 
                  {timeMarkers.map(

                    (marker, index) => {
 
                      const markerPosition =

                        (

                          (

                            marker.getTime() -

                            timelineStart.getTime()

                          ) /

                          totalDuration

                        ) *

                        100;
 
                      const isMidnight =

                        marker.getHours() === 0;
 
                      return (
<div

                          className="time-marker"

                          key={index}

                          style={{

                            left: `${markerPosition}%`,

                          }}
>
 
                          <span

                            className={

                              isMidnight

                                ? "marker-date"

                                : "marker-time"

                            }
>
 
                            {isMidnight

                              ? formatDate(marker)

                              : formatTime(marker)}
 
                          </span>
 
                        </div>

                      );

                    }

                  )}
 
                </div>
 
              </div>
 
 
              {/* =================================================

                  SECTION ROWS

              ================================================= */}
 
              {Object.entries(sections).map(

                ([sectionId, items]) => (
 
                  <div

                    className="gantt-section"

                    key={sectionId}
>
 
                    {/* =========================================

                        SECTION INFO

                    ========================================= */}
 
                    <div className="gantt-section-info">
 
                      <strong>

                        Section {sectionId}
</strong>
 
                      <span>

                        {items.length} Request

                        {items.length !== 1

                          ? "s"

                          : ""}
</span>
 
                    </div>
 
 
                    {/* =========================================

                        TIMELINE

                    ========================================= */}
 
                    <div className="section-timeline">
 
                      {/* =======================================

                          GRID LINES

                      ======================================= */}
 
                      {timeMarkers.map(

                        (marker, index) => {
 
                          const linePosition =

                            (

                              (

                                marker.getTime() -

                                timelineStart.getTime()

                              ) /

                              totalDuration

                            ) *

                            100;
 
                          return (
<div

                              className="timeline-grid-line"

                              key={index}

                              style={{

                                left: `${linePosition}%`,

                              }}

                            />

                          );

                        }

                      )}
 
 
                      {/* =======================================

                          MAINTENANCE BLOCKS

                      ======================================= */}
 
                      {items.map((item) => {
 
                        const integratedBlock =

                          getIntegratedBlock(

                            item.request_id

                          );
 
                        const isIntegrated =

                          Boolean(

                            integratedBlock

                          );
 
                        const priority =

                          String(

                            item.priority || "LOW"

                          ).toLowerCase();
 
                        return (
 
                          <div

                            className={`maintenance-block ${priority} ${

                              isIntegrated

                                ? "integrated-maintenance"

                                : ""

                            }`}

                            key={item.request_id}
 
                            style={{

                              left: getLeft(

                                item.scheduled_start

                              ),
 
                              width: getWidth(

                                item.scheduled_start,

                                item.scheduled_end

                              ),

                            }}
 
                            title={

                              `Request #${item.request_id}\n` +

                              `Asset: ${

                                item.asset_type ||

                                "Maintenance"

                              }\n` +

                              `Priority: ${

                                item.priority ||

                                "LOW"

                              }\n` +

                              `Start: ${

                                formatDateTime(

                                  item.scheduled_start

                                )

                              }\n` +

                              `End: ${

                                formatDateTime(

                                  item.scheduled_end

                                )

                              }`

                            }
>
 
                            <strong>

                              {item.asset_type ||

                                "Maintenance"}
</strong>
 
                            <span>

                              #{item.request_id}
</span>
 
                            <span>

                              {formatTime(

                                item.scheduled_start

                              )}

                              {" – "}

                              {formatTime(

                                item.scheduled_end

                              )}
</span>
 
                            {isIntegrated && (
 
                              <small>

                                INTEGRATED
</small>
 
                            )}
 
                          </div>
 
                        );

                      })}
 
                    </div>
 
                  </div>
 
                )

              )}
 
            </div>
 
          </div>
 
        </div>
 
      )}
 
    </div>

  );

}
 
export default Gantt;
 