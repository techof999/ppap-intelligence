
import { useEffect, useState } from "react";
import {
  X,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  MousePointer2,
  ClipboardList,
  Factory,
  SearchCheck,
  AlertTriangle,
  GitBranch,
  History,
  LayoutDashboard,
  Play,
  Pause,
  RotateCcw,
  Check,
  Save,
  Plus,
  Search,
  Menu,
} from "lucide-react";

/* =========================================================
   WORK INSTRUCTION DATA
========================================================= */

const steps = [
  {
    id: "dashboard",
    title: "Dashboard",
    th: "ภาพรวมระบบ",
    icon: LayoutDashboard,
    color: "#64748b",
    description: "Review the overall production and quality status.",
    instructions: [
      "Open the Dashboard menu.",
      "Review production and inspection KPIs.",
      "Check the Nonconformance summary.",
      "Review the latest production activity.",
    ],
    actions: [
      { label: "Open Dashboard", position: { x: 13, y: 28 }, instruction: 0 },
      { label: "Review KPI", position: { x: 49, y: 34 }, instruction: 1 },
      { label: "Check NC Summary", position: { x: 77, y: 63 }, instruction: 2 },
      { label: "Review Activity", position: { x: 51, y: 82 }, instruction: 3 },
    ],
    result: "You can monitor production and quality status from one screen.",
  },
  {
    id: "control-plan",
    title: "Control Plan",
    th: "จัดการ Control Plan",
    icon: ClipboardList,
    color: "#2563eb",
    description: "Create and manage process control items.",
    instructions: [
      "Open Control Plan.",
      "Select the process: Injection Molding or Painting.",
      "Click Add Control Item.",
      "Enter the control item information.",
      "Save the Control Plan.",
    ],
    actions: [
      { label: "Open Control Plan", position: { x: 13, y: 36 }, instruction: 0 },
      { label: "Select Process", position: { x: 40, y: 34 }, instruction: 1 },
      { label: "Add Control Item", position: { x: 84, y: 31 }, instruction: 2 },
      { label: "Enter Information", position: { x: 55, y: 57 }, instruction: 3 },
      { label: "Save Control Plan", position: { x: 82, y: 80 }, instruction: 4 },
    ],
    result: "The approved Control Plan becomes the reference for daily inspection.",
  },
  {
    id: "production",
    title: "Production",
    th: "บันทึกการผลิต",
    icon: Factory,
    color: "#0891b2",
    description: "Create a production lot and connect it to the Control Plan.",
    instructions: [
      "Open the Production menu.",
      "Select the production process.",
      "Enter the model and production lot.",
      "Review the linked Control Plan.",
      "Save the production record.",
    ],
    actions: [
      { label: "Open Production", position: { x: 13, y: 43 }, instruction: 0 },
      { label: "Select Process", position: { x: 40, y: 43 }, instruction: 1 },
      { label: "Enter Lot Information", position: { x: 55, y: 57 }, instruction: 2 },
      { label: "Review Control Plan", position: { x: 57, y: 77 }, instruction: 3 },
      { label: "Create Production Lot", position: { x: 83, y: 84 }, instruction: 4 },
    ],
    result: "A production lot is created and linked to the selected process.",
  },
  {
    id: "inspection",
    title: "Daily Inspection",
    th: "ตรวจสอบคุณภาพประจำวัน",
    icon: SearchCheck,
    color: "#0d9488",
    description: "Record actual inspection results against the Control Plan.",
    instructions: [
      "Open Daily Inspection.",
      "Select the production lot.",
      "Review the required control items.",
      "Enter the actual inspection values.",
      "Save the inspection result.",
    ],
    actions: [
      { label: "Open Daily Inspection", position: { x: 13, y: 50 }, instruction: 0 },
      { label: "Select Production Lot", position: { x: 43, y: 34 }, instruction: 1 },
      { label: "Review Control Items", position: { x: 54, y: 53 }, instruction: 2 },
      { label: "Enter Actual Values", position: { x: 57, y: 68 }, instruction: 3 },
      { label: "Save Inspection", position: { x: 83, y: 84 }, instruction: 4 },
    ],
    result: "Inspection results are recorded and can be checked for OK or NG status.",
  },
  {
    id: "nonconformance",
    title: "Compliance & NC",
    th: "จัดการปัญหาและข้อบกพร่อง",
    icon: AlertTriangle,
    color: "#d97706",
    description: "Manage nonconformance from detection to corrective action.",
    instructions: [
      "Open Compliance & NC.",
      "Select a nonconformance record.",
      "Review the problem and containment action.",
      "Record the root cause and corrective action.",
      "Verify the result before closing the NC.",
    ],
    actions: [
      { label: "Open Compliance & NC", position: { x: 13, y: 57 }, instruction: 0 },
      { label: "Select NC Record", position: { x: 47, y: 42 }, instruction: 1 },
      { label: "Review Containment", position: { x: 58, y: 56 }, instruction: 2 },
      { label: "Record Corrective Action", position: { x: 59, y: 73 }, instruction: 3 },
      { label: "Verify and Close", position: { x: 83, y: 85 }, instruction: 4 },
    ],
    result: "Nonconformance records can be traced through corrective action and verification.",
  },
  {
    id: "process-mining",
    title: "Process Mining",
    th: "วิเคราะห์กระบวนการ",
    icon: GitBranch,
    color: "#7c3aed",
    description: "Analyze actual process events to identify delays and process variations.",
    instructions: [
      "Open Process Mining.",
      "Select the production lot or process.",
      "Review the actual process flow.",
      "Identify delays and process variations.",
      "Use the findings to support improvement.",
    ],
    actions: [
      { label: "Open Process Mining", position: { x: 13, y: 64 }, instruction: 0 },
      { label: "Select Production Lot", position: { x: 45, y: 34 }, instruction: 1 },
      { label: "Review Process Flow", position: { x: 52, y: 57 }, instruction: 2 },
      { label: "Identify Process Delay", position: { x: 77, y: 72 }, instruction: 3 },
      { label: "Review Improvement", position: { x: 83, y: 85 }, instruction: 4 },
    ],
    result: "Actual event data helps reveal process variations and improvement opportunities.",
  },
  {
    id: "traceability",
    title: "Traceability",
    th: "ตรวจสอบย้อนกลับ",
    icon: History,
    color: "#475569",
    description: "Trace production, inspection, and nonconformance history.",
    instructions: [
      "Open Traceability.",
      "Search for a production lot.",
      "Open the lot details.",
      "Review production and inspection history.",
      "Check related nonconformance records.",
    ],
    actions: [
      { label: "Open Traceability", position: { x: 13, y: 71 }, instruction: 0 },
      { label: "Search Production Lot", position: { x: 48, y: 34 }, instruction: 1 },
      { label: "Open Lot Details", position: { x: 49, y: 48 }, instruction: 2 },
      { label: "Review Production History", position: { x: 53, y: 66 }, instruction: 3 },
      { label: "Check NC History", position: { x: 78, y: 83 }, instruction: 4 },
    ],
    result: "The complete history of a production lot is available in one place.",
  },
];

/* =========================================================
   SIMULATED APPLICATION SCREEN
========================================================= */

const menuItems = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "control-plan", label: "Control Plan", icon: ClipboardList },
  { id: "production", label: "Production", icon: Factory },
  { id: "inspection", label: "Daily Inspection", icon: SearchCheck },
  { id: "nonconformance", label: "Compliance & NC", icon: AlertTriangle },
  { id: "process-mining", label: "Process Mining", icon: GitBranch },
  { id: "traceability", label: "Traceability", icon: History },
];

function MockSidebar({ current, onSelect }) {
  return (
    <aside className="wi-mock-sidebar">
      <div className="wi-mock-brand">
        <div className="wi-mock-brand-icon">P</div>
        <div>
          <strong>PPAP</strong>
          <small>INTELLIGENCE</small>
        </div>
      </div>

      <div className="wi-mock-nav-title">WORKSPACE</div>

      {menuItems.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.id}
            className={`wi-mock-nav-item ${current === item.id ? "active" : ""}`}
            onClick={() => onSelect?.(item.id)}
          >
            <Icon size={13} />
            <span>{item.label}</span>
          </div>
        );
      })}

      <div className="wi-mock-sidebar-footer">
        <span className="wi-online-dot" />
        Prototype Version 1.0
      </div>
    </aside>
  );
}

function MockHeader({ title }) {
  return (
    <div className="wi-mock-header">
      <div className="wi-mock-breadcrumb">
        WORKSPACE <span>/</span> {title.toUpperCase()}
      </div>
      <div className="wi-mock-user">
        <div className="wi-mock-avatar">E</div>
        <div>
          <strong>Engineer</strong>
          <small>QUALITY CONTROL</small>
        </div>
      </div>
    </div>
  );
}

function MockDashboard({ stage }) {
  return (
    <>
      <div className="wi-mock-page-title">
        <div>
          <div className="wi-mock-eyebrow">MANUFACTURING / QUALITY</div>
          <h3>Production Overview</h3>
          <p>Monitor production performance and quality status.</p>
        </div>
      </div>

      <div className="wi-mock-kpis">
        {[
          ["Production Lots", "128", "+12 this month"],
          ["Inspection", "96.8%", "Inspection compliance"],
          ["Nonconformance", "04", "Open records"],
        ].map((item, i) => (
          <div className={`wi-mock-card ${stage >= 1 ? "stage-highlight" : ""}`} key={item[0]}>
            <small>{item[0]}</small>
            <strong>{item[1]}</strong>
            <span>{item[2]}</span>
          </div>
        ))}
      </div>

      <div className="wi-mock-section-grid">
        <div className={`wi-mock-panel ${stage >= 3 ? "stage-highlight" : ""}`}>
          <strong>Production Activity</strong>
          <div className="wi-mock-bar-list">
            {[72, 88, 55, 95].map((v, i) => (
              <div className="wi-mock-bar-row" key={i}>
                <span>{["Injection", "Painting", "Inspection", "Packing"][i]}</span>
                <div className="wi-mock-bar"><i style={{ width: `${v}%` }} /></div>
              </div>
            ))}
          </div>
        </div>
        <div className={`wi-mock-panel ${stage >= 2 ? "stage-highlight" : ""}`}>
          <strong>Quality Summary</strong>
          <div className="wi-mock-quality">
            <div className="wi-mock-quality-number">96.8%</div>
            <span>Inspection Pass Rate</span>
            <div className="wi-mock-status-line">
              <span>OK 96.8%</span>
              <span>NG 3.2%</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function MockControlPlan({ stage }) {
  return (
    <>
      <MockPageHeading title="Control Plan Management" subtitle="Manage approved process controls." />
      <div className="wi-mock-toolbar">
        <div className="wi-mock-select">{stage >= 1 ? "Painting" : "Select Process"} ▾</div>
        <button className="wi-mock-primary"><Plus size={12} /> Add Control Item</button>
      </div>
      <div className="wi-mock-table">
        <div className="wi-mock-table-head">
          <span>Process</span><span>Control Item</span><span>Method</span><span>Status</span>
        </div>
        <div className="wi-mock-table-row">
          <span>Painting</span><span>Surface Appearance</span><span>Visual Check</span><b className="wi-tag-green">Active</b>
        </div>
        <div className="wi-mock-table-row">
          <span>Painting</span><span>Color</span><span>Color Standard</span><b className="wi-tag-green">Active</b>
        </div>
        {stage >= 3 && (
          <div className="wi-mock-table-row wi-new-row">
            <span>Painting</span><span>Film Thickness</span><span>Thickness Gauge</span><b className="wi-tag-blue">New</b>
          </div>
        )}
      </div>
      {stage >= 2 && (
        <div className="wi-mock-modal">
          <div className="wi-mock-modal-head">
            <strong>Add Control Item</strong>
            <span>×</span>
          </div>
          <div className="wi-mock-form-grid">
            <MockField label="Process" value="Painting" />
            <MockField label="Control Item" value={stage >= 3 ? "Film Thickness" : "Enter item"} />
            <MockField label="Inspection Method" value={stage >= 3 ? "Thickness Gauge" : "Select method"} />
            <MockField label="Frequency" value={stage >= 3 ? "Every 2 Hours" : "Select frequency"} />
          </div>
          <div className="wi-mock-modal-footer">
            {stage >= 4 ? <span className="wi-mock-success"><CheckCircle2 size={12} /> Saved successfully</span> : <span>Required fields *</span>}
            <button className="wi-mock-primary"><Save size={11} /> Save</button>
          </div>
        </div>
      )}
    </>
  );
}

function MockProduction({ stage }) {
  return (
    <>
      <MockPageHeading title="Production Management" subtitle="Create and track production lots." />
      <div className="wi-mock-toolbar">
        <span className="wi-mock-muted">Production Records</span>
        <button className="wi-mock-primary"><Plus size={12} /> Create Production Lot</button>
      </div>
      <div className="wi-mock-panel wi-mock-form-panel">
        <strong>Create Production Lot</strong>
        <div className="wi-mock-form-grid">
          <MockField label="Model" value={stage >= 2 ? "737X" : "Select model"} />
          <MockField label="Part Name" value={stage >= 2 ? "Fuel Lid" : "Select part"} />
          <MockField label="Process" value={stage >= 1 ? "Injection Molding" : "Select process"} />
          <MockField label="Part No." value={stage >= 2 ? "NA" : "Enter part number"} />
          <MockField label="Production Lot" value={stage >= 2 ? "LOT-737X-001" : "Enter lot number"} />
          <MockField label="Material" value={stage >= 2 ? "ABS Black" : "Select material"} />
        </div>
        {stage >= 3 && (
          <div className="wi-mock-linked">
            <CheckCircle2 size={13} />
            <div><strong>Control Plan Linked</strong><small>Injection Molding · Approved Control Items</small></div>
          </div>
        )}
        <div className="wi-mock-modal-footer">
          {stage >= 4 && <span className="wi-mock-success"><CheckCircle2 size={12} /> Production lot created</span>}
          <button className="wi-mock-primary"><Save size={11} /> Save Production</button>
        </div>
      </div>
    </>
  );
}

function MockInspection({ stage }) {
  return (
    <>
      <MockPageHeading title="Daily Inspection" subtitle="Record inspection results against the Control Plan." />
      <div className="wi-mock-toolbar">
        <div className="wi-mock-select">{stage >= 1 ? "LOT-737X-001" : "Select Production Lot"} ▾</div>
        <span className="wi-mock-tag">Model 737X</span>
      </div>
      <div className="wi-mock-table">
        <div className="wi-mock-table-head">
          <span>Control Item</span><span>Standard</span><span>Actual</span><span>Result</span>
        </div>
        {[
          ["Surface Appearance", "No Defect", stage >= 3 ? "OK" : "—"],
          ["Color", "Black", stage >= 3 ? "Black" : "—"],
          ["Dimension", "As Spec", stage >= 3 ? "Pass" : "—"],
        ].map((r) => (
          <div className="wi-mock-table-row" key={r[0]}>
            <span>{r[0]}</span><span>{r[1]}</span>
            <span className={stage >= 3 ? "wi-mock-filled" : ""}>{r[2]}</span>
            <b className={stage >= 4 ? "wi-tag-green" : "wi-tag-gray"}>{stage >= 4 ? "OK" : "Pending"}</b>
          </div>
        ))}
      </div>
      <div className="wi-mock-modal-footer">
        {stage >= 4 && <span className="wi-mock-success"><CheckCircle2 size={12} /> Inspection saved</span>}
        <button className="wi-mock-primary"><Save size={11} /> Save Inspection</button>
      </div>
    </>
  );
}

function MockNC({ stage }) {
  return (
    <>
      <MockPageHeading title="Compliance & Nonconformance" subtitle="Manage quality issues and corrective actions." />
      <div className="wi-mock-table">
        <div className="wi-mock-table-head">
          <span>NC ID</span><span>Problem</span><span>Process</span><span>Status</span>
        </div>
        <div className={`wi-mock-table-row ${stage >= 1 ? "wi-selected-row" : ""}`}>
          <span>NC-0004</span><span>Surface Defect</span><span>Painting</span><b className="wi-tag-orange">Open</b>
        </div>
      </div>
      {stage >= 1 && (
        <div className="wi-mock-panel wi-mock-nc-detail">
          <div className="wi-mock-detail-title">
            <strong>NC-0004 · Surface Defect</strong>
            <span className="wi-tag-orange">Under Review</span>
          </div>
          <div className="wi-mock-form-grid">
            <MockField label="Containment Action" value={stage >= 2 ? "Hold affected lot" : "Pending"} />
            <MockField label="Root Cause" value={stage >= 3 ? "Process parameter variation" : "Pending analysis"} />
            <MockField label="Corrective Action" value={stage >= 3 ? "Review and adjust process" : "Pending"} />
            <MockField label="Verification" value={stage >= 4 ? "Effectiveness confirmed" : "Pending"} />
          </div>
          {stage >= 4 && <div className="wi-mock-success"><CheckCircle2 size={12} /> Verification completed</div>}
        </div>
      )}
    </>
  );
}

function MockProcessMining({ stage }) {
  return (
    <>
      <MockPageHeading title="Process Mining" subtitle="Analyze actual production event data." />
      <div className="wi-mock-toolbar">
        <div className="wi-mock-select">{stage >= 1 ? "LOT-737X-001" : "Select Production Lot"} ▾</div>
        <span className="wi-mock-tag">Event Log Analysis</span>
      </div>
      <div className="wi-mock-panel">
        <strong>Actual Process Flow</strong>
        <div className="wi-mock-flow">
          {["Production", "Injection", "Painting", "Inspection"].map((name, i) => (
            <div className="wi-mock-flow-item" key={name}>
              <div className={`wi-mock-flow-node ${stage >= 2 && i === 2 ? "wi-flow-focus" : ""}`}>
                <CheckCircle2 size={14} />
              </div>
              <small>{name}</small>
              {i < 3 && <span className="wi-mock-flow-arrow">→</span>}
            </div>
          ))}
        </div>
      </div>
      <div className="wi-mock-section-grid">
        <div className="wi-mock-panel">
          <strong>Process Duration</strong>
          <div className="wi-mock-big-number">4.5 <small>Hours</small></div>
          <span className="wi-mock-muted">Total lead time</span>
        </div>
        <div className={`wi-mock-panel ${stage >= 3 ? "stage-highlight" : ""}`}>
          <strong>Process Variation</strong>
          <div className="wi-mock-warning">
            <AlertTriangle size={15} />
            <div><b>{stage >= 3 ? "Delay Detected" : "No analysis selected"}</b><small>Painting process · Review required</small></div>
          </div>
        </div>
      </div>
      {stage >= 4 && <div className="wi-mock-linked"><CheckCircle2 size={13} /> Improvement opportunity identified</div>}
    </>
  );
}

function MockTraceability({ stage }) {
  return (
    <>
      <MockPageHeading title="Traceability" subtitle="Trace production and quality history by lot." />
      <div className="wi-mock-search">
        <Search size={14} />
        <span>{stage >= 1 ? "LOT-737X-001" : "Search Production Lot..."}</span>
        <button className="wi-mock-primary">Search</button>
      </div>
      {stage >= 2 && (
        <>
          <div className="wi-mock-lot-summary">
            <div><small>MODEL</small><strong>737X</strong></div>
            <div><small>PART</small><strong>Fuel Lid</strong></div>
            <div><small>LOT STATUS</small><strong className="wi-text-green">Completed</strong></div>
          </div>
          <div className="wi-mock-panel">
            <strong>Production History</strong>
            <div className="wi-mock-timeline">
              <div><i /><span>Injection Molding</span><small>Production record</small></div>
              <div><i /><span>Painting</span><small>Process record</small></div>
              <div><i /><span>Daily Inspection</span><small>Inspection result: OK</small></div>
            </div>
          </div>
          {stage >= 4 && (
            <div className="wi-mock-linked">
              <AlertTriangle size={13} />
              <div><strong>Related NC Records</strong><small>NC-0004 · Surface Defect · Linked history</small></div>
            </div>
          )}
        </>
      )}
    </>
  );
}

function MockPageHeading({ title, subtitle }) {
  return (
    <div className="wi-mock-page-title">
      <div>
        <div className="wi-mock-eyebrow">MANUFACTURING / QUALITY</div>
        <h3>{title}</h3>
        <p>{subtitle}</p>
      </div>
    </div>
  );
}

function MockField({ label, value }) {
  return (
    <div className="wi-mock-field">
      <small>{label}</small>
      <div>{value}</div>
    </div>
  );
}

function SimulationScreen({ step, activeAction, onReplay, isPlaying, onTogglePlay }) {
  const stage = activeAction;
  const Icon = step.icon;
  const action = step.actions[activeAction] || step.actions[0];

  const pageContent = {
    dashboard: <MockDashboard stage={stage} />,
    "control-plan": <MockControlPlan stage={stage} />,
    production: <MockProduction stage={stage} />,
    inspection: <MockInspection stage={stage} />,
    nonconformance: <MockNC stage={stage} />,
    "process-mining": <MockProcessMining stage={stage} />,
    traceability: <MockTraceability stage={stage} />,
  };

  return (
    <div className="wi-simulation">
      <div className="wi-sim-toolbar">
        <div className="wi-sim-toolbar-left">
          <span className="wi-sim-live-dot" />
          <strong>LIVE SIMULATION</strong>
          <span className="wi-sim-toolbar-sub">PPAP INTELLIGENCE</span>
        </div>
        <div className="wi-sim-controls">
          <button onClick={onTogglePlay} title={isPlaying ? "Pause" : "Play"}>
            {isPlaying ? <Pause size={13} /> : <Play size={13} />}
            {isPlaying ? "Pause" : "Play"}
          </button>
          <button onClick={onReplay} title="Replay">
            <RotateCcw size={13} /> Replay
          </button>
        </div>
      </div>

      <div className="wi-sim-app">
        <MockSidebar current={step.id} />
        <main className="wi-mock-main">
          <MockHeader title={step.title} />
          <div className="wi-mock-content">
            {pageContent[step.id]}
          </div>
        </main>

        <div
          key={`${step.id}-${activeAction}`}
          className="wi-sim-cursor"
          style={{
            left: `${action.position.x}%`,
            top: `${action.position.y}%`,
          }}
        >
          <MousePointer2 size={27} fill="#ffffff" stroke="#111827" strokeWidth={1.6} />
          <span className="wi-sim-click-ring" />
          <span className="wi-sim-cursor-label">{action.label}</span>
        </div>
      </div>

      <div className="wi-sim-status">
        <div className="wi-sim-status-icon"><Icon size={14} /></div>
        <div className="wi-sim-status-text">
          <small>SIMULATED ACTION</small>
          <strong>{action.label}</strong>
        </div>
        <div className="wi-sim-counter">
          {activeAction + 1} / {step.actions.length}
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   MAIN HELP GUIDE
========================================================= */

export default function HelpGuide({ onHide }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [activeAction, setActiveAction] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [completed, setCompleted] = useState([]);

  const step = steps[currentStep];
  const currentAction = step.actions[activeAction] || step.actions[0];
  const Icon = step.icon;

  // Reset the animation whenever the user changes WI section.
  useEffect(() => {
    setActiveAction(0);
    setIsPlaying(true);
  }, [currentStep]);

  // Run the simulated mouse actions one by one.
  useEffect(() => {
    if (!isPlaying) return;
    if (activeAction >= step.actions.length - 1) {
      setIsPlaying(false);
      return;
    }

    const timer = window.setTimeout(() => {
      setActiveAction((value) => value + 1);
    }, 1650);

    return () => window.clearTimeout(timer);
  }, [activeAction, currentStep, isPlaying, step.actions.length]);

  const goToStep = (index) => {
    if (index < 0 || index >= steps.length) return;
    setCurrentStep(index);
  };

  const handleNext = () => {
    setCompleted((prev) => [...new Set([...prev, currentStep])]);

    if (currentStep < steps.length - 1) {
      goToStep(currentStep + 1);
    } else {
      onHide?.();
    }
  };

  const handlePrevious = () => {
    goToStep(currentStep - 1);
  };

  const replay = () => {
    setActiveAction(0);
    setIsPlaying(true);
  };

  const togglePlay = () => {
    if (!isPlaying && activeAction >= step.actions.length - 1) {
      setActiveAction(0);
    }
    setIsPlaying((value) => !value);
  };

  const progress = ((currentStep + 1) / steps.length) * 100;

  return (
    <div className="wi-overlay">
      <style>{`
        .wi-overlay {
          position: fixed;
          inset: 0;
          z-index: 9999;
          background: rgba(15, 23, 42, .66);
          backdrop-filter: blur(5px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 18px;
          color: #172033;
          font-family: inherit;
        }
        .wi-window {
          width: min(1180px, 100%);
          max-height: 94vh;
          background: #f8fafc;
          border-radius: 17px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          box-shadow: 0 24px 80px rgba(0,0,0,.28);
        }
        .wi-topbar {
          background: #fff;
          border-bottom: 1px solid #e5eaf1;
          padding: 15px 22px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }
        .wi-topbar-brand { display:flex; align-items:center; gap:11px; }
        .wi-topbar-icon {
          width:37px;height:37px;border-radius:10px;
          background:#172033;color:#fff;display:grid;place-items:center;
        }
        .wi-topbar-brand strong { display:block;font-size:14px;letter-spacing:.3px; }
        .wi-topbar-brand small { display:block;color:#8490a3;font-size:10px;margin-top:2px; }
        .wi-close {
          border:0;background:#f1f5f9;color:#64748b;
          width:34px;height:34px;border-radius:9px;display:grid;place-items:center;cursor:pointer;
        }
        .wi-close:hover { background:#e2e8f0;color:#1e293b; }
        .wi-progress-wrap { padding:12px 22px 0;background:#fff; }
        .wi-progress-meta { display:flex;justify-content:space-between;color:#8290a4;font-size:10px;margin-bottom:7px; }
        .wi-progress-track { height:4px;background:#edf1f6;border-radius:9px;overflow:hidden; }
        .wi-progress-fill { height:100%;background:#2563eb;border-radius:9px;transition:width .3s; }
        .wi-step-nav {
          display:flex;gap:5px;padding:13px 22px 15px;background:#fff;
          border-bottom:1px solid #e5eaf1;overflow-x:auto;
        }
        .wi-step-tab {
          flex:1;min-width:100px;border:1px solid transparent;background:transparent;
          border-radius:9px;padding:9px 8px;display:flex;align-items:center;gap:8px;
          text-align:left;cursor:pointer;color:#758196;transition:.2s;
        }
        .wi-step-tab:hover { background:#f8fafc; }
        .wi-step-tab.active { background:#eff6ff;border-color:#dbeafe;color:#1d4ed8; }
        .wi-step-tab.done { color:#0f9871; }
        .wi-step-tab-icon { width:27px;height:27px;border-radius:7px;background:#f1f5f9;display:grid;place-items:center;flex-shrink:0; }
        .wi-step-tab.active .wi-step-tab-icon { background:#dbeafe; }
        .wi-step-tab-label strong { display:block;font-size:10px;white-space:nowrap; }
        .wi-step-tab-label small { display:block;font-size:9px;margin-top:2px;opacity:.75;white-space:nowrap; }
        .wi-body {
          display:grid;grid-template-columns:minmax(0,1.55fr) minmax(270px,.8fr);
          gap:17px;padding:17px 22px;overflow-y:auto;min-height:0;
        }
        .wi-left { min-width:0; }
        .wi-section-heading { display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;gap:10px; }
        .wi-section-heading h3 { font-size:13px;margin:0;color:#263247; }
        .wi-section-heading p { font-size:10px;color:#8a96a8;margin:4px 0 0; }
        .wi-demo-badge { font-size:9px;color:#64748b;background:#eaf0f6;border-radius:20px;padding:5px 8px;white-space:nowrap; }
        .wi-simulation { border:1px solid #dce3ec;border-radius:11px;overflow:hidden;background:#fff; }
        .wi-sim-toolbar { height:37px;background:#fff;border-bottom:1px solid #e7ecf2;display:flex;align-items:center;justify-content:space-between;padding:0 10px;gap:8px; }
        .wi-sim-toolbar-left { display:flex;align-items:center;gap:6px;min-width:0; }
        .wi-sim-toolbar-left strong { font-size:9px;letter-spacing:.6px;color:#334155;white-space:nowrap; }
        .wi-sim-toolbar-sub { font-size:8px;color:#a0aaba;border-left:1px solid #e2e8f0;padding-left:7px;white-space:nowrap; }
        .wi-sim-live-dot { width:6px;height:6px;background:#10b981;border-radius:50%;box-shadow:0 0 0 3px #d1fae5; }
        .wi-sim-controls { display:flex;gap:5px; }
        .wi-sim-controls button { border:1px solid #e2e8f0;background:#fff;color:#64748b;border-radius:5px;padding:4px 7px;font-size:9px;display:flex;align-items:center;gap:4px;cursor:pointer; }
        .wi-sim-controls button:hover { background:#f1f5f9;color:#1e293b; }
        .wi-sim-app { height:360px;display:flex;position:relative;background:#f7f9fc;overflow:hidden; }
        .wi-mock-sidebar { width:142px;flex-shrink:0;background:#fff;border-right:1px solid #e7ecf2;padding:12px 8px;position:relative; }
        .wi-mock-brand { display:flex;align-items:center;gap:7px;padding:2px 4px 17px; }
        .wi-mock-brand-icon { width:25px;height:25px;background:#172033;color:white;border-radius:7px;display:grid;place-items:center;font-size:13px;font-weight:800; }
        .wi-mock-brand strong { display:block;font-size:10px;line-height:1.1; }
        .wi-mock-brand small { display:block;font-size:7px;color:#8b96a7;letter-spacing:.5px; }
        .wi-mock-nav-title { color:#a0aabb;font-size:7px;letter-spacing:.8px;padding:0 6px 7px; }
        .wi-mock-nav-item { display:flex;align-items:center;gap:7px;padding:8px 6px;border-radius:5px;color:#748196;font-size:8px;margin-bottom:3px;white-space:nowrap; }
        .wi-mock-nav-item.active { background:#eff6ff;color:#2563eb;font-weight:700; }
        .wi-mock-sidebar-footer { position:absolute;bottom:10px;left:10px;font-size:7px;color:#9aa5b5;display:flex;align-items:center;gap:5px; }
        .wi-online-dot { width:5px;height:5px;background:#10b981;border-radius:50%; }
        .wi-mock-main { flex:1;min-width:0;display:flex;flex-direction:column; }
        .wi-mock-header { height:38px;background:#fff;border-bottom:1px solid #e7ecf2;display:flex;align-items:center;justify-content:space-between;padding:0 13px; }
        .wi-mock-breadcrumb { font-size:7px;color:#94a3b8;letter-spacing:.5px; }
        .wi-mock-breadcrumb span { margin:0 5px;color:#cbd5e1; }
        .wi-mock-user { display:flex;align-items:center;gap:6px; }
        .wi-mock-avatar { width:22px;height:22px;border-radius:50%;background:#e0e7ff;color:#4338ca;display:grid;place-items:center;font-size:9px;font-weight:700; }
        .wi-mock-user strong { display:block;font-size:8px; }
        .wi-mock-user small { display:block;font-size:6px;color:#9aa5b5; }
        .wi-mock-content { padding:14px;overflow:hidden;position:relative;flex:1; }
        .wi-mock-page-title { display:flex;justify-content:space-between;margin-bottom:13px; }
        .wi-mock-eyebrow { color:#94a3b8;font-size:7px;letter-spacing:.8px;margin-bottom:5px; }
        .wi-mock-page-title h3 { font-size:14px;margin:0;color:#1e293b;font-weight:700; }
        .wi-mock-page-title p { font-size:8px;color:#94a3b8;margin:4px 0 0; }
        .wi-mock-kpis { display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px; }
        .wi-mock-card,.wi-mock-panel { background:#fff;border:1px solid #e7ecf2;border-radius:7px;padding:10px;min-width:0; }
        .wi-mock-card small { display:block;color:#8a96a8;font-size:8px; }
        .wi-mock-card strong { display:block;font-size:19px;color:#243047;margin:5px 0 2px; }
        .wi-mock-card span { font-size:7px;color:#9aa5b5; }
        .wi-mock-section-grid { display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:9px; }
        .wi-mock-panel > strong { display:block;font-size:9px;color:#344054;margin-bottom:9px; }
        .wi-mock-bar-list { display:flex;flex-direction:column;gap:9px; }
        .wi-mock-bar-row { display:grid;grid-template-columns:62px 1fr;align-items:center;gap:6px;font-size:7px;color:#8290a4; }
        .wi-mock-bar { height:5px;background:#edf1f6;border-radius:9px;overflow:hidden; }
        .wi-mock-bar i { display:block;height:100%;background:#60a5fa;border-radius:9px; }
        .wi-mock-quality-number { font-size:23px;font-weight:800;color:#0f9871;margin-top:5px; }
        .wi-mock-quality > span { font-size:7px;color:#94a3b8; }
        .wi-mock-status-line { display:flex;justify-content:space-between;margin-top:12px;font-size:7px;color:#64748b; }
        .wi-mock-toolbar { display:flex;align-items:center;justify-content:space-between;gap:7px;margin-bottom:10px; }
        .wi-mock-select { border:1px solid #e2e8f0;background:white;border-radius:5px;padding:7px 9px;font-size:8px;color:#64748b;min-width:115px; }
        .wi-mock-primary { display:inline-flex;align-items:center;justify-content:center;gap:4px;border:0;border-radius:5px;background:#2563eb;color:white;padding:7px 9px;font-size:8px;white-space:nowrap; }
        .wi-mock-table { background:#fff;border:1px solid #e7ecf2;border-radius:7px;overflow:hidden; }
        .wi-mock-table-head,.wi-mock-table-row { display:grid;grid-template-columns:1.1fr 1.5fr 1.2fr .8fr;gap:5px;align-items:center;padding:9px 8px;font-size:7px; }
        .wi-mock-table-head { background:#f8fafc;color:#8290a4;font-weight:700; }
        .wi-mock-table-row { border-top:1px solid #edf1f6;color:#526176;min-height:34px; }
        .wi-mock-table-row span { overflow:hidden;text-overflow:ellipsis;white-space:nowrap; }
        .wi-tag-green,.wi-tag-blue,.wi-tag-orange,.wi-tag-gray { font-size:7px;font-weight:600;padding:4px 5px;border-radius:4px;text-align:center;white-space:nowrap; }
        .wi-tag-green { color:#059669;background:#d1fae5; }
        .wi-tag-blue { color:#2563eb;background:#dbeafe; }
        .wi-tag-orange { color:#c2410c;background:#ffedd5; }
        .wi-tag-gray { color:#64748b;background:#f1f5f9; }
        .wi-mock-form-panel { margin-top:8px; }
        .wi-mock-form-grid { display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:9px; }
        .wi-mock-field small { display:block;font-size:7px;color:#8793a5;margin-bottom:4px; }
        .wi-mock-field > div { min-height:25px;border:1px solid #e2e8f0;border-radius:4px;background:#fff;padding:6px;font-size:8px;color:#526176; }
        .wi-mock-modal { position:absolute;left:50%;top:52%;transform:translate(-50%,-50%);width:min(88%,380px);background:white;border:1px solid #dce3ec;border-radius:9px;padding:12px;box-shadow:0 12px 35px rgba(15,23,42,.18);z-index:2; }
        .wi-mock-modal-head { display:flex;justify-content:space-between;font-size:10px;padding-bottom:8px;border-bottom:1px solid #edf1f6; }
        .wi-mock-modal-head span { color:#94a3b8; }
        .wi-mock-modal-footer { display:flex;justify-content:space-between;align-items:center;gap:6px;margin-top:10px;font-size:7px;color:#94a3b8; }
        .wi-mock-success { display:inline-flex;align-items:center;gap:4px;color:#059669;font-size:8px;font-weight:700; }
        .wi-mock-linked { margin-top:9px;padding:8px;background:#ecfdf5;border:1px solid #bbf7d0;border-radius:6px;color:#059669;display:flex;align-items:center;gap:7px;font-size:8px; }
        .wi-mock-linked small { display:block;color:#6b9b88;font-size:7px;margin-top:2px; }
        .wi-mock-filled { color:#2563eb;font-weight:700; }
        .wi-mock-muted { font-size:8px;color:#94a3b8; }
        .wi-mock-tag { background:#eff6ff;color:#2563eb;font-size:7px;padding:5px 7px;border-radius:5px; }
        .wi-mock-nc-detail { margin-top:10px; }
        .wi-mock-detail-title { display:flex;align-items:center;justify-content:space-between;gap:5px;font-size:8px; }
        .wi-selected-row { background:#eff6ff; }
        .wi-new-row { background:#eff6ff; }
        .wi-mock-warning { display:flex;align-items:center;gap:8px;background:#fff7ed;color:#c2410c;padding:9px;border-radius:6px; }
        .wi-mock-warning b { display:block;font-size:8px; }
        .wi-mock-warning small { display:block;font-size:7px;color:#a16207;margin-top:3px; }
        .wi-mock-flow { display:flex;justify-content:space-between;align-items:center;margin-top:17px;padding:0 5px; }
        .wi-mock-flow-item { position:relative;display:flex;flex-direction:column;align-items:center;gap:5px;flex:1; }
        .wi-mock-flow-node { width:29px;height:29px;border-radius:50%;background:#eff6ff;color:#2563eb;display:grid;place-items:center;border:1px solid #bfdbfe; }
        .wi-flow-focus { background:#fef3c7;color:#d97706;border-color:#fcd34d; }
        .wi-mock-flow-item small { font-size:7px;color:#64748b; }
        .wi-mock-flow-arrow { position:absolute;right:-6px;top:8px;color:#94a3b8;font-size:12px; }
        .wi-mock-big-number { font-size:24px;color:#334155;font-weight:800;margin:7px 0; }
        .wi-mock-big-number small { font-size:8px;color:#94a3b8;font-weight:400; }
        .wi-mock-search { display:flex;align-items:center;gap:8px;background:#fff;border:1px solid #e2e8f0;border-radius:6px;padding:5px 7px;color:#94a3b8;font-size:8px;margin-bottom:10px; }
        .wi-mock-search span { flex:1;color:#475569; }
        .wi-mock-lot-summary { display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin-bottom:9px; }
        .wi-mock-lot-summary > div { background:white;border:1px solid #e7ecf2;border-radius:6px;padding:8px; }
        .wi-mock-lot-summary small { display:block;color:#94a3b8;font-size:7px; }
        .wi-mock-lot-summary strong { display:block;font-size:10px;margin-top:4px; }
        .wi-text-green { color:#059669; }
        .wi-mock-timeline { margin:7px 0 0 4px;border-left:1px solid #cbd5e1;padding-left:13px; }
        .wi-mock-timeline > div { position:relative;padding-bottom:11px; }
        .wi-mock-timeline i { position:absolute;left:-17px;top:2px;width:7px;height:7px;border-radius:50%;background:#3b82f6;border:2px solid white;box-shadow:0 0 0 1px #93c5fd; }
        .wi-mock-timeline span { display:block;font-size:8px;color:#475569;font-weight:700; }
        .wi-mock-timeline small { display:block;font-size:7px;color:#94a3b8;margin-top:2px; }
        .stage-highlight { outline:2px solid #93c5fd;outline-offset:1px; }
        .wi-sim-cursor { position:absolute;z-index:5;pointer-events:none;transform:translate(-3px,-3px);transition:left .85s cubic-bezier(.2,.8,.2,1),top .85s cubic-bezier(.2,.8,.2,1);filter:drop-shadow(0 2px 2px rgba(0,0,0,.25)); }
        .wi-sim-click-ring { position:absolute;width:25px;height:25px;border:2px solid #ef4444;border-radius:50%;left:2px;top:2px;animation:wi-click .8s ease-out infinite; }
        .wi-sim-cursor-label { position:absolute;left:20px;top:23px;background:#172033;color:white;font-size:8px;padding:5px 7px;border-radius:4px;white-space:nowrap;box-shadow:0 3px 8px #0002; }
        @keyframes wi-click { 0%{transform:scale(.5);opacity:.9} 100%{transform:scale(1.8);opacity:0} }
        .wi-sim-status { display:flex;align-items:center;gap:9px;padding:9px 11px;background:#f8fafc;border-top:1px solid #e7ecf2; }
        .wi-sim-status-icon { width:27px;height:27px;border-radius:7px;background:#eff6ff;color:#2563eb;display:grid;place-items:center; }
        .wi-sim-status-text { flex:1; }
        .wi-sim-status-text small { display:block;font-size:7px;color:#94a3b8;letter-spacing:.5px; }
        .wi-sim-status-text strong { display:block;font-size:9px;color:#334155;margin-top:2px; }
        .wi-sim-counter { font-size:9px;color:#64748b;font-weight:700; }
        .wi-right { min-width:0;display:flex;flex-direction:column;gap:11px; }
        .wi-instruction-card { background:#fff;border:1px solid #e5eaf1;border-radius:10px;padding:13px; }
        .wi-instruction-title { display:flex;align-items:center;gap:8px;margin-bottom:12px; }
        .wi-instruction-icon { width:29px;height:29px;border-radius:8px;display:grid;place-items:center;background:#eff6ff;color:#2563eb; }
        .wi-instruction-title strong { display:block;font-size:12px;color:#263247; }
        .wi-instruction-title small { display:block;font-size:9px;color:#94a3b8;margin-top:2px; }
        .wi-instruction-list { display:flex;flex-direction:column;gap:5px; }
        .wi-instruction-item { display:flex;align-items:flex-start;gap:8px;padding:8px 7px;border-radius:7px;color:#718096;transition:.2s; }
        .wi-instruction-item.active { background:#eff6ff;color:#1d4ed8; }
        .wi-instruction-item.done { color:#0f9871; }
        .wi-instruction-number { width:19px;height:19px;border-radius:50%;background:#f1f5f9;display:grid;place-items:center;flex-shrink:0;font-size:9px;font-weight:700; }
        .wi-instruction-item.active .wi-instruction-number { background:#2563eb;color:white; }
        .wi-instruction-item.done .wi-instruction-number { background:#d1fae5;color:#059669; }
        .wi-instruction-item span { font-size:10px;line-height:1.5; }
        .wi-focus-card { background:#eff6ff;border:1px solid #dbeafe;border-radius:9px;padding:11px; }
        .wi-focus-label { font-size:8px;color:#3b82f6;font-weight:800;letter-spacing:.7px; }
        .wi-focus-text { font-size:11px;color:#1e40af;font-weight:700;margin-top:5px; }
        .wi-result-card { background:#ecfdf5;border:1px solid #d1fae5;border-radius:9px;padding:11px; }
        .wi-result-title { display:flex;align-items:center;gap:6px;color:#059669;font-size:9px;font-weight:800; }
        .wi-result-card p { font-size:10px;line-height:1.5;color:#477a67;margin:6px 0 0; }
        .wi-footer { background:white;border-top:1px solid #e5eaf1;padding:12px 22px;display:flex;align-items:center;justify-content:space-between;gap:10px; }
        .wi-footer-note { font-size:9px;color:#94a3b8; }
        .wi-footer-actions { display:flex;gap:7px; }
        .wi-btn { border:1px solid #e2e8f0;background:#fff;color:#64748b;padding:8px 12px;border-radius:7px;font-size:10px;display:flex;align-items:center;gap:6px;cursor:pointer; }
        .wi-btn:disabled { opacity:.35;cursor:not-allowed; }
        .wi-btn-primary { background:#2563eb;border-color:#2563eb;color:white; }
        .wi-btn-primary:hover { background:#1d4ed8; }
        @media(max-width:850px) {
          .wi-overlay { padding:0;align-items:stretch; }
          .wi-window { max-height:100vh;border-radius:0; }
          .wi-body { grid-template-columns:1fr; }
          .wi-right { display:grid;grid-template-columns:1fr 1fr; }
          .wi-instruction-card { grid-column:1/-1; }
          .wi-step-tab { min-width:90px; }
        }
        @media(max-width:560px) {
          .wi-topbar { padding:11px 13px; }
          .wi-progress-wrap,.wi-step-nav { padding-left:13px;padding-right:13px; }
          .wi-body { padding:12px; }
          .wi-sim-app { height:300px; }
          .wi-mock-sidebar { width:105px;padding:9px 5px; }
          .wi-mock-nav-item { font-size:7px;gap:4px;padding:7px 4px; }
          .wi-mock-nav-item svg { width:11px;height:11px; }
          .wi-mock-content { padding:9px; }
          .wi-mock-page-title h3 { font-size:11px; }
          .wi-mock-card { padding:7px; }
          .wi-mock-card strong { font-size:15px; }
          .wi-mock-table-head,.wi-mock-table-row { padding:7px 5px;font-size:6px; }
          .wi-right { display:flex; }
          .wi-footer { padding:10px 13px; }
          .wi-footer-note { display:none; }
          .wi-step-tab { min-width:85px;padding:7px 5px; }
          .wi-step-tab-label strong { font-size:9px; }
        }
      `}</style>

      <div className="wi-window">
        {/* Header */}
        <div className="wi-topbar">
          <div className="wi-topbar-brand">
            <div className="wi-topbar-icon"><ClipboardList size={19} /></div>
            <div>
              <strong>WORK INSTRUCTION</strong>
              <small>PPAP INTELLIGENCE · SYSTEM GUIDE</small>
            </div>
          </div>
          <button className="wi-close" onClick={onHide} title="Close guide">
            <X size={17} />
          </button>
        </div>

        {/* Progress */}
        <div className="wi-progress-wrap">
          <div className="wi-progress-meta">
            <span>GUIDE PROGRESS</span>
            <span>{currentStep + 1} OF {steps.length} SECTIONS</span>
          </div>
          <div className="wi-progress-track">
            <div className="wi-progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>

        {/* Step navigation */}
        <div className="wi-step-nav">
          {steps.map((item, index) => {
            const StepIcon = item.icon;
            const isDone = completed.includes(index);
            return (
              <button
                key={item.id}
                className={`wi-step-tab ${currentStep === index ? "active" : ""} ${isDone ? "done" : ""}`}
                onClick={() => goToStep(index)}
              >
                <div className="wi-step-tab-icon">
                  {isDone ? <Check size={14} /> : <StepIcon size={14} />}
                </div>
                <div className="wi-step-tab-label">
                  <strong>{item.title}</strong>
                  <small>{item.th}</small>
                </div>
              </button>
            );
          })}
        </div>

        {/* Main content */}
        <div className="wi-body">
          <section className="wi-left">
            <div className="wi-section-heading">
              <div>
                <h3>{step.title} — Interactive Walkthrough</h3>
                <p>{step.description}</p>
              </div>
              <span className="wi-demo-badge">SIMULATED UI</span>
            </div>

            <SimulationScreen
              step={step}
              activeAction={activeAction}
              onReplay={replay}
              isPlaying={isPlaying}
              onTogglePlay={togglePlay}
            />
          </section>

          <aside className="wi-right">
            <div className="wi-instruction-card">
              <div className="wi-instruction-title">
                <div className="wi-instruction-icon"><Icon size={16} /></div>
                <div>
                  <strong>{step.title}</strong>
                  <small>{step.th}</small>
                </div>
              </div>

              <div className="wi-instruction-list">
                {step.instructions.map((instruction, index) => {
                  const isDone = index < currentAction.instruction;
                  const isActive = index === currentAction.instruction;

                  return (
                    <div
                      className={`wi-instruction-item ${isActive ? "active" : ""} ${isDone ? "done" : ""}`}
                      key={`${step.id}-${index}`}
                    >
                      <div className="wi-instruction-number">
                        {isDone ? <Check size={11} /> : index + 1}
                      </div>
                      <span>{instruction}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="wi-focus-card">
              <div className="wi-focus-label">CURRENT ACTION</div>
              <div className="wi-focus-text">{currentAction.label}</div>
            </div>

            <div className="wi-result-card">
              <div className="wi-result-title">
                <CheckCircle2 size={14} />
                EXPECTED RESULT
              </div>
              <p>{step.result}</p>
            </div>
          </aside>
        </div>

        {/* Footer */}
        <div className="wi-footer">
          <div className="wi-footer-note">
            Follow the animated cursor to understand each operation.
          </div>
          <div className="wi-footer-actions">
            <button
              className="wi-btn"
              onClick={handlePrevious}
              disabled={currentStep === 0}
            >
              <ChevronLeft size={14} /> Previous
            </button>
            <button className="wi-btn wi-btn-primary" onClick={handleNext}>
              {currentStep === steps.length - 1 ? "Finish Guide" : "Next Step"}
              {currentStep !== steps.length - 1 && <ChevronRight size={14} />}
              {currentStep === steps.length - 1 && <CheckCircle2 size={14} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
