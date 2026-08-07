import { useEffect, useState } from "react";
import api from "../../api/axios";
import Loader from "../../components/Loader";

const AdminStudents = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/admin/students")
      .then((res) => setStudents(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#2b1f6b] mb-6">Students</h1>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-[#4c2a8f] text-white text-left">
            <tr>
              <th className="p-3">Name</th>
              <th className="p-3">Email</th>
              <th className="p-3">Phone</th>
              <th className="p-3">Enrolled Classes</th>
              <th className="p-3">Joined</th>
            </tr>
          </thead>
          <tbody>
            {students.map((s) => (
              <tr key={s._id} className="border-t align-top">
                <td className="p-3 font-medium">{s.name}</td>
                <td className="p-3">{s.email}</td>
                <td className="p-3">{s.phone || "-"}</td>
                <td className="p-3">
                  {s.enrollments?.length > 0
                    ? s.enrollments.map((e) => e.classId?.name).join(", ")
                    : "-"}
                </td>
                <td className="p-3">{new Date(s.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
            {students.length === 0 && (
              <tr>
                <td className="p-3 text-gray-400" colSpan={5}>
                  No students have registered yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminStudents;
