// controllers/bookingCoursesController.js
import { getDB } from "../config/db.js"; // db connection pool

// Get all bookings (optionally filter by course_type)
export const getBookings = async (req, res) => {
  try {
    const db = getDB();
    const { type } = req.query; // ?type=uae OR ?type=overseas
    let sql = "SELECT * FROM booking_courses";
    const params = [];

    if (type) {
      sql += " WHERE course_type = ?";
      params.push(type.toLowerCase());
    }

    const [rows] = await db.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error("Error fetching booking courses:", err);
    res.status(500).json({ error: "Failed to fetch booking courses" });
  }
};

// Get booking by ID
export const getBookingById = async (req, res) => {
  try {
    const db = getDB();
    const [rows] = await db.query("SELECT * FROM booking_courses WHERE id = ?", [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: "Booking not found" });
    res.json(rows[0]);
  } catch (err) {
    console.error("Error fetching booking course:", err);
    res.status(500).json({ error: "Failed to fetch booking course" });
  }
};

// Create new booking
export const createBooking = async (req, res) => {
  try {
    const db = getDB();
    const data = req.body;

    const [result] = await db.query(
      `INSERT INTO booking_courses 
      (course_type, course_category, course_subtype, start_date, end_date, center_location, center_name, document_instructor, actual_instructor, 
       lpo_no, lpo_type, company_name, qty, price, currency, branch, send_email)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.course_type,
        data.course_category,
        data.course_subtype,
        data.start_date,
        data.end_date,
        data.center_location,
        data.center_name,
        data.document_instructor,
        data.actual_instructor,
        data.lpo_no || null,
        data.lpo_type || null,
        data.company_name || null,
        data.qty || null,
        data.price || null,
        data.currency || null,
        data.branch || null,
        data.send_email ? 1 : 0,
      ]
    );

    res.status(201).json({ id: result.insertId, ...data });
  } catch (err) {
    console.error("Error creating booking course:", err);
    res.status(500).json({ error: "Failed to create booking course" });
  }
};

// Update booking
export const updateBooking = async (req, res) => {
  try {
    const db = getDB();
    const data = req.body;

    const [result] = await db.query(
      `UPDATE booking_courses SET 
        course_type=?, course_category=?, course_subtype=?, start_date=?, end_date=?, center_location=?, center_name=?, 
        document_instructor=?, actual_instructor=?, lpo_no=?, lpo_type=?, company_name=?, qty=?, price=?, currency=?, branch=?, send_email=? 
       WHERE id=?`,
      [
        data.course_type,
        data.course_category,
        data.course_subtype,
        data.start_date,
        data.end_date,
        data.center_location,
        data.center_name,
        data.document_instructor,
        data.actual_instructor,
        data.lpo_no || null,
        data.lpo_type || null,
        data.company_name || null,
        data.qty || null,
        data.price || null,
        data.currency || null,
        data.branch || null,
        data.send_email ? 1 : 0,
        req.params.id,
      ]
    );

    if (result.affectedRows === 0) return res.status(404).json({ error: "Booking not found" });
    res.json({ id: req.params.id, ...data });
  } catch (err) {
    console.error("Error updating booking course:", err);
    res.status(500).json({ error: "Failed to update booking course" });
  }
};

// Delete booking
export const deleteBooking = async (req, res) => {
  try {
    const db = getDB();
    const [result] = await db.query("DELETE FROM booking_courses WHERE id = ?", [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: "Booking not found" });
    res.json({ success: true, message: "Booking deleted successfully" });
  } catch (err) {
    console.error("Error deleting booking course:", err);
    res.status(500).json({ error: "Failed to delete booking course" });
  }
};