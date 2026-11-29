
import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Factory,
  ClipboardList,
  CalendarDays,
  Package,
} from "lucide-react";

const PLAN_KEY = "ppap-control-plans";
const LOT_KEY = "ppap-production-lots";

function readStorage(key, fallback) {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    return data ?? fallback;
  } catch {
    return fallback;
  }
}

function getToday() {
  const date = new Date();
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 10);
}

function createDemoLots(plans) {
  const now = new Date().toISOString();
  const today = getToday();

  const createLot = (
    id,
    lotNo,
    process,
    partNo,
    shift,
    machine,
    productionQty,
    controls
  ) => ({
    id,
    lotNo,
    process,
    partNo,
    productionDate: today,
    shift,
    machine,
    productionQty,
    createdAt: now,
    controlPlanSnapshot: controls.map((item) => ({ ...item })),
    lotStatus: "Open",
    inspectionStatus: "Not Started",
    isDemo: true,
  });

  const paintingControls = (plans.Painting || []).filter(
    (item) => item.partNo === "DEMO-PNT-001"
  );

  const injectionControls = (plans.Injection || []).filter(
    (item) => item.partNo === "DEMO-INJ-001"
  );

  const demoLots = [];

  if (paintingControls.length > 0) {
    demoLots.push(
      createLot(
        "DEMO-LOT-PNT-001",
        "LOT-PNT-2026-001",
        "Painting",
        "DEMO-PNT-001",
        "Day",
        "Paint Line 01",
        1200,
        paintingControls
      ),
      createLot(
        "DEMO-LOT-PNT-002",
        "LOT-PNT-2026-002",
        "Painting",
        "DEMO-PNT-001",
        "Night",
        "Paint Line 02",
        950,
        paintingControls
      )
    );
  }

  if (injectionControls.length > 0) {
    demoLots.push(
      createLot(
        "DEMO-LOT-INJ-001",
        "LOT-INJ-2026-001",
        "Injection",
        "DEMO-INJ-001",
        "Day",
        "Injection Machine 01",
        2500,
        injectionControls
      ),
      createLot(
        "DEMO-LOT-INJ-002",
        "LOT-INJ-2026-002",
        "Injection",
        "DEMO-INJ-001",
        "Night",
        "Injection Machine 02",
        1800,
        injectionControls
      )
    );
  }

  return demoLots;
}

