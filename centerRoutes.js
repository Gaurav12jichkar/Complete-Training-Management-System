import express from "express";
import multer from "multer";
import { 
  addCenter, 
  getCenters, 
  getCenterById, 
  updateCenter, 
  deleteCenter 
} from "../controllers/CenterController.js";

const router = express.Router();

// Multer storage setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});

const upload = multer({ storage });

// Routes
router.post("/", upload.single("file"), addCenter);
router.get("/", getCenters);
router.get("/:id", getCenterById);
router.put("/:id", upload.single("file"), updateCenter);
router.delete("/:id", deleteCenter);

export { router as centerRouter };
