import { io } from "socket.io-client";

let socket = null;

// Lazily creates a single shared socket connection, authenticated with the
// current JWT. Reused across chapter views instead of reconnecting each time.
export const getSocket = () => {
  if (socket && socket.connected) return socket;

  const token = localStorage.getItem("eduhome_token");
  socket = io({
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
