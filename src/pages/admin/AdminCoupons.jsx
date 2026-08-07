import { useEffect, useState } from "react";
import api from "../../api/axios";
import Loader from "../../components/Loader";

const emptyForm = {
  code: "",
  type: "percentage",
  value: 10,
  applicableClassId: "",
  maxUses: "",
  perUserLimit: 1,
  expiryDate: "",
};

const AdminCoupons = () => {
  const [coupons, setCoupons] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  const load = () => {
    setLoading(true);
    Promise.all([api.get("/coupons"), api.get("/classes/mine")])
      .then(([couponsRes, classesRes]) => {
        setCoupons(couponsRes.data);
        setClasses(classesRes.data);
      })
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/coupons", {
        ...form,
        applicableClassId: form.applicableClassId || null,
        maxUses: form.maxUses ? Number(form.maxUses) : null,
        expiryDate: form.expiryDate || null,
      });
      setForm(emptyForm);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not create coupon.");
    }
  };

  const handleToggleActive = async (coupon) => {
    await api.put(`/coupons/${coupon._id}`, { isActive: !coupon.isActive });
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this coupon?")) return;
    await api.delete(`/coupons/${id}`);
    load();
  };

  if (loading) return <Loader />;

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#2b1f6b] mb-6">Manage Coupons</h1>

      <form onSubmit={handleSubmit} className="bg-white border border-gray-200 rounded-xl p-5 mb-6 grid sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Code</label>
          <input
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 uppercase"
            placeholder="WELCOME10"
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
          <select
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
          >
            <option value="percentage">Percentage (%)</option>
            <option value="flat">Flat amount (Rs.)</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Value</label>
          <input
            type="number"
            required
            min="1"
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
            value={form.value}
            onChange={(e) => setForm({ ...form, value: Number(e.target.value) })}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Applies to (optional)</label>
          <select
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
            value={form.applicableClassId}
            onChange={(e) => setForm({ ...form, applicableClassId: e.target.value })}
          >
            <option value="">Any course</option>
            {classes.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Max total uses</label>
          <input
            type="number"
            min="1"
            placeholder="Unlimited"
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
            value={form.maxUses}
            onChange={(e) => setForm({ ...form, maxUses: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Per-user limit</label>
          <input
            type="number"
            min="1"
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
            value={form.perUserLimit}
            onChange={(e) => setForm({ ...form, perUserLimit: Number(e.target.value) })}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Expiry date (optional)</label>
          <input
            type="date"
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
            value={form.expiryDate}
            onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
          />
        </div>

        {error && <p className="text-red-600 text-sm sm:col-span-3">{error}</p>}

        <div className="sm:col-span-3">
          <button className="bg-[#7b3fa0] hover:bg-[#652f85] text-white font-semibold px-5 py-2 rounded-lg">
            Create Coupon
          </button>
        </div>
      </form>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-[#4c2a8f] text-white text-left">
            <tr>
              <th className="p-3">Code</th>
              <th className="p-3">Discount</th>
              <th className="p-3">Applies To</th>
              <th className="p-3">Used</th>
              <th className="p-3">Expiry</th>
              <th className="p-3">Status</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {coupons.map((c) => (
              <tr key={c._id} className="border-t">
                <td className="p-3 font-mono font-semibold">{c.code}</td>
                <td className="p-3">{c.type === "percentage" ? `${c.value}%` : `Rs. ${c.value}`}</td>
                <td className="p-3">{c.applicableClassId?.name || "Any course"}</td>
                <td className="p-3">
                  {c.usedCount}
                  {c.maxUses ? ` / ${c.maxUses}` : ""}
                </td>
                <td className="p-3">{c.expiryDate ? new Date(c.expiryDate).toLocaleDateString() : "Never"}</td>
                <td className="p-3">
                  <span className={c.isActive ? "text-green-600" : "text-gray-400"}>
                    {c.isActive ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="p-3 space-x-3">
                  <button onClick={() => handleToggleActive(c)} className="text-purple-700 font-medium">
                    {c.isActive ? "Deactivate" : "Activate"}
                  </button>
                  <button onClick={() => handleDelete(c._id)} className="text-red-600 font-medium">
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {coupons.length === 0 && (
              <tr>
                <td className="p-3 text-gray-400" colSpan={7}>
                  No coupons yet. Create one above.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminCoupons;
