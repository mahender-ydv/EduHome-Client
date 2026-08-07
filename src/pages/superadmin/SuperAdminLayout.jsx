import { NavLink, Outlet } from "react-router-dom";

const linkClass = ({ isActive }) =>
  `block px-3 py-2 rounded-lg text-sm font-medium ${
    isActive ? "bg-[#4c2a8f] text-white" : "text-purple-100 hover:bg-white/10"
  }`;

const SuperAdminLayout = () => (
  <div className="flex gap-6">
    <aside className="w-56 shrink-0 bg-[#1a1b3a] rounded-xl p-4 h-fit sticky top-20">
      <h2 className="text-white font-bold mb-1 px-1">Platform Admin</h2>
      <p className="text-xs text-purple-300 px-1 mb-3">EduHome Marketplace</p>
      <nav className="space-y-1">
        <NavLink to="/super-admin" end className={linkClass}>
          Dashboard
        </NavLink>
        <NavLink to="/super-admin/organizations" className={linkClass}>
          Organizations
        </NavLink>
      </nav>
    </aside>
    <div className="flex-1 min-w-0">
      <Outlet />
    </div>
  </div>
);

export default SuperAdminLayout;
