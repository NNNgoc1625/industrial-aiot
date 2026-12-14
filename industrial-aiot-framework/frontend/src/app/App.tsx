import {
  Activity,
  Bell,
  Users,
  LogOut,
  History,
  ChevronDown,
  CircleHelp,
  LayoutDashboard,
  Menu,
  RadioTower,
  Settings2,
  ShieldCheck,
} from "lucide-react";
import { AuthProvider, useAuth } from "../features/auth/AuthProvider";
import LoginPage from "../features/auth/LoginPage";
import UsersPage from "../features/users/UsersPage";
import { useState } from "react";
import EventsPage from "../features/events/EventsPage";
import DataValidationPage from "../features/data-validation/DataValidationPage";
import MonitoringPage from "../features/monitoring/MonitoringPage";
import { apiBaseUrl } from "../shared/api/client";
import { apiConnection } from "../features/monitoring/monitoringStatus";
import { useMonitoringData } from "../features/monitoring/useMonitoringData";

type PageId = "monitoring" | "validation" | "events" | "users";

export default function App() {
  return <AuthProvider><AuthGate /></AuthProvider>;
}

function AuthGate() {
  const auth = useAuth();
  if (auth.loading) return <main className="auth-screen"><div className="auth-card" role="status"><span className="loader" /><p>Đang kiểm tra phiên đăng nhập…</p></div></main>;
  if (auth.error) return <main className="auth-screen"><section className="auth-card"><h1>Chưa kết nối được hệ thống</h1><p role="alert">{auth.error}</p><button className="button button-primary" onClick={auth.retry}>Thử kết nối lại</button></section></main>;
  return auth.user ? <AuthenticatedApp key={auth.user.id} /> : <LoginPage />;
}

function AuthenticatedApp() {
  const auth = useAuth();
  const user = auth.user!;
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const logout = async () => {
    if (loggingOut) return;
    setLoggingOut(true); setLogoutError("");
    try { await auth.logout(); }
    catch (error) { setLogoutError(error instanceof Error ? error.message : "Không đăng xuất được."); }
    finally { setLoggingOut(false); }
  };
  const [page, setPage] = useState<PageId>("monitoring");
  const [demoMode, setDemoMode] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const monitoring = useMonitoringData(demoMode);
  const connection = demoMode ? { label: "DEMO", tone: "demo" }
    : apiConnection(monitoring.updatedAt, monitoring.errors, monitoring.now, monitoring.refreshing);
  const apiOnline = connection.tone === "online";

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenuOpen ? "menu-open" : ""}`}>
        <a className="brand" href="#" aria-label="Industrial AIoT Operator">
          <span className="brand-mark"><Activity size={20} /></span>
          <span className="brand-copy"><strong>INDUSTRIAL <span>AIoT</span></strong><small>OPERATOR CONSOLE</small></span>
        </a>
        <div className="site-switcher">
          <span className="site-avatar">B</span>
          <span><strong>Bể xử lý nước thải</strong><small>Giám sát bằng thị giác máy tính</small></span>
          <ChevronDown size={15} />
        </div>
        <nav className="main-nav" aria-label="Điều hướng chính">
          <span className="nav-section">VẬN HÀNH</span>
          <button className={`nav-item ${page === "monitoring" ? "active" : ""}`} onClick={() => { setPage("monitoring"); setMobileMenuOpen(false); }}>
            <LayoutDashboard size={17} /><span>Tổng quan</span><span className="nav-bullet" />
          </button>
          <button className={`nav-item ${page === "events" ? "active" : ""}`} onClick={() => { setPage("events"); setMobileMenuOpen(false); }}>
            <History size={17} /><span>Lịch sử sự kiện</span>
          </button>
          <button className={`nav-item ${page === "validation" ? "active" : ""}`} onClick={() => { setPage("validation"); setMobileMenuOpen(false); }}>
            <ShieldCheck size={17} /><span>Kiểm định dữ liệu</span>
          </button>
          <button className="nav-item nav-disabled" title="Backend chưa có API workflow" disabled>
            <Settings2 size={17} /><span>Workflow</span><span className="soon-tag">Sắp tới</span>
          </button>
          <span className="nav-section nav-section-spaced">HỆ THỐNG</span>
          {user.role === "admin" && <button className={`nav-item ${page === "users" ? "active" : ""}`} onClick={() => { setPage("users"); setMobileMenuOpen(false); }}>
            <Users size={17} /><span>Tài khoản</span>
          </button>}
          <button className="nav-item nav-disabled" title="Backend chưa có API thiết bị" disabled>
            <RadioTower size={17} /><span>Thiết bị IoT</span><span className="soon-tag">Sắp tới</span>
          </button>
        </nav>
        <div className="sidebar-bottom">
          <button className="nav-item"><CircleHelp size={17} /><span>Hướng dẫn</span></button>
          <div className="operator-card">
            <span className="operator-avatar">{user.display_name.slice(0, 2).toUpperCase()}</span>
            <span className="operator-identity" title={user.email}><strong>{user.display_name}</strong><small>{user.role === "admin" ? "Quản trị viên" : "Người vận hành"}</small></span>
            <span className="operator-status" />
          </div>
          <button className="nav-item" disabled={loggingOut} onClick={() => void logout()}><LogOut size={17} /><span>{loggingOut ? "Đang đăng xuất…" : "Đăng xuất"}</span></button>
          <div className="sidebar-version">AIoT MONITORING · MVP 0.1</div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu-button" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label="Mở menu"><Menu size={19} /></button>
          <div className="breadcrumb"><span>Bể xử lý nước thải</span><span>/</span><strong>{page === "monitoring" ? "Tổng quan" : page === "events" ? "Lịch sử sự kiện" : page === "users" ? "Tài khoản" : "Kiểm định dữ liệu"}</strong></div>
          <div className="topbar-actions">
            <label className="demo-toggle">
              <input type="checkbox" checked={demoMode} onChange={(event) => setDemoMode(event.target.checked)} />
              <span className="toggle-track" />
              <span>Dữ liệu mẫu</span>
            </label>
            <span className={`connection-pill ${connection.tone}`}>
              <span className="status-dot" />
              {connection.label}
            </span>
            <button className="icon-button notification-button" aria-label="Thông báo"><Bell size={17} /><i /></button>
          </div>
        </header>

        <div className="page-content">
          {logoutError && <div className="notice notice-error" role="alert">{logoutError}</div>}
          {page === "monitoring" ? (
            <MonitoringPage
              key={demoMode ? "demo" : "live"}
              data={monitoring.data}
              errors={monitoring.errors}
              lastUpdated={monitoring.lastUpdated}
              updatedAt={monitoring.updatedAt}
              now={monitoring.now}
              refreshing={monitoring.refreshing}
              onRefresh={() => void monitoring.refresh()}
              demoMode={demoMode}
            />
          ) : page === "events" ? <EventsPage key={demoMode ? "demo-history" : "live-history"} demoMode={demoMode} /> : page === "users" && user.role === "admin" ? <UsersPage /> : <DataValidationPage />}
        </div>
        <footer className="app-footer">
          <span>Industrial AIoT · Prototype</span>
          <span><span className={`footer-dot ${apiOnline ? "connected" : demoMode ? "demo-dot" : ""}`} /> API: {apiBaseUrl}</span>
          <span>Dữ liệu vận hành chỉ lưu tại thiết bị nội bộ</span>
        </footer>
      </main>
      {mobileMenuOpen && <button className="mobile-overlay" aria-label="Đóng menu" onClick={() => setMobileMenuOpen(false)} />}
    </div>
  );
}
