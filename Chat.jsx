import { useEffect, useState } from "react";
import api from "../api";
import ChatSidebar from "../components/ChatSidebar";
import ChatWindow from "../components/ChatWindow";
import { useUser } from '../context/userContext';

export default function Chat() {
  const { user, loading } = useUser();
  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);

  useEffect(() => {
    if (!user) return; // wait until user is loaded

    const fetchChats = async () => {
      try {
        const res = await api.get(`/chats/${user.id}`);
        if (res.data.success) {
          setChats(res.data.chats);
          console.log(chats);
          if (res.data.chats.length) setActiveChat(res.data.chats[0]);
          
        }
      } catch (err) {
        console.error("Error fetching chats:", err);
        const mock = [
          { id: 2, name: "Shifna Salma", lastMessage: "hey there i'm...", lastTime: "12:30 PM" },
          { id: 3, name: "Mohammed Salman", lastMessage: "Ping!", lastTime: "11:10 AM" },
        ];
        setChats(mock);
        setActiveChat(mock[0]);
      }
    };

    fetchChats();
  }, [user]); // re-run every time `user` changes

  if (loading) {
    return <div className="p-4 text-center font-semibold">Loading user...</div>;
  }

  if (!user) {
    return <div className="p-4 text-center font-semibold text-red-500">User not logged in</div>;
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="font-semibold text-[20px] pb-2">Chat</p>
      <div className="flex flex-1 gap-2">
        <ChatSidebar chats={chats} activeChat={activeChat} onSelect={setActiveChat} user={user} />
        <ChatWindow chat={activeChat} currentUserId={user.id} />
      </div>
    </div>
  );
}
