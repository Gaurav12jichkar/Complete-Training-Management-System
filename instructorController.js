// src/controllers/instructorController.js
import { getDB } from "../config/db.js";
import multer from "multer";
import path from "path";
import fs from "fs";

// =============================
// Multer setup for profile images
// =============================
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join("uploads", "instructors");
    if (!fs.existsSync(uploadPath)) fs.mkdirSync(uploadPath, { recursive: true });
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

export const upload = multer({ storage });

// =============================
// CREATE INSTRUCTOR
// =============================
export const createInstructor = async (req, res) => {
  const db = getDB();
  try {
    // Ensure req.body exists
    if (!req.body) req.body = {};

    const {
      first_name,
      last_name,
      dob,
      phone,
      email,
      center,
      language,
      registration,
      earning_per_student,
      bio,
      course_levels,
    } = req.body;

    // Validate required fields
    if (!first_name || !last_name) {
      return res.status(400).json({ error: "First name and Last name are required" });
    }

    const profile_image = req.file ? req.file.filename : null;
    


    const [result] = await db.query(
      `INSERT INTO instructors
        (first_name, last_name, dob, phone, email, center, language, registration, earning_per_student, bio, course_levels, profile_image)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        first_name,
        last_name,
        dob || null,
        phone || null,
        email || null,
        center || null,
        language || null,
        registration || null,
        earning_per_student || null,
        bio || null,
        course_levels ? JSON.stringify(course_levels) : null,
        profile_image,
      ]
    );


    const [[created]] = await db.query(
      "SELECT * FROM instructors WHERE id = ?",
      [result.insertId]
    );

    res.status(201).json({ message: "Instructor created", instructor: created });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create instructor" });
  }
};

// =============================
// GET ALL INSTRUCTORS
// =============================
export const getInstructors = async (req, res) => {
  const db = getDB();
  try {
    const [rows] = await db.query("SELECT * FROM instructors ORDER BY created_at DESC");

    const level = 
    res.status(200).json({rows});
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch instructors" });
  }
};

// =============================
// GET INSTRUCTOR BY ID
// =============================
export const getInstructorById = async (req, res) => {
  const db = getDB();
  try {
    const { id } = req.params;
    const [rows] = await db.query("SELECT * FROM instructors WHERE id = ?", [id]);

    if (rows.length === 0) return res.status(404).json({ error: "Instructor not found" });

    res.status(200).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch instructor" });
  }
};

// =============================
// UPDATE INSTRUCTOR
// =============================
export const updateInstructor = async (req, res) => {
  const db = getDB();
  try {
    if (!req.body) req.body = {};
    const { id } = req.params;

    const {
      first_name,
      last_name,
      dob,
      phone,
      email,
      center,
      language,
      registration,
      earning_per_student,
      bio,
      course_levels,
    } = req.body;

    const profile_image = req.file ? req.file.filename : null;

    // ✅ Convert dob to "YYYY-MM-DD" if it exists and is a valid date
    let dobValue = null;
    if (dob) {
      const parsed = new Date(dob);
      if (!isNaN(parsed)) {
        dobValue = parsed.toISOString().split("T")[0]; // e.g. "2025-09-09"
      }
    }

    const [result] = await db.query(
      `UPDATE instructors SET
         first_name=?, 
         last_name=?, 
         dob=?, 
         phone=?, 
         email=?, 
         center=?, 
         language=?, 
         registration=?, 
         earning_per_student=?, 
         bio=?, 
         course_levels=?, 
         profile_image=?
       WHERE id=?`,
      [
        first_name,
        last_name,
        dobValue, // <- use the cleaned date
        phone || null,
        email || null,
        center || null,
        language || null,
        registration || null,
        earning_per_student || null,
        bio || null,
        course_levels ? JSON.stringify(course_levels) : null,
        profile_image,
        id,
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Instructor not found" });
    }

    const [[updated]] = await db.query(
      "SELECT * FROM instructors WHERE id = ?",
      [id]
    );

    res.status(200).json({ message: "Instructor updated", instructor: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update instructor" });
  }
};

// =============================
// DELETE INSTRUCTOR
// =============================
export const deleteInstructor = async (req, res) => {
  const db = getDB();
  try {
    const { id } = req.params;
    const [result] = await db.query("DELETE FROM instructors WHERE id = ?", [id]);

    if (result.affectedRows === 0) return res.status(404).json({ error: "Instructor not found" });

    res.status(200).json({ message: "Instructor deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete instructor" });
  }
};
