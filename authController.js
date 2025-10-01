import UserModel from "../models/userModel.js";
import { getDB } from "../config/db.js";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
import fs from "fs";
import path from "path";
import dotenv from "dotenv";
dotenv.config();
import bcrypt from "bcryptjs";


// export const register = async (req, res) => {
//   const { name, email, password, role } = req.body;

//   // Input validation
//   if (!name || !email || !password || !role) {
//     return res
//       .status(400)
//       .json({ success: false, message: "All fields are required" });
//   }

//   // Create user instance
//   const user = new UserModel({ name, email, password, role });

//   try {
//     // Await async call
//     const response = await registerUser(user);

//     return res.status(response.success ? 200 : 400).json(response);
//   } catch (error) {
//     console.error(" Registration error:", error.message);
//     return res
//       .status(500)
//       .json({ success: false, message: "Server error: Registration failed" });
//   }
// };

export const signIn = async (req, res) => {
  const db = getDB();
  const { email, password } = req.body;
  const JWT_SECRET = process.env.JWT_SECRET;

  // Input validation
  if (!email || !password) {
    return res
      .status(400)
      .json({ success: false, message: "All fields are required" });
  }

  try {
    // Check if user exists
    const [rows] = await db.execute("SELECT * FROM users WHERE email = ?", [
      email,
    ]);

    if (rows.length === 0) {
      console.log("No user found with email:", email);
      return res
        .status(404)
        .json({ success: false, message: "Email not found" });
    }

    const foundUser = rows[0];

    // Compare passwords
    const isMatch = await bcrypt.compare(password, foundUser.password);
    if (!isMatch) {
      console.log("Password mismatch for user:", email);
      return res
        .status(401)
        .json({ success: false, message: "Incorrect password" });
    }

    // Generate JWT
    const token = jwt.sign(
      {
        id: foundUser.id, // use actual DB user id
        email: foundUser.email,
        role: foundUser.role, // optional if you have roles
      },
      JWT_SECRET,
      { expiresIn: "1h" }
    );

    // Remove sensitive fields before sending
    delete foundUser.password;

    // Set cookie (optional)
    res.cookie("AuthToken", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 3600000, // 1 hour
    });

  

    return res.status(200).json({
      success: true,
      message: "Signin successful!",
      token,
      user: foundUser,
    });

  } catch (error) {
    console.error("Signin error:", error.message);
    return res
      .status(500)
      .json({ success: false, message: "Server error: Signin failed" });
  }
};

export const forgotPassword = async (req, res) => {
  const db = getDB();
  const RESET_TOKEN = process.env.RESET_TOKEN;

  try {
    const { email } = req.body;

    if (!email) {
      return res
        .status(400)
        .json({ success: false, message: "Email is required" });
    }

    const [rows] = await db.execute("SELECT * FROM users WHERE email = ?", [
      email,
    ]);

    if (rows.length === 0) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    const user = rows[0];

    const resetToken = jwt.sign(
      { id: user.id, email: user.email },
      RESET_TOKEN,
      { expiresIn: "10m" }
    );

    const resetLink = `http://localhost:5173/reset-password?token=${resetToken}`;

    // Setup SMTP transporter
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: true,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
      },
    });

    // Email HTML Template
    const htmlBody = `
      <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h2>Password Reset Request</h2>
        <p>We received a request to reset your password.</p>
        <p>
          Click the button below to reset your password. This link will expire in 10 minutes.
        </p>
        <a href="${resetLink}" 
           style="background-color: #4CAF50; color: white; padding: 10px 20px; 
           text-decoration: none; display: inline-block; border-radius: 5px;">
          Reset Password
        </a>
        <p>If you did not request this, you can safely ignore this email.</p>
      </div>
    `;

    // Send email
    const info = await transporter.sendMail({
      from: `"Support" <${process.env.SMTP_FROM_EMAIL}>`,
      to: email,
      subject: "Reset Your Password",
      html: htmlBody,
    });

    return res.status(200).json({
      success: true,
      message: "Reset password email sent successfully",
      resetLink,
      emailResponse: info.response,
    });

  } catch (error) {
    console.error("Forgot Password Error:", error.message);
    return res
      .status(500)
      .json({ success: false, message: "Server error: Could not send reset link" });
  }
};

export const resetPassword = async (req, res) => {
  const db = getDB();

  try {
    const { token, password } = req.body;

    // Validate inputs
    if (!token || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Token and password are required" });
    }

    // Verify token
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.RESET_TOKEN);
    } catch (err) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid or expired token" });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Update DB
    await db.execute("UPDATE users SET password = ? WHERE id = ?", [
      hashedPassword,
      decoded.id,
    ]);

    return res
      .status(200)
      .json({ success: true, message: "Password reset successfully" });
  } catch (error) {
    console.error("Password reset error:", error.message);
    return res
      .status(500)
      .json({ success: false, message: "Server error: Password reset failed" });
  }
};

export const getUserFromToken = async (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ success: false, message: "No token provided" });

  const token = authHeader.split(" ")[1];
  if (!token) return res.status(401).json({ success: false, message: "No token provided" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const db = getDB();
    const [rows] = await db.execute(
      "SELECT id, name, email, role FROM users WHERE id = ?",
      [decoded.id]
    );

    if (rows.length === 0) return res.status(404).json({ success: false, message: "User not found" });

    return res.status(200).json({ success: true, user: rows[0] });
  } catch (err) {
    console.error("Token error:", err.message);
    return res.status(401).json({ success: false, message: "Invalid or expired token" });
  }
};



