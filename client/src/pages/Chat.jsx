import React, { useState, useEffect, useRef } from "react";
import { useSocket } from "../context/SocketContext";
import { Send, Hash, MoreVertical, Search, LogOut, User as UserIcon } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const Chat = () => {
  const socket = useSocket();
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [user] = useState(JSON.parse(localStorage.getItem("user") || "{}"));
  const scrollRef = useRef();

  useEffect(() => {
    if (!socket) return;
    socket.on("receive_message", (data) => {
      setMessages((prev) => [...prev, data]);
    });
    return () => socket.off("receive_message");
  }, [socket]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (message.trim() && socket) {
      const messageData = {
        senderId: user.id,
        senderName: user.name,
        content: message,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      socket.emit("send_message", messageData);
      setMessages((prev) => [...prev, messageData]);
      setMessage("");
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/login";
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden">
      {/* Sidebar */}
      <div className="md:flex hidden w-80 border-r border-slate-800 flex-col bg-slate-900 flex-shrink-0">
        {/* Sidebar Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-600 flex items-center justify-center text-white font-bold text-sm">
              {(user.name || "U")[0].toUpperCase()}
            </div>
            <span className="font-semibold text-slate-100">{user.name}</span>
          </div>
          <button onClick={handleLogout} className="text-slate-400 hover:text-white transition-colors p-2 rounded-lg hover:bg-slate-800">
            <LogOut size={18} />
          </button>
        </div>

        {/* Search */}
        <div className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
            <input
              type="text"
              placeholder="Search conversations..."
              className="w-full bg-slate-800 border border-slate-700 rounded-xl py-2.5 pl-9 pr-4 text-sm text-slate-300 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 transition-all"
            />
          </div>
        </div>

        {/* Contacts */}
        <div className="flex-1 overflow-y-auto">
          {["Global Chat", "Dev Team", "Project Alpha"].map((name, i) => (
            <div
              key={i}
              className={`p-4 flex items-center gap-3 hover:bg-slate-800 cursor-pointer transition-colors border-b border-slate-800/50 ${i === 0 ? "bg-slate-800/70" : ""}`}
            >
              <div className="w-11 h-11 rounded-full bg-slate-700 flex items-center justify-center text-slate-400 flex-shrink-0">
                <UserIcon size={20} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-baseline">
                  <span className="font-medium text-slate-200 text-sm">{name}</span>
                  <span className="text-xs text-slate-500 ml-2 flex-shrink-0">12:30 PM</span>
                </div>
                <p className="text-xs text-slate-400 truncate mt-0.5">Last message content here...</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Chat Header */}
        <div className="p-4 border-b border-slate-800 bg-slate-900 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-emerald-500 border border-slate-700">
              <Hash size={18} />
            </div>
            <div>
              <h2 className="font-bold text-slate-100 text-sm">Global Chat</h2>
              <p className="text-xs text-emerald-500 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" style={{ animation: "pulse 1.5s infinite" }}></span>
                Active Now
              </p>
            </div>
          </div>
          <button className="text-slate-400 hover:text-white transition-colors p-2 rounded-lg hover:bg-slate-800 md:hidden">
            <LogOut size={18} onClick={handleLogout} />
          </button>
          <button className="text-slate-400 hover:text-white transition-colors p-2 rounded-lg hover:bg-slate-800 hidden md:flex">
            <MoreVertical size={20} />
          </button>
        </div>

        {/* Messages Area */}
        <div
          className="flex-1 overflow-y-auto p-4 md:p-6 flex flex-col gap-3"
          style={{ background: "radial-gradient(ellipse at top, #0f1f2e 0%, #020617 100%)" }}
        >
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-slate-600 gap-3">
              <Hash size={48} />
              <p className="text-lg font-medium">No messages yet</p>
              <p className="text-sm">Be the first to say hello! 👋</p>
            </div>
          )}
          <AnimatePresence initial={false}>
            {messages.map((msg, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className={`flex ${msg.senderId === user.id ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-xs md:max-w-md lg:max-w-lg px-4 py-2.5 rounded-2xl shadow-md ${
                    msg.senderId === user.id
                      ? "bg-emerald-600 text-white rounded-tr-sm"
                      : "bg-slate-800 text-slate-100 rounded-tl-sm border border-slate-700"
                  }`}
                >
                  {msg.senderId !== user.id && (
                    <p className="text-xs font-bold text-emerald-400 mb-1">{msg.senderName}</p>
                  )}
                  <p className="text-sm leading-relaxed">{msg.content}</p>
                  <p className={`text-[10px] mt-1 text-right ${msg.senderId === user.id ? "text-emerald-200" : "text-slate-500"}`}>
                    {msg.time}
                  </p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          <div ref={scrollRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-slate-900 border-t border-slate-800 flex-shrink-0">
          <form onSubmit={handleSendMessage} className="flex gap-3 items-center">
            <input
              type="text"
              placeholder="Type a message..."
              className="flex-1 bg-slate-800 border border-slate-700 rounded-full px-5 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <button
              type="submit"
              className="w-11 h-11 bg-emerald-600 hover:bg-emerald-500 rounded-full flex items-center justify-center transition-all active:scale-90 shadow-lg shadow-emerald-900/50 flex-shrink-0"
            >
              <Send size={18} className="text-white" style={{ marginLeft: "2px" }} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Chat;
