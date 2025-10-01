import { useState, useEffect } from "react";
import ComposeEmail from "../components/ComposeEmail";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  RefreshCw,
  MoreVertical,
  Plus,
  Inbox,
  Star,
  Send,
  FileText,
  AlertCircle,
  Trash2,
} from "lucide-react";
import axios from "axios";

export default function Email() {
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [emails, setEmails] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFolder, setSelectedFolder] = useState("Inbox");

  const folders = [
    { key: "Inbox", icon: <Inbox size={18} /> },
    { key: "Starred", icon: <Star size={18} /> },
    { key: "Sent", icon: <Send size={18} /> },
    { key: "Draft", icon: <FileText size={18} /> },
    { key: "Spam", icon: <AlertCircle size={18} /> },
    { key: "Bin", icon: <Trash2 size={18} /> },
  ];

  const tags = [
    { name: "Personal", color: "bg-blue-500" },
    { name: "Social", color: "bg-purple-500" },
    { name: "Promotions", color: "bg-green-500" },
    { name: "Business", color: "bg-orange-500" },
  ];

  useEffect(() => {
    const fetchEmail = async () => {
      try {
        const res = await axios.post("http://localhost:5000/api/email/get-email");
        if (res.data.success) {
          // Assign folder: If your backend has folder info, use it. Else use defaults
          const emailsWithFolder = res.data.data.map((mail) => ({
            ...mail,
            folder: mail.is_sent ? "Sent" : "Inbox",
          }));
          setEmails(emailsWithFolder);
        }
      } catch (err) {
        console.error("Error fetching emails:", err);
      }
    };
    fetchEmail();
  }, [emails]);

  const handleSendEmail = (newEmail) => {
    // Assign sent folder
    const sentEmail = { ...newEmail, folder: "Sent", id: Date.now() };
    setEmails([sentEmail, ...emails]);
  };

  const formatDate = (dateString) => {
    const emailDate = new Date(dateString);
    const today = new Date();
    const isToday =
      emailDate.getDate() === today.getDate() &&
      emailDate.getMonth() === today.getMonth() &&
      emailDate.getFullYear() === today.getFullYear();

    return isToday
      ? emailDate.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true })
      : emailDate.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  const getSenderName = (fromEmail) => {
    const match = fromEmail.match(/(.*) </);
    return match ? match[1] : fromEmail;
  };

  // Filter emails based on selected folder & search term
  const filteredEmails = emails.filter((mail) => {
    const matchesFolder = mail.folder === selectedFolder;
    const matchesSearch =
      mail.from_email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mail.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mail.message.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFolder && matchesSearch;
  });

  return (
    <div className="w-full h-full flex flex-col p-4">
      <p className="font-semibold text-[20px] pb-2">Email</p>
      <div className="flex flex-1 h-full overflow-hidden gap-2">
        {/* Sidebar */}
        <aside className="w-64 h-full flex flex-col bg-white rounded border border-gray-200 p-4 overflow-y-auto">
          {/* Compose */}
          <button
            onClick={() => setIsComposeOpen(true)}
            className="bg-[#D5B138] cursor-pointer text-white font-medium py-2 px-4 rounded-lg flex items-center gap-2 justify-center"
          >
            <Plus size={18} /> Compose
          </button>

          {/* Folder list */}
          <nav className="mt-2">
            <ul className="space-y-1 text-sm font-medium">
              {folders.map((folder) => (
                <li
                  key={folder.key}
                  onClick={() => setSelectedFolder(folder.key)}
                  className={`flex items-center justify-between px-2 py-2 rounded-lg text-gray-700 hover:bg-gray-100 cursor-pointer ${
                    selectedFolder === folder.key ? "bg-pink-200 font-semibold" : ""
                  }`}
                >
                  <span className="flex items-center gap-2">
                    {folder.icon} {folder.key}
                  </span>
                  <span className="text-gray-500">
                    {emails.filter((mail) => mail.folder === folder.key).length}
                  </span>
                </li>
              ))}
            </ul>
          </nav>

          {/* Tags */}
          <div className="mt-5">
            <h2 className="text-xs font-semibold text-gray-500 uppercase mb-3">Tags</h2>
            <ul className="space-y-2 text-sm font-medium">
              {tags.map((tag) => (
                <li
                  key={tag.name}
                  className={`flex items-center gap-2 text-gray-700 cursor-pointer hover:text-gray-900`}
                >
                  <span className={`w-2 h-2 rounded-full ${tag.color}`}></span> {tag.name}
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Main */}
        <main className="flex-1 flex flex-col bg-white rounded border border-gray-200 p-4 overflow-hidden">
          {/* Toolbar */}
          <div className="flex items-center justify-between border-b border-gray-200 px-4 py-2 bg-white">
            <div className="flex items-center space-x-2">
              <div className="flex items-center border rounded px-2 py-1 cursor-pointer hover:bg-gray-50">
                <input type="checkbox" className="h-4 w-4" />
                <ChevronDown size={16} className="ml-1 text-gray-500" />
              </div>
              <button className="p-2 hover:bg-gray-100 rounded">
                <RefreshCw size={18} className="text-gray-600" />
              </button>
              <button className="p-2 hover:bg-gray-100 rounded">
                <MoreVertical size={18} className="text-gray-600" />
              </button>

              {/* Search */}
              <div className="flex items-center border border-gray-200 rounded px-3 py-1 w-72 bg-gray-50 focus-within:ring-2 focus-within:ring-[#D5B138]">
                <Search size={16} className="text-gray-400 mr-2" />
                <input
                  type="text"
                  placeholder="Search"
                  className="flex-1 bg-transparent text-sm focus:outline-none"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            <div className="flex items-center space-x-3 text-sm text-gray-600">
              <span>
                {filteredEmails.length === 0
                  ? "0"
                  : `1-${filteredEmails.length} of ${emails.length}`}
              </span>
              <button className="p-1 hover:bg-gray-100 rounded">
                <ChevronLeft size={18} className="text-gray-600" />
              </button>
              <button className="p-1 hover:bg-gray-100 rounded">
                <ChevronRight size={18} className="text-gray-600" />
              </button>
            </div>
          </div>

          {/* Email list */}
          <div className="flex-1 overflow-y-auto scrollbar-hide">
            {filteredEmails.map((mail) => (
              <div
                key={mail.id}
                className="flex items-center border-b border-gray-200 px-4 py-3 hover:bg-gray-50 cursor-pointer"
              >
                <input type="checkbox" className="h-4 w-4 mr-3" />
                <Star className="mr-3 text-gray-400" size={18} />
                <span className="font-sm w-48 truncate">{getSenderName(mail.from_email)}</span>
                <span className="text-sm text-gray-600 flex-1 truncate ml-4">{mail.subject}</span>
                <span className="text-sm text-gray-400 ml-4">{formatDate(mail.created_at)}</span>
              </div>
            ))}
          </div>
        </main>

        {/* Compose Email Modal */}
        <ComposeEmail isOpen={isComposeOpen} onClose={() => setIsComposeOpen(false)} onSend={handleSendEmail} />
      </div>
    </div>
  );
}
