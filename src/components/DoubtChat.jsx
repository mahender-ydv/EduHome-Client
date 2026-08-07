import { useEffect, useRef, useState } from "react";
import api from "../api/axios";
import { getSocket } from "../api/socket";
import { useAuth } from "../context/AuthContext";

const DoubtChat = ({ chapterId }) => {
  const { user } = useAuth();
  const [doubts, setDoubts] = useState([]);
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("connecting"); // connecting | ready | error
  const [errorMsg, setErrorMsg] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    let socket;

    // Load existing history over REST first, then join the live room for new messages.
    api
      .get(`/doubts/chapter/${chapterId}`)
      .then((res) => setDoubts(res.data))
      .catch(() => {});

    socket = getSocket();

    const handleConnect = () => {
      socket.emit("join-chapter", chapterId, (res) => {
        if (res?.ok) {
          setStatus("ready");
        } else {
          setStatus("error");
          setErrorMsg(res?.message || "Could not join chat");
        }
      });
    };

    if (socket.connected) handleConnect();
    socket.on("connect", handleConnect);

    const handleNewDoubt = (doubt) => {
      if (doubt.chapterId === chapterId) {
        setDoubts((prev) => [...prev, doubt]);
      }
    };
    socket.on("new-doubt", handleNewDoubt);

    socket.on("connect_error", (err) => {
      setStatus("error");
      setErrorMsg(err.message || "Connection failed");
    });

    return () => {
      socket.emit("leave-chapter", chapterId);
      socket.off("connect", handleConnect);
      socket.off("new-doubt", handleNewDoubt);
    };
  }, [chapterId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [doubts]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    const socket = getSocket();
    socket.emit("send-doubt", { chapterId, message: message.trim() }, (res) => {
      if (!res?.ok) setErrorMsg(res?.message || "Could not send message");
    });
    setMessage("");
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 mt-6">
      <h3 className="font-semibold text-[#2b1f6b] mb-1">Doubts &amp; Discussion</h3>
      <p className="text-xs text-gray-400 mb-3">
        Ask a question about this chapter &mdash; visible live to everyone enrolled.
      </p>

      {status === "error" && (
        <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded p-2 mb-2">{errorMsg}</p>
      )}

      <div className="h-56 overflow-y-auto border border-gray-100 rounded-lg p-3 mb-3 bg-gray-50 space-y-2">
        {doubts.length === 0 && (
          <p className="text-xs text-gray-400 text-center mt-16">No questions yet. Be the first to ask!</p>
        )}
        {doubts.map((d) => (
          <div
            key={d._id}
            className={`text-sm rounded-lg px-3 py-2 max-w-[85%] ${
              d.userRole === "admin" ? "bg-orange-100 ml-auto text-right" : "bg-purple-100"
            } ${String(d.userId) === String(user?.id) ? "ml-auto" : ""}`}
          >
            <p className="text-xs font-semibold text-gray-600">
              {d.userName} {d.userRole === "admin" && <span className="text-orange-600">(Teacher)</span>}
            </p>
            <p className="text-gray-800">{d.message}</p>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSend} className="flex gap-2">
        <input
          type="text"
          placeholder="Type your question..."
          className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          disabled={status !== "ready"}
        />
        <button
          type="submit"
          disabled={status !== "ready" || !message.trim()}
          className="bg-[#7b3fa0] hover:bg-[#652f85] disabled:opacity-60 text-white text-sm font-semibold px-4 py-2 rounded-lg"
        >
          Send
        </button>
      </form>
    </div>
  );
};

export default DoubtChat;
