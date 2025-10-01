import { getDB } from "../config/db.js";

const createAllUserChats = async () => {
  const pool = getDB();

  try {
    // ---------------- Clear old data ----------------
    await pool.execute("DELETE FROM messages");
    await pool.execute("DELETE FROM chat_participants");
    await pool.execute("DELETE FROM chats");
    console.log("Cleared chats, participants, and messages.");

    // ---------------- Fetch users ----------------
    const [users] = await pool.execute("SELECT id, name FROM users");

    // ---------------- Create all possible chats ----------------
    for (let i = 0; i < users.length; i++) {
      for (let j = i + 1; j < users.length; j++) {
        const userA = users[i];
        const userB = users[j];

        const chatName = `${userA.name} & ${userB.name}`;

        // Insert chat
        const [chatResult] = await pool.execute(
          "INSERT INTO chats (name) VALUES (?)",
          [chatName]
        );
        const chatId = chatResult.insertId;

        // Insert participants
        await pool.execute(
          "INSERT INTO chat_participants (chat_id, user_id) VALUES (?, ?), (?, ?)",
          [chatId, userA.id, chatId, userB.id]
        );

        console.log(`Created chat ${chatName} with ID ${chatId}`);
      }
    }

    console.log("All possible chats created successfully!");
  } catch (err) {
    console.error("Error creating chats:", err);
  }
};

export default createAllUserChats;