export default function Production() {
  const [plans] = useState(() =>
    readStorage(PLAN_KEY, { Painting: [], Injection: [] })
  );

  const [lots, setLots] = useState(() => {
    const savedLots = readStorage(LOT_KEY, []);

    if (Array.isArray(savedLots) && savedLots.length > 0) {
      return savedLots;
    }

    return createDemoLots(plans);
  });

  const [form, setForm] = useState({
    process: "Painting",
    partNo: "",
    lotNo: "",
    productionDate: getToday(),
    shift: "Day",
    machine: "",
    productionQty: "",
  });

  const [message, setMessage] = useState("");

  useEffect(() => {
    localStorage.setItem(LOT_KEY, JSON.stringify(lots));
  }, [lots]);

  const availableParts = useMemo(() => {
    const items = plans[form.process] || [];
    return [...new Set(items.map((item) => item.partNo).filter(Boolean))];
  }, [plans, form.process]);

  const selectedControls = (plans[form.process] || []).filter(
    (item) => item.partNo === form.partNo
  );

  const totalQuantity = lots.reduce(
    (sum, lot) => sum + Number(lot.productionQty || 0),
    0
  );

  function updateField(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
      ...(field === "process" ? { partNo: "" } : {}),
    }));
    setMessage("");
  }

  function createLot(event) {
    event.preventDefault();

    if (lots.some((lot) => lot.lotNo === form.lotNo.trim())) {
      setMessage("This Lot Number already exists.");
      return;
    }

    if (selectedControls.length === 0) {
      setMessage("No Control Plan items found for this Part Number.");
      return;
    }

    const newLot = {
      id: crypto.randomUUID(),
      ...form,
      lotNo: form.lotNo.trim(),
      productionQty: Number(form.productionQty),
      createdAt: new Date().toISOString(),
      controlPlanSnapshot: selectedControls.map((item) => ({ ...item })),
      lotStatus: "Open",
      inspectionStatus: "Not Started",
      isDemo: false,
    };

    setLots((previous) => [newLot, ...previous]);

    setMessage(`Lot ${newLot.lotNo} created successfully.`);

    setForm((previous) => ({
      ...previous,
      lotNo: "",
      productionQty: "",
      machine: "",
    }));
  }

  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <div className="eyebrow">PRODUCTION CONTROL</div>
          <h1>Production Lot Management</h1>
          <p>
            Create production lots and link them with their Control Plan.
          </p>
        </div>
      </div>

      <div className="summary-grid">
        <div className="summary-card">
          <span>Total Production Lots</span>
          <strong>{lots.length}</strong>
          <small>Registered production batches</small>
        </div>

        <div className="summary-card">
          <span>Total Production Quantity</span>
          <strong>{totalQuantity.toLocaleString()}</strong>
          <small>Pieces across all lots</small>
        </div>

        <div className="summary-card">
          <span>Pending Inspection</span>
          <strong>
            {lots.filter(
              (lot) => lot.inspectionStatus === "Not Started"
            ).length}
          </strong>
          <small>Lots awaiting inspection</small>
        </div>
      </div>

      <div className="info-strip">
        <Factory size={19} />
        <div>
          <strong>Production-to-Control Plan linkage</strong>
          <span>
            Each Lot stores a snapshot of its Control Plan items for
            traceability. Demo records are illustrative data for system
            demonstration.
          </span>
        </div>
      </div>

      <form className="form-card" onSubmit={createLot}>
        <div className="form-title">
          <h2>Create Production Lot</h2>
          <span>NEW LOT</span>
        </div>

        <div className="form-grid">
          <label>
            Process *
            <select
              required
              value={form.process}
              onChange={(e) => updateField("process", e.target.value)}
            >
              <option value="Painting">Painting</option>
              <option value="Injection">Injection Molding</option>
            </select>
          </label>

          <label>
            Part Number *
            <select
              required
              value={form.partNo}
              onChange={(e) => updateField("partNo", e.target.value)}
            >
              <option value="">Select Part Number</option>
              {availableParts.map((part) => (
                <option key={part} value={part}>
                  {part}
                </option>
              ))}
            </select>
          </label>

          <label>
            Lot Number *
            <input
              required
              value={form.lotNo}
              onChange={(e) => updateField("lotNo", e.target.value)}
              placeholder="e.g. LOT-2026-003"
            />
          </label>

          <label>
            Production Date *
            <input
              required
              type="date"
              value={form.productionDate}
              onChange={(e) => updateField("productionDate", e.target.value)}
            />
          </label>

          <label>
            Shift *
            <select
              value={form.shift}
              onChange={(e) => updateField("shift", e.target.value)}
            >
              <option value="Day">Day Shift</option>
              <option value="Night">Night Shift</option>
            </select>
          </label>

          <label>
            Machine / Line *
            <input
              required
              value={form.machine}
              onChange={(e) => updateField("machine", e.target.value)}
              placeholder="e.g. Paint Line 01"
            />
          </label>

          <label>
            Production Quantity *
            <input
              required
              type="number"
              min="1"
              value={form.productionQty}
              onChange={(e) => updateField("productionQty", e.target.value)}
              placeholder="Enter planned quantity"
            />
          </label>
        </div>

        <div className="linked-plan">
          <div className="linked-plan-heading">
            <ClipboardList size={18} />
            <strong>Linked Control Plan</strong>
          </div>

          {form.partNo ? (
            <>
              <p>
                <strong>{selectedControls.length}</strong> control item(s)
                found for Part Number <strong>{form.partNo}</strong>.
              </p>

              {selectedControls.length > 0 && (
                <ul>
                  {selectedControls.map((item) => (
                    <li key={item.id}>
                      {item.characteristic}
                      <span>{item.status}</span>
                    </li>
                  ))}
                </ul>
              )}
            </>
          ) : (
            <p>Select a Part Number to load its Control Plan items.</p>
          )}
        </div>

        {message && (
          <p className="form-message" role="status">
            {message}
          </p>
        )}

        <div className="form-actions">
          <button type="submit" className="primary-button">
            <Plus size={16} />
            Create Production Lot
          </button>
        </div>
      </form>

      <div className="section-heading">
        <div>
          <h2>Production Lot Records</h2>
          <span>{lots.length} lot(s) registered</span>
        </div>
      </div>

      <div className="table-card">
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Lot Number</th>
                <th>Process</th>
                <th>Part Number</th>
                <th>Production Date</th>
                <th>Shift</th>
                <th>Machine / Line</th>
                <th>Quantity</th>
                <th>Control Items</th>
                <th>Inspection</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {lots.length === 0 ? (
                <tr>
                  <td colSpan="10" className="empty-state">
                    No production lots registered. Check that Control Plan
                    demo data has been loaded.
                  </td>
                </tr>
              ) : (
                lots.map((lot) => (
                  <tr key={lot.id}>
                    <td className="part-number">{lot.lotNo}</td>
                    <td>
                      {lot.process === "Injection"
                        ? "Injection Molding"
                        : lot.process}
                    </td>
                    <td>{lot.partNo}</td>
                    <td>{lot.productionDate}</td>
                    <td>{lot.shift}</td>
                    <td>{lot.machine}</td>
                    <td>{Number(lot.productionQty || 0).toLocaleString()}</td>
                    <td>
                      {lot.controlPlanSnapshot?.length || 0}
                    </td>
                    <td>{lot.inspectionStatus || "Not Started"}</td>
                    <td>
                      <span className="status-pending">
                        {lot.lotStatus || "Open"}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className="footnote">
        Demo records are stored in this browser. Each Lot retains its own
        Control Plan snapshot for historical traceability.
      </p>
    </div>
  );
}
