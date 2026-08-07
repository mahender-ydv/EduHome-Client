import { useEffect, useState } from "react";
import api from "../../api/axios";
import Loader from "../../components/Loader";

const StatCard = ({ label, value, color }) => (
  <div className={`bg-white border-l-4 ${color} border border-gray-200 rounded-xl p-5`}>
    <p className="text-xs text-gray-500 mb-1">{label}</p>
    <p className="text-2xl font-bold text-[#2b1f6b]">{value}</p>
  </div>
);

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/admin/stats")
      .then((res) => setStats(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader label="Loading dashboard..." />;
  if (!stats) return <p className="text-red-600">Could not load stats.</p>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#2b1f6b] mb-6">Dashboard Overview</h1>
      <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Total Revenue" value={`Rs. ${stats.totalRevenue}`} color="border-l-purple-600" />
        <StatCard label="Active Enrollments" value={stats.activeEnrollments} color="border-l-green-600" />
        <StatCard label="Total Students" value={stats.totalStudents} color="border-l-orange-500" />
        <StatCard label="Total Courses" value={stats.totalClasses} color="border-l-red-500" />
      </div>

      {stats.revenueByClass?.length > 0 && (
        <div className="mt-8 bg-white border border-gray-200 rounded-xl overflow-hidden">
          <div className="px-5 py-3 border-b bg-gray-50">
            <h2 className="font-semibold text-[#2b1f6b]">Revenue by Course</h2>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b">
                <th className="p-3">Course</th>
                <th className="p-3">Active Enrollments</th>
                <th className="p-3">Revenue</th>
              </tr>
            </thead>
            <tbody>
              {stats.revenueByClass.map((r) => (
                <tr key={r.classId} className="border-t">
                  <td className="p-3 font-medium">{r.className}</td>
                  <td className="p-3">{r.enrollments}</td>
                  <td className="p-3 text-orange-600 font-semibold">Rs. {r.revenue}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-8 bg-white border border-gray-200 rounded-xl p-6 text-sm text-gray-600">
        <p className="font-semibold text-[#2b1f6b] mb-2">Getting started</p>
        <ol className="list-decimal list-inside space-y-1">
          <li>Go to <b>Courses</b> and create one (set a price &gt; 0 for paid, or 0 for free) &ndash; a course can be a school class, exam prep bundle, or anything else you sell.</li>
          <li>Go to <b>Subjects</b>, pick that course, and add a Subject (e.g. "Science").</li>
          <li>Go to <b>Chapters &amp; Quizzes</b>, pick that subject, and add Chapters &ndash; upload a video/PDF file directly, or paste a link.</li>
          <li>Optionally create a discount code under <b>Coupons</b>.</li>
          <li>Students can now browse, pay via Razorpay (or enroll free), watch, ask doubts live, take quizzes, and download a certificate on completion.</li>
        </ol>
      </div>
    </div>
  );
};

export default AdminDashboard;
