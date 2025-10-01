// src/controllers/emailController.js
import imaps from "imap-simple";
import { simpleParser } from "mailparser";
import nodemailer from "nodemailer";


const {
  OUTLOOK_USER,
  OUTLOOK_PASS,
  IMAP_HOST = "outlook.office365.com",
  IMAP_PORT = "993",
  IMAP_TLS = "true"
} = process.env;

/**
 * Create nodemailer transporter for Office365 SMTP
 */
const transporter = nodemailer.createTransport({
  host: "smtp.office365.com",
  port: 587,
  secure: false, // upgrade with STARTTLS
  auth: {
    user: OUTLOOK_USER,
    pass: OUTLOOK_PASS
  },
  tls: {
    ciphers: "TLSv1.2",
  }
});

/**
 * Send email (uses SMTP)
 * POST /api/email/send
 * body: { to, subject, body, contentType } (contentType optional: "Text" | "HTML")
 */
export async function sendEmail(req, res) {
  try {
    const { to, subject, body, contentType = "Text" } = req.body;
    if (!to || !subject || !body) return res.status(400).json({ success: false, error: "to, subject and body required" });

    const mail = {
      from: OUTLOOK_USER,
      to,
      subject,
      // nodemailer will accept either text or html
      [contentType === "HTML" ? "html" : "text"]: body
    };

    const info = await transporter.sendMail(mail);
    return res.json({ success: true, info });
  } catch (err) {
    console.error("sendEmail error:", err);
    return res.status(500).json({ success: false, error: err?.message || err });
  }
}

/**
 * Fetch emails via IMAP
 * POST /api/email/get-email
 * body: { folder = "INBOX", top = 50, skip = 0, search = "" }
 */
export async function getEmails(req, res) {
  const folder = (req.body?.folder || "INBOX").toUpperCase();
  const top = parseInt(req.body?.top || 50, 10);
  const skip = parseInt(req.body?.skip || 0, 10);
  const searchQ = (req.body?.search || "").trim();

  const config = {
    imap: {
      user: OUTLOOK_USER,
      password: OUTLOOK_PASS,
      host: IMAP_HOST,
      port: parseInt(IMAP_PORT, 10),
      tls: (IMAP_TLS === "true" || IMAP_TLS === true),
      authTimeout: 3000
    }
  };

  try {
    const connection = await imaps.connect(config);
    await connection.openBox(folder);

    // search criteria - fetch all. For performance you can change to ['UNSEEN'] or date ranges
    const searchCriteria = ["ALL"];
    const fetchOptions = { bodies: ["HEADER.FIELDS (FROM TO SUBJECT DATE)","TEXT"], struct: true };

    let results = await connection.search(searchCriteria, fetchOptions);

    // Map and sort by date descending
    const mapped = results.map((resItem, index) => {
      const headerPart = resItem.parts.find(p => p.which && p.which.startsWith("HEADER")) || {};
      const textPart = resItem.parts.find(p => p.which === "TEXT") || {};
      const headers = headerPart.body || {};
      const from = Array.isArray(headers.from) ? headers.from[0] : (headers.from || "");
      const subject = Array.isArray(headers.subject) ? headers.subject[0] : (headers.subject || "");
      const date = Array.isArray(headers.date) ? headers.date[0] : (headers.date || new Date().toString());
      const body = typeof textPart.body === "string" ? textPart.body : "";

      return {
        id: resItem.attributes && resItem.attributes.uid ? String(resItem.attributes.uid) : String(index + 1),
        subject: subject || "(no subject)",
        from_email: from,
        message: body ? (body.substring(0, 200)) : "",
        created_at: new Date(date).toISOString(),
        is_sent: false,
        folder,
        raw: resItem
      };
    });

    // optional: apply client-side search filter
    let filtered = mapped;
    if (searchQ) {
      const q = searchQ.toLowerCase();
      filtered = mapped.filter(m =>
        (m.from_email || "").toLowerCase().includes(q) ||
        (m.subject || "").toLowerCase().includes(q) ||
        (m.message || "").toLowerCase().includes(q)
      );
    }

    // sort by created_at desc
    filtered.sort((a,b) => new Date(b.created_at) - new Date(a.created_at));

    // paging: skip/top
    const paged = filtered.slice(skip, skip + top);

    // close connection
    await connection.end();

    res.json({ success: true, data: paged, total: filtered.length });
  } catch (err) {
    console.error("getEmails error:", err);
    return res.status(500).json({ success: false, error: err?.message || err });
  }
}

/**
 * Get full message body by IMAP UID
 * GET /api/email/message/:id
 */
export async function getMessageById(req, res) {
  const id = req.params.id;
  const config = {
    imap: {
      user: OUTLOOK_USER,
      password: OUTLOOK_PASS,
      host: IMAP_HOST,
      port: parseInt(IMAP_PORT, 10),
      tls: (IMAP_TLS === "true" || IMAP_TLS === true),
      authTimeout: 3000
    }
  };

  try {
    const connection = await imaps.connect(config);
    await connection.openBox("INBOX");

    // search by UID
    const searchCriteria = [['UID', id]];
    const fetchOptions = { bodies: ['HEADER.FIELDS (FROM TO SUBJECT DATE)','TEXT'], struct: true };

    const results = await connection.search(searchCriteria, fetchOptions);
    if (!results || !results.length) {
      await connection.end();
      return res.status(404).json({ success: false, error: "Message not found" });
    }

    const item = results[0];
    const headerPart = item.parts.find(p => p.which && p.which.startsWith("HEADER")) || {};
    const textPart = item.parts.find(p => p.which === "TEXT") || {};
    const headers = headerPart.body || {};
    const from = Array.isArray(headers.from) ? headers.from[0] : (headers.from || "");
    const subject = Array.isArray(headers.subject) ? headers.subject[0] : (headers.subject || "");
    const date = Array.isArray(headers.date) ? headers.date[0] : (headers.date || new Date().toString());
    const body = typeof textPart.body === "string" ? textPart.body : "";

    await connection.end();

    res.json({
      success: true,
      data: {
        id,
        subject,
        from_email: from,
        body,
        created_at: new Date(date).toISOString(),
        contentType: "Text",
        isRead: false
      }
    });
  } catch (err) {
    console.error("getMessageById error:", err);
    return res.status(500).json({ success: false, error: err?.message || err });
  }
}

/**
 * Delete message by id (UID)
 * DELETE /api/email/message/:id
 */
export async function deleteMessage(req, res) {
  const id = req.params.id;
  const config = {
    imap: {
      user: OUTLOOK_USER,
      password: OUTLOOK_PASS,
      host: IMAP_HOST,
      port: parseInt(IMAP_PORT, 10),
      tls: (IMAP_TLS === "true" || IMAP_TLS === true),
      authTimeout: 3000
    }
  };

  try {
    const connection = await imaps.connect(config);
    await connection.openBox("INBOX");

    // mark for deletion and expunge
    await connection.addFlags(id, "\\Deleted");
    await connection.imap.expunge(); // expunge to permanently delete
    await connection.end();

    return res.json({ success: true });
  } catch (err) {
    console.error("deleteMessage error:", err);
    return res.status(500).json({ success: false, error: err?.message || err });
  }
}

/**
 * Mark read/unread
 * PATCH /api/email/message/:id   body: { isRead: true|false }
 */
export async function markRead(req, res) {
  const id = req.params.id;
  const { isRead } = req.body;
  const config = {
    imap: {
      user: OUTLOOK_USER,
      password: OUTLOOK_PASS,
      host: IMAP_HOST,
      port: parseInt(IMAP_PORT, 10),
      tls: (IMAP_TLS === "true" || IMAP_TLS === true),
      authTimeout: 3000
    }
  };

  try {
    const connection = await imaps.connect(config);
    await connection.openBox("INBOX");
    if (isRead) {
      await connection.addFlags(id, "\\Seen");
    } else {
      await connection.delFlags(id, "\\Seen");
    }
    await connection.end();
    res.json({ success: true });
  } catch (err) {
    console.error("markRead error:", err);
    return res.status(500).json({ success: false, error: err?.message || err });
  }
}