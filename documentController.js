//documentController.js

import { getDB } from "../config/db.js";
import fs from "fs";
import path from "path";

// Upload document
export const uploadDocument = async (req, res) => {
  const db = getDB();
  try {
    const { folder } = req.body; 
    if (!folder) {
      return res.status(400).json({ message: "Folder name is required" });
    }

    
    if (!req.file) {
      return res.status(400).json({ message: "File is required" });
    }

    await db.execute(
      `INSERT INTO documents (folder_name, file_name, file_path)
       VALUES (?, ?, ?)`,
      [folder, req.file.filename, req.file.path] 
    );

    res.status(200).json({
      message: "File uploaded successfully",
      fileUrl: `${req.file.path}`,
    });
  } catch (error) {
    console.error("Error uploading document:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Get all folders
export const getAllFolders = async (req, res) => {
  const db = getDB();
  try {
    const [rows] = await db.execute(
      "SELECT DISTINCT folder_name FROM documents ORDER BY folder_name ASC"
    );
    res.status(200).json(rows.map(r => r.folder_name));
  } catch (error) {
    console.error("Error fetching folders:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Get files by folder
export const getFilesByFolder = async (req, res) => {
  const db = getDB();
  try {
    const { folderName } = req.params;
    const [rows] = await db.execute(
      "SELECT * FROM documents WHERE folder_name = ? ORDER BY id DESC",
      [folderName]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "No files found in this folder" });
    }

    res.status(200).json(rows);
  } catch (error) {
    console.error("Error fetching files by folder:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};