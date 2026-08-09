import axios from "axios";

// In local dev, VITE_API_URL is left unset and requests go to "/api", which
// Vite's dev-server proxy (vite.config.js) forwards to http://localhost:5000.
// In production (Vercel), there is no such proxy - the built static files are
// served with nothing behind them - so VITE_API_URL must point directly at
// the deployed Render backend, e.g. https://your-app.onrender.com/api.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
});

// Attach the JWT (if present) to every outgoing request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("eduhome_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// If the token is invalid/expired, the backend returns 401 -> clear storage AND
// tell AuthContext (via a global event) to clear its in-memory user state too.
// Without this, a token could expire mid-session and the UI would still show
// "logged in" (stale React state) until a full page reload.
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response && err.response.status === 401) {
      localStorage.removeItem("eduhome_token");
      localStorage.removeItem("eduhome_user");
      window.dispatchEvent(new Event("eduhome:auth-expired"));
    }
    return Promise.reject(err);
  }
);

export default api;
