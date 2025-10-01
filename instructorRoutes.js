import express from "express";
import {
  createInstructor,
  getInstructors,
  getInstructorById,
  updateInstructor,
  deleteInstructor,
  upload,
} from "../controllers/instructorController.js";

const router = express.Router();

// Create instructor - use multer to parse multipart/form-data
router.post("/", upload.single("image"), createInstructor);

// Update instructor - also handle file upload
router.put("/:id", upload.single("image"), updateInstructor);

// Get all instructors
router.get("/", getInstructors);

// Get instructor by ID
router.get("/:id", getInstructorById);

// Delete instructor
router.delete("/:id", deleteInstructor);

export default router;


