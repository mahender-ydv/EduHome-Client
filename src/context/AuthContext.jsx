import { createContext, useContext, useState, useEffect } from "react";
import api from "../api/axios";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On first load, if a token exists, verify it and restore the session.
  useEffect(() => {
    const token = localStorage.getItem("eduhome_token");
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .get("/auth/me")
      .then((res) => setUser(res.data.user))
      .catch(() => {
        localStorage.removeItem("eduhome_token");
        localStorage.removeItem("eduhome_user");
      })
      .finally(() => setLoading(false));
  }, []);

  // If any API call comes back 401 (expired/invalid token), the axios interceptor
  // clears localStorage and fires this event - clear the in-memory user state too,
  // so every ProtectedRoute reacts immediately instead of showing stale "logged in" UI.
  useEffect(() => {
    const handleAuthExpired = () => setUser(null);
    window.addEventListener("eduhome:auth-expired", handleAuthExpired);
    return () => window.removeEventListener("eduhome:auth-expired", handleAuthExpired);
  }, []);

  const login = async (email, password) => {
    const res = await api.post("/auth/login", { email, password });

    // If the account has 2FA enabled, the backend deliberately withholds a
    // real access token here - return the pending state up to the Login page
    // so it can show a "enter your 6-digit code" step instead of logging in.
    if (res.data.requires2FA) {
      return { requires2FA: true, preAuthToken: res.data.preAuthToken };
    }

    localStorage.setItem("eduhome_token", res.data.token);
    localStorage.setItem("eduhome_user", JSON.stringify(res.data.user));
    setUser(res.data.user);
    return { requires2FA: false, user: res.data.user };
  };

  // Step 2 of a 2FA login: exchange the preAuthToken + TOTP code for a real token.
  const verifyTwoFactor = async (preAuthToken, code) => {
    const res = await api.post("/auth/verify-2fa", { preAuthToken, code });
    localStorage.setItem("eduhome_token", res.data.token);
    localStorage.setItem("eduhome_user", JSON.stringify(res.data.user));
    setUser(res.data.user);
    return res.data.user;
  };

  const register = async (name, email, password, phone) => {
    const res = await api.post("/auth/register", { name, email, password, phone });
    localStorage.setItem("eduhome_token", res.data.token);
    localStorage.setItem("eduhome_user", JSON.stringify(res.data.user));
    setUser(res.data.user);
    return res.data.user;
  };

  // A school/coaching institute signing up - creates the organization (status:
  // "pending") and its first admin user together, and logs that admin in
  // immediately so they can start preparing their catalog while awaiting approval.
  const registerOrganization = async (payload) => {
    const res = await api.post("/organizations/register", payload);
    localStorage.setItem("eduhome_token", res.data.token);
    localStorage.setItem("eduhome_user", JSON.stringify(res.data.user));
    setUser(res.data.user);
    return { user: res.data.user, organization: res.data.organization };
  };

  const logout = () => {
    localStorage.removeItem("eduhome_token");
    localStorage.removeItem("eduhome_user");
    setUser(null);
  };

  // Invalidates every session (including this one) server-side, then logs out
  // locally too, since the token this browser is holding just became invalid.
  const logoutAllDevices = async () => {
    try {
      await api.post("/auth/logout-all-devices");
    } finally {
      logout();
    }
  };

  // Refreshes the in-memory user object from the server - used after enabling/
  // disabling 2FA so the UI (e.g. "2FA enabled" badge) updates without a full reload.
  const refreshUser = async () => {
    const res = await api.get("/auth/me");
    localStorage.setItem("eduhome_user", JSON.stringify(res.data.user));
    setUser(res.data.user);
    return res.data.user;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        verifyTwoFactor,
        register,
        registerOrganization,
        logout,
        logoutAllDevices,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
