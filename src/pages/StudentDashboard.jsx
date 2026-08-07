import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import Loader from "../components/Loader";

const StudentDashboard = () => {
  const [enrollments, setEnrollments] = useState([]);
  const [subjectsByClass, setSubjectsByClass] = useState({});
  const [chaptersBySubject, setChaptersBySubject] = useState({});
  const [progress, setProgress] = useState([]);
  const [subjectProgress, setSubjectProgress] = useState({}); // subjectId -> { percentComplete }
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [certMessage, setCertMessage] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const [enrollRes, progressRes, ordersRes] = await Promise.all([
          api.get("/enrollments/me"),
          api.get("/progress/me"),
          api.get("/payments/my-orders").catch(() => ({ data: [] })),
        ]);
        setEnrollments(enrollRes.data);
        setProgress(progressRes.data);
        setOrders(ordersRes.data);

        const subjectsMap = {};
        const chaptersMap = {};
        const subjectProgressMap = {};

        for (const enr of enrollRes.data) {
          const classId = enr.classId?._id;
          if (!classId) continue;
          const subRes = await api.get(`/subjects/class/${classId}`);
          subjectsMap[classId] = subRes.data;

          for (const subject of subRes.data) {
            const chRes = await api.get(`/chapters/subject/${subject._id}`);
            chaptersMap[subject._id] = chRes.data;

            const progRes = await api.get(`/progress/subject/${subject._id}`);
            subjectProgressMap[subject._id] = progRes.data;
          }
        }
        setSubjectsByClass(subjectsMap);
        setChaptersBySubject(chaptersMap);
        setSubjectProgress(subjectProgressMap);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const isWatched = (chapterId) => progress.some((p) => p.chapterId === chapterId && p.watched);

  const handleDownloadCertificate = async (subjectId, subjectName) => {
    setCertMessage("");
    try {
      const res = await api.get(`/certificates/subject/${subjectId}`, { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: "application/pdf" }));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `EduHome_Certificate_${subjectName.replace(/\s+/g, "_")}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch {
      setCertMessage("Could not generate certificate. Make sure all chapters are completed.");
    }
  };

  if (loading) return <Loader label="Loading your dashboard..." />;

  if (enrollments.length === 0) {
    return (
      <div className="text-center py-16">
        <h1 className="text-xl font-bold text-[#2b1f6b] mb-2">You haven't enrolled in any course yet</h1>
        <p className="text-gray-500 mb-5">Browse the catalog and enroll to start learning.</p>
        <Link to="/" className="bg-[#7b3fa0] text-white px-5 py-2.5 rounded-lg font-semibold">
          Browse Courses
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#2b1f6b] mb-6">My Learning Dashboard</h1>

      {certMessage && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded p-2 mb-4">{certMessage}</p>
      )}

      <div className="space-y-8">
        {enrollments.map((enr) => (
          <div key={enr._id} className="bg-white border border-gray-200 rounded-xl p-5">
            <h2 className="text-lg font-bold text-[#2b1f6b] mb-3">{enr.classId?.name}</h2>

            {(subjectsByClass[enr.classId?._id] || []).map((subject) => {
              const sp = subjectProgress[subject._id];
              const percent = sp?.percentComplete ?? 0;
              return (
                <div key={subject._id} className="mb-4 border-t pt-3 first:border-t-0 first:pt-0">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-gray-700">{subject.name}</h3>
                    <span className="text-xs text-gray-500">{percent}% complete</span>
                  </div>

                  <div className="w-full bg-gray-100 rounded-full h-1.5 mb-2">
                    <div
                      className="bg-orange-500 h-1.5 rounded-full transition-all"
                      style={{ width: `${percent}%` }}
                    />
                  </div>

                  <ul className="space-y-1 mb-2">
                    {(chaptersBySubject[subject._id] || []).map((ch) => (
                      <li
                        key={ch._id}
                        className="flex items-center justify-between text-sm py-1.5 px-2 rounded hover:bg-gray-50"
                      >
                        <Link to={`/chapters/${ch._id}`} className="text-purple-700 hover:underline">
                          {ch.title}
                        </Link>
                        {isWatched(ch._id) ? (
                          <span className="text-green-600 text-xs font-semibold">&#10003; Completed</span>
                        ) : (
                          <span className="text-gray-400 text-xs">Not started</span>
                        )}
                      </li>
                    ))}
                    {(chaptersBySubject[subject._id] || []).length === 0 && (
                      <li className="text-sm text-gray-400">No chapters yet.</li>
                    )}
                  </ul>

                  {percent === 100 && (
                    <button
                      onClick={() => handleDownloadCertificate(subject._id, subject.name)}
                      className="text-xs bg-green-600 hover:bg-green-700 text-white font-semibold px-3 py-1.5 rounded-lg"
                    >
                      🎓 Download Certificate
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {orders.length > 0 && (
        <div className="mt-8 bg-white border border-gray-200 rounded-xl p-5">
          <h2 className="text-lg font-bold text-[#2b1f6b] mb-3">Payment History</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b">
                <th className="py-2">Course</th>
                <th className="py-2">Amount</th>
                <th className="py-2">Status</th>
                <th className="py-2">Date</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o._id} className="border-b last:border-0">
                  <td className="py-2">{o.classId?.name}</td>
                  <td className="py-2">Rs. {o.amount}</td>
                  <td className="py-2">
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                        o.status === "paid"
                          ? "bg-green-100 text-green-700"
                          : o.status === "failed"
                          ? "bg-red-100 text-red-700"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {o.status}
                    </span>
                  </td>
                  <td className="py-2 text-gray-500">{new Date(o.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;
