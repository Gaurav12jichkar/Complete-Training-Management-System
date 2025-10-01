import { getDB } from "../config/db.js";

// Save Form Submission
export const saveEligibilityForm = async (req, res) => {
     const db = getDB();
  try {
    const { companyName, courseCategory, courseType, instructor, numCandidates } = req.body;
    const documentPath = req.file ? req.file.path : null;

    const [result] = await db.execute(
      `INSERT INTO eligibility_check 
       (company_name, course_category, course_type, instructor_name, num_candidates, document_path) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [companyName, courseCategory, courseType, instructor, numCandidates, documentPath]
    );

    res.json({ success: true, id: result.insertId });
  } catch (err) {
    console.error("❌ Error saving form:", err.message);
    res.status(500).json({ error: "Failed to save form" });
  }
};

// Fetch All Forms
export const getEligibilityForms = async (req, res) => {
     const db = getDB();
  try {
    const [rows] = await db.execute("SELECT * FROM eligibility_check ORDER BY id DESC");
    res.json(rows);
  } catch (err) {
    console.error("❌ Error fetching forms:", err.message);
    res.status(500).json({ error: "Failed to fetch forms" });
  }
};

// Delete Form by ID (optional)
export const deleteEligibilityForm = async (req, res) => {
     const db = getDB();
  try {
    const { id } = req.params;
    await db.execute("DELETE FROM eligibility_check WHERE id = ?", [id]);
    res.json({ success: true, message: "Form deleted successfully" });
  } catch (err) {
    console.error("❌ Error deleting form:", err.message);
    res.status(500).json({ error: "Failed to delete form" });
  }
};
