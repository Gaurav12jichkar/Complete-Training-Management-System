// frontend/src/components/MessageBubble.jsx
export default function MessageBubble({ isMe, text, time }) {
  return (
    <div className={`w-full flex ${isMe ? "justify-end" : "justify-start"}`}>
      <div className={`max-w-[70%] px-3 py-2 rounded-lg shadow text-sm ${isMe ? "bg-[#D5B138] text-white" : "bg-gray-300 text-black"}`}>
        <div className="whitespace-pre-wrap break-words">{text}</div>
        <div className="text-xs text-white mt-1 text-right">{time}</div>
      </div>
    </div>
  );
}
