
import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ShieldAlert,
  ClipboardCheck,
  Search,
  CheckCircle2,
  Clock,
  Lock,
} from "lucide-react";

const NC_KEY = "ppap-nonconformances";
const EVENT_KEY = "ppap-event-log";

function readStorage(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
}

function Nonconformance() {
  const [records, setRecords] = useState(() =>
    readStorage(NC_KEY)
  );

  const [selectedId, setSelectedId] = useState(
    records[0]?.id || ""
  );

  const [form, setForm] = useState({
    containment: "",
    rootCause: "",
    whyAnalysis: "",
    correctiveAction: "",
    responsible: "",
    verification: "",
    verificationResult: "",
  });

  const selected = records.find(
    (item) => item.id === selectedId
  );

  useEffect(() => {
    localStorage.setItem(NC_KEY, JSON.stringify(records));
  }, [records]);

  useEffect(() => {
    if (!selected) return;

    setForm({
      containment: selected.containment || "",
      rootCause: selected.rootCause || "",
      whyAnalysis: selected.whyAnalysis || "",
      correctiveAction: selected.correctiveAction || "",
      responsible: selected.responsible || "",
      verification: selected.verification || "",
      verificationResult: selected.verificationResult || "",
    });
  }, [selectedId]);

  function addEvent(nc, activity, result = "") {
    const events = readStorage(EVENT_KEY);

    events.push({
      id: crypto.randomUUID(),
      caseId: nc.lotId || nc.lotNo || nc.id,
      nonconformanceId: nc.id,
      lotNo: nc.lotNo || "",
      process: nc.process || "",
      activity,
      timestamp: new Date().toISOString(),
      user: "Engineer",
      result,
    });

    localStorage.setItem(EVENT_KEY, JSON.stringify(events));
  }

  function updateNC(activity, updates, result = "") {
    if (!selected) return;

    const updated = {
      ...selected,
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    setRecords((prev) =>
      prev.map((item) =>
        item.id === selected.id ? updated : item
      )
    );

    addEvent(updated, activity, result);
  }

  function applyHold() {
    updateNC(
      "Production Hold Applied",
      { holdStatus: "On Hold" },
      "On Hold"
    );
  }

  function saveContainment() {
    if (!form.containment.trim()) {
      alert("Please enter containment action.");
      return;
    }

    updateNC(
      "Containment Action Recorded",
      {
        containment: form.containment,
        status: "Containment",
      },
      "Recorded"
    );
  }

  function saveRootCause() {
    if (
      !form.whyAnalysis.trim() ||
      !form.rootCause.trim()
    ) {
      alert("Please complete Why-Why Analysis and Root Cause.");
      return;
    }

    updateNC(
      "Root Cause Identified",
      {
        whyAnalysis: form.whyAnalysis,
        rootCause: form.rootCause,
        status: "Root Cause Identified",
      },
      "Recorded"
    );
  }

  function saveCorrectiveAction() {
    if (
      !form.correctiveAction.trim() ||
      !form.responsible.trim()
    ) {
      alert("Please enter corrective action and responsible person.");
      return;
    }

    updateNC(
      "Corrective Action Assigned",
      {
        correctiveAction: form.correctiveAction,
        responsible: form.responsible,
        status: "Action Assigned",
      },
      "Recorded"
    );
  }

  function saveVerification() {
    if (
      !form.verification.trim() ||
      !form.verificationResult
    ) {
      alert("Please complete verification details and result.");
      return;
    }

    const passed = form.verificationResult === "Pass";

    updateNC(
      passed
        ? "Re-inspection Passed"
        : "Re-inspection Failed",
      {
        verification: form.verification,
        verificationResult: form.verificationResult,
        status: passed ? "Verified" : "Action Required",
      },
      form.verificationResult
    );
  }

  function closeNC() {
    if (
      selected?.verificationResult !== "Pass" ||
      !selected?.verification
    ) {
      alert("NC can only be closed after successful verification.");
      return;
    }

    updateNC(
      "Nonconformance Closed",
      {
        status: "Closed",
        closedAt: new Date().toISOString(),
      },
      "Closed"
    );
  }

  function updateField(field, value) {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  if (!records.length) {
    return (
      <div className="page-content">
        <div className="page-heading">
          <div>
            <h1>Nonconformance & Reaction</h1>
            <p>Manage quality issues and corrective actions.</p>
          </div>
        </div>

        <div className="empty-inspection">
          <AlertTriangle size={36} />
          <h3>No Nonconformance Records</h3>
          <p>
            Complete a Daily Inspection with a failed result
            to generate a Nonconformance record.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <h1>Nonconformance & Reaction</h1>
          <p>
            Containment, root cause analysis and corrective
            action management.
          </p>
        </div>
        <div className="nc-summary">
          <span>{records.filter(x => x.status !== "Closed").length} Open NC</span>
        </div>
      </div>

      <div className="nc-layout">
        <section className="nc-list-panel">
          <h3>Nonconformance List</h3>

          {records.map((item) => (
            <button
              key={item.id}
              className={
                selectedId === item.id
                  ? "nc-list-item selected"
                  : "nc-list-item"
              }
              onClick={() => setSelectedId(item.id)}
            >
              <div className="nc-list-top">
                <strong>{item.lotNo || "Unknown Lot"}</strong>
                <span className={
                  item.status === "Closed"
                    ? "nc-status closed"
                    : "nc-status open"
                }>
                  {item.status || "Open"}
                </span>
              </div>
              <span>{item.process} · {item.partNo}</span>
              <small>{item.characteristic}</small>
            </button>
          ))}
        </section>

        {selected && (
          <section className="nc-detail">
            <div className="nc-problem">
              <div className="nc-problem-icon">
                <AlertTriangle size={22} />
              </div>
              <div>
                <span>NONCONFORMANCE DETECTED</span>
                <h2>{selected.characteristic}</h2>
                <p>
                  {selected.process} / {selected.partNo} / {selected.lotNo}
                </p>
              </div>
            </div>

            <div className="nc-facts">
              <div>
                <small>Specification</small>
                <strong>{selected.specification || "-"}</strong>
              </div>
              <div>
                <small>Actual Value</small>
                <strong className="nc-fail">
                  {selected.actualValue || "-"}
                </strong>
              </div>
              <div>
                <small>Inspection Comment</small>
                <strong>{selected.comment || "-"}</strong>
              </div>
            </div>

            <div className="nc-section">
              <h3><ShieldAlert size={18} /> 1. Containment Action</h3>
              <p className="nc-hint">
                Prevent defective products from moving to the next process or customer.
              </p>

              <div className="nc-hold-row">
                <span>
                  Production / Lot Hold:
                  <strong>
                    {" "}{selected.holdStatus || "Not Applied"}
                  </strong>
                </span>
                <button
                  className="danger-button"
                  onClick={applyHold}
                  disabled={
                    selected.holdStatus === "On Hold" ||
                    selected.status === "Closed"
                  }
                >
                  <Lock size={15} /> Apply Hold
                </button>
              </div>

              <label>Containment Details</label>
              <textarea
                value={form.containment}
                onChange={(e) =>
                  updateField("containment", e.target.value)
                }
                placeholder="Example: Segregate affected lot, inspect WIP and finished goods..."
                rows={3}
              />
              <button
                className="primary-button"
                onClick={saveContainment}
                disabled={selected.status === "Closed"}
              >
                Save Containment
              </button>
            </div>

            <div className="nc-section">
              <h3><Search size={18} /> 2. Root Cause Analysis</h3>

              <label>Why-Why Analysis</label>
              <textarea
                value={form.whyAnalysis}
                onChange={(e) =>
                  updateField("whyAnalysis", e.target.value)
                }
                placeholder="Why did the defect occur? Record the investigation step by step..."
                rows={4}
              />

              <label>Identified Root Cause</label>
              <textarea
                value={form.rootCause}
                onChange={(e) =>
                  updateField("rootCause", e.target.value)
                }
                placeholder="Describe the verified root cause..."
                rows={2}
              />

              <button
                className="primary-button"
                onClick={saveRootCause}
                disabled={selected.status === "Closed"}
              >
                Save Root Cause
              </button>
            </div>

            <div className="nc-section">
              <h3><ClipboardCheck size={18} /> 3. Corrective Action</h3>

              <label>Corrective Action</label>
              <textarea
                value={form.correctiveAction}
                onChange={(e) =>
                  updateField("correctiveAction", e.target.value)
                }
                placeholder="Describe the action to eliminate the root cause..."
                rows={3}
              />

              <label>Responsible Person</label>
              <input
                value={form.responsible}
                onChange={(e) =>
                  updateField("responsible", e.target.value)
                }
                placeholder="Enter responsible person or department"
              />

              <button
                className="primary-button"
                onClick={saveCorrectiveAction}
                disabled={selected.status === "Closed"}
              >
                Save Corrective Action
              </button>
            </div>

            <div className="nc-section">
              <h3><CheckCircle2 size={18} /> 4. Verification</h3>

              <label>Verification Details</label>
              <textarea
                value={form.verification}
                onChange={(e) =>
                  updateField("verification", e.target.value)
                }
                placeholder="Describe how the corrective action was verified..."
                rows={3}
              />

              <label>Verification Result</label>
              <select
                value={form.verificationResult}
                onChange={(e) =>
                  updateField("verificationResult", e.target.value)
                }
              >
                <option value="">Select Result</option>
                <option value="Pass">Pass</option>
                <option value="Fail">Fail</option>
              </select>

              <button
                className="primary-button"
                onClick={saveVerification}
                disabled={selected.status === "Closed"}
              >
                Save Verification
              </button>
            </div>

            <div className="nc-close">
              <div>
                <h3>5. Close Nonconformance</h3>
                <p>
                  NC can only be closed after successful verification.
                </p>
              </div>
              <button
                className="close-button"
                onClick={closeNC}
                disabled={
                  selected.status === "Closed" ||
                  selected.verificationResult !== "Pass"
                }
              >
                <CheckCircle2 size={16} />
                {selected.status === "Closed" ? "Closed" : "Close NC"}
              </button>
            </div>

            {selected.status === "Closed" && (
              <div className="nc-closed-message">
                <CheckCircle2 size={18} />
                This Nonconformance has been closed.
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}

export default Nonconformance;
