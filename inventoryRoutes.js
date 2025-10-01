
import express from "express";
import * as inventoryController from "../controllers/InventoryController.js";

const router = express.Router();

// Basic JSON body parsing for POST endpoints
router.use(express.json());

// Categories & dashboards
router.get("/categories", inventoryController.getAllCategories); // /api/inventory/categories
router.get("/global-totals", inventoryController.getGlobalTotals); // /api/inventory/global-totals
router.get("/category/:categoryId", inventoryController.getCategoryDashboard); // /api/inventory/category/:id

// Allocation / damage / availability
router.post("/allocations", inventoryController.postAllocation); // POST /api/inventory/allocations
router.post("/damaged", inventoryController.postDamaged); // POST /api/inventory/damaged
router.get("/available", inventoryController.getAvailable); // GET /api/inventory/available?categoryId=1&mediaId=2&qty=1

export default router;
