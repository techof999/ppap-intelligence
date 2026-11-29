
import { useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  ClipboardList,
  Factory,
  ClipboardCheck,
  AlertTriangle,
  History,
  CheckCircle2,
  Clock,
  Package,
} from "lucide-react";

const LOT_KEY = "ppap-production-lots";
const INSPECTION_KEY = "ppap-inspection-records";
const NC_KEY = "ppap-nonconformances";
const EVENT_KEY = "ppap-event-log";

function readStorage(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function formatDate(value) {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleString("th-TH", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function sameValue(a, b) {
  return String(a ?? "") === String(b ?? "");
}

function getEventDate(event) {
  return (
    event.timestamp ||
    event.createdAt ||
    event.eventTime ||
    null
  );
}

function getEventName(event) {
  return (
    event.activity ||
    event.event ||
    event.eventName ||
    event.action ||
    "Unknown Activity"
  );
}

export default function Traceability() {
  const [refresh, setRefresh] = useState(0);
  const [search, setSearch] = useState("");
  const [selectedLotId, setSelectedLotId] = useState("");

  const data = useMemo(() => {
    return {
      lots: readStorage(LOT_KEY),
      inspections: readStorage(INSPECTION_KEY),
      ncs: readStorage(NC_KEY),
      events: readStorage(EVENT_KEY),
    };
  }, [refresh]);

  const filteredLots = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return data.lots;

    return data.lots.filter((lot) =>
      [
        lot.lotNo,
        lot.partNo,
        lot.process,
        lot.machine,
        lot.shift,
      ]
        .filter(Boolean)
        .some((value) =>
          String(value).toLowerCase().includes(keyword)
        )
    );
  }, [data.lots, search]);

  const selectedLot =
    data.lots.find((lot) =>
      sameValue(lot.id, selectedLotId)
    ) || filteredLots[0] || data.lots[0] || null;

  const relatedInspections = useMemo(() => {
    if (!selectedLot) return [];

    return data.inspections
      .filter(
        (item) =>
          sameValue(item.lotId, selectedLot.id) ||
          sameValue(item.lotNo, selectedLot.lotNo)
      )
      .sort(
        (a, b) =>
          new Date(b.inspectedAt || 0) -
          new Date(a.inspectedAt || 0)
      );
  }, [data.inspections, selectedLot]);

  const relatedNCs = useMemo(() => {
    if (!selectedLot) return [];

    return data.ncs
      .filter(
        (item) =>
          sameValue(item.lotId, selectedLot.id) ||
          sameValue(item.lotNo, selectedLot.lotNo)
      )
      .sort(
        (a, b) =>
          new Date(b.createdAt || 0) -
          new Date(a.createdAt || 0)
      );
  }, [data.ncs, selectedLot]);

  const relatedEvents = useMemo(() => {
    if (!selectedLot) return [];

    const ncIds = relatedNCs.map((nc) => String(nc.id));

    return data.events
      .filter((event) => {
        const matchesLot =
          sameValue(event.caseId, selectedLot.lotNo) ||
          sameValue(event.caseId, selectedLot.id) ||
          sameValue(event.lotId, selectedLot.id) ||
          sameValue(event.productionLotId, selectedLot.id) ||
          sameValue(event.lotNo, selectedLot.lotNo);

        const matchesNC = ncIds.includes(
          String(event.nonconformanceId || "")
        );

        return matchesLot || matchesNC;
      })
      .sort(
        (a, b) =>
          new Date(getEventDate(a) || 0) -
          new Date(getEventDate(b) || 0)
      );
  }, [data.events, selectedLot, relatedNCs]);

  const controlItems = selectedLot?.controlPlanSnapshot || [];

  const inspectionCount = relatedInspections.length;
  const ncCount = relatedNCs.length;
  const openNCCount = relatedNCs.filter(
    (item) => item.status !== "Closed"
  ).length;

  const latestInspection = relatedInspections[0];

  const cardStyle = {
    background: "#fff",
    border: "1px solid #e5e7eb",
    borderRadius: 10,
    padding: 18,
  };

  const sectionStyle = {
    ...cardStyle,
    marginBottom: 20,
  };

  const sectionTitle = {
    display: "flex",
    alignItems: "center",
    gap: 9,
    fontSize: 15,
    fontWeight: 700,
    margin: "0 0 16px",
  };

  const muted = {
    color: "#6b7280",
    fontSize: 12,
  };

  const badgeStyle = (status) => {
    const isFail =
      status === "Fail" ||
      status === "Open" ||
      status === "Action Required" ||
      status === "Nonconformance";

    const isPass =
      status === "Pass" ||
      status === "Inspected" ||
      status === "Closed" ||
      status === "Verified";

    return {
      display: "inline-block",
      padding: "5px 9px",
      borderRadius: 20,
      fontSize: 11,
      fontWeight: 700,
      background: isFail
        ? "#fee2e2"
        : isPass
        ? "#dcfce7"
        : "#f1f5f9",
      color: isFail
        ? "#b91c1c"
        : isPass
        ? "#15803d"
        : "#475569",
    };
  };

  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <div className="eyebrow">END-TO-END QUALITY VISIBILITY</div>
          <h1>Production Traceability</h1>
          <p>
            Track production, inspection and quality history
            from Control Plan to Nonconformance closure.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={() => setRefresh((value) => value + 1)}
        >
          <RefreshCw size={15} />
          Refresh Data
        </button>
      </div>

      {/* Search and Lot Selection */}
      <section style={sectionStyle}>
        <h3 style={sectionTitle}>
          <Search size={18} />
          Find Production Lot
        </h3>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 12,
          }}
        >
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Lot No. / Part No. / Process..."
            style={{
              width: "100%",
              padding: 12,
              border: "1px solid #d1d5db",
              borderRadius: 7,
              fontSize: 13,
            }}
          />

          <select
            value={selectedLot?.id || ""}
            onChange={(e) => setSelectedLotId(e.target.value)}
            style={{
              width: "100%",
              padding: 12,
              border: "1px solid #d1d5db",
              borderRadius: 7,
              background: "#fff",
              fontSize: 13,
            }}
          >
            {filteredLots.length === 0 && (
              <option value="">No matching Production Lot</option>
            )}

            {filteredLots.map((lot) => (
              <option key={lot.id} value={lot.id}>
                {lot.lotNo} - {lot.partNo}
              </option>
            ))}
          </select>
        </div>

        <p style={{ ...muted, marginBottom: 0 }}>
          {data.lots.length} Production Lot(s) registered
        </p>
      </section>

      {!selectedLot ? (
        <div className="empty-inspection">
          <Package size={36} />
          <h3>No Production Lot Found</h3>
          <p>
            Create a Production Lot first to view its traceability.
          </p>
        </div>
      ) : (
        <>
          {/* Lot Information */}
          <section style={sectionStyle}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                gap: 12,
                flexWrap: "wrap",
              }}
            >
              <div>
                <div className="eyebrow">SELECTED PRODUCTION LOT</div>
                <h2 style={{ margin: "7px 0", fontSize: 22 }}>
                  {selectedLot.lotNo || "-"}
                </h2>
                <p style={{ ...muted, margin: 0 }}>
                  Part No. {selectedLot.partNo || "-"}
                </p>
              </div>

              <span style={badgeStyle(selectedLot.inspectionStatus)}>
                {selectedLot.inspectionStatus || "Not Inspected"}
              </span>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
                gap: 12,
                marginTop: 22,
              }}
            >
              {[
                ["PROCESS", selectedLot.process],
                ["PRODUCTION QTY", selectedLot.quantity],
                ["SHIFT", selectedLot.shift],
                ["MACHINE / LINE", selectedLot.machine],
                ["LOT STATUS", selectedLot.lotStatus],
              ].map(([label, value]) => (
                <div
                  key={label}
                  style={{
                    padding: 13,
                    background: "#f8fafc",
                    borderRadius: 8,
                  }}
                >
                  <div style={muted}>{label}</div>
                  <strong style={{ display: "block", marginTop: 7 }}>
                    {value ?? "-"}
                  </strong>
                </div>
              ))}
            </div>
          </section>

          {/* Summary */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
              gap: 14,
              marginBottom: 20,
            }}
          >
            {[
              {
                label: "Control Plan Items",
                value: controlItems.length,
                icon: ClipboardList,
              },
              {
                label: "Inspection Records",
                value: inspectionCount,
                icon: ClipboardCheck,
              },
              {
                label: "Total NC",
                value: ncCount,
                icon: AlertTriangle,
              },
              {
                label: "Open NC",
                value: openNCCount,
                icon: Clock,
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <div key={item.label} style={cardStyle}>
                  <Icon size={19} color="#b91c1c" />
                  <div style={muted}>{item.label}</div>
                  <strong style={{ fontSize: 26 }}>
                    {item.value}
                  </strong>
                </div>
              );
            })}
          </div>

          {/* Control Plan */}
          <section style={sectionStyle}>
            <h3 style={sectionTitle}>
              <ClipboardList size={18} />
              01. Control Plan
            </h3>

            {controlItems.length === 0 ? (
              <p style={muted}>No Control Plan snapshot found for this Lot.</p>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table className="data-table" style={{ width: "100%" }}>
                  <thead>
                    <tr>
                      <th>Characteristic</th>
                      <th>Specification</th>
                      <th>Frequency</th>
                      <th>Sample Size</th>
                    </tr>
                  </thead>
                  <tbody>
                    {controlItems.map((item, index) => (
                      <tr key={item.id || item.controlItemId || index}>
                        <td>{item.characteristic || "-"}</td>
                        <td>{item.specification || "-"}</td>
                        <td>{item.frequency || "-"}</td>
                        <td>{item.sampleSize || "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Production and Inspection */}
          <section style={sectionStyle}>
            <h3 style={sectionTitle}>
              <Factory size={18} />
              02. Daily Inspection History
            </h3>

            {!relatedInspections.length ? (
              <p style={muted}>No inspection record found for this Lot.</p>
            ) : (
              relatedInspections.map((record) => (
                <div
                  key={record.id}
                  style={{
                    border: "1px solid #e5e7eb",
                    borderRadius: 8,
                    padding: 15,
                    marginBottom: 12,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 10,
                      flexWrap: "wrap",
                    }}
                  >
                    <strong>Inspection Record</strong>
                    <span style={badgeStyle(record.overallResult)}>
                      {record.overallResult || "-"}
                    </span>
                  </div>

                  <p style={muted}>
                    Inspector: {record.inspector || "-"} ·{" "}
                    {formatDate(record.inspectedAt)}
                  </p>

                  <div style={{ overflowX: "auto" }}>
                    <table className="data-table" style={{ width: "100%" }}>
                      <thead>
                        <tr>
                          <th>Characteristic</th>
                          <th>Specification</th>
                          <th>Actual Value</th>
                          <th>Result</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(record.items || []).map((item, index) => (
                          <tr key={item.controlItemId || index}>
                            <td>{item.characteristic || "-"}</td>
                            <td>{item.specification || "-"}</td>
                            <td>{item.actualValue || "-"}</td>
                            <td>
                              <span style={badgeStyle(item.result)}>
                                {item.result || "-"}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))
            )}

            {latestInspection && (
              <p style={{ ...muted, marginBottom: 0 }}>
                Latest inspection: {formatDate(latestInspection.inspectedAt)}
              </p>
            )}
          </section>

          {/* Nonconformance */}
          <section style={sectionStyle}>
            <h3 style={sectionTitle}>
              <AlertTriangle size={18} />
              03. Nonconformance & Corrective Action
            </h3>

            {!relatedNCs.length ? (
              <div
                style={{
                  padding: 18,
                  background: "#f0fdf4",
                  borderRadius: 8,
                  color: "#166534",
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <CheckCircle2 size={20} />
                No Nonconformance records found for this Lot.
              </div>
            ) : (
              relatedNCs.map((nc) => (
                <div
                  key={nc.id}
                  style={{
                    border: "1px solid #e5e7eb",
                    borderRadius: 8,
                    padding: 15,
                    marginBottom: 12,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 10,
                      flexWrap: "wrap",
                    }}
                  >
                    <strong>{nc.characteristic || "Quality Issue"}</strong>
                    <span style={badgeStyle(nc.status)}>
                      {nc.status || "Open"}
                    </span>
                  </div>

                  <div style={muted}>
                    Created: {formatDate(nc.createdAt)}
                  </div>

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                      gap: 12,
                      marginTop: 14,
                    }}
                  >
                    <div>
                      <div style={muted}>Specification</div>
                      <strong>{nc.specification || "-"}</strong>
                    </div>
                    <div>
                      <div style={muted}>Actual Value</div>
                      <strong style={{ color: "#b91c1c" }}>
                        {nc.actualValue || "-"}
                      </strong>
                    </div>
                    <div>
                      <div style={muted}>Containment</div>
                      <strong>{nc.containment || "-"}</strong>
                    </div>
                    <div>
                      <div style={muted}>Root Cause</div>
                      <strong>{nc.rootCause || "-"}</strong>
                    </div>
                    <div>
                      <div style={muted}>Corrective Action</div>
                      <strong>{nc.correctiveAction || "-"}</strong>
                    </div>
                    <div>
                      <div style={muted}>Verification</div>
                      <strong>
                        {nc.verificationResult || "Pending"}
                      </strong>
                    </div>
                  </div>
                </div>
              ))
            )}
          </section>

          {/* Event Timeline */}
          <section style={sectionStyle}>
            <h3 style={sectionTitle}>
              <History size={18} />
              04. Production Event Timeline
            </h3>

            {!relatedEvents.length ? (
              <p style={muted}>No event history found for this Lot.</p>
            ) : (
              <div style={{ paddingLeft: 8 }}>
                {relatedEvents.map((event, index) => (
                  <div
                    key={event.id || index}
                    style={{
                      display: "flex",
                      gap: 14,
                      paddingBottom: 20,
                      position: "relative",
                    }}
                  >
                    <div
                      style={{
                        width: 11,
                        height: 11,
                        borderRadius: "50%",
                        background: "#b91c1c",
                        marginTop: 4,
                        flexShrink: 0,
                      }}
                    />

                    <div>
                      <strong>{getEventName(event)}</strong>
                      <div style={muted}>
                        {formatDate(getEventDate(event))}
                      </div>
                      {event.result && (
                        <div style={{ fontSize: 12, marginTop: 4 }}>
                          Result: {event.result}
                        </div>
                      )}
                      {event.user && (
                        <div style={muted}>
                          Recorded by: {event.user}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <p style={{ ...muted, marginTop: 8 }}>
            Traceability is based on records currently stored in this
            prototype. Missing records are displayed as unavailable;
            no production or inspection history is fabricated.
          </p>
        </>
      )}
    </div>
  );
}
