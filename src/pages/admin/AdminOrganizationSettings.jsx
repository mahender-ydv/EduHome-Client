import { useEffect, useState } from "react";
import api from "../../api/axios";
import Loader from "../../components/Loader";

const AdminOrganizationSettings = () => {
  const [org, setOrg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/organizations/me")
      .then((res) => setOrg(res.data))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const res = await api.put("/organizations/me", {
        name: org.name,
        description: org.description,
        logo: org.logo,
        contactEmail: org.contactEmail,
        contactPhone: org.contactPhone,
      });
      setOrg(res.data);
      setMessage("Saved successfully.");
    } catch (err) {
      setError(err.response?.data?.message || "Could not save changes.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader />;
  if (!org) return <p className="text-red-600">Could not load your organization.</p>;

  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-bold text-[#2b1f6b] mb-1">Organization Settings</h1>
      <p className="text-sm text-gray-500 mb-6">
        This is what students see on your public storefront page. Your public URL:{" "}
        <span className="font-mono text-xs">/schools/{org.slug}</span>
      </p>

      {message && <p className="text-green-700 bg-green-50 border border-green-200 rounded p-2 mb-4 text-sm">{message}</p>}
      {error && <p className="text-red-600 bg-red-50 border border-red-200 rounded p-2 mb-4 text-sm">{error}</p>}

      <form onSubmit={handleSubmit} className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">School Name</label>
          <input
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
            value={org.name}
            onChange={(e) => setOrg({ ...org, name: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea
            rows={3}
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
            value={org.description}
            onChange={(e) => setOrg({ ...org, description: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Logo URL</label>
          <input
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
            placeholder="https://..."
            value={org.logo || ""}
            onChange={(e) => setOrg({ ...org, logo: e.target.value })}
          />
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Contact Email</label>
            <input
              type="email"
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
              value={org.contactEmail || ""}
              onChange={(e) => setOrg({ ...org, contactEmail: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Contact Phone</label>
            <input
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
              value={org.contactPhone || ""}
              onChange={(e) => setOrg({ ...org, contactPhone: e.target.value })}
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="bg-[#7b3fa0] hover:bg-[#652f85] disabled:opacity-60 text-white font-semibold px-5 py-2 rounded-lg"
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
};

export default AdminOrganizationSettings;
