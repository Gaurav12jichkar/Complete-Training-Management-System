// src/routes/courseSettingsRoutes.js
import express from "express";
import {
  createCourseSetting,
  getCourseSettings,
  getCourseSettingById,
  deleteCourseSetting,
} from "../controllers/courseSettingsController.js";

const router = express.Router();

// POST create
router.post("/", createCourseSetting);

// GET list
router.get("/", getCourseSettings);

// GET single
router.get("/:id", getCourseSettingById);

// DELETE
router.delete("/:id", deleteCourseSetting);

export default router;
