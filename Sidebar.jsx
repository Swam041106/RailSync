import {
  LayoutDashboard,
  CalendarDays,
  AlertTriangle,
  RefreshCcw,
  Train,
  PlusCircle,
  GanttChart
} from "lucide-react";
 
import { NavLink } from "react-router-dom";
 
 
function Sidebar() {
 
  return (
 
    <div className="sidebar">
 
      {/* LOGO */}
 
      <div className="logo">
 
        <div className="logo-icon">
          <Train size={28} />
        </div>
 
        <div className="logo-text">
 
          <h2>RailSync</h2>
 
          <p>AI Block Planning</p>
 
        </div>
 
      </div>
 
 
      {/* NAVIGATION MENU */}
 
      <div className="nav-menu">
 
 
        {/* DASHBOARD */}
 
        <NavLink
          to="/"
          className={({ isActive }) =>
            isActive ? "nav-item active" : "nav-item"
          }
        >
 
          <LayoutDashboard size={20} />
 
          <span>Dashboard</span>
 
        </NavLink>
 
 
        {/* OPTIMIZED SCHEDULE */}
 
        <NavLink
          to="/schedule"
          className={({ isActive }) =>
            isActive ? "nav-item active" : "nav-item"
          }
        >
 
          <CalendarDays size={20} />
 
          <span>Optimized Schedule</span>
 
        </NavLink>
 
{/* GANTT CHART */}
        <NavLink
          to="/gantt"
          className={({ isActive }) =>
            isActive ? "nav-item active" : "nav-item"
          }
        >
          <GanttChart size={20} />
          <span>Gantt Chart</span>
        </NavLink>
 
        {/* CRITICAL REQUESTS */}
 
        <NavLink
          to="/critical"
          className={({ isActive }) =>
            isActive ? "nav-item active" : "nav-item"
          }
        >
 
          <AlertTriangle size={20} />
 
          <span>Critical Requests</span>
 
        </NavLink>
 
 
        {/* REPLANNING */}
 
        <NavLink
          to="/replanning"
          className={({ isActive }) =>
            isActive ? "nav-item active" : "nav-item"
          }
        >
 
          <RefreshCcw size={20} />
 
          <span>Requires Replanning</span>
 
        </NavLink>
 
 
        {/* ADD MAINTENANCE REQUEST */}
 
        <NavLink
          to="/add-request"
          className={({ isActive }) =>
            isActive ? "nav-item active" : "nav-item"
          }
        >
 
          <PlusCircle size={20} />
 
          <span>Add Maintenance Request</span>
 
        </NavLink>
 
 
      </div>
 
 
      {/* FOOTER */}
 
      <div className="sidebar-footer">
 
        🤖 AI Powered Railway Planning
 
      </div>
 
 
    </div>
 
  );
 
}
 
 
export default Sidebar;
 