import {getDB} from "../config/db.js";
import multer from "multer";
import path from "path";



// 📂 Storage for images
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/candidate/");
  },
  filename: (req, file, cb) => {
    cb(
      null,
      Date.now() + "-" + Math.round(Math.random() * 1e9) + path.extname(file.originalname)
    );
  },
});

export const upload = multer({ storage });

// ✅ Add Candidate(s)
export const addCandidate = async (req, res) => {
  const db = getDB();
  try {
    const { ec_id, firstName, lastName, dateOfBirth, reasonNotes } = req.body;
    let status = req.body.status; // use let instead of const

    // Default fallback
    if (status !== "approved" && status !== "rejected") {
      status = "approved";
    }

    const avatar_path = req.file ? "uploads/candidate/" + req.file.filename : null;

    const [result] = await db.query(
      `INSERT INTO candidates 
      (ec_id, first_name, last_name, date_of_birth, status, reason_notes, img_path)
      VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [ec_id, firstName, lastName, dateOfBirth, status, reasonNotes, avatar_path]
    );

    res.json({ message: "Candidate added successfully", id: result.insertId });
  } catch (err) {
    console.error("❌ Error adding candidate:", err);
    res.status(500).json({ error: "Server error" });
  }
};


// ✅ Get Candidates by Eligibility ID
export const getCandidatesByEC = async (req, res) => {
     const db = getDB();
  try {
    const { ec_id } = req.params;
    const [rows] = await db.query(
      `SELECT * FROM candidates WHERE ec_id = ? ORDER BY id DESC`,
      [ec_id]
    );
    res.json(rows);
  } catch (err) {
    console.error("❌ Error fetching candidates:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// ✅ Delete Candidate
export const deleteCandidate = async (req, res) => {
     const db = getDB();
  try {
    const { id } = req.params;
    await db.query(`DELETE FROM candidates WHERE id = ?`, [id]);
    res.json({ message: "Candidate deleted successfully" });
  } catch (err) {
    console.error("❌ Error deleting candidate:", err);
    res.status(500).json({ error: "Server error" });
  }
};
