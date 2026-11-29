
import { useEffect, useState } from "react";
import {
  Plus,
  Trash2,
  ClipboardCheck,
  Paintbrush,
  Factory,
  RotateCcw,
} from "lucide-react";

const STORAGE_KEY = "ppap-control-plans";
const SEEDED_KEY = "ppap-demo-seeded-v1";

const emptyForm = {
  partNo: "",
  characteristic: "",
  specification: "",
  measurementMethod: "",
  frequency: "",
  sampleSize: "",
  reactionPlan: "",
};

function createDemoPlans() {
  const now = new Date().toISOString();

  const createItem = (id, partNo, characteristic, specification,
    measurementMethod, frequency, sampleSize, reactionPlan) => ({
    id,
    partNo,
    characteristic,
    specification,
    measurementMethod,
    frequency,
    sampleSize,
    reactionPlan,
    status: "Demo Data",
    createdAt: now,
  });

  return {
    Painting: [
      createItem(
        "PNT-001", "DEMO-PNT-001", "Paint Film Thickness",
        "60-80 µm", "Digital Film Thickness Gauge",
        "1 time per shift", "5 pcs",
        "Stop painting process, segregate affected lot, adjust coating parameters and re-inspect."
      ),
      createItem(
        "PNT-002", "DEMO-PNT-001", "Oven Temperature",
        "160-180 °C", "Calibrated Temperature Logger",
        "Every batch", "1 batch",
        "Hold affected batch, check oven condition, correct temperature and verify before release."
      ),
      createItem(
        "PNT-003", "DEMO-PNT-001", "Paint Viscosity",
        "18-22 sec", "Ford Cup No.4",
        "Start and end of shift", "1 sample",
        "Stop paint preparation, adjust viscosity and confirm the result before production."
      ),
      createItem(
        "PNT-004", "DEMO-PNT-001", "Surface Appearance",
        "No runs, sagging, blister or contamination",
        "Visual Inspection", "100% inspection", "All parts",
        "Segregate defective parts, identify the defect source and obtain quality approval."
      ),
      createItem(
        "PNT-005", "DEMO-PNT-001", "Paint Adhesion",
        "Class 0-1", "Cross-cut Adhesion Test",
        "Once per lot", "3 pcs",
        "Hold lot, investigate surface preparation and coating conditions, then repeat adhesion test."
      ),
      createItem(
        "PNT-006", "DEMO-PNT-001", "Curing Condition",
        "160-180 °C / 20-30 min",
        "Temperature Logger and Timer",
        "Every batch", "1 batch",
        "Hold batch, verify oven profile and curing time, then request quality verification."
      ),
    ],

    Injection: [
      createItem(
        "INJ-001", "DEMO-INJ-001", "Melt Temperature",
        "220-240 °C", "Machine Temperature Display",
        "Start and every 2 hours", "1 reading",
        "Stop machine if out of range, check heater and material condition, then verify settings."
      ),
      createItem(
        "INJ-002", "DEMO-INJ-001", "Mold Temperature",
        "40-60 °C", "Mold Temperature Controller",
        "Start and every 2 hours", "1 reading",
        "Check cooling system and mold temperature, hold affected production and verify."
      ),
      createItem(
        "INJ-003", "DEMO-INJ-001", "Injection Pressure",
        "70-90 MPa", "Machine Process Monitor",
        "Every 2 hours", "1 reading",
        "Stop and check machine parameters, investigate process deviation and obtain approval."
      ),
      createItem(
        "INJ-004", "DEMO-INJ-001", "Cycle Time",
        "35-45 sec", "Machine Cycle Time Display",
        "Every 2 hours", "3 cycles",
        "Check machine condition and process settings, correct abnormal cycle time and verify."
      ),
      createItem(
        "INJ-005", "DEMO-INJ-001", "Part Weight",
        "120-124 g", "Digital Weighing Scale",
        "Start and every 2 hours", "5 pcs",
        "Segregate affected lot, check material and injection parameters, then re-check part weight."
      ),
      createItem(
        "INJ-006", "DEMO-INJ-001", "Part Appearance",
        "No flash, short shot, crack or burn mark",
        "Visual Inspection", "100% inspection", "All parts",
        "Separate NG parts, identify defect cause, adjust process and confirm first-off quality."
      ),
    ],
  };
}

