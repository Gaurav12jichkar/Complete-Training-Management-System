import { useState } from "react";
import { X } from "lucide-react";
import axios from "axios";

export default function ComposeEmail({ isOpen, onClose, onSend }) {

  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!to || !subject || !message) return;

    try {
      // Make API call to backend
      const response = await axios.post("http://localhost:5000/api/email/send-email", {
        to,
        subject,
        message,
      });

      alert("Email sent successfully!");
    
      setTo("");
      setSubject("");
      setMessage("");
      onClose();
    } catch (error) {
      console.error("Error sending email:", error.response?.data || error.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(0,0,0,0.3)]">
      <div className="bg-white w-full max-w-2xl rounded-lg shadow-lg p-6">
        {/* Header */}
        <div className="flex justify-between items-center border-b pb-3">
          <h2 className="text-lg font-semibold">New Message</h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded">
            <X size={20} /> 
          </button>
        </div>

        {/* Form */}
        <form className="space-y-4 mt-4" onSubmit={handleSubmit}>
          <div>
            <label className="block text-sm font-medium text-gray-600">To</label>
            <input
              type="email"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              placeholder="Recipient email"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-[#D5B138] focus:border-[#D5B138] sm:text-sm bg-gray-100"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600">
              Subject
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Email subject"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-[#D5B138] focus:border-[#D5B138] sm:text-sm bg-gray-100"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600">
              Message
            </label>
            <textarea
              rows="6"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your message..."
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-[#D5B138] focus:border-[#D5B138] sm:text-sm bg-gray-100"
            ></textarea>
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300 text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded bg-[#D5B138] hover:bg-yellow-500 text-white text-sm cursor-pointer"
            >
              Send
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
