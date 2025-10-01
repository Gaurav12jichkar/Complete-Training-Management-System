import { getDB } from "../config/db.js";

// 📌 Add Order
export const addOrder = async (req, res) => {
  const db = getDB();
  try {
    let { lpo_number, client_name, order_date, order_end_date, currency, form_type, items } = req.body;

    // Parse items if it's a JSON string
    if (typeof items === "string") {
      try {
        items = JSON.parse(items);
      } catch (e) {
        return res.status(400).json({ message: "Invalid items format" });
      }
    }

    if (!Array.isArray(items)) {
      return res.status(400).json({ message: "Items must be an array" });
    }

    // ✅ Calculate totals
    const total_amount = items.reduce((total, item) => {
      const qty = parseInt(item.quantity) || 0;
      const price = parseFloat(item.price_per_unit) || 0;
      return total + qty * price;
    }, 0);

    const total_quantity = items.reduce((total, item) => {
      return total + (parseInt(item.quantity) || 0);
    }, 0);

    const file_path = req.file ? `uploads/${req.file.filename}` : null;

    await db.query("START TRANSACTION");

    const [orderResult] = await db.execute(
      `INSERT INTO orders 
        (lpo_number, client_name, order_date, order_end_date, currency, total_amount, file_path, form_type)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [lpo_number, client_name, order_date, order_end_date, currency, total_amount, file_path, form_type || "Corporate"]
    );

    for (const item of items) {
      await db.execute(
        `INSERT INTO order_items (order_id, category, type, quantity, price_per_unit)
         VALUES (?, ?, ?, ?, ?)`,
        [orderResult.insertId, item.category, item.type, item.quantity, item.price_per_unit]
      );
    }

    await db.query("COMMIT");

    res.status(201).json({
      id: orderResult.insertId,
      message: "Order added successfully",
      total_quantity,
      total_amount
    });

  } catch (error) {
    await db.query("ROLLBACK");
    console.error("Error adding order:", error);
    res.status(500).json({ message: "Error adding order", error: error.message });
  }
};

// 📌 Get all orders
export const getOrders = async (req, res) => {
  const db = getDB();
  try {
    const [rows] = await db.execute(`
      SELECT o.*, 
        (SELECT IFNULL(SUM(quantity), 0) FROM order_items oi WHERE oi.order_id = o.id) AS total_quantity
      FROM orders o
      ORDER BY created_at DESC
    `);
    res.json(rows);
  } catch (error) {
    console.error("Error fetching orders:", error);
    res.status(500).json({ message: "Error fetching orders", error: error.message });
  }
};

// 📌 Get single order with items
export const getOrderById = async (req, res) => {
  const db = getDB();
  try {
    const [orderRows] = await db.execute("SELECT * FROM orders WHERE id = ?", [req.params.id]);

    if (!orderRows.length) {
      return res.status(404).json({ message: "Order not found" });
    }

    const [itemRows] = await db.execute("SELECT * FROM order_items WHERE order_id = ?", [req.params.id]);

    res.json({
      ...orderRows[0],
      items: itemRows
    });
  } catch (error) {
    console.error("Error fetching order:", error);
    res.status(500).json({ message: "Error fetching order", error: error.message });
  }
};

// 📌 Update order
export const updateOrder = async (req, res) => {
  const db = getDB();
  try {
    let { lpo_number, client_name, order_date, order_end_date, currency, form_type, items } = req.body;

    if (typeof items === "string") {
      try {
        items = JSON.parse(items);
      } catch (e) {
        return res.status(400).json({ message: "Invalid items format" });
      }
    }

    if (!Array.isArray(items)) {
      return res.status(400).json({ message: "Items must be an array" });
    }

    if (!lpo_number || !client_name || !order_date || !order_end_date || !currency) {
      return res.status(400).json({ message: "All required fields must be provided" });
    }

    const total_amount = items.reduce((total, item) => {
      const qty = parseInt(item.quantity) || 0;
      const price = parseFloat(item.price_per_unit) || 0;
      return total + qty * price;
    }, 0);

    const file_path = req.file ? `uploads/${req.file.filename}` : null;

    await db.query("START TRANSACTION");

    const [orderResult] = await db.execute(
      `UPDATE orders 
       SET lpo_number = ?, client_name = ?, order_date = ?, order_end_date = ?, 
           currency = ?, total_amount = ?, form_type = ?, 
           file_path = IFNULL(?, file_path)
       WHERE id = ?`,
      [lpo_number, client_name, order_date, order_end_date, currency, total_amount, form_type, file_path, req.params.id]
    );

    if (!orderResult.affectedRows) {
      await db.query("ROLLBACK");
      return res.status(404).json({ message: "Order not found" });
    }

    await db.execute("DELETE FROM order_items WHERE order_id = ?", [req.params.id]);

    for (const item of items) {
      await db.execute(
        `INSERT INTO order_items (order_id, category, type, quantity, price_per_unit)
         VALUES (?, ?, ?, ?, ?)`,
        [req.params.id, item.category, item.type, item.quantity, item.price_per_unit]
      );
    }

    await db.query("COMMIT");

    res.json({ message: "Order updated successfully" });
  } catch (error) {
    await db.query("ROLLBACK");
    console.error("Error updating order:", error);
    res.status(500).json({ message: "Error updating order", error: error.message });
  }
};

// 📌 Delete order
export const deleteOrder = async (req, res) => {
  const db = getDB();
  try {
    const [result] = await db.execute("DELETE FROM orders WHERE id = ?", [req.params.id]);
    if (!result.affectedRows) {
      return res.status(404).json({ message: "Order not found" });
    }
    res.json({ message: "Order deleted successfully" });
  } catch (error) {
    console.error("Error deleting order:", error);
    res.status(500).json({ message: "Error deleting order", error: error.message });
  }
};