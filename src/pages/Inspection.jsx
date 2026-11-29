import { useMemo, useState } from "react";
import {
  ClipboardCheck,
  AlertTriangle,
  CheckCircle2,
  Factory,
  Save,
  RotateCcw,
} from "lucide-react";

const LOT_KEY = "ppap-production-lots";
const INSPECTION_KEY = "ppap-inspection-records";
const NC_KEY = "ppap-nonconformances";
const EVENT_KEY = "ppap-event-log";
const SEEDED_KEY = "ppap-inspection-demo-seeded-v1";

function readStorage(key, fallback = []) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function getNumericRange(specification) {
  const text = String(specification || "").replace(/,/g, "");

  const match = text.match(
    /^\s*(-?\d+(?:\.\d+)?)\s*(?:-|–|—|to)\s*(-?\d+(?:\.\d+)?)(?:\s+.*)?$/i
  );

  if (!match) return null;

  const lower = Number(match[1]);
  const upper = Number(match[2]);

  if (
    !Number.isFinite(lower) ||
    !Number.isFinite(upper) ||
    lower > upper
  ) {
    return null;
  }

  return { lower, upper };
}

function evaluateItem(item, entry) {
  const range = getNumericRange(item.specification);
  const actualValue = String(entry.actualValue || "").trim();

  if (range && actualValue !== "") {
    const actual = Number(actualValue);

    if (Number.isFinite(actual)) {
      return {
        result:
          actual >= range.lower && actual <= range.upper
            ? "Pass"
            : "Fail",
        method: "Automatic numeric range check",
      };
    }
  }

  return {
    result: entry.manualResult || "",
    method: "Inspector judgment",
  };
}

function makeDemoInspection(lot, index) {
  const timestamp = new Date(
    Date.now() - (index + 1) * 60 * 60 * 1000
  ).toISOString();

  const items = (lot.controlPlanSnapshot || []).map((item, itemIndex) => {
    const range = getNumericRange(item.specification);
    let actualValue = "";
    let manualResult = "Pass";
    let comment = "Demo inspection record";

    if (range) {
      const midpoint = (range.lower + range.upper) / 2;
      actualValue = String(Number(midpoint.toFixed(2)));

      // Demonstration only: create one out-of-range result
      // so the NC workflow can be demonstrated.
      if (
        index === 1 &&
        itemIndex === 0 &&
        lot.process === "Painting"
      ) {
        actualValue = String(Number((range.lower - 5).toFixed(2)));
        comment = "Demo: measurement outside specification";
      }

      if (
        index === 3 &&
        itemIndex === 2 &&
        lot.process === "Injection"
      ) {
        actualValue = String(Number((range.upper + 5).toFixed(2)));
        comment = "Demo: measurement outside specification";
      }
    } else {
      actualValue = "Visual check";
      manualResult = "Pass";
    }

    const entry = { actualValue, manualResult };
    const evaluation = evaluateItem(item, entry);

    return {
      controlItemId: item.id,
      characteristic: item.characteristic,
      specification: item.specification,
      frequency: item.frequency,
      sampleSize: item.sampleSize,
      actualValue,
      result: evaluation.result || "Pass",
      evaluationMethod: evaluation.method,
      comment,
    };
  });

  const failedItems = items.filter((item) => item.result === "Fail");

  return {
    id: `DEMO-INSP-${lot.id}`,
    lotId: lot.id,
    lotNo: lot.lotNo,
    process: lot.process,
    partNo: lot.partNo,
    machine: lot.machine,
    shift: lot.shift,
    inspector: index % 2 === 0 ? "Demo Inspector A" : "Demo Inspector B",
    inspectedAt: timestamp,
    controlPlanSnapshot: lot.controlPlanSnapshot || [],
    items,
    overallResult: failedItems.length > 0 ? "Fail" : "Pass",
    isDemo: true,
  };
}

