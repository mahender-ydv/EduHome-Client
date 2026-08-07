import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getDashboardPath } from "../utils/roleRouting";

const Login = () => {
  const { login, verifyTwoFactor } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // 2FA step-2 state
  const [awaitingCode, setAwaitingCode] = useState(false);
  const [preAuthToken, setPreAuthToken] = useState(null);
  const [code, setCode] = useState("");

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const result = await login(form.email, form.password);
      if (result.requires2FA) {
        setPreAuthToken(result.preAuthToken);
        setAwaitingCode(true);
      } else {
        navigate(getDashboardPath(result.user), { replace: true });
      }
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCodeSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const user = await verifyTwoFactor(preAuthToken, code);
      navigate(getDashboardPath(user), { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Invalid code. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (awaitingCode) {
    return (
      <div className="max-w-md mx-auto bg-white border border-gray-200 rounded-xl p-8 mt-6">
        <h1 className="text-2xl font-bold text-[#2b1f6b] mb-1">Two-factor authentication</h1>
        <p className="text-sm text-gray-500 mb-6">
          Enter the 6-digit code from your authenticator app.
        </p>

        {error && (
          <p className="text-red-600 bg-red-50 border border-red-200 rounded p-2 mb-4 text-sm">{error}</p>
        )}

        <form onSubmit={handleCodeSubmit} className="space-y-4">
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]{6}"
            maxLength={6}
            required
            autoFocus
            placeholder="123456"
            className="w-full border border-gray-300 rounded-lg px-3 py-3 text-center text-2xl tracking-[0.5em] font-mono focus:outline-none focus:ring-2 focus:ring-purple-400"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
          />
          <button
            type="submit"
            disabled={submitting || code.length !== 6}
            className="w-full bg-[#7b3fa0] hover:bg-[#652f85] text-white font-semibold py-2.5 rounded-lg disabled:opacity-60"
          >
            {submitting ? "Verifying..." : "Verify & Log In"}
          </button>
        </form>

        <button
          onClick={() => {
            setAwaitingCode(false);
            setCode("");
            setError("");
          }}
          className="text-sm text-gray-500 mt-5 text-center w-full"
        >
          &larr; Back to login
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto bg-white border border-gray-200 rounded-xl p-8 mt-6">
      <h1 className="text-2xl font-bold text-[#2b1f6b] mb-1">Welcome back</h1>
      <p className="text-sm text-gray-500 mb-6">Log in to continue learning.</p>

      {error && <p className="text-red-600 bg-red-50 border border-red-200 rounded p-2 mb-4 text-sm">{error}</p>}

      <form onSubmit={handlePasswordSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <input
            type="email"
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-400"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="block text-sm font-medium text-gray-700">Password</label>
            <Link to="/forgot-password" className="text-xs text-purple-700 font-medium">
              Forgot password?
            </Link>
          </div>
          <input
            type="password"
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-400"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-[#7b3fa0] hover:bg-[#652f85] text-white font-semibold py-2.5 rounded-lg disabled:opacity-60"
        >
          {submitting ? "Logging in..." : "Log In"}
        </button>
      </form>

      <p className="text-sm text-gray-500 mt-5 text-center">
        Don't have an account?{" "}
        <Link to="/register" className="text-purple-700 font-medium">
          Sign up
        </Link>
      </p>

      <div className="mt-6 text-xs text-gray-400 border-t pt-4">
        <p>Demo logins (after running <code>npm run seed</code> on the server):</p>
        <p>Admin: admin@eduhome.com / admin123</p>
        <p>Student: student@eduhome.com / student123</p>
      </div>
    </div>
  );
};

export default Login;
