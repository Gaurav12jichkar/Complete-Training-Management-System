import { useEffect, useState, useRef } from "react";
import api from "../api";
import pusher from "../lib/pusher";
import MessageBubble from "./MessageBubble";
import { HiOutlineDotsHorizontal } from "react-icons/hi";
import { RiLinksLine } from "react-icons/ri";
import { IoImageOutline } from "react-icons/io5";

export default function ChatWindow({ chat, currentUserId }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const endRef = useRef(null);

  // Fetch messages when chat changes
  useEffect(() => {
    if (!chat) return;
    const fetchMessages = async () => {
      try {
        const res = await api.get("/messages", { params: { chatId: chat.id } });
        if (res.data.success) setMessages(res.data.messages || []);
      } catch (err) {
        console.error("Error fetching messages:", err);
      }
    };
    fetchMessages();
  }, [chat]);

  // Subscribe to Pusher
  useEffect(() => {
    if (!chat) return;
    const channelName = `chat-${chat.id}`;
    const channel = pusher.subscribe(channelName);
    const handler = (data) => setMessages((prev) => [...prev, data]);

    channel.bind("message", handler);
    return () => {
      channel.unbind("message", handler);
      pusher.unsubscribe(channelName);
    };
  }, [chat?.id]);

  // Auto-scroll
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || !chat) return;
    try {
      await api.post("/messages", {
        chatId: chat.id,
        senderId: currentUserId,
        text: input,
      });
      setInput("");
    } catch (err) {
      console.error("send error", err);
    }
  };

  if (!chat) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-500">
        Select a chat
      </div>
    );
  }

  function capitalizeWords(str) {
    return str
      ?.split(" ")
      .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(" ");
  }

  const other = chat.participants?.find((p) => p.user_id !== currentUserId);
  const displayName =
    chat.participants?.length > 2 ? chat.name : other?.name || "Unknown";

  return (
    <div className="flex-1 flex flex-col border border-gray-200 rounded bg-white">
      {/* Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-gray-200 bg-white">
        <div className="flex items-center">
          <div className="w-10 h-10 rounded-full bg-gray-500/40 flex items-center justify-center mr-3">
            {displayName[0] || "U"}
          </div>
          <div className="my-auto">
            <div className="font-medium">{capitalizeWords(displayName)}</div>
            <div className="text-xs text-black/60">Active now</div>
          </div>
        </div>
        <div className="flex items-center space-x-2 gap-3">
     
          <HiOutlineDotsHorizontal className="text-[22px]" />
        </div>
      </div>

      {/* Messages */}
      <div className="overflow-y-auto space-y-2 h-90 scrollbar-hide p-10">
        {messages.map((m) => (
          <MessageBubble
            key={m.id}
            isMe={m.sender_id === currentUserId}
            text={m.text}
            time={new Date(m.created_at).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          />
        ))}
        <div ref={endRef} />
      </div>

      {/* Input */}
      <div className="flex-none p-3 border-t border-gray-200 flex items-center gap-5 bg-white">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder="Type a message"
          className="flex-1 px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-yellow-100"
        />
        <RiLinksLine className="text-[22px]" />
        <IoImageOutline className="text-[22px]" />
        <button
          onClick={handleSend}
          className="px-4 py-2 bg-[#D5B138] text-white rounded-lg cursor-pointer"
        >
          Send
        </button>
      </div>
    </div>
  );
}
