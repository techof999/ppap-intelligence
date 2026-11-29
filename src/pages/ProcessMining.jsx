import { useMemo, useState } from "react";
import {
  Activity,
  ArrowRight,
  BarChart3,
  Clock3,
  GitBranch,
  RefreshCw,
  Search,
  Workflow,
  AlertCircle,
  Factory,
  ClipboardCheck,
} from "lucide-react";

const EVENT_KEY = "ppap-event-log";
const LOT_KEY = "ppap-production-lots";
const DEMO_KEY = "ppap-process-mining-demo-seeded-v1";

function readStorage(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function getCaseId(event, index) {
  return (
    event.caseId ||
    event.lotNo ||
    event.lotId ||
    event.productionLotId ||
    event.nonconformanceId ||
    `Unassigned event #${index + 1}`
  );
}

function getActivity(event) {
  return (
    event.activity ||
    event.eventName ||
    event.event ||
    event.action ||
    "Unknown Activity"
  );
}

function getTimestamp(event) {
  const value = event.timestamp || event.createdAt || event.eventTime || event.date;
  if (value === null || value === undefined || value === "") return null;

  // Support ISO/date strings, milliseconds, and Unix seconds.
  const numeric = typeof value === "number" ? value : Number(value);
  const date = Number.isFinite(numeric) && String(value).trim() !== ""
    ? new Date(numeric < 1e12 ? numeric * 1000 : numeric)
    : new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
}

function formatDate(date) {
  if (!date) return "ไม่มีเวลาในบันทึก";
  return date.toLocaleString("th-TH", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function formatDuration(minutes) {
  if (minutes === null || !Number.isFinite(minutes)) return "—";
  if (minutes < 60) return `${minutes.toFixed(1)} นาที`;
  if (minutes < 1440) return `${(minutes / 60).toFixed(1)} ชม.`;
  return `${(minutes / 1440).toFixed(1)} วัน`;
}

function createDemoEvents(lots) {
  const steps = [
    { activity: "Production Lot Created", description: "Production lot registered", minutes: 0 },
    { activity: "Production Started", description: "Production process started", minutes: 30 },
    { activity: "Daily Inspection", description: "Control Plan inspection performed", minutes: 120 },
    { activity: "Quality Review", description: "Inspection result reviewed", minutes: 180 },
    { activity: "Production Completed", description: "Production lot completed", minutes: 240 },
  ];

  return lots.flatMap((lot, lotIndex) => {
    const lotNo = lot.lotNo || lot.id;
    if (!lotNo) return [];

    const baseDate = new Date();
    baseDate.setDate(baseDate.getDate() - lotIndex - 1);
    baseDate.setHours(8, 0, 0, 0);

    return steps.map((step, stepIndex) => {
      const timestamp = new Date(baseDate.getTime() + step.minutes * 60000);
      return {
        id: `DEMO-${lotNo}-${stepIndex + 1}`,
        caseId: lotNo,
        lotId: lot.id || lotNo,
        productionLotId: lot.id || lotNo,
        lotNo,
        partNo: lot.partNo || "-",
        process: lot.process || lot.processName || "-",
        activity: step.activity,
        event: step.activity,
        action: step.activity,
        description: step.description,
        status: "Completed",
        timestamp: timestamp.toISOString(),
        createdAt: timestamp.toISOString(),
        source: "Demo Data",
        isDemo: true,
      };
    });
  });
}

function loadEvents() {
  const existing = readStorage(EVENT_KEY);
  if (existing.length > 0) return existing;

  // Demo records are added only when the Event Log is empty and Lots exist.
  if (localStorage.getItem(DEMO_KEY)) return existing;

  const lots = readStorage(LOT_KEY);
  if (!lots.length) return existing;

  const demoEvents = createDemoEvents(lots);
  if (demoEvents.length) {
    localStorage.setItem(EVENT_KEY, JSON.stringify(demoEvents));
    localStorage.setItem(DEMO_KEY, "true");
  }
  return demoEvents;
}

const panelStyle = {
  background: "#fff",
  border: "1px solid #e6eaf0",
  borderRadius: 14,
  padding: 20,
  minWidth: 0,
  boxShadow: "0 2px 8px rgba(20,35,55,.035)",
};
const muted = { color: "#687386", fontSize: 12, lineHeight: 1.6 };
const eyebrow = { color: "#a51d26", fontSize: 10, fontWeight: 800, letterSpacing: 1.1 };
const buttonStyle = {
  display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8,
  border: "1px solid #d9e0e9", background: "#fff", color: "#293548",
  borderRadius: 9, padding: "9px 13px", fontWeight: 700, cursor: "pointer",
};

export default function ProcessMining({ onNavigate }) {
  const [refresh, setRefresh] = useState(0);
  const [selectedCase, setSelectedCase] = useState("");
  const [searchText, setSearchText] = useState("");

  const events = useMemo(() => loadEvents(), [refresh]);

  const analysis = useMemo(() => {
    const grouped = new Map();
    const normalized = events.map((event, index) => ({
      ...event,
      caseId: getCaseId(event, index),
      activityName: getActivity(event),
      eventDate: getTimestamp(event),
      originalIndex: index,
    }));

    normalized.forEach((event) => {
      if (!grouped.has(event.caseId)) grouped.set(event.caseId, []);
      grouped.get(event.caseId).push(event);
    });

    const cases = Array.from(grouped.entries()).map(([caseId, list]) => {
      const sorted = [...list].sort((a, b) => {
        if (!a.eventDate && !b.eventDate) return a.originalIndex - b.originalIndex;
        if (!a.eventDate) return 1;
        if (!b.eventDate) return -1;
        return a.eventDate - b.eventDate;
      });
      const dated = sorted.filter((item) => item.eventDate);
      const duration = dated.length >= 2
        ? (dated[dated.length - 1].eventDate - dated[0].eventDate) / 60000
        : null;
      return {
        caseId,
        events: sorted,
        duration,
        variant: sorted.map((item) => item.activityName).join(" → "),
        hasUnassignedId: caseId.startsWith("Unassigned event #"),
      };
    });

    const variantCounts = new Map();
    cases.forEach((item) => {
      variantCounts.set(item.variant, (variantCounts.get(item.variant) || 0) + 1);
    });

    const activityCounts = new Map();
    normalized.forEach((item) => {
      activityCounts.set(item.activityName, (activityCounts.get(item.activityName) || 0) + 1);
    });

    const transitionMap = new Map();
    cases.forEach((item) => {
      for (let i = 0; i < item.events.length - 1; i += 1) {
        const current = item.events[i];
        const next = item.events[i + 1];
        if (!current.eventDate || !next.eventDate) continue;
        const elapsed = (next.eventDate - current.eventDate) / 60000;
        if (elapsed < 0) continue;
        const key = `${current.activityName} → ${next.activityName}`;
        if (!transitionMap.has(key)) transitionMap.set(key, []);
        transitionMap.get(key).push(elapsed);
      }
    });

    const transitions = Array.from(transitionMap.entries())
      .map(([name, values]) => ({
        name,
        average: values.reduce((sum, value) => sum + value, 0) / values.length,
        count: values.length,
      }))
      .sort((a, b) => b.average - a.average);

    const durations = cases.map((item) => item.duration).filter((value) => value !== null);
    const variants = Array.from(variantCounts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
    const activities = Array.from(activityCounts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    return {
      cases,
      variants,
      activities,
      transitions,
      averageDuration: durations.length
        ? durations.reduce((sum, value) => sum + value, 0) / durations.length
        : null,
      timestampedEvents: normalized.filter((item) => item.eventDate).length,
      unassignedEvents: normalized.filter((item) => item.caseId.startsWith("Unassigned event #")).length,
    };
  }, [events]);

  const filteredCases = analysis.cases.filter((item) =>
    item.caseId.toLowerCase().includes(searchText.toLowerCase())
  );
  const activeCase =
    filteredCases.find((item) => item.caseId === selectedCase) ||
    filteredCases[0] ||
    null;

  const sourceIsDemo = events.length > 0 && events.every((event) => event.isDemo || event.source === "Demo Data");

  return (
    <div style={{ padding: "clamp(16px, 2.5vw, 28px)", color: "#202b3b", maxWidth: 1500, margin: "0 auto" }}>
      <style>{`
        .pm-grid-2 { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:16px; }
        .pm-grid-3 { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:12px; }
        .pm-stat { border:1px solid #e8edf3; border-radius:12px; padding:14px; background:#fbfcfe; min-width:0; }
        .pm-step { display:flex; align-items:flex-start; gap:12px; padding:13px 0; border-bottom:1px solid #edf0f4; }
        .pm-step:last-child { border-bottom:0; }
        .pm-pill { display:inline-flex; align-items:center; border-radius:99px; padding:4px 9px; font-size:10px; font-weight:800; background:#f1f4f8; color:#4c596b; }
        .pm-action:hover { border-color:#a51d26 !important; color:#a51d26 !important; }
        @media(max-width:760px) { .pm-grid-2,.pm-grid-3 { grid-template-columns:1fr; } .pm-header { align-items:flex-start !important; flex-direction:column; } }
      `}</style>

      <header className="pm-header" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, marginBottom: 18 }}>
        <div>
          <div style={eyebrow}>ENGINEERING ANALYSIS / การวิเคราะห์เชิงวิศวกรรม</div>
          <h1 style={{ fontSize: 27, margin: "6px 0 4px", color: "#1d2939" }}>Process Mining</h1>
          <p style={{ ...muted, margin: 0 }}>วิเคราะห์ลำดับกิจกรรมที่ถูกบันทึกจริง แยกตาม Production Lot (Case)</p>
        </div>
        <button className="pm-action" style={buttonStyle} onClick={() => setRefresh((value) => value + 1)}>
          <RefreshCw size={15} /> Refresh Event Log
        </button>
      </header>

      <section style={{ ...panelStyle, background: "linear-gradient(110deg,#fff 0%,#fff8f8 100%)", borderColor: "#f0d8da", marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 13 }}>
          <div style={{ width: 40, height: 40, borderRadius: 11, background: "#fbeaec", color: "#a51d26", display: "grid", placeItems: "center", flexShrink: 0 }}>
            <Workflow size={21} />
          </div>
          <div style={{ flex: 1 }}>
            <strong style={{ fontSize: 15 }}>หน้านี้ตอบคำถามว่า “งานไหลผ่านขั้นตอนใด และใช้เวลาห่างกันเท่าไร?”</strong>
            <p style={{ ...muted, margin: "5px 0 0" }}>
              ใช้ Event Log เพื่อดู Process Variants, ความถี่ของกิจกรรม, ช่วงเวลาระหว่าง Event และ Timeline ของแต่ละ Lot
              ไม่ใช่หน้าสรุปยอดผลิตหรือสถานะคุณภาพแบบ Dashboard
            </p>
          </div>
          <span className="pm-pill">EVENT LOG ANALYSIS</span>
        </div>
      </section>

      {sourceIsDemo && (
        <div style={{ display: "flex", gap: 9, alignItems: "flex-start", padding: "11px 13px", borderRadius: 10, background: "#fff8e8", border: "1px solid #f2dfb5", color: "#79551a", marginBottom: 16, fontSize: 12, lineHeight: 1.6 }}>
          <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
          <span><strong>Demo Data:</strong> ข้อมูล Event Log ที่แสดงเป็นข้อมูลตัวอย่างที่ระบบสร้างให้เมื่อยังไม่มี Event Log จริง เพื่อสาธิตหน้าวิเคราะห์ ไม่ใช่เวลาการผลิตจริง</span>
        </div>
      )}

      <section style={{ ...panelStyle, marginBottom: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 13 }}>
          <div>
            <strong style={{ fontSize: 15 }}>Event Log Overview</strong>
            <div style={muted}>ชุดข้อมูลที่นำมาใช้วิเคราะห์ในรอบนี้</div>
          </div>
          <span className="pm-pill">{events.length} recorded events</span>
        </div>
        <div className="pm-grid-3">
          {[
            { label: "Cases / Production Lots", value: analysis.cases.length, detail: "จำนวน Lot ที่พบใน Event Log", icon: Factory },
            { label: "Recorded Activities", value: events.length, detail: "จำนวนเหตุการณ์ทั้งหมด", icon: Activity },
            { label: "Process Variants", value: analysis.variants.length, detail: "จำนวนรูปแบบลำดับกิจกรรม", icon: GitBranch },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div className="pm-stat" key={item.label}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", color: "#667386" }}>
                  <span style={{ fontSize: 11, fontWeight: 700 }}>{item.label}</span><Icon size={17} />
                </div>
                <div style={{ fontSize: 27, fontWeight: 800, margin: "7px 0 2px", color: "#202b3b" }}>{item.value}</div>
                <div style={muted}>{item.detail}</div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="pm-grid-2" style={{ marginBottom: 16 }}>
        <section style={panelStyle}>
          <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 4 }}>
            <GitBranch size={18} color="#a51d26" />
            <strong>Process Variants</strong>
          </div>
          <p style={{ ...muted, margin: "0 0 10px" }}>เปรียบเทียบรูปแบบลำดับกิจกรรมที่เกิดขึ้นในแต่ละ Case</p>
          {analysis.variants.length === 0 ? (
            <p style={muted}>ยังไม่มีข้อมูล Event Log สำหรับวิเคราะห์</p>
          ) : analysis.variants.map((variant, index) => (
            <div key={variant.name} style={{ padding: "12px 0", borderTop: "1px solid #edf0f4" }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10, marginBottom: 7 }}>
                <strong style={{ fontSize: 12 }}>Variant {index + 1}</strong>
                <span className="pm-pill">{variant.count} Case{variant.count === 1 ? "" : "s"}</span>
              </div>
              <div style={{ fontSize: 12, lineHeight: 1.8, color: "#3f4b5d", overflowWrap: "anywhere" }}>{variant.name}</div>
            </div>
          ))}
        </section>

        <section style={panelStyle}>
          <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 4 }}>
            <BarChart3 size={18} color="#a51d26" />
            <strong>Activity Frequency</strong>
          </div>
          <p style={{ ...muted, margin: "0 0 10px" }}>จำนวนครั้งที่แต่ละกิจกรรมปรากฏใน Event Log</p>
          {analysis.activities.length === 0 ? (
            <p style={muted}>ยังไม่มีข้อมูลกิจกรรม</p>
          ) : analysis.activities.map((item) => {
            const max = analysis.activities[0]?.count || 1;
            return (
              <div key={item.name} style={{ padding: "9px 0", borderTop: "1px solid #edf0f4" }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10, fontSize: 12, marginBottom: 6 }}>
                  <span>{item.name}</span><strong>{item.count}</strong>
                </div>
                <div style={{ height: 6, background: "#eef1f5", borderRadius: 99, overflow: "hidden" }}>
                  <div style={{ width: `${(item.count / max) * 100}%`, height: "100%", background: "#a51d26", borderRadius: 99 }} />
                </div>
              </div>
            );
          })}
        </section>
      </div>

      <section style={{ ...panelStyle, marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 4 }}>
          <Clock3 size={18} color="#a51d26" />
          <strong>Transition Time Analysis</strong>
        </div>
        <p style={{ ...muted, margin: "0 0 12px" }}>จัดอันดับช่วงเวลาห่างระหว่าง Event ที่ต่อเนื่องกัน โดยคำนวณจาก Timestamp ของแต่ละ Case</p>
        {analysis.transitions.length === 0 ? (
          <div style={{ ...muted, padding: 12, background: "#f8fafc", borderRadius: 9 }}>
            ยังมีข้อมูล Timestamp ไม่เพียงพอ ต้องมีอย่างน้อย 2 Event ที่มีเวลาใน Case เดียวกัน
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 440, fontSize: 12 }}>
              <thead><tr style={{ color: "#6a7586", textAlign: "left", background: "#f8fafc" }}>
                <th style={{ padding: 10 }}>กิจกรรมก่อนหน้า → กิจกรรมถัดไป</th>
                <th style={{ padding: 10, textAlign: "right" }}>เวลาเฉลี่ย</th>
                <th style={{ padding: 10, textAlign: "right" }}>จำนวนคู่ Event</th>
              </tr></thead>
              <tbody>
                {analysis.transitions.map((item) => (
                  <tr key={item.name} style={{ borderTop: "1px solid #edf0f4" }}>
                    <td style={{ padding: 11, color: "#344054" }}>{item.name}</td>
                    <td style={{ padding: 11, textAlign: "right", fontWeight: 800, color: "#a51d26" }}>{formatDuration(item.average)}</td>
                    <td style={{ padding: 11, textAlign: "right" }}>{item.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div style={{ ...muted, marginTop: 10, padding: 10, background: "#fff8e8", borderRadius: 8 }}>
          หมายเหตุ: ค่านี้คือเวลาที่ผ่านไประหว่าง Timestamp ของ Event สองรายการ อาจรวมเวลารอหรือความล่าช้าในการบันทึก จึงไม่ใช่ Machine Cycle Time หรือเวลาทำงานจริงของเครื่องจักร
        </div>
      </section>

      <section style={panelStyle}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12, marginBottom: 12 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
              <Search size={18} color="#a51d26" />
              <strong>Case Explorer / Lot Timeline</strong>
            </div>
            <p style={{ ...muted, margin: "4px 0 0" }}>เลือก Lot เพื่อดู Event ตามลำดับเวลาและตรวจสอบรายละเอียดแต่ละกิจกรรม</p>
          </div>
          {activeCase && <span className="pm-pill">Selected: {activeCase.caseId}</span>}
        </div>

        {analysis.cases.length === 0 ? (
          <div style={{ padding: 18, borderRadius: 10, background: "#f8fafc", textAlign: "center" }}>
            <ClipboardCheck size={25} color="#8490a0" />
            <strong style={{ display: "block", margin: "8px 0 4px" }}>ยังไม่พบ Event Log</strong>
            <p style={{ ...muted, margin: "0 auto 12px", maxWidth: 460 }}>เริ่มจากสร้าง Production Lot และบันทึกกิจกรรมในระบบ จากนั้นกด Refresh Event Log เพื่อโหลดข้อมูลใหม่</p>
            {onNavigate && <button className="pm-action" style={buttonStyle} onClick={() => onNavigate("Production")}>ไปที่ Production <ArrowRight size={14} /></button>}
          </div>
        ) : (
          <>
            <div style={{ display: "flex", gap: 9, flexWrap: "wrap", marginBottom: 13 }}>
              <input
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
                placeholder="ค้นหา Lot / Case ID"
                style={{ flex: "1 1 180px", minWidth: 0, border: "1px solid #d9e0e9", borderRadius: 9, padding: "10px 12px", fontSize: 12 }}
              />
              <select
                value={activeCase?.caseId || ""}
                onChange={(event) => setSelectedCase(event.target.value)}
                style={{ flex: "1 1 220px", minWidth: 0, border: "1px solid #d9e0e9", borderRadius: 9, padding: "10px 12px", background: "#fff", fontSize: 12 }}
              >
                {filteredCases.map((item) => <option key={item.caseId} value={item.caseId}>{item.caseId}</option>)}
              </select>
            </div>
            {!activeCase ? (
              <p style={muted}>ไม่พบ Lot ที่ตรงกับคำค้นหา</p>
            ) : (
              <>
                <div className="pm-grid-3" style={{ marginBottom: 12 }}>
                  <div className="pm-stat"><div style={muted}>Case / Lot</div><strong style={{ display: "block", marginTop: 5, overflowWrap: "anywhere" }}>{activeCase.caseId}</strong></div>
                  <div className="pm-stat"><div style={muted}>Recorded Events</div><strong style={{ display: "block", marginTop: 5 }}>{activeCase.events.length}</strong></div>
                  <div className="pm-stat"><div style={muted}>Observed Duration</div><strong style={{ display: "block", marginTop: 5 }}>{formatDuration(activeCase.duration)}</strong></div>
                </div>
                <div style={{ borderTop: "1px solid #edf0f4" }}>
                  {activeCase.events.map((event, index) => (
                    <div className="pm-step" key={event.id || `${event.caseId}-${index}`}>
                      <div style={{ width: 27, height: 27, flexShrink: 0, borderRadius: "50%", background: "#fbeaec", color: "#a51d26", display: "grid", placeItems: "center", fontSize: 11, fontWeight: 800 }}>{index + 1}</div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <strong style={{ display: "block", fontSize: 13 }}>{event.activityName}</strong>
                        <div style={{ ...muted, marginTop: 3 }}>{formatDate(event.eventDate)}</div>
                        {event.description && <div style={{ fontSize: 12, color: "#526073", marginTop: 4 }}>{event.description}</div>}
                        {(event.process || event.status || event.source) && (
                          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 6 }}>
                            {event.process && <span className="pm-pill">{event.process}</span>}
                            {event.status && <span className="pm-pill">{event.status}</span>}
                            {event.source && <span className="pm-pill">{event.source}</span>}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </section>

      <footer style={{ ...muted, marginTop: 13, display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
        <span>Source: local Event Log · {analysis.timestampedEvents}/{events.length} events have readable timestamps</span>
        <span>Average observed Case duration: {formatDuration(analysis.averageDuration)}</span>
      </footer>
    </div>
  );
}
