import { getDB } from "../config/db.js";
import fs from "fs";
import path from "path";
import pusher from "../config/pusher.js";


export const uploadChatSettings = async (req, res) => {
  try {
    const db = getDB();
    //     console.log("Received chat settings:", req.body);

    const {
      appId,
      appKey,
      appSecret,
      cluster,
      enableRealTime,
      enableDesktop,
      autoDismiss
    } = req.body;

    // Validation
    if (!appId || !appKey || !appSecret || !cluster) {
      return res
        .status(400)
        .json({ success: false, message: "All required fields must be provided" });
    }

    // Insert into DB
    await db.execute(
      `INSERT INTO chat_settings 
       (appId, \`key\`, secret, cluster, enableRealTime, enableDesktop, autoDismiss) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        appId,
        appKey,
        appSecret,
        cluster,
        enableRealTime || "no",
        enableDesktop || "no",
        autoDismiss || "no"
      ]
    );

    const envPath = path.resolve(".env");
    let envContent = fs.existsSync(envPath)
      ? fs.readFileSync(envPath, "utf-8")
      : "";

    // Replace if exists
    envContent = envContent
      .replace(/PUSHER_APP_ID=.*/g, `PUSHER_APP_ID=${appId}`)
      .replace(/PUSHER_KEY=.*/g, `PUSHER_KEY=${appKey}`)
      .replace(/PUSHER_SECRET=.*/g, `PUSHER_SECRET=${appSecret}`)
      .replace(/PUSHER_CLUSTER=.*/g, `PUSHER_CLUSTER=${cluster}`)
      .replace(/ENABLE_REALTIME=.*/g, `ENABLE_REALTIME=${enableRealTime || "no"}`)
      .replace(/ENABLE_DESKTOP=.*/g, `ENABLE_DESKTOP=${enableDesktop || "no"}`)
      .replace(/AUTO_DISMISS=.*/g, `AUTO_DISMISS=${autoDismiss || "0"}`);

    // Append if missing
    if (!envContent.includes("PUSHER_APP_ID")) envContent += `\nPUSHER_APP_ID=${appId}`;
    if (!envContent.includes("PUSHER_KEY")) envContent += `\nPUSHER_KEY=${appKey}`;
    if (!envContent.includes("PUSHER_SECRET")) envContent += `\nPUSHER_SECRET=${appSecret}`;
    if (!envContent.includes("PUSHER_CLUSTER")) envContent += `\nPUSHER_SECRET=${cluster}`;
    if (!envContent.includes("ENABLE_REALTIME")) envContent += `\nENABLE_REALTIME=${enableRealTime || "no"}`;
    if (!envContent.includes("ENABLE_DESKTOP")) envContent += `\nENABLE_DESKTOP=${enableDesktop || "no"}`;
    if (!envContent.includes("AUTO_DISMISS")) envContent += `\nAUTO_DISMISS=${autoDismiss || "0"}`;

    fs.writeFileSync(envPath, envContent);

    res
      .status(200)
      .json({ success: true, message: "Chat settings saved successfully" });
  } catch (error) {
    console.error("Error saving chat settings:", error);
    res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};


export const sendMessage = async (req, res) => {
  
const pool = getDB();
  const { chatId, senderId, text } = req.body;
  if (!chatId || !senderId || !text) {
    return res.status(400).json({ success: false, error: "Missing fields" });
  }

  try {
    const [result] = await pool.execute(
      "INSERT INTO messages (chat_id, sender_id, text) VALUES (?, ?, ?)",
      [chatId, senderId, text]
    );

    // fetch created message row to include created_at
    const [rows] = await pool.execute(
      "SELECT m.id, m.chat_id, m.sender_id, u.name as sender_name, m.text, m.created_at FROM messages m JOIN users u ON m.sender_id = u.id WHERE m.id = ?",
      [result.insertId]
    );

    const message = rows[0];

    // Trigger on chat-specific channel (only subscribers of this chat receive it)
    await pusher.trigger(`chat-${chatId}`, "message", message);

    res.json({ success: true, message });
  } catch (err) {
    console.error("sendMessage error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * Get messages for a given chatId.
 * Query param: ?chatId=123
 */
export const getMessages = async (req, res) => {
  
const pool = getDB();
  const chatId = req.query.chatId;
  if (!chatId) return res.status(400).json({ success: false, error: "chatId required" });

  try {
    const [rows] = await pool.execute(
      `SELECT m.id, m.chat_id, m.sender_id, u.name as sender_name, m.text, m.created_at
       FROM messages m
       JOIN users u ON m.sender_id = u.id
       WHERE m.chat_id = ?
       ORDER BY m.created_at ASC`,
      [chatId]
    );
    res.json({ success: true, messages: rows });
  } catch (err) {
    console.error("getMessages error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
};


export const getChatsForUser = async (req, res) => {
  const pool = getDB();
  const userId = req.params.userId;
  if (!userId)
    return res.status(400).json({ success: false, error: "userId required" });

  try {
    // get all chats this user participates in
    const [chats] = await pool.execute(
      `SELECT c.id, c.name
       FROM chats c
       JOIN chat_participants cp ON c.id = cp.chat_id
       WHERE cp.user_id = ?`,
      [userId]
    );

    // collect chat IDs
    const chatIds = chats.map((c) => c.id);
    if (chatIds.length === 0) {
      return res.json({ success: true, chats: [] });
    }

    // fetch all participants for those chats
    const [participants] = await pool.query(
      `SELECT cp.chat_id, u.id AS user_id, u.name
       FROM chat_participants cp
       JOIN users u ON u.id = cp.user_id
       WHERE cp.chat_id IN (?)`,
      [chatIds]
    );

    // console.log(participants);

    // attach participants + last message for each chat
    for (const c of chats) {
      c.participants = participants.filter((p) => p.chat_id === c.id);

      const [last] = await pool.execute(
        `SELECT text AS lastMessage,
                DATE_FORMAT(created_at, '%H:%i') AS lastTime
         FROM messages
         WHERE chat_id = ?
         ORDER BY created_at DESC
         LIMIT 1`,
        [c.id]
      );

      c.lastMessage = last[0]?.lastMessage || "";
      c.lastTime = last[0]?.lastTime || "";
    }

    res.json({ success: true, chats });
  } catch (err) {
    console.error("getChatsForUser error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
};


export const getAllUsers = async (req, res) => {
  const db = getDB();
  const sql = "SELECT id, name FROM users";

  try {
    const [rows] = await db.query(sql);
    res.json({ success: true, users: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

export const getChatSettigs = async (req, res) => {
  const db = getDB();
  const sql = "SELECT * FROM chat_settings";

  try {
    const [rows] = await db.query(sql);
    res.json({ success: true, users: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};


