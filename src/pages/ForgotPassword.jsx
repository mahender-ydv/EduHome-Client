import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setSubmitting(true);
    try {
      const res = await api.post("/auth/forgot-password", { email });
      setMessage(res.data.message);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white border border-gray-200 rounded-xl p-8 mt-6">
      <h1 className="text-2xl font-bold text-[#2b1f6b] mb-1">Forgot your password?</h1>
      <p className="text-sm text-gray-500 mb-6">
        Enter your account email and we'll send you a link to reset it.
      </p>

      {message && (
        <p className="text-green-700 bg-green-50 border border-green-200 rounded p-3 mb-4 text-sm">
          {message}
        </p>
      )}
      {error && <p className="text-red-600 bg-red-50 border border-red-200 rounded p-2 mb-4 text-sm">{error}</p>}

      {!message && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-400"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#7b3fa0] hover:bg-[#652f85] text-white font-semibold py-2.5 rounded-lg disabled:opacity-60"
          >
            {submitting ? "Sending..." : "Send Reset Link"}
          </button>
        </form>
      )}

      <p className="text-sm text-gray-500 mt-5 text-center">
        <Link to="/login" className="text-purple-700 font-medium">
          &larr; Back to login
        </Link>
      </p>
    </div>
  );
};

export default ForgotPassword;
