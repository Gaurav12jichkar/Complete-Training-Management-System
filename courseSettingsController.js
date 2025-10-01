// src/controllers/courseSettingsController.js
import { getDB } from "../config/db.js";

/**
 * POST /api/course-settings
 * body: { name, categoryTypes (array|string), duration, limit, levels (array|string) }
 */
export const createCourseSetting = async (req, res) => {
  try {
    const { name, categoryTypes, duration, limit, levels } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ error: "Category name is required" });
    }

    // Normalize incoming fields
    const category_types =
      Array.isArray(categoryTypes) ? categoryTypes.join(",") : (categoryTypes || "");
    const candidate_limit = limit ? Number(limit) : 1;
    const dur = duration ? Number(duration) : 1;
    const levelsJson = levels
      ? typeof levels === "string"
        ? levels
        : JSON.stringify(levels)
      : null;

    const db = getDB();
    const [result] = await db.execute(
      `INSERT INTO course_settings
        (name, category_types, duration, candidate_limit, levels)
       VALUES (?, ?, ?, ?, ?)`,
      [name.trim(), category_types, dur, candidate_limit, levelsJson]
    );

    // Return inserted row
    const [rows] = await db.execute(
      "SELECT * FROM course_settings WHERE id = ?",
      [result.insertId]
    );

    const inserted = rows[0];
    if (inserted.levels) {
      try { inserted.levels = JSON.parse(inserted.levels); } catch { inserted.levels = []; }
    } else {
      inserted.levels = [];
    }

    return res.status(201).json(inserted);
  } catch (err) {
    console.error("createCourseSetting error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * GET /api/course-settings
 */
export const getCourseSettings = async (req, res) => {
  try {
    const db = getDB();
    const [rows] = await db.execute("SELECT * FROM course_settings ORDER BY id DESC");

    const parsed = rows.map((r) => {
      try {
        return { ...r, levels: r.levels ? JSON.parse(r.levels) : [] };
      } catch (e) {
        return { ...r, levels: [] };
      }
    });

    return res.json(parsed);
  } catch (err) {
    console.error("getCourseSettings error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * GET /api/course-settings/:id
 */
export const getCourseSettingById = async (req, res) => {
  try {
    const { id } = req.params;
    const db = getDB();
    const [rows] = await db.execute("SELECT * FROM course_settings WHERE id = ?", [id]);

    if (!rows || rows.length === 0) return res.status(404).json({ error: "Not found" });

    const row = rows[0];
    try { row.levels = row.levels ? JSON.parse(row.levels) : []; } catch { row.levels = []; }

    return res.json(row);
  } catch (err) {
    console.error("getCourseSettingById error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * DELETE /api/course-settings/:id
 */
export const deleteCourseSetting = async (req, res) => {
  try {
    const { id } = req.params;
    const db = getDB();
    const [result] = await db.execute("DELETE FROM course_settings WHERE id = ?", [id]);

    if (result.affectedRows === 0) return res.status(404).json({ error: "Not found" });

    return res.json({ success: true });
  } catch (err) {
    console.error("deleteCourseSetting error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
};
