
import { useMemo, useState } from "react";
import {
  ClipboardList,
  Factory,
  SearchCheck,
  AlertTriangle,
  GitBranch,
  History,
  Settings,
  LayoutDashboard,
  HelpCircle,
  Package,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RefreshCw,
} from "lucide-react";

import ControlPlan from "./pages/ControlPlan";
import Production from "./pages/Production";
import Inspection from "./pages/Inspection";
import Nonconformance from "./pages/Nonconformance";
import ProcessMining from "./pages/ProcessMining";
import Traceability from "./pages/Traceability";
import HelpGuide from "./components/HelpGuide";

import "./App.css";

const GUIDE_KEY = "ppap-help-guide-hidden";

const menuItems = [
  { name: "Dashboard", label: "สรุปข้อมูล", icon: LayoutDashboard },
  { name: "Control Plan", label: "แผนควบคุมคุณภาพ", icon: ClipboardList },
  { name: "Production", label: "ข้อมูลการผลิต", icon: Factory },
  { name: "Daily Inspection", label: "ตรวจสอบคุณภาพ", icon: SearchCheck },
  { name: "Compliance & NC", label: "จัดการปัญหาคุณภาพ", icon: AlertTriangle },
  { name: "Process Mining", label: "วิเคราะห์กระบวนการ", icon: GitBranch },
  { name: "Traceability", label: "ตรวจสอบย้อนกลับ", icon: History },
];

function readStorage(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function Dashboard({ onNavigate }) {
  const [refreshKey, setRefreshKey] = useState(0);

  const data = useMemo(() => {
    const lots = readStorage("ppap-production-lots");
    const inspections = readStorage("ppap-inspection-records");
    const ncs = readStorage("ppap-nonconformances");
    const plans = readStorage("ppap-control-plans");

    const totalQty = lots.reduce((sum, lot) => {
      return (
        sum +
        Number(
          lot.actualQty ??
            lot.producedQty ??
            lot.quantity ??
            lot.actualQuantity ??
            0
        )
      );
    }, 0);

    const passed = inspections.filter(
      (item) =>
        String(item.overallResult || item.result || "").toUpperCase() === "PASS"
    ).length;

    const failed = inspections.filter(
      (item) =>
        String(item.overallResult || item.result || "").toUpperCase() === "FAIL"
    ).length;

    const openNC = ncs.filter((item) => {
      const status = String(item.status || "").toLowerCase();
      return !["closed", "completed", "verified"].includes(status);
    }).length;

    return {
      lotCount: lots.length,
      inspectionCount: inspections.length,
      planCount: plans.length,
      totalQty,
      passed,
      failed,
      openNC,
    };
  }, [refreshKey]);

  const stats = [
    {
      label: "Production Lots",
      thai: "จำนวน Lot การผลิต",
      value: data.lotCount,
      icon: Package,
      color: "blue",
      page: "Production",
    },
    {
      label: "Inspection PASS",
      thai: "ผลตรวจสอบผ่าน",
      value: data.passed,
      icon: CheckCircle2,
      color: "green",
      page: "Daily Inspection",
    },
    {
      label: "Inspection FAIL",
      thai: "ผลตรวจสอบไม่ผ่าน",
      value: data.failed,
      icon: XCircle,
      color: "red",
      page: "Daily Inspection",
    },
    {
      label: "Open NC",
      thai: "ปัญหาที่ยังไม่ปิด",
      value: data.openNC,
      icon: AlertTriangle,
      color: "orange",
      page: "Compliance & NC",
    },
  ];

  return (
    <div className="dashboard-page">
      {/* HEADER */}
      <div className="dashboard-heading">
        <div>
          <span className="dashboard-eyebrow">
            MANUFACTURING QUALITY MANAGEMENT
          </span>
          <h1>Dashboard</h1>
          <p>Production & Quality Overview</p>
        </div>

        <button
          className="dashboard-refresh"
          onClick={() => setRefreshKey((value) => value + 1)}
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      {/* MODEL */}
      <section className="model-overview">
        <div className="model-icon">
          <Package size={25} />
        </div>

        <div className="model-information">
          <span>SELECTED PRODUCTION MODEL</span>
          <h2>737X – Fuel Lid</h2>
          <p>
            Part No: NA <span>•</span> Material: ABS Black
          </p>
        </div>

        <div className="model-tag">
          <span className="black-dot" />
          BLACK ABS
        </div>
      </section>

      {/* KPI */}
      <section className="dashboard-section dashboard-kpi-section">
        <div className="dashboard-section-heading">
          <div>
            <h2>สถานะการดำเนินงาน</h2>
            <p>Production & Quality Performance</p>
          </div>
        </div>

        <div className="dashboard-kpi-grid">
          {stats.map((item) => {
            const Icon = item.icon;

            return (
              <button
                className="dashboard-kpi-card"
                key={item.label}
                onClick={() => onNavigate(item.page)}
              >
                <div className={`kpi-icon ${item.color}`}>
                  <Icon size={20} />
                </div>
                <div className="kpi-value">{item.value}</div>
                <strong>{item.label}</strong>
                <span>{item.thai}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* SUMMARY */}
      <div className="dashboard-lower-grid">
        <section className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h3>ข้อมูลการผลิต</h3>
              <span>Production Summary</span>
            </div>
            <button onClick={() => onNavigate("Production")}>
              ดูรายละเอียด <ArrowRight size={14} />
            </button>
          </div>

          <div className="summary-data-row">
            <span>Production Lots</span>
            <strong>{data.lotCount}</strong>
          </div>

          <div className="summary-data-row">
            <span>จำนวนผลิตรวมที่บันทึก</span>
            <strong>{data.totalQty.toLocaleString()}</strong>
          </div>

          <div className="summary-data-row">
            <span>Control Plan Records</span>
            <strong>{data.planCount}</strong>
          </div>

          <div className="summary-data-row">
            <span>Inspection Records</span>
            <strong>{data.inspectionCount}</strong>
          </div>
        </section>

        <section className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h3>การติดตามคุณภาพ</h3>
              <span>Quality Monitoring</span>
            </div>
            <button onClick={() => onNavigate("Compliance & NC")}>
              ดู NC <ArrowRight size={14} />
            </button>
          </div>

          <div className="quality-status-row">
            <div className="quality-status-icon green">
              <CheckCircle2 size={18} />
            </div>
            <div>
              <strong>ผ่านมาตรฐาน (PASS)</strong>
              <span>Inspection Passed</span>
            </div>
            <b>{data.passed}</b>
          </div>

          <div className="quality-status-row">
            <div className="quality-status-icon red">
              <XCircle size={18} />
            </div>
            <div>
              <strong>ไม่ผ่านมาตรฐาน (FAIL)</strong>
              <span>Inspection Failed</span>
            </div>
            <b>{data.failed}</b>
          </div>

          <div className="quality-status-row">
            <div className="quality-status-icon orange">
              <AlertTriangle size={18} />
            </div>
            <div>
              <strong>ปัญหาที่ยังเปิดอยู่</strong>
              <span>Open Nonconformance</span>
            </div>
            <b>{data.openNC}</b>
          </div>
        </section>
      </div>
    </div>
  );
}

function App() {
  const [activePage, setActivePage] = useState("Dashboard");

  const [showHelp, setShowHelp] = useState(() => {
    return localStorage.getItem(GUIDE_KEY) !== "true";
  });

  function hideHelp() {
    localStorage.setItem(GUIDE_KEY, "true");
    setShowHelp(false);
  }

  function renderPage() {
    switch (activePage) {
      case "Dashboard":
        return <Dashboard onNavigate={setActivePage} />;
      case "Control Plan":
        return <ControlPlan />;
      case "Production":
        return <Production />;
      case "Daily Inspection":
        return <Inspection />;
      case "Compliance & NC":
        return <Nonconformance />;
      case "Process Mining":
        return <ProcessMining onNavigate={setActivePage} />;
      case "Traceability":
        return <Traceability />;
      default:
        return (
          <div className="coming-soon">
            <div className="coming-icon">
              <LayoutDashboard size={28} />
            </div>
            <h2>{activePage}</h2>
            <p>โมดูลนี้อยู่ระหว่างการพัฒนา</p>
            <span>MODULE IN DEVELOPMENT</span>
          </div>
        );
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">P</div>
          <div>
            <strong>PPAP INTELLIGENCE</strong>
            <span>Production Process System</span>
          </div>
        </div>

        <div className="sidebar-label">MAIN WORKSPACE / เมนูหลัก</div>

        <nav className="menu">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={
                  activePage === item.name
                    ? "menu-item active"
                    : "menu-item"
                }
                onClick={() => setActivePage(item.name)}
              >
                <Icon size={18} />
                <span>
                  <span className="menu-item-en">{item.name}</span>
                  <span className="menu-item-th">{item.label}</span>
                </span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <Settings size={17} />
          <span>Prototype Version 1.0</span>
        </div>
      </aside>

      <main
        className={
          activePage === "Dashboard"
            ? "main-area dashboard-main-area"
            : "main-area"
        }
      >
        <header className="topbar">
          <div>
            <span className="topbar-label">
              MANUFACTURING / QUALITY MANAGEMENT
            </span>
            <span className="topbar-page">
              {menuItems.find((item) => item.name === activePage)?.label ||
                activePage}
            </span>
          </div>

          <div className="topbar-actions">
            <button
              className="help-button"
              onClick={() => setShowHelp(true)}
              title="เปิดคู่มือการใช้งาน"
            >
              <HelpCircle size={17} />
              <span>คู่มือการใช้งาน / Help Guide</span>
            </button>

            <div className="user-chip">
              <span className="user-avatar">E</span>
              <span>Engineer</span>
            </div>
          </div>
        </header>

        {renderPage()}
      </main>

      {showHelp && <HelpGuide onHide={hideHelp} />}
    </div>
  );
}

export default App;
