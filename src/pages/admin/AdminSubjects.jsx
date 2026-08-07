import { useEffect, useState } from "react";
import api from "../../api/axios";
import Loader from "../../components/Loader";

const emptyForm = { name: "", teacherName: "", order: 0 };

const AdminSubjects = () => {
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/classes/mine").then((res) => {
      setClasses(res.data);
      if (res.data.length > 0) setSelectedClass(res.data[0]._id);
      setLoading(false);
    });
  }, []);

  const loadSubjects = (classId) => {
    if (!classId) return;
    api.get(`/subjects/class/${classId}`).then((res) => setSubjects(res.data));
  };

  useEffect(() => {
    loadSubjects(selectedClass);
  }, [selectedClass]);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (editingId) {
        await api.put(`/subjects/${editingId}`, form);
      } else {
        await api.post("/subjects", { ...form, classId: selectedClass });
      }
      resetForm();
      loadSubjects(selectedClass);
    } catch (err) {
      setError(err.response?.data?.message || "Save failed.");
    }
  };

  const handleEdit = (s) => {
    setForm({ name: s.name, teacherName: s.teacherName, order: s.order });
    setEditingId(s._id);
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this subject and all its chapters?")) return;
    await api.delete(`/subjects/${id}`);
    loadSubjects(selectedClass);
  };

  if (loading) return <Loader />;

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#2b1f6b] mb-6">Manage Subjects</h1>

      {classes.length === 0 ? (
        <p className="text-gray-500">Create a Course first from the Courses page.</p>
      ) : (
        <>
          <div className="mb-5">
            <label className="block text-sm font-medium text-gray-700 mb-1">Select Course</label>
            <select
              className="border border-gray-300 rounded-lg px-3 py-2"
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
            >
              {classes.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <form onSubmit={handleSubmit} className="bg-white border border-gray-200 rounded-xl p-5 mb-6 grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Subject Name</label>
              <input
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
                placeholder="e.g. Mathematics"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Teacher Name</label>
              <input
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
                value={form.teacherName}
                onChange={(e) => setForm({ ...form, teacherName: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Display Order</label>
              <input
                type="number"
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
                value={form.order}
                onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
              />
            </div>

            {error && <p className="text-red-600 text-sm sm:col-span-3">{error}</p>}

            <div className="sm:col-span-3 flex gap-3">
              <button className="bg-[#7b3fa0] hover:bg-[#652f85] text-white font-semibold px-5 py-2 rounded-lg">
                {editingId ? "Update Subject" : "Add Subject"}
              </button>
              {editingId && (
                <button type="button" onClick={resetForm} className="text-gray-500 text-sm">
                  Cancel edit
                </button>
              )}
            </div>
          </form>

          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-[#4c2a8f] text-white text-left">
                <tr>
                  <th className="p-3">Name</th>
                  <th className="p-3">Teacher</th>
                  <th className="p-3">Order</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {subjects.map((s) => (
                  <tr key={s._id} className="border-t">
                    <td className="p-3 font-medium">{s.name}</td>
                    <td className="p-3">{s.teacherName || "-"}</td>
                    <td className="p-3">{s.order}</td>
                    <td className="p-3 space-x-3">
                      <button onClick={() => handleEdit(s)} className="text-purple-700 font-medium">
                        Edit
                      </button>
                      <button onClick={() => handleDelete(s._id)} className="text-red-600 font-medium">
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
                {subjects.length === 0 && (
                  <tr>
                    <td className="p-3 text-gray-400" colSpan={4}>
                      No subjects for this course yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminSubjects;