function seedInspectionDemo(lots) {
  if (localStorage.getItem(SEEDED_KEY) === "true") {
    return;
  }

  const existingRecords = readStorage(INSPECTION_KEY, []);

  // Never overwrite existing inspection history.
  if (existingRecords.length > 0 || lots.length === 0) {
    return;
  }

  const eligibleLots = lots.filter(
    (lot) =>
      Array.isArray(lot.controlPlanSnapshot) &&
      lot.controlPlanSnapshot.length > 0
  );

  if (eligibleLots.length === 0) {
    return;
  }

  const demoRecords = eligibleLots.map((lot, index) =>
    makeDemoInspection(lot, index)
  );

  const demoNCs = [];

  demoRecords.forEach((record) => {
    record.items
      .filter((item) => item.result === "Fail")
      .forEach((item, index) => {
        demoNCs.push({
          id: `DEMO-NC-${record.lotId}-${index + 1}`,
          inspectionId: record.id,
          lotId: record.lotId,
          lotNo: record.lotNo,
          process: record.process,
          partNo: record.partNo,
          characteristic: item.characteristic,
          specification: item.specification,
          actualValue: item.actualValue,
          comment: item.comment,
          status: "Open",
          createdAt: record.inspectedAt,
          isDemo: true,
        });
      });
  });

  const demoEvents = [];

  demoRecords.forEach((record) => {
    demoEvents.push({
      id: `DEMO-EVENT-INSP-${record.id}`,
      caseId: record.lotNo,
      activity: "Daily Inspection Completed",
      timestamp: record.inspectedAt,
      user: record.inspector,
      result: record.overallResult,
      inspectionId: record.id,
      isDemo: true,
    });
  });

  demoNCs.forEach((nc) => {
    demoEvents.push({
      id: `DEMO-EVENT-NC-${nc.id}`,
      caseId: nc.lotNo,
      activity: "Nonconformance Created",
      timestamp: nc.createdAt,
      user: "Quality Engineer",
      result: nc.characteristic,
      nonconformanceId: nc.id,
      isDemo: true,
    });
  });

  writeStorage(INSPECTION_KEY, demoRecords);

  const existingNCs = readStorage(NC_KEY, []);
  writeStorage(NC_KEY, [...demoNCs, ...existingNCs]);

  const existingEvents = readStorage(EVENT_KEY, []);
  writeStorage(EVENT_KEY, [...demoEvents, ...existingEvents]);

  const updatedLots = lots.map((lot) => {
    const record = demoRecords.find((item) => item.lotId === lot.id);

    if (!record) return lot;

    return {
      ...lot,
      inspectionStatus:
        record.overallResult === "Fail" ? "Nonconformance" : "Inspected",
    };
  });

  writeStorage(LOT_KEY, updatedLots);
  localStorage.setItem(SEEDED_KEY, "true");
}

