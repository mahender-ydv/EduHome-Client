import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getDashboardPath } from "../utils/roleRouting";

const RegisterOrganization = () => {
  const { registerOrganization } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    orgName: "",
    orgDescription: "",
    contactEmail: "",
    contactPhone: "",
    adminName: "",
    adminEmail: "",
    adminPassword: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const { user } = await registerOrganization(form);
      navigate(getDashboardPath(user), { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white border border-gray-200 rounded-xl p-8 mt-6">
      <h1 className="text-2xl font-bold text-[#2b1f6b] mb-1">List your school on EduHome</h1>
      <p className="text-sm text-gray-500 mb-6">
        Sell your own syllabus, courses, and class-wise content to students directly. Your account
        starts in <b>pending review</b> - you can build your full catalog right away, and it goes
        live as soon as our team approves it.
      </p>

      {error && <p className="text-red-600 bg-red-50 border border-red-200 rounded p-2 mb-4 text-sm">{error}</p>}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="border-b pb-5">
          <h2 className="font-semibold text-[#2b1f6b] mb-3">About your school</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">School / Institute Name</label>
              <input
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
                placeholder="e.g. Bright Future Coaching"
                value={form.orgName}
                onChange={update("orgName")}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                rows={2}
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
                placeholder="What do you teach, and what makes your school stand out?"
                value={form.orgDescription}
                onChange={update("orgDescription")}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Contact Email (optional)</label>
              <input
                type="email"
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
                value={form.contactEmail}
                onChange={update("contactEmail")}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Contact Phone (optional)</label>
              <input
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
                value={form.contactPhone}
                onChange={update("contactPhone")}
              />
            </div>
          </div>
        </div>

        <div>
          <h2 className="font-semibold text-[#2b1f6b] mb-3">Your admin login</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Your Name</label>
              <input
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
                value={form.adminName}
                onChange={update("adminName")}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
                value={form.adminEmail}
                onChange={update("adminEmail")}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input
                type="password"
                required
                minLength={6}
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
                value={form.adminPassword}
                onChange={update("adminPassword")}
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-[#7b3fa0] hover:bg-[#652f85] text-white font-semibold py-2.5 rounded-lg disabled:opacity-60"
        >
          {submitting ? "Creating your account..." : "Register My School"}
        </button>
      </form>

      <p className="text-sm text-gray-500 mt-5 text-center">
        Are you a student?{" "}
        <Link to="/register" className="text-purple-700 font-medium">
          Sign up here instead
        </Link>
      </p>
    </div>
  );
};

export default RegisterOrganization;
