import { useEffect, useState } from "react";
import api from "../../api/axios";
import Loader from "../../components/Loader";
import { COURSE_TYPES, courseTypeLabel } from "../../utils/courseTypes";

const emptyForm = { name: "", description: "", price: 0, order: 0, courseType: "academic_class" };

const AdminClasses = () => {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  const load = () => {
    setLoading(true);
    api
      .get("/classes/mine")
      .then((res) => setClasses(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (editingId) {
        await api.put(`/classes/${editingId}`, form);
      } else {
        await api.post("/classes", form);
      }
      resetForm();
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Save failed.");
    }
  };

  const handleEdit = (c) => {
    setForm({
      name: c.name,
      description: c.description,
      price: c.price,
      order: c.order,
      courseType: c.courseType || "academic_class",
    });
    setEditingId(c._id);
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this course and all its subjects/chapters?")) return;
    await api.delete(`/classes/${id}`);
    load();
  };

  const selectedType = COURSE_TYPES.find((t) => t.value === form.courseType);

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#2b1f6b] mb-1">Manage Courses</h1>
      <p className="text-sm text-gray-500 mb-6">
        A "course" here can be a school class ("Class 10"), a competitive exam prep bundle ("SSC
        GK Foundation"), a certification, or anything else you sell as one purchasable unit.
      </p>

      <form onSubmit={handleSubmit} className="bg-white border border-gray-200 rounded-xl p-5 mb-6 grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Course Type</label>
          <select
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
            value={form.courseType}
            onChange={(e) => setForm({ ...form, courseType: e.target.value })}
          >
            {COURSE_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
          {selectedType?.example && <p className="text-xs text-gray-400 mt-1">{selectedType.example}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Price (Rs.)</label>
          <input
            type="number"
            min="0"
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Course Name</label>
          <input
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
            placeholder="e.g. Class 10, or SSC GK Foundation Course"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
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

        {error && <p className="text-red-600 text-sm sm:col-span-2">{error}</p>}

        <div className="sm:col-span-2 flex gap-3">
          <button className="bg-[#7b3fa0] hover:bg-[#652f85] text-white font-semibold px-5 py-2 rounded-lg">
            {editingId ? "Update Course" : "Add Course"}
          </button>
          {editingId && (
            <button type="button" onClick={resetForm} className="text-gray-500 text-sm">
              Cancel edit
            </button>
          )}
        </div>
      </form>

      {loading ? (
        <Loader />
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-[#4c2a8f] text-white text-left">
              <tr>
                <th className="p-3">Name</th>
                <th className="p-3">Type</th>
                <th className="p-3">Price</th>
                <th className="p-3">Order</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {classes.map((c) => (
                <tr key={c._id} className="border-t">
                  <td className="p-3 font-medium">{c.name}</td>
                  <td className="p-3">
                    <span className="text-xs bg-purple-50 text-purple-700 font-semibold px-2 py-0.5 rounded-full">
                      {courseTypeLabel(c.courseType)}
                    </span>
                  </td>
                  <td className="p-3">Rs. {c.price}</td>
                  <td className="p-3">{c.order}</td>
                  <td className="p-3 space-x-3">
                    <button onClick={() => handleEdit(c)} className="text-purple-700 font-medium">
                      Edit
                    </button>
                    <button onClick={() => handleDelete(c._id)} className="text-red-600 font-medium">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {classes.length === 0 && (
                <tr>
                  <td className="p-3 text-gray-400" colSpan={5}>
                    No courses yet. Add one above.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminClasses;
