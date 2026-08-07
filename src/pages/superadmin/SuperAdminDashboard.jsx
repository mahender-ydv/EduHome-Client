import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import Loader from "../../components/Loader";

const StatCard = ({ label, value, color }) => (
  <div className={`bg-white border-l-4 ${color} border border-gray-200 rounded-xl p-5`}>
    <p className="text-xs text-gray-500 mb-1">{label}</p>
    <p className="text-2xl font-bold text-[#2b1f6b]">{value}</p>
  </div>
);

const SuperAdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/admin/platform-stats")
      .then((res) => setStats(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader label="Loading platform stats..." />;
  if (!stats) return <p className="text-red-600">Could not load stats.</p>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#2b1f6b] mb-6">Platform Overview</h1>

      {stats.pendingOrganizations > 0 && (
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-6 flex items-center justify-between">
          <p className="text-sm text-orange-700">
            <b>{stats.pendingOrganizations}</b> organization{stats.pendingOrganizations !== 1 && "s"}{" "}
            waiting for approval.
          </p>
          <Link
            to="/super-admin/organizations?status=pending"
            className="bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold px-4 py-1.5 rounded-lg"
          >
            Review Now
          </Link>
        </div>
      )}

      <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Total Organizations" value={stats.totalOrganizations} color="border-l-purple-600" />
        <StatCard label="Approved &amp; Live" value={stats.approvedOrganizations} color="border-l-green-600" />
        <StatCard label="Total Students" value={stats.totalStudents} color="border-l-orange-500" />
        <StatCard label="Platform Revenue" value={`Rs. ${stats.totalRevenue}`} color="border-l-red-500" />
      </div>

      {stats.revenueByOrganization?.length > 0 && (
        <div className="mt-8 bg-white border border-gray-200 rounded-xl overflow-hidden">
          <div className="px-5 py-3 border-b bg-gray-50">
            <h2 className="font-semibold text-[#2b1f6b]">Revenue by Organization</h2>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b">
                <th className="p-3">Organization</th>
                <th className="p-3">Status</th>
                <th className="p-3">Active Enrollments</th>
                <th className="p-3">Revenue</th>
              </tr>
            </thead>
            <tbody>
              {stats.revenueByOrganization.map((r) => (
                <tr key={r.organizationId} className="border-t">
                  <td className="p-3 font-medium">{r.organizationName}</td>
                  <td className="p-3">
                    <span
                      className={
                        r.status === "approved"
                          ? "text-green-600 text-xs font-semibold"
                          : "text-orange-500 text-xs font-semibold"
                      }
                    >
                      {r.status}
                    </span>
                  </td>
                  <td className="p-3">{r.enrollments}</td>
                  <td className="p-3 text-orange-600 font-semibold">Rs. {r.revenue}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default SuperAdminDashboard;
