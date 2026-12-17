import { useEffect, useState } from "react";

function AddRequest() {
  const [sections, setSections] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [assets, setAssets] = useState([]);

  const uniqueAssetTypes = [];

  assets.forEach((asset) => {
    const alreadyExists = uniqueAssetTypes.find(
      (item) =>
        item.asset_type.toLowerCase() ===
        asset.asset_type.toLowerCase()
    );

    if (!alreadyExists) {
      uniqueAssetTypes.push(asset);
    }
  });

  const [formData, setFormData] = useState({
    section_id: "",
    department_id: "",
    asset_id: "",
    severity: "",
    description: "",
    requested_start: "",
    requested_end: "",
    duration_mins: "",
    urgency_score: ""
  });

  const [message, setMessage] = useState("");

  // --------------------------------
  // FETCH DROPDOWN DATA
  // --------------------------------

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const sectionResponse = await fetch(
        "http://127.0.0.1:8000/sections"
      );

      const sectionData = await sectionResponse.json();
      setSections(sectionData);

      const departmentResponse = await fetch(
        "http://127.0.0.1:8000/departments"
      );

      const departmentData = await departmentResponse.json();
      setDepartments(departmentData);

      const assetResponse = await fetch(
        "http://127.0.0.1:8000/assets"
      );

      const assetData = await assetResponse.json();
      setAssets(assetData);
    } catch (error) {
      console.error(
        "Error loading dropdown data:",
        error
      );
    }
  };

  // --------------------------------
  // HANDLE INPUT CHANGE
  // --------------------------------

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // --------------------------------
  // SUBMIT MAINTENANCE REQUEST
  // --------------------------------

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/maintenance-request",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json"
          },

          body: JSON.stringify({
            section_id: Number(formData.section_id),

            department_id:
              Number(formData.department_id),

            asset_id:
              Number(formData.asset_id),

            severity:
              Number(formData.severity),

            description:
              formData.description,

            requested_start:
              formData.requested_start,

            requested_end:
              formData.requested_end,

            duration_mins:
              Number(formData.duration_mins),

            urgency_score:
              Number(formData.urgency_score)
          })
        }
      );

      const data = await response.json();

      if (response.ok) {
        setMessage(
          `Maintenance Request Added Successfully! Request ID: ${data.request_id}`
        );

        // RESET FORM

        setFormData({
          section_id: "",
          department_id: "",
          asset_id: "",
          severity: "",
          description: "",
          requested_start: "",
          requested_end: "",
          duration_mins: "",
          urgency_score: ""
        });
      } else {
        setMessage(
          "Error: " + JSON.stringify(data)
        );
      }
    } catch (error) {
      setMessage(
        "Backend connection error!"
      );
    }
  };

  // --------------------------------
  // UI
  // --------------------------------

  return (
    <div className="add-request-page">

      {/* PAGE HEADER */}

      <div className="add-request-header">

        <div>
          <div className="add-request-eyebrow">
            <span className="eyebrow-line"></span>
            AI-POWERED MAINTENANCE PLANNING
          </div>

          <h1>
            Add Maintenance Request
          </h1>

          <p>
            Submit a maintenance request for
            AI-powered railway block planning.
          </p>
        </div>

        <div className="request-status-badge">
          <span className="request-status-dot"></span>
          New Request
        </div>

      </div>


      {/* SUCCESS / ERROR MESSAGE */}

      {message && (
        <div
          className={
            message.startsWith("Maintenance")
              ? "request-message success-message"
              : "request-message error-message"
          }
        >
          <span className="message-icon">
            {message.startsWith("Maintenance")
              ? "✓"
              : "!"}
          </span>

          <span>{message}</span>
        </div>
      )}


      <form
        className="maintenance-form"
        onSubmit={handleSubmit}
      >

        {/* =====================================
            RAILWAY INFORMATION
        ===================================== */}

        <section className="form-section">

          <div className="form-section-header">

            <div className="section-icon blue-section-icon">
              01
            </div>

            <div>
              <h2>Railway Information</h2>

              <p>
                Specify the railway section,
                department and asset involved.
              </p>
            </div>

          </div>


          <div className="form-grid">

            {/* SECTION */}

            <div className="form-field">

              <label>
                Railway Section
                <span className="required">*</span>
              </label>

              <select
                name="section_id"
                value={formData.section_id}
                onChange={handleChange}
                required
              >

                <option value="">
                  Select Railway Section
                </option>

                {sections.map((section) => (
                  <option
                    key={section.section_id}
                    value={section.section_id}
                  >
                    {section.section_name ||
                      section.name ||
                      `Section ${section.section_id}`}
                  </option>
                ))}

              </select>

            </div>


            {/* DEPARTMENT */}

            <div className="form-field">

              <label>
                Department
                <span className="required">*</span>
              </label>

              <select
                name="department_id"
                value={formData.department_id}
                onChange={handleChange}
                required
              >

                <option value="">
                  Select Department
                </option>

                {departments.map((department) => (
                  <option
                    key={department.department_id}
                    value={department.department_id}
                  >
                    {department.department_name ||
                      department.name ||
                      `Department ${department.department_id}`}
                  </option>
                ))}

              </select>

            </div>


            {/* ASSET */}

            <div className="form-field">

              <label>
                Railway Asset
                <span className="required">*</span>
              </label>

              <select
                name="asset_id"
                value={formData.asset_id}
                onChange={handleChange}
                required
              >

                <option value="">
                  Select Asset Type
                </option>

                {uniqueAssetTypes.map((asset) => (
                  <option
                    key={asset.asset_id}
                    value={asset.asset_id}
                  >
                    {asset.asset_type}
                  </option>
                ))}

              </select>

            </div>

          </div>

        </section>


        {/* =====================================
            DEFECT INFORMATION
        ===================================== */}

        <section className="form-section">

          <div className="form-section-header">

            <div className="section-icon red-section-icon">
              02
            </div>

            <div>
              <h2>Defect Information</h2>

              <p>
                Describe the maintenance issue
                and its severity.
              </p>
            </div>

          </div>


          <div className="form-grid">

            {/* SEVERITY */}

            <div className="form-field">

              <label>
                Severity
                <span className="required">*</span>
              </label>

              <select
                name="severity"
                value={formData.severity}
                onChange={handleChange}
                required
              >

                <option value="">
                  Select Severity
                </option>

                <option value="1">
                  1 — Low
                </option>

                <option value="2">
                  2 — Moderate
                </option>

                <option value="3">
                  3 — Medium
                </option>

                <option value="4">
                  4 — High
                </option>

                <option value="5">
                  5 — Critical
                </option>

              </select>

            </div>


            {/* DESCRIPTION */}

            <div className="form-field full-width">

              <label>
                Maintenance Issue Description
                <span className="required">*</span>
              </label>

              <textarea
                name="description"
                placeholder="Describe the maintenance issue, defect, or work required..."
                value={formData.description}
                onChange={handleChange}
                rows="5"
                required
              />

              <span className="field-hint">
                Provide enough detail for the planning
                engine to understand the maintenance work.
              </span>

            </div>

          </div>

        </section>


        {/* =====================================
            MAINTENANCE TIMING
        ===================================== */}

        <section className="form-section">

          <div className="form-section-header">

            <div className="section-icon cyan-section-icon">
              03
            </div>

            <div>
              <h2>Requested Maintenance Timing</h2>

              <p>
                Define the preferred time window
                for completing the maintenance.
              </p>
            </div>

          </div>


          <div className="form-grid">

            {/* START */}

            <div className="form-field">

              <label>
                Requested Start
                <span className="required">*</span>
              </label>

              <input
                type="datetime-local"
                name="requested_start"
                value={formData.requested_start}
                onChange={handleChange}
                required
              />

            </div>


            {/* END */}

            <div className="form-field">

              <label>
                Requested End
                <span className="required">*</span>
              </label>

              <input
                type="datetime-local"
                name="requested_end"
                value={formData.requested_end}
                onChange={handleChange}
                required
              />

            </div>


            {/* DURATION */}

            <div className="form-field">

              <label>
                Duration
                <span className="required">*</span>
              </label>

              <div className="input-with-unit">

                <input
                  type="number"
                  name="duration_mins"
                  placeholder="120"
                  min="1"
                  value={formData.duration_mins}
                  onChange={handleChange}
                  required
                />

                <span>minutes</span>

              </div>

            </div>

          </div>

        </section>


        {/* =====================================
            PRIORITY
        ===================================== */}

        <section className="form-section">

          <div className="form-section-header">

            <div className="section-icon purple-section-icon">
              04
            </div>

            <div>
              <h2>Request Priority</h2>

              <p>
                Indicate how urgently this request
                needs to be considered.
              </p>
            </div>

          </div>


          <div className="priority-input-area">

            <div className="form-field">

              <label>
                Urgency Score
                <span className="required">*</span>
              </label>

              <div className="input-with-unit">

                <input
                  type="number"
                  name="urgency_score"
                  min="1"
                  max="100"
                  placeholder="80"
                  value={formData.urgency_score}
                  onChange={handleChange}
                  required
                />

                <span>/ 100</span>

              </div>

            </div>

            <div className="urgency-info">
              <strong>Priority guidance</strong>

              <p>
                Use a higher score for maintenance
                that needs to be addressed sooner.
              </p>
            </div>

          </div>

        </section>


        {/* =====================================
            SUBMIT
        ===================================== */}

        <div className="form-submit-area">

          <div className="submit-info">

            <span className="submit-ai-dot"></span>

            <div>
              <strong>Ready for AI planning</strong>

              <p>
                Your request will be evaluated by
                the RailSync priority engine and
                optimizer.
              </p>
            </div>

          </div>


          <button
            type="submit"
            className="submit-request-button"
          >
            <span>Submit Maintenance Request</span>
            <span className="submit-arrow">→</span>
          </button>

        </div>

      </form>

    </div>
  );
}

export default AddRequest;