// src/controllers/deliveryController.js
import * as model from "../models/deliveryModel.js";

/**
 * Create a new delivery
 * POST /api/deliveries
 */
export async function createDeliveryHandler(req, res) {
  try {
    const payload = req.body;

    // Basic validation
    if (!payload.course_number || !payload.delivery_type) {
      return res.status(400).json({
        success: false,
        error: "course_number and delivery_type are required",
      });
    }

    const created = await model.createDelivery(payload);
    return res.status(201).json({ success: true, data: created });
  } catch (err) {
    console.error("createDelivery error:", err);
    return res.status(500).json({ success: false, error: err.message || String(err) });
  }
}

/**
 * List deliveries with pagination
 * GET /api/deliveries?page=0&limit=100
 */
export async function listDeliveriesHandler(req, res) {
  try {
    const page = parseInt(req.query.page || "0", 10);
    const limit = parseInt(req.query.limit || "100", 10);
    const skip = page * limit;

    const rows = await model.getDeliveries({ skip, limit });
    return res.json({ success: true, data: rows, page, limit });
  } catch (err) {
    console.error("listDeliveries error:", err);
    return res.status(500).json({ success: false, error: err.message || String(err) });
  }
}

/**
 * Get delivery by ID
 * GET /api/deliveries/:id
 */
export async function getDeliveryHandler(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ success: false, error: "Invalid delivery ID" });
    }

    const row = await model.getDeliveryById(id);
    if (!row) return res.status(404).json({ success: false, error: "Delivery not found" });

    return res.json({ success: true, data: row });
  } catch (err) {
    console.error("getDelivery error:", err);
    return res.status(500).json({ success: false, error: err.message || String(err) });
  }
}

/**
 * Update delivery by ID
 * PUT /api/deliveries/:id
 */
export async function updateDeliveryHandler(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ success: false, error: "Invalid delivery ID" });
    }

    const payload = req.body;
    const updated = await model.updateDelivery(id, payload);

    if (!updated) return res.status(404).json({ success: false, error: "Delivery not found" });

    return res.json({ success: true, data: updated });
  } catch (err) {
    console.error("updateDelivery error:", err);
    return res.status(500).json({ success: false, error: err.message || String(err) });
  }
}

/**
 * Delete delivery by ID
 * DELETE /api/deliveries/:id
 */
export async function deleteDeliveryHandler(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ success: false, error: "Invalid delivery ID" });
    }

    const deleted = await model.deleteDelivery(id);
    if (!deleted) return res.status(404).json({ success: false, error: "Delivery not found" });

    return res.json({ success: true, message: "Delivery deleted successfully" });
  } catch (err) {
    console.error("deleteDelivery error:", err);
    return res.status(500).json({ success: false, error: err.message || String(err) });
  }
}