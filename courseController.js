// src/controllers/courseController.js
import { getDB } from "../config/db.js";

// ============================
// Get all courses
// ============================
export const getCourses = async (req, res) => {
  try {
    const db = getDB();
    const [rows] = await db.query("SELECT * FROM courses ORDER BY id DESC");
    return res.status(200).json({ success: true, data: rows });
  } catch (err) {
    console.error("Error fetching courses:", err.message);
    return res.status(500).json({ success: false, error: "Failed to fetch courses" });
  }
};

// ============================
// Get course by ID
// ============================
export const getCourseById = async (req, res) => {
  try {
    const db = getDB();
    const { id } = req.params;

    const [rows] = await db.query("SELECT * FROM courses WHERE id = ?", [id]);

    if (rows.length === 0) {
      return res.status(404).json({ success: false, error: "Course not found" });
    }

    return res.status(200).json({ success: true, data: rows[0] });
  } catch (err) {
    console.error("Error fetching course:", err.message);
    return res.status(500).json({ success: false, error: "Failed to fetch course" });
  }
};

// ============================
// Add new course
// ============================
export const addCourse = async (req, res) => {
  try {
    const db = getDB();
    const {
      course_type,
      course_category,
      course_subtype,
      start_date,
      end_date,
      center_location,
      center_name,
      document_instructor,
      actual_instructor,
      lpo_no,
      lpo_type,
      company_name,
      qty,
      price,
      currency,
      branch,
      send_email,
    } = req.body;

    // ✅ Basic validation
    if (!course_type || !course_category || !start_date || !end_date || !company_name) {
      return res.status(400).json({ success: false, error: "Missing required fields" });
    }

    if (isNaN(qty) || isNaN(price)) {
      return res.status(400).json({ success: false, error: "Qty and Price must be numbers" });
    }

    const [result] = await db.query(
      `INSERT INTO courses 
       (course_type, course_category, course_subtype, start_date, end_date, center_location, center_name,
        document_instructor, actual_instructor, lpo_no, lpo_type, company_name, qty, price, currency, branch, send_email)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        course_type,
        course_category,
        course_subtype || null,
        start_date,
        end_date,
        center_location || null,
        center_name || null,
        document_instructor || null,
        actual_instructor || null,
        lpo_no || null,
        lpo_type || null,
        company_name,
        qty || 0,
        price || 0,
        currency || "USD",
        branch || null,
        send_email ? 1 : 0,
      ]
    );

    // ✅ Return newly created course
    const [newCourse] = await db.query("SELECT * FROM courses WHERE id = ?", [result.insertId]);

    return res.status(201).json({
      success: true,
      message: "Course added successfully",
      data: newCourse[0],
    });
  } catch (err) {
    console.error("Error adding course:", err.message);
    return res.status(500).json({ success: false, error: "Failed to add course" });
  }
};

// ============================
// Delete course
// ============================
export const deleteCourse = async (req, res) => {
  try {
    const db = getDB();
    const { id } = req.params;

    const [result] = await db.query("DELETE FROM courses WHERE id = ?", [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, error: "Course not found" });
    }

    return res.status(200).json({ success: true, message: "Course deleted successfully" });
  } catch (err) {
    console.error("Error deleting course:", err.message);
    return res.status(500).json({ success: false, error: "Failed to delete course" });
  }
};