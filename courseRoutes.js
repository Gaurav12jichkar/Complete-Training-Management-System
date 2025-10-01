// src/routes/courseRoutes.js
import express from "express";
import {
  getCourses,
  getCourseById,
  addCourse,
  deleteCourse,
} from "../controllers/courseController.js";

const router = express.Router();

// ============================
// Course Routes
// ============================

// Get all courses
router.get("/", getCourses);

// Get single course by ID
router.get("/:id", getCourseById);

// Add new course
router.post("/", addCourse);

// Delete course by ID
router.delete("/:id", deleteCourse);

export default router;