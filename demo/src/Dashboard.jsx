
import { useState } from "react";

import {
  Eye,
  LayoutDashboard,
  Users,
  ClipboardList,
  Activity,
  Settings,
  LogOut,
  Bell,
  Search,
  Plus,
  ArrowUpRight,
  ShieldCheck,
  Clock,
  FileText,
  ChevronRight,
} from "lucide-react";

import "./Dashboard.css";
import Patients from "./Patients";
import Screening from "./Screening";

function Dashboard({ onLogout }) {
  const [activePage, setActivePage] = useState("Dashboard");

  // Shared application data
  const [patients, setPatients] = useState([]);
  const [screenings, setScreenings] = useState([]);

  // Navigation
  const handleNavigation = (page) => {
    setActivePage(page);
  };

  // Screening statistics (real data only)
  const totalScreenings = screenings.length;

  const looksFine = screenings.filter(
    (s) => s.result === "Below cataract threshold"
  ).length;

  const needsReview = screenings.filter(
    (s) =>
      s.result === "Not Sure" ||
      s.result === "Needs Review"
  ).length;

  const likelyCataract = screenings.filter(
    (s) => s.result === "Cataract flagged"
  ).length;

  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Patients", icon: Users },
    { name: "New Screening", icon: Eye },
    { name: "Screening History", icon: ClipboardList },
    { name: "AI Assistant", icon: Activity },
    { name: "Settings", icon: Settings },
  ];

  const stats = [
    {
      title: "Total Screenings",
      value: totalScreenings,
      change: "Total screening records",
      icon: Eye,
      color: "blue",
    },
    {
      title: "Both eyes below cutoff",
      value: looksFine,
      change: "Both scores below the demo cutoff",
      icon: ShieldCheck,
      color: "green",
    },
    {
      title: "Needs Review",
      value: needsReview,
      change: "Specialist review advised",
      icon: Clock,
      color: "orange",
    },
    {
      title: "At least one eye flagged",
      value: likelyCataract,
      change: "Further evaluation needed",
      icon: Activity,
      color: "purple",
    },
  ];

  // Show Patients page
  if (activePage === "Patients") {
    return (
      <Patients
        onBack={() => setActivePage("Dashboard")}
        patients={patients}
        setPatients={setPatients}
      />
    );
  }

  // Show Screening page
  if (activePage === "New Screening") {
    return (
      <Screening
        onBack={() => setActivePage("Dashboard")}
        patients={patients}
        setScreenings={setScreenings}
      />
    );
  }

  // Other pages are not implemented yet
  if (
    activePage !== "Dashboard"
  ) {
    return (
      <div className="dashboard-layout">
        <main className="dashboard-main">
          <button
            className="view-all"
            onClick={() => setActivePage("Dashboard")}
          >
            <ChevronRight
              size={16}
              style={{ transform: "rotate(180deg)" }}
            />
            Back to Dashboard
          </button>

          <div className="recent-card">
            <h2>{activePage}</h2>
            <p>This module will be developed in the next stage.</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="dashboard-layout">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="dashboard-brand">
          <div className="dashboard-logo">
            <Eye size={25} />
          </div>

          <span>
            CataSaarthi <b>AI</b>
          </span>
        </div>

        <div className="menu-heading">
          MAIN MENU
        </div>

        <nav className="sidebar-menu">

          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`menu-item ${
                  activePage === item.name ? "active" : ""
                }`}
                onClick={() => handleNavigation(item.name)}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            );
          })}

        </nav>

        <div className="sidebar-bottom">

          <div className="help-card">
            <ShieldCheck size={22} />

            <h4>Responsible AI</h4>

            <p>
              Supporting healthcare professionals
              with AI-assisted screening.
            </p>
          </div>

          <button
            className="menu-item logout-button"
            onClick={onLogout}
          >
            <LogOut size={19} />
            <span>Log Out</span>
          </button>

        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="dashboard-main">

        {/* TOPBAR */}
        <header className="topbar">

          <div>
            <span className="topbar-label">
              WORKSPACE
            </span>

            <h2>Dashboard</h2>
          </div>

          <div className="topbar-actions">

            <button className="icon-button">
              <Search size={19} />
            </button>

            <button className="icon-button notification">
              <Bell size={19} />
            </button>

            <div className="user-profile">

              <div className="user-avatar">A</div>

              <div>
                <strong>Administrator</strong>
                <small>Healthcare Team</small>
              </div>

            </div>
          </div>
        </header>

        {/* WELCOME SECTION */}
        <section className="welcome-section">

          <div>
            <span className="welcome-date">
              CATASAARTHI AI WORKSPACE
            </span>

            <h1>
              Welcome back, Administrator! 👋
            </h1>

            <p>
              Here's an overview of your cataract
              screening activity.
            </p>
          </div>

          <button
            className="menu-item logout-button"
            onClick={onLogout}
          >
            <LogOut size={19} />
            <span>Log Out</span>
          </button>

        </section>

        {/* STATISTICS */}
        <section className="stats-grid">

          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div className="stat-card" key={stat.title}>

                <div className="stat-top">

                  <div className={`stat-icon ${stat.color}`}>
                    <Icon size={21} />
                  </div>

                  <ArrowUpRight
                    size={17}
                    className="stat-arrow"
                  />

                </div>

                <h2>{stat.value}</h2>

                <h4>{stat.title}</h4>

                <p>{stat.change}</p>

              </div>
            );
          })}

        </section>

        {/* CONTENT GRID */}
        <section className="dashboard-content">

          {/* RECENT SCREENINGS */}
          <div className="recent-card">

            <div className="section-header">

              <div>
                <h3>Recent Screenings</h3>

                <p>
                  Latest patient screening records
                </p>
              </div>

              <button
                className="view-all"
                onClick={() =>
                  handleNavigation("Screening History")
                }
              >
                View All
                <ChevronRight size={16} />
              </button>

            </div>

            <div className="table-wrapper">

              <table>

                <thead>
                  <tr>
                    <th>Patient ID</th>
                    <th>Patient</th>
                    <th>Date</th>
                    <th>Eye Results</th>
                  </tr>
                </thead>

                <tbody>

                  {screenings.length > 0 ? (

                    screenings.slice(-5).reverse().map(
                      (item, index) => (
                        <tr key={item.id || index}>

                          <td className="patient-id">
                            {item.patientId || `CS00${index + 1}`}
                          </td>

                          <td>
                            {item.patientName ||
                              item.patient ||
                              "Registered Patient"}
                          </td>

                          <td>
                            {item.date || "-"}
                          </td>

                          <td>
                            <ul className="eye-result-list">
                              {item.eyeResults.map(({ eye, label }) => (
                                <li key={eye}>
                                  <strong>{eye}</strong>
                                  <span className={`result-badge ${
                                    label === "Cataract flagged" ? "warning" : "normal"
                                  }`}>
                                    {label}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          </td>

                        </tr>
                      )
                    )

                  ) : (

                    <tr>
                      <td colSpan="4">
                        No screening records available yet.
                      </td>
                    </tr>

                  )}

                </tbody>

              </table>

            </div>
          </div>

          {/* QUICK ACTIONS */}
          <div className="quick-card">

            <h3>Quick Actions</h3>

            <p>Access important features</p>

            <button
              onClick={() =>
                handleNavigation("New Screening")
              }
            >
              <div className="quick-icon teal">
                <Plus size={20} />
              </div>

              <div>
                <strong>New Screening</strong>
                <small>
                  Start an AI-assisted screening
                </small>
              </div>

              <ChevronRight size={18} />
            </button>

            <button
              onClick={() =>
                handleNavigation("Patients")
              }
            >
              <div className="quick-icon blue">
                <Users size={20} />
              </div>

              <div>
                <strong>Add Patient</strong>
                <small>
                  Register a new patient
                </small>
              </div>

              <ChevronRight size={18} />
            </button>

            <button
              onClick={() =>
                handleNavigation("Screening History")
              }
            >
              <div className="quick-icon purple">
                <FileText size={20} />
              </div>

              <div>
                <strong>View Reports</strong>
                <small>
                  Explore screening records
                </small>
              </div>

              <ChevronRight size={18} />
            </button>

          </div>

        </section>

        {/* FOOTER */}
        <footer className="dashboard-footer">

          <span>© 2026 CataSaarthi AI</span>

          <span>
            <ShieldCheck size={15} />
            AI-assisted screening support, not a medical diagnosis.
          </span>

        </footer>

      </main>
    </div>
  );
}

export default Dashboard;
