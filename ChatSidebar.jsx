import { useEffect } from "react";
import { FiSearch } from "react-icons/fi";
import { HiOutlineDotsHorizontal } from "react-icons/hi";

export default function ChatSidebar({ chats, activeChat, onSelect, user }) {


  if (!user) return <div className="w-80 p-4">Loading user...</div>;

  function capitalizeWords(str) {
    return str
      ?.split(" ")
      .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(" ");
  }

  return (
    <aside className="w-80 flex flex-col overflow-y-auto bg-white border rounded border-gray-200">
      <div className="flex p-4 justify-between">
        <div className="flex justify-center">


          <div className="w-12 h-12 rounded-full bg-gray-500/40 flex items-center justify-center mr-3">{user.name[0] || "U"}</div>
          <div>
            <p className="text-lg font-semibold">{capitalizeWords(user.name)}</p>
            <p className="text-sm">Available</p>
          </div>
        </div>
        <HiOutlineDotsHorizontal className="text-[22px] ml-6 my-auto mr-0" />
      </div>

      <div className="px-3 border border-gray-300 my-2 flex gap-2">
        <FiSearch className="text-[22px] my-auto" />
        <input placeholder="Search" className="w-full bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-200 rounded " />
      </div>

      <div className="flex-1 overflow-y-auto">
        {Array.isArray(chats) &&
          chats.map((c) => {
            // get the other participant (not current user)
            const other = c.participants?.find((p) => p.user_id !== user.id);
            const displayName = other?.name || "Unknown";

            return (
              <button
                key={c.id}
                onClick={() => onSelect(c)}
                className={`w-full text-left px-4 py-3 hover:bg-gray-200 ${activeChat?.id === c.id ? "bg-gray-200" : ""
                  }`}
              >
                <div className="flex items-center">
                  <div className="w-12 h-10 rounded-full bg-gray-500/40 flex items-center justify-center mr-3">
                    {displayName[0] || "U"}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between">
                      <div className="font-medium">{capitalizeWords(displayName)}</div>
                      <div className="text-xs text-gray-400">{c.lastTime}</div>
                    </div>
                    <div className="text-sm text-gray-400 truncate">
                      {c.lastMessage}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
      </div>

    </aside>
  );
}