function loadInitialPlans() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    const alreadySeeded = localStorage.getItem(SEEDED_KEY) === "true";

    if (stored) {
      const parsed = JSON.parse(stored);

      if (alreadySeeded) {
        return {
          Painting: Array.isArray(parsed.Painting) ? parsed.Painting : [],
          Injection: Array.isArray(parsed.Injection) ? parsed.Injection : [],
        };
      }

      const hasExistingData =
        (Array.isArray(parsed.Painting) && parsed.Painting.length > 0) ||
        (Array.isArray(parsed.Injection) && parsed.Injection.length > 0);

      localStorage.setItem(SEEDED_KEY, "true");

      if (hasExistingData) {
        return {
          Painting: Array.isArray(parsed.Painting) ? parsed.Painting : [],
          Injection: Array.isArray(parsed.Injection) ? parsed.Injection : [],
        };
      }
    }

    const demoPlans = createDemoPlans();
    localStorage.setItem(SEEDED_KEY, "true");
    return demoPlans;
  } catch {
    return createDemoPlans();
  }
}

export default function ControlPlan() {
  const [process, setProcess] = useState("Painting");
  const [plans, setPlans] = useState(loadInitialPlans);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(plans));
  }, [plans]);

  const currentPlans = plans[process] || [];

  function updateField(field, value) {
    setForm((previous) => ({ ...previous, [field]: value }));
  }

  function addControlItem(event) {
    event.preventDefault();

    const newItem = {
      id: crypto.randomUUID(),
      ...form,
      status: "Pending validation",
      createdAt: new Date().toISOString(),
    };

    setPlans((previous) => ({
      ...previous,
      [process]: [...(previous[process] || []), newItem],
    }));

    setForm(emptyForm);
    setShowForm(false);
  }

  function deleteItem(id) {
    if (!window.confirm("Delete this control item?")) return;

    setPlans((previous) => ({
      ...previous,
      [process]: previous[process].filter((item) => item.id !== id),
    }));
  }

  function resetDemoData() {
    if (!window.confirm(
      "Reset both Painting and Injection Control Plans to the original demo data? Your current Control Plan entries will be replaced."
    )) return;

    const demoPlans = createDemoPlans();
    setPlans(demoPlans);
    setForm(emptyForm);
    setShowForm(false);
    localStorage.setItem(SEEDED_KEY, "true");
  }

  const totalItems =
    (plans.Painting || []).length + (plans.Injection || []).length;

  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <div className="eyebrow">QUALITY CONTROL SYSTEM</div>
          <h1>Control Plan Management</h1>
          <p>
            Manage process controls and connect them to daily production inspections.
          </p>
        </div>

        <div className="heading-actions">
          <button className="secondary-button" onClick={resetDemoData}>
            <RotateCcw size={16} />
            Reset Demo
          </button>

          <button
            className="primary-button"
            onClick={() => setShowForm(!showForm)}
          >
            <Plus size={17} />
            Add Control Item
          </button>
        </div>
      </div>

      <div className="summary-grid">
        <div className="summary-card">
          <span>Total Control Items</span>
          <strong>{totalItems}</strong>
          <small>Across all processes</small>
        </div>
        <div className="summary-card">
          <span>Painting</span>
          <strong>{(plans.Painting || []).length}</strong>
          <small>Control characteristics</small>
        </div>
        <div className="summary-card">
          <span>Injection Molding</span>
          <strong>{(plans.Injection || []).length}</strong>
          <small>Control characteristics</small>
        </div>
      </div>

      <div className="process-tabs">
        <button
          className={process === "Painting" ? "process-tab active" : "process-tab"}
          onClick={() => setProcess("Painting")}
        >
          <Paintbrush size={17} />
          Painting
        </button>

        <button
          className={process === "Injection" ? "process-tab active" : "process-tab"}
          onClick={() => setProcess("Injection")}
        >
          <Factory size={17} />
          Injection Molding
        </button>
      </div>

      <div className="info-strip">
        <ClipboardCheck size={19} />
        <div>
          <strong>Control Plan is the source of inspection requirements</strong>
          <span>
            Demo values are illustrative examples. Replace them with actual approved
            Control Plan values before using this system for production.
          </span>
        </div>
      </div>

      {showForm && (
        <form className="form-card" onSubmit={addControlItem}>
          <div className="form-title">
            <h2>Add Control Item</h2>
            <span>{process}</span>
          </div>

          <div className="form-grid">
            <label>
              Part Number *
              <input
                required
                value={form.partNo}
                onChange={(e) => updateField("partNo", e.target.value)}
                placeholder="Enter part number"
              />
            </label>

            <label>
              Control Characteristic *
              <input
                required
                value={form.characteristic}
                onChange={(e) => updateField("characteristic", e.target.value)}
                placeholder="e.g. Film thickness"
              />
            </label>

            <label>
              Specification
              <input
                value={form.specification}
                onChange={(e) => updateField("specification", e.target.value)}
                placeholder="Enter specification"
              />
            </label>

            <label>
              Measurement Method
              <input
                value={form.measurementMethod}
                onChange={(e) => updateField("measurementMethod", e.target.value)}
                placeholder="Enter measurement method"
              />
            </label>

            <label>
              Inspection Frequency
              <input
                value={form.frequency}
                onChange={(e) => updateField("frequency", e.target.value)}
                placeholder="Enter inspection frequency"
              />
            </label>

            <label>
              Sample Size
              <input
                value={form.sampleSize}
                onChange={(e) => updateField("sampleSize", e.target.value)}
                placeholder="Enter sample size"
              />
            </label>

            <label className="full-width">
              Reaction Plan
              <textarea
                value={form.reactionPlan}
                onChange={(e) => updateField("reactionPlan", e.target.value)}
                placeholder="What should happen when the result is out of specification?"
                rows="3"
              />
            </label>
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={() => setShowForm(false)}
            >
              Cancel
            </button>
            <button type="submit" className="primary-button">
              Save Control Item
            </button>
          </div>
        </form>
      )}

      <div className="section-heading">
        <div>
          <h2>{process} Control Items</h2>
          <span>{currentPlans.length} control items registered</span>
        </div>
      </div>

      <div className="table-card">
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Part No.</th>
                <th>Characteristic</th>
                <th>Specification</th>
                <th>Method</th>
                <th>Frequency</th>
                <th>Sample Size</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>

            <tbody>
              {currentPlans.length === 0 ? (
                <tr>
                  <td colSpan="8" className="empty-state">
                    No control items registered.
                  </td>
                </tr>
              ) : (
                currentPlans.map((item) => (
                  <tr key={item.id}>
                    <td className="part-number">{item.partNo}</td>
                    <td>{item.characteristic}</td>
                    <td>{item.specification || "—"}</td>
                    <td>{item.measurementMethod || "—"}</td>
                    <td>{item.frequency || "—"}</td>
                    <td>{item.sampleSize || "—"}</td>
                    <td>
                      <span
                        className={
                          item.status === "Demo Data"
                            ? "status-demo"
                            : "status-pending"
                        }
                      >
                        {item.status || "Pending validation"}
                      </span>
                    </td>
                    <td>
                      <button
                        className="icon-button"
                        onClick={() => deleteItem(item.id)}
                        title="Delete item"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className="footnote">
        Demo environment: example control values are stored in this browser.
        Engineer approval and revision control are not implemented yet.
      </p>
    </div>
  );
}