export default function Inspection() {
  const [lots, setLots] = useState(() => {
    const storedLots = readStorage(LOT_KEY, []);
    seedInspectionDemo(storedLots);
    return readStorage(LOT_KEY, []);
  });

  const [records, setRecords] = useState(() =>
    readStorage(INSPECTION_KEY, [])
  );

  const [selectedLotId, setSelectedLotId] = useState("");
  const [inspector, setInspector] = useState("Quality Inspector");
  const [entries, setEntries] = useState({});
  const [message, setMessage] = useState("");

  const selectedLot = lots.find((lot) => lot.id === selectedLotId);
  const controlItems = selectedLot?.controlPlanSnapshot || [];

  const completedCount = useMemo(() => {
    return controlItems.filter((item) => {
      const entry = entries[item.id] || {};
      return Boolean(evaluateItem(item, entry).result);
    }).length;
  }, [controlItems, entries]);

  const passCount = records.filter(
    (record) => record.overallResult === "Pass"
  ).length;

  const failCount = records.filter(
    (record) => record.overallResult === "Fail"
  ).length;

  const totalNC = readStorage(NC_KEY, []).length;

  function chooseLot(lotId) {
    setSelectedLotId(lotId);
    setEntries({});
    setMessage("");
  }

  function updateEntry(itemId, field, value) {
    setEntries((previous) => ({
      ...previous,
      [itemId]: {
        actualValue: "",
        manualResult: "",
        comment: "",
        ...previous[itemId],
        [field]: value,
      },
    }));
    setMessage("");
  }

  function saveInspection(event) {
    event.preventDefault();

    if (!selectedLot) {
      setMessage("Please select a Production Lot.");
      return;
    }

    if (!inspector.trim()) {
      setMessage("Please enter the inspector name.");
      return;
    }

    const missing = controlItems.filter((item) => {
      const entry = entries[item.id] || {};

      if (!String(entry.actualValue || "").trim()) return true;

      return !evaluateItem(item, entry).result;
    });

    if (missing.length > 0) {
      setMessage(
        `Complete all inspection results. ${missing.length} item(s) are incomplete.`
      );
      return;
    }

    const timestamp = new Date().toISOString();
    const inspectionId = crypto.randomUUID();

    const inspectionItems = controlItems.map((item) => {
      const entry = entries[item.id] || {};
      const evaluation = evaluateItem(item, entry);

      return {
        controlItemId: item.id,
        characteristic: item.characteristic,
        specification: item.specification,
        frequency: item.frequency,
        sampleSize: item.sampleSize,
        actualValue: String(entry.actualValue || "").trim(),
        result: evaluation.result,
        evaluationMethod: evaluation.method,
        comment: String(entry.comment || "").trim(),
      };
    });

    const failedItems = inspectionItems.filter(
      (item) => item.result === "Fail"
    );

    const newRecord = {
      id: inspectionId,
      lotId: selectedLot.id,
      lotNo: selectedLot.lotNo,
      process: selectedLot.process,
      partNo: selectedLot.partNo,
      machine: selectedLot.machine,
      shift: selectedLot.shift,
      inspector: inspector.trim(),
      inspectedAt: timestamp,
      controlPlanSnapshot: selectedLot.controlPlanSnapshot,
      items: inspectionItems,
      overallResult: failedItems.length > 0 ? "Fail" : "Pass",
      isDemo: false,
    };

    const updatedRecords = [newRecord, ...records];
    setRecords(updatedRecords);
    writeStorage(INSPECTION_KEY, updatedRecords);

    const oldNCs = readStorage(NC_KEY, []);
    const oldEvents = readStorage(EVENT_KEY, []);

    const newNCs = failedItems.map((item) => ({
      id: crypto.randomUUID(),
      inspectionId,
      lotId: selectedLot.id,
      lotNo: selectedLot.lotNo,
      process: selectedLot.process,
      partNo: selectedLot.partNo,
      characteristic: item.characteristic,
      specification: item.specification,
      actualValue: item.actualValue,
      comment: item.comment,
      status: "Open",
      createdAt: timestamp,
      isDemo: false,
    }));

    const newEvents = [
      {
        id: crypto.randomUUID(),
        caseId: selectedLot.lotNo,
        activity: "Daily Inspection Completed",
        timestamp,
        user: inspector.trim(),
        result: newRecord.overallResult,
        inspectionId,
      },
      ...newNCs.map((nc) => ({
        id: crypto.randomUUID(),
        caseId: selectedLot.lotNo,
        activity: "Nonconformance Created",
        timestamp,
        user: inspector.trim(),
        result: nc.characteristic,
        nonconformanceId: nc.id,
      })),
    ];

    writeStorage(NC_KEY, [...newNCs, ...oldNCs]);
    writeStorage(EVENT_KEY, [...newEvents, ...oldEvents]);

    const updatedLots = lots.map((lot) =>
      lot.id === selectedLot.id
        ? {
            ...lot,
            inspectionStatus:
              failedItems.length > 0 ? "Nonconformance" : "Inspected",
          }
        : lot
    );

    setLots(updatedLots);
    writeStorage(LOT_KEY, updatedLots);

    setMessage(
      failedItems.length > 0
        ? `Inspection saved. ${failedItems.length} Nonconformance item(s) created.`
        : "Inspection saved. All recorded items passed."
    );

    setEntries({});
    setSelectedLotId("");
  }

  function resetInspectionDemo() {
    const confirmed = window.confirm(
      "Reset demo inspection data? Existing inspection records will not be deleted."
    );

    if (!confirmed) return;

    // Remove only records created by this demo seed.
    const keptRecords = readStorage(INSPECTION_KEY, []).filter(
      (record) => !record.isDemo
    );

    const keptNCs = readStorage(NC_KEY, []).filter(
      (nc) => !nc.isDemo
    );

    const keptEvents = readStorage(EVENT_KEY, []).filter(
      (event) => !event.isDemo
    );

    writeStorage(INSPECTION_KEY, keptRecords);
    writeStorage(NC_KEY, keptNCs);
    writeStorage(EVENT_KEY, keptEvents);

    localStorage.removeItem(SEEDED_KEY);

    const currentLots = readStorage(LOT_KEY, []);
    const restoredLots = currentLots.map((lot) => ({
      ...lot,
      inspectionStatus: "Not Started",
    }));

    writeStorage(LOT_KEY, restoredLots);

    setLots(restoredLots);
    setRecords(keptRecords);
    setEntries({});
    setSelectedLotId("");
    setMessage("Demo inspection data has been reset. Reload the page to seed again.");
  }

  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <div className="eyebrow">IN-PROCESS QUALITY CONTROL</div>
          <h1>Daily Inspection</h1>
          <p>
            Record production inspection results against the Lot's Control
            Plan snapshot.
          </p>
        </div>

        <button
          type="button"
          className="secondary-button"
          onClick={resetInspectionDemo}
        >
          <RotateCcw size={15} />
          Reset Demo
        </button>
      </div>

      <div className="info-strip">
        <ClipboardCheck size={19} />
        <div>
          <strong>Inspection requirements come from the Production Lot</strong>
          <span>
            The system loads the Control Plan snapshot captured when the Lot
            was created. Demo values are for system demonstration only.
          </span>
        </div>
      </div>

      <div className="summary-grid">
        <div className="summary-card">
          <span>TOTAL INSPECTION</span>
          <strong>{records.length}</strong>
          <small>Inspection sessions recorded</small>
        </div>

        <div className="summary-card">
          <span>PASS SESSIONS</span>
          <strong>{passCount}</strong>
          <small>All checked items passed</small>
        </div>

        <div className="summary-card">
          <span>FAIL SESSIONS</span>
          <strong>{failCount}</strong>
          <small>{totalNC} NC record(s) in system</small>
        </div>
      </div>

      <form className="form-card" onSubmit={saveInspection}>
        <div className="form-title">
          <h2>Inspection Session</h2>
          <span>DAILY QUALITY CHECK</span>
        </div>

        <div className="form-grid">
          <label>
            Production Lot *
            <select
              required
              value={selectedLotId}
              onChange={(event) => chooseLot(event.target.value)}
            >
              <option value="">Select Production Lot</option>
              {lots.map((lot) => (
                <option key={lot.id} value={lot.id}>
                  {lot.lotNo} — {lot.partNo} ({lot.process})
                </option>
              ))}
            </select>
          </label>

          <label>
            Inspector *
            <input
              required
              value={inspector}
              onChange={(event) => setInspector(event.target.value)}
              placeholder="Inspector name"
            />
          </label>
        </div>

        {selectedLot && (
          <div className="inspection-lot-info">
            <div>
              <span>PROCESS</span>
              <strong>{selectedLot.process}</strong>
            </div>
            <div>
              <span>PART NUMBER</span>
              <strong>{selectedLot.partNo}</strong>
            </div>
            <div>
              <span>MACHINE / LINE</span>
              <strong>{selectedLot.machine || "-"}</strong>
            </div>
            <div>
              <span>SHIFT</span>
              <strong>{selectedLot.shift || "-"}</strong>
            </div>
          </div>
        )}

        {selectedLot && (
          <>
            <div className="inspection-section-heading">
              <div>
                <h2>Control Plan Inspection Items</h2>
                <span>
                  {completedCount} / {controlItems.length} items completed
                </span>
              </div>
            </div>

            {controlItems.length === 0 ? (
              <div className="empty-inspection">
                No Control Plan items are linked to this Lot.
              </div>
            ) : (
              <div className="inspection-list">
                {controlItems.map((item, index) => {
                  const entry = entries[item.id] || {
                    actualValue: "",
                    manualResult: "",
                    comment: "",
                  };

                  const range = getNumericRange(item.specification);
                  const evaluation = evaluateItem(item, entry);
                  const isAutomatic = Boolean(
                    range && String(entry.actualValue || "").trim() !== ""
                  );

                  return (
                    <div className="inspection-item" key={item.id}>
                      <div className="inspection-item-top">
                        <div>
                          <span className="inspection-number">
                            CONTROL ITEM {String(index + 1).padStart(2, "0")}
                          </span>
                          <h3>{item.characteristic}</h3>
                        </div>

                        {evaluation.result === "Pass" ? (
                          <span className="inspection-result pass">
                            <CheckCircle2 size={14} /> PASS
                          </span>
                        ) : evaluation.result === "Fail" ? (
                          <span className="inspection-result fail">
                            <AlertTriangle size={14} /> FAIL
                          </span>
                        ) : (
                          <span className="inspection-result waiting">
                            PENDING
                          </span>
                        )}
                      </div>

                      <div className="inspection-meta">
                        <span>
                          Specification:{" "}
                          <strong>{item.specification || "Not specified"}</strong>
                        </span>
                        <span>
                          Frequency:{" "}
                          <strong>{item.frequency || "Not specified"}</strong>
                        </span>
                        <span>
                          Sample Size:{" "}
                          <strong>{item.sampleSize || "Not specified"}</strong>
                        </span>
                      </div>

                      {range && (
                        <p className="auto-check-note">
                          Numeric range: {range.lower} to {range.upper}.
                          Result is calculated automatically.
                        </p>
                      )}

                      <div className="inspection-entry-grid">
                        <label>
                          Actual Result / Measurement *
                          <input
                            required
                            value={entry.actualValue}
                            onChange={(event) =>
                              updateEntry(
                                item.id,
                                "actualValue",
                                event.target.value
                              )
                            }
                            placeholder={
                              range
                                ? "Enter numeric measurement"
                                : "Enter observation"
                            }
                          />
                        </label>

                        {!isAutomatic && (
                          <label>
                            Inspection Judgment *
                            <select
                              required
                              value={entry.manualResult}
                              onChange={(event) =>
                                updateEntry(
                                  item.id,
                                  "manualResult",
                                  event.target.value
                                )
                              }
                            >
                              <option value="">Select result</option>
                              <option value="Pass">Pass</option>
                              <option value="Fail">Fail</option>
                            </select>
                          </label>
                        )}

                        <label className="inspection-comment">
                          Remarks
                          <input
                            value={entry.comment}
                            onChange={(event) =>
                              updateEntry(
                                item.id,
                                "comment",
                                event.target.value
                              )
                            }
                            placeholder="Optional comment"
                          />
                        </label>
                      </div>

                      {evaluation.result && (
                        <div className="evaluation-note">
                          Evaluation: {evaluation.method}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <div className="inspection-progress">
              <div
                className="inspection-progress-bar"
                style={{
                  width: `${
                    controlItems.length
                      ? (completedCount / controlItems.length) * 100
                      : 0
                  }%`,
                }}
              />
            </div>
          </>
        )}

        {message && (
          <p className="form-message" role="status">
            {message}
          </p>
        )}

        <div className="form-actions">
          <button
            type="submit"
            className="primary-button"
            disabled={!selectedLot || controlItems.length === 0}
          >
            <Save size={16} />
            Save Inspection
          </button>
        </div>
      </form>

      <div className="section-heading">
        <div>
          <h2>Inspection History</h2>
          <span>{records.length} inspection session(s) recorded</span>
        </div>
      </div>

      <div className="table-card">
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Inspection Time</th>
                <th>Lot Number</th>
                <th>Process</th>
                <th>Part Number</th>
                <th>Inspector</th>
                <th>Checked Items</th>
                <th>Result</th>
                <th>Source</th>
              </tr>
            </thead>

            <tbody>
              {records.length === 0 ? (
                <tr>
                  <td colSpan="8" className="empty-state">
                    No inspection records yet.
                  </td>
                </tr>
              ) : (
                records.map((record) => (
                  <tr key={record.id}>
                    <td>
                      {new Date(record.inspectedAt).toLocaleString()}
                    </td>
                    <td className="part-number">{record.lotNo}</td>
                    <td>{record.process}</td>
                    <td>{record.partNo}</td>
                    <td>{record.inspector}</td>
                    <td>{record.items?.length || 0}</td>
                    <td>
                      <span
                        className={
                          record.overallResult === "Pass"
                            ? "inspection-result pass"
                            : "inspection-result fail"
                        }
                      >
                        {record.overallResult}
                      </span>
                    </td>
                    <td>
                      {record.isDemo ? (
                        <span className="status-demo">DEMO</span>
                      ) : (
                        <span>Manual</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}