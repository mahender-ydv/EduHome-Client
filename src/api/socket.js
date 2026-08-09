import { io } from "socket.io-client";

let socket = null;

// Same reasoning as api/axios.js: in local dev, connecting to the current
// origin works because Vite's proxy forwards /socket.io to localhost:5000.
// In production there's no such proxy, so this must point directly at the
// deployed Render backend. VITE_SOCKET_URL is the backend's bare origin
// (no /api suffix) - e.g. https://your-app.onrender.com.
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || undefined; // undefined = same origin

// Lazily creates a single shared socket connection, authenticated with the
// current JWT. Reused across chapter views instead of reconnecting each time.
export const getSocket = () => {
  if (socket && socket.connected) return socket;

  const token = localStorage.getItem("eduhome_token");
  socket = io(SOCKET_URL, {
    path: "/socket.io",
    auth: { token },
    transports: ["websocket", "polling"],
  });
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
