import { getDB } from "../config/db.js";
import bcrypt from "bcryptjs";

// 📌 Add Center
export const addCenter = async (req, res) => {
  const db = getDB();
  try {
    const {
      center_name,
      center_email,
      center_code,
      center_phone,
      center_location,
      username,
      password,
      role,
      status,
    } = req.body;

    // Hash password before saving
    const hashedPassword = password ? await bcrypt.hash(password, 10) : null;

    // Normalize file path
    const file_path = req.file ? `uploads/${req.file.filename}` : null;

    const sql = `
      INSERT INTO centers 
        (center_name, center_email, center_code, center_phone, center_location, 
         username, password, role, status, file_path, uploaded_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
    `;

    await db.execute(sql, [
      center_name,
      center_email,
      center_code,
      center_phone,
      center_location,
      username,
      hashedPassword,
      role || "User",
      status || "Active",
      file_path,
    ]);

    res.status(201).json({ success: true, message: "Center added successfully!" });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res
        .status(400)
        .json({ success: false, message: "Center code already exists. Please use a different one." });
    }

    console.error("❌ Error adding center:", err);
    res.status(500).json({ success: false, message: "Server error. Please try again later." });
  }
};

// 📌 Get all centers
export const getCenters = async (req, res) => {
  const db = getDB();
  try {
    const [rows] = await db.execute("SELECT * FROM centers ORDER BY uploaded_at DESC");
    res.json(rows);
  } catch (error) {
    console.error("❌ Error fetching centers:", error);
    res.status(500).json({ message: "Error fetching centers", error: error.message });
  }
};

// 📌 Get single center
export const getCenterById = async (req, res) => {
  const db = getDB();
  try {
    const [rows] = await db.execute("SELECT * FROM centers WHERE id = ?", [req.params.id]);
    if (!rows.length) return res.status(404).json({ message: "Center not found" });
    res.json(rows[0]);
  } catch (error) {
    console.error("❌ Error fetching center:", error);
    res.status(500).json({ message: "Error fetching center", error: error.message });
  }
};

// 📌 Update center
export const updateCenter = async (req, res) => {
  const db = getDB();
  try {
    const {
      center_name,
      center_email,
      center_code,
      center_phone,
      center_location,
      username,
      password,
      role,
      status,
    } = req.body;

    // Hash only if password is provided
    let hashedPassword = null;
    if (password) {
      hashedPassword = await bcrypt.hash(password, 10);
    }

    // Normalize file path
    const file_path = req.file ? `uploads/${req.file.filename}` : null;

    const [result] = await db.execute(
      `UPDATE centers 
       SET center_name = ?, center_email = ?, center_code = ?, center_phone = ?, center_location = ?, 
           username = ?, role = ?, status = ?, 
           password = COALESCE(?, password), 
           file_path = IFNULL(?, file_path)
       WHERE id = ?`,
      [
        center_name,
        center_email,
        center_code,
        center_phone,
        center_location,
        username,
        role || "User",
        status || "Active",
        hashedPassword,
        file_path,
        req.params.id,
      ]
    );

    if (!result.affectedRows) return res.status(404).json({ message: "Center not found" });
    res.json({ message: "Center updated successfully" });
  } catch (error) {
    console.error("❌ Error updating center:", error);
    res.status(500).json({ message: "Error updating center", error: error.message });
  }
};

// 📌 Delete center
export const deleteCenter = async (req, res) => {
  const db = getDB();
  try {
    const [result] = await db.execute("DELETE FROM centers WHERE id = ?", [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: "Center not found" });
    res.json({ message: "Center deleted successfully" });
  } catch (error) {
    console.error("❌ Error deleting center:", error);
    res.status(500).json({ message: "Error deleting center", error: error.message });
  }
};
