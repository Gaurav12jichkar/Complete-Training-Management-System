import { getDB } from "../config/db.js";

// Create a new customer
export const createCustomer = async (req, res) => {
  const db = getDB();
  try {
    const {
      customer_type,
      name,
      contact_person,
      email,
      phone,
      company_name,
      trade_license,
      billing_address,
      city,
      country,
      customer_status,
      notes,
    } = req.body;

    // Validate required fields
    if (!name) {
      return res.status(400).json({ error: "Customer 'name' is required" });
    }
    if (!email && !phone) {
      return res.status(400).json({ error: "At least one contact (email or phone) is required" });
    }

    const [result] = await db.query(
      `INSERT INTO customers 
        (customer_type, name, contact_person, email, phone, company_name, trade_license, billing_address, city, country, customer_status, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        customer_type || "individual",
        name,
        contact_person || null,
        email || null,
        phone || null,
        company_name || null,
        trade_license || null,
        billing_address || null,
        city || null,
        country || null,
        customer_status || "active",
        notes || null,
      ]
    );

    // Optionally return the created record (aliased) for convenience
    const [[created]] = await db.query(
      `SELECT id, customer_type, name, contact_person, email, phone AS phone_number, company_name, trade_license, billing_address, city, country, customer_status AS status, notes, created_at, updated_at
       FROM customers WHERE id = ?`,
      [result.insertId]
    );

    res.status(201).json({ message: "Customer created successfully", id: result.insertId, customer: created });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to create customer" });
  }
};

// Get all customers
export const getCustomers = async (req, res) => {
  const db = getDB();
  try {
    // Select explicit columns and alias customer_status -> status so frontend can use `customer.status`.
    // Also alias phone -> phone_number for compatibility with older frontends.
    const [rows] = await db.query(`
      SELECT
        id,
        customer_type,
        name,
        contact_person,
        email,
        phone AS phone_number,
        company_name,
        trade_license,
        billing_address,
        city,
        country,
        customer_status AS status,
        notes,
        created_at,
        updated_at
      FROM customers
      ORDER BY created_at DESC
    `);
    res.status(200).json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch customers" });
  }
};

// Get customer by ID
export const getCustomerById = async (req, res) => {
  const db = getDB();
  try {
    const { id } = req.params;
    const [rows] = await db.query(
      `SELECT
         id,
         customer_type,
         name,
         contact_person,
         email,
         phone AS phone_number,
         company_name,
         trade_license,
         billing_address,
         city,
         country,
         customer_status AS status,
         notes,
         created_at,
         updated_at
       FROM customers
       WHERE id = ?`,
      [id]
    );

    if (rows.length === 0) return res.status(404).json({ error: "Customer not found" });
    res.status(200).json(rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch customer" });
  }
};

// Update customer
export const updateCustomer = async (req, res) => {
  const db = getDB();
  try {
    const { id } = req.params;
    const {
      customer_type,
      name,
      contact_person,
      email,
      phone,
      company_name,
      trade_license,
      billing_address,
      city,
      country,
      customer_status,
      notes,
    } = req.body;

    // Validate required fields on update if necessary
    if (!name) {
      return res.status(400).json({ error: "Customer 'name' is required" });
    }

    const [result] = await db.query(
      `UPDATE customers SET 
        customer_type=?, name=?, contact_person=?, email=?, phone=?, company_name=?, trade_license=?, billing_address=?, city=?, country=?, customer_status=?, notes=? 
       WHERE id=?`,
      [
        customer_type || "individual",
        name,
        contact_person || null,
        email || null,
        phone || null,
        company_name || null,
        trade_license || null,
        billing_address || null,
        city || null,
        country || null,
        customer_status || "active",
        notes || null,
        id,
      ]
    );

    if (result.affectedRows === 0) return res.status(404).json({ error: "Customer not found" });

    // Return the updated row (aliased) for convenience
    const [[updated]] = await db.query(
      `SELECT id, customer_type, name, contact_person, email, phone AS phone_number, company_name, trade_license, billing_address, city, country, customer_status AS status, notes, created_at, updated_at
       FROM customers WHERE id = ?`,
      [id]
    );

    res.status(200).json({ message: "Customer updated successfully", customer: updated });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to update customer" });
  }
};

// Delete customer
export const deleteCustomer = async (req, res) => {
  const db = getDB();
  try {
    const { id } = req.params;
    const [result] = await db.query("DELETE FROM customers WHERE id = ?", [id]);

    if (result.affectedRows === 0) return res.status(404).json({ error: "Customer not found" });

    res.status(200).json({ message: "Customer deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to delete customer" });
  }
};
