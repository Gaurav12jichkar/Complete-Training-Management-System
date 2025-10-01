import { getDB } from "../config/db.js";


export const getLogoFromCompanySettings = async (req, res) => {
  const db = getDB();

  try {
    const [rows] = await db.execute(
      "SELECT * FROM company_settings ORDER BY uploaded_at DESC LIMIT 1"
    );
    if (rows.length > 0) {
      res.status(200).json(rows[0]);
    } else {
      res.status(400).json({ message: "No logo found" });
    }
  } catch (error) {
    console.log("Error fetching logo:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};


export const uploadCompanySettings = async (req, res) => {
  const db = getDB();
  try {
    const { companyName, email, phoneNumber, address, city, pincode, country } = req.body;

    if (!companyName || !email || !phoneNumber || !address || !city || !pincode || !country) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (!req.file) {
      return res.status(400).json({ message: "Logo file is required" });
    }

    const filePath = req.file.path;

    await db.execute(
      `INSERT INTO company_settings (company_name, email, phone_number, address, city, pincode, country, file_path)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [companyName, email, phoneNumber, address, city, pincode, country, filePath]
    );

    res.status(200).json({
      message: "Company settings saved successfully",
      fileUrl: `/${filePath}`,
    });
  } catch (error) {
    console.error("Error in /upload-company-settings:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};  




export const getAllCompanies = async (req, res) => {
  try {
    const db = getDB();
    const [rows] = await db.execute("SELECT * FROM companies ORDER BY id DESC");

    const mapped = rows.map(c => ({
      id: c.id,
      company_name: c.name,
      email: c.email,
      phone_number: c.phone || "",
      website: c.website || "",
      country: c.country || "",
      city: c.city || "",
      state: c.state || "",
      pincode: c.zip || "",
      address: c.address || "",
      status: c.status || "active",
    }));

    res.status(200).json(mapped);
  } catch (error) {
    console.error("Error fetching companies:", error?.sqlMessage || error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// GET company by ID
export const getCompanyById = async (req, res) => {
  try {
    const db = getDB();
    const { id } = req.params;

    const [rows] = await db.execute("SELECT * FROM companies WHERE id = ?", [id]);
    if (!rows.length) return res.status(404).json({ message: "Company not found" });

    const c = rows[0];
    res.status(200).json({
      id: c.id,
      company_name: c.name,
      email: c.email,
      phone_number: c.phone || "",
      website: c.website || "",
      country: c.country || "",
      city: c.city || "",
      state: c.state || "",
      pincode: c.pincode || "",
      address: c.address || "",
      status: c.status || "active",
    });
  } catch (error) {
    console.error("Error fetching company:", error?.sqlMessage || error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// CREATE company
export const createCompany = async (req, res) => {
  try {
    const db = getDB();
    const {
      company_name,
      name,
      email,
      phone_number,
      phone,
      website,
      country,
      city,
      state,
      pincode,
      address,
      status,
    } = req.body;

    const finalCompanyName = (company_name || name)?.trim();
    const finalEmail = email?.trim();
    const finalPhone = (phone_number || phone)?.trim() || null;
    const finalZip = (pincode || zip)?.trim() || null;
    const finalStatus = ["active", "inactive"].includes(status) ? status : "active";

    if (!finalCompanyName || !finalEmail) {
      return res.status(400).json({ message: "Company name and email are required" });
    }

    const [result] = await db.execute(
      `INSERT INTO companies (name, email, phone, website, country, city, state, pincode, address, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        finalCompanyName,
        finalEmail,
        finalPhone,
        website?.trim() || null,
        country?.trim() || null,
        city?.trim() || null,
        state?.trim() || null,
        finalZip,
        address?.trim() || null,
        finalStatus,
      ]
    );

    res.status(201).json({
      id: result.insertId,
      company_name: finalCompanyName,
      email: finalEmail,
      phone_number: finalPhone,
      website: website || "",
      country: country || "",
      city: city || "",
      state: state || "",
      pincode: finalZip || "",
      address: address || "",
      status: finalStatus,
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") return res.status(409).json({ message: "Email already exists" });
    console.error("Error creating company:", error?.sqlMessage || error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// UPDATE company
export const updateCompany = async (req, res) => {
  try {
    const db = getDB();
    const { id } = req.params;
    const {
      company_name,
      email,
      phone_number,
      website,
      country,
      city,
      state,
      pincode,
      address,
      status,
    } = req.body;

    const [result] = await db.execute(
      "UPDATE companies SET name=?, email=?, phone=?, website=?, country=?, city=?, state=?, pincode=?, address=?, status=? WHERE id=?",
      [
        company_name?.trim(),
        email?.trim(),
        phone_number?.trim() || null,
        website?.trim() || null,
        country?.trim() || null,
        city?.trim() || null,
        state?.trim() || null,
        pincode?.trim() || null,
        address?.trim() || null,
        status?.trim() || "active",
        id,
      ]
    );

    if (result.affectedRows === 0) return res.status(404).json({ message: "Company not found" });

    res.status(200).json({ message: "Company updated successfully", id });
  } catch (error) {
    console.error("Error updating company:", error?.sqlMessage || error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// DELETE company
export const deleteCompany = async (req, res) => {
  try {
    const db = getDB();
    const { id } = req.params;

    const [result] = await db.execute("DELETE FROM companies WHERE id = ?", [id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: "Company not found" });

    res.status(200).json({ message: "Company deleted successfully", id });
  } catch (error) {
    console.error("Error deleting company:", error?.sqlMessage || error);
    res.status(500).json({ message: "Internal server error" });
  }
};
