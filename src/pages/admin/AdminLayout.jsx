import { useEffect, useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import api from "../../api/axios";

const linkClass = ({ isActive }) =>
  `block px-3 py-2 rounded-lg text-sm font-medium ${
    isActive ? "bg-[#4c2a8f] text-white" : "text-purple-100 hover:bg-white/10"
  }`;

const statusBanner = {
  pending: {
    color: "bg-orange-50 border-orange-200 text-orange-700",
    text: "Your organization is pending review. You can prepare your full catalog now - it will go live automatically as soon as it's approved.",
  },
  rejected: {
    color: "bg-red-50 border-red-200 text-red-700",
    text: "Your organization's application was not approved.",
  },
  suspended: {
    color: "bg-red-50 border-red-200 text-red-700",
    text: "Your organization has been suspended and is currently hidden from students.",
  },
};

const AdminLayout = () => {
  const [organization, setOrganization] = useState(null);

  useEffect(() => {
    api
      .get("/organizations/me")
      .then((res) => setOrganization(res.data))
      .catch(() => {});
  }, []);

  const banner = organization && organization.status !== "approved" ? statusBanner[organization.status] : null;

  return (
    <div className="flex gap-6">
      <aside className="w-56 shrink-0 bg-[#1a1b3a] rounded-xl p-4 h-fit sticky top-20">
        <h2 className="text-white font-bold px-1">{organization?.name || "Admin Panel"}</h2>
        {organization && (
          <p
            className={`text-xs px-1 mb-3 font-semibold ${
              organization.status === "approved" ? "text-green-400" : "text-orange-400"
            }`}
          >
            {organization.status === "approved" ? "Live" : organization.status}
          </p>
        )}
        <nav className="space-y-1 mt-2">
          <NavLink to="/admin" end className={linkClass}>
            Dashboard
          </NavLink>
          <NavLink to="/admin/classes" className={linkClass}>
            Courses
          </NavLink>
          <NavLink to="/admin/subjects" className={linkClass}>
            Subjects
          </NavLink>
          <NavLink to="/admin/chapters" className={linkClass}>
            Chapters &amp; Quizzes
          </NavLink>
          <NavLink to="/admin/coupons" className={linkClass}>
            Coupons
          </NavLink>
          <NavLink to="/admin/students" className={linkClass}>
            Students
          </NavLink>
          <NavLink to="/admin/organization" className={linkClass}>
            Organization Settings
          </NavLink>
        </nav>
      </aside>
      <div className="flex-1 min-w-0">
        {banner && (
          <div className={`border rounded-lg p-3 mb-5 text-sm ${banner.color}`}>
            {banner.text}
            {organization.rejectionReason && (
              <p className="mt-1 font-medium">Reason: {organization.rejectionReason}</p>
            )}
          </div>
        )}
        <Outlet />
      </div>
    </div>
  );
};

export default AdminLayout;
