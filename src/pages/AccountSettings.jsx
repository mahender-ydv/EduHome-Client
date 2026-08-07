import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const AccountSettings = () => {
  const { user, logoutAllDevices, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [confirmingLogoutAll, setConfirmingLogoutAll] = useState(false);
  const [loggingOutAll, setLoggingOutAll] = useState(false);

  // --- 2FA setup state (admin only) ---
  const [setupStep, setSetupStep] = useState(null); // null | "qr" | "disable"
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState(null);
  const [manualEntryKey, setManualEntryKey] = useState(null);
  const [setupCode, setSetupCode] = useState("");
  const [disablePassword, setDisablePassword] = useState("");
  const [disableCode, setDisableCode] = useState("");
  const [twoFaMessage, setTwoFaMessage] = useState("");
  const [twoFaError, setTwoFaError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleLogoutAllDevices = async () => {
    setLoggingOutAll(true);
    await logoutAllDevices();
    navigate("/login", { replace: true });
  };

  const startTwoFactorSetup = async () => {
    setTwoFaError("");
    setTwoFaMessage("");
    setBusy(true);
    try {
      const res = await api.post("/auth/2fa/setup");
      setQrCodeDataUrl(res.data.qrCodeDataUrl);
      setManualEntryKey(res.data.manualEntryKey);
      setSetupStep("qr");
    } catch (err) {
      setTwoFaError(err.response?.data?.message || "Could not start 2FA setup.");
    } finally {
      setBusy(false);
    }
  };

  const confirmTwoFactorSetup = async (e) => {
    e.preventDefault();
    setTwoFaError("");
    setBusy(true);
    try {
      await api.post("/auth/2fa/verify-setup", { code: setupCode });
      setTwoFaMessage("Two-factor authentication is now enabled on your account.");
      setSetupStep(null);
      setSetupCode("");
      setQrCodeDataUrl(null);
      await refreshUser();
    } catch (err) {
      setTwoFaError(err.response?.data?.message || "Invalid code. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const confirmDisableTwoFactor = async (e) => {
    e.preventDefault();
    setTwoFaError("");
    setBusy(true);
    try {
      await api.post("/auth/2fa/disable", { password: disablePassword, code: disableCode });
      setTwoFaMessage("Two-factor authentication has been disabled.");
      setSetupStep(null);
      setDisablePassword("");
      setDisableCode("");
      await refreshUser();
    } catch (err) {
      setTwoFaError(err.response?.data?.message || "Could not disable 2FA.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-[#2b1f6b]">Account Settings</h1>

      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h2 className="font-semibold text-[#2b1f6b] mb-1">Profile</h2>
        <p className="text-sm text-gray-500">
          {user?.name} &middot; {user?.email}
        </p>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h2 className="font-semibold text-[#2b1f6b] mb-1">Session Security</h2>
        <p className="text-sm text-gray-500 mb-4">
          If you think your account was accessed from a device you don't recognize, you can
          immediately sign out everywhere &ndash; including this device. You'll need to log in
          again afterward.
        </p>

        {!confirmingLogoutAll ? (
          <button
            onClick={() => setConfirmingLogoutAll(true)}
            className="bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-semibold text-sm px-4 py-2 rounded-lg"
          >
            Log out of all devices
          </button>
        ) : (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-sm text-red-700 mb-3">
              This will sign you out everywhere, including right now. Continue?
            </p>
            <div className="flex gap-2">
              <button
                onClick={handleLogoutAllDevices}
                disabled={loggingOutAll}
                className="bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-sm font-semibold px-4 py-2 rounded-lg"
              >
                {loggingOutAll ? "Signing out..." : "Yes, log out everywhere"}
              </button>
              <button
                onClick={() => setConfirmingLogoutAll(false)}
                className="text-sm text-gray-500 px-4 py-2"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {(user?.role === "admin" || user?.role === "super_admin") && (
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h2 className="font-semibold text-[#2b1f6b] mb-1">Two-Factor Authentication</h2>
          <p className="text-sm text-gray-500 mb-4">
            Admin accounts can manage classes, payments, and student data &ndash; protect yours
            with an authenticator app (Google Authenticator, Authy, etc.) in addition to your
            password.
          </p>

          <p className="text-sm mb-4">
            Status:{" "}
            {user.twoFactorEnabled ? (
              <span className="text-green-600 font-semibold">Enabled</span>
            ) : (
              <span className="text-gray-400 font-semibold">Not enabled</span>
            )}
          </p>

          {twoFaMessage && (
            <p className="text-sm text-green-700 bg-green-50 border border-green-200 rounded p-2 mb-3">
              {twoFaMessage}
            </p>
          )}
          {twoFaError && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded p-2 mb-3">
              {twoFaError}
            </p>
          )}

          {/* Not enabled, no setup in progress */}
          {!user.twoFactorEnabled && setupStep !== "qr" && (
            <button
              onClick={startTwoFactorSetup}
              disabled={busy}
              className="bg-[#7b3fa0] hover:bg-[#652f85] disabled:opacity-60 text-white text-sm font-semibold px-4 py-2 rounded-lg"
            >
              Enable Two-Factor Authentication
            </button>
          )}

          {/* Setup in progress: show QR + confirmation code input */}
          {setupStep === "qr" && (
            <div className="border border-purple-200 bg-purple-50 rounded-lg p-4">
              <p className="text-sm text-gray-700 mb-3">
                1. Scan this QR code with your authenticator app:
              </p>
              {qrCodeDataUrl && (
                <img src={qrCodeDataUrl} alt="2FA QR code" className="mx-auto mb-3 w-40 h-40" />
              )}
              <p className="text-xs text-gray-500 mb-3 text-center">
                Can't scan? Enter this key manually:{" "}
                <span className="font-mono">{manualEntryKey}</span>
              </p>
              <p className="text-sm text-gray-700 mb-2">2. Enter the 6-digit code it shows:</p>
              <form onSubmit={confirmTwoFactorSetup} className="flex gap-2">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  placeholder="123456"
                  className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-center font-mono tracking-widest"
                  value={setupCode}
                  onChange={(e) => setSetupCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                />
                <button
                  type="submit"
                  disabled={busy || setupCode.length !== 6}
                  className="bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white text-sm font-semibold px-4 py-2 rounded-lg"
                >
                  Confirm
                </button>
              </form>
              <button
                onClick={() => setSetupStep(null)}
                className="text-xs text-gray-500 mt-2"
              >
                Cancel setup
              </button>
            </div>
          )}

          {/* Enabled: offer to disable */}
          {user.twoFactorEnabled && setupStep !== "disable" && (
            <button
              onClick={() => setSetupStep("disable")}
              className="text-sm text-red-600 font-semibold"
            >
              Disable Two-Factor Authentication
            </button>
          )}

          {setupStep === "disable" && (
            <form onSubmit={confirmDisableTwoFactor} className="border border-red-200 bg-red-50 rounded-lg p-4 space-y-3">
              <p className="text-sm text-red-700">
                For your security, confirm your password and a current code to disable 2FA.
              </p>
              <input
                type="password"
                required
                placeholder="Current password"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={disablePassword}
                onChange={(e) => setDisablePassword(e.target.value)}
              />
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                placeholder="6-digit code"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm font-mono tracking-widest text-center"
                value={disableCode}
                onChange={(e) => setDisableCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={busy}
                  className="bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-sm font-semibold px-4 py-2 rounded-lg"
                >
                  Disable 2FA
                </button>
                <button type="button" onClick={() => setSetupStep(null)} className="text-sm text-gray-500 px-4 py-2">
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
};

export default AccountSettings;
