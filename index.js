// index.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import { connectToDatabase } from "./src/config/db.js";

// IMPORTANT: inventoryRoutes lives under src/routes in this repo.
// The earlier error came from importing './routes/inventoryRoutes.js' which doesn't exist.
import inventoryRoutes from "./src/routes/inventoryRoutes.js";

import { authRouter } from "./src/routes/authRoutes.js";
import { companyRouter } from "./src/routes/companyRoutes.js";
import { chatRouter } from "./src/routes/chatRoutes.js";
import { emailRouter } from "./src/routes/emailRoutes.js";
import { documentRouter } from "./src/routes/documentRoutes.js";
import courseRouter from "./src/routes/courseRoutes.js";
import { eligibilityRouter } from "./src/routes/eligibilityRoutes.js";
import { candidateRouter } from "./src/routes/candidateRoutes.js";
import { centerRouter } from "./src/routes/centerRoutes.js";
import { customerRouter } from "./src/routes/customerRoutes.js";
import bookingCourseRoutes from "./src/routes/bookingCourseRoutes.js";
import deliveriesRouter from "./src/routes/deliveryRoutes.js";
import { ordersRouter } from "./src/routes/ordersRoutes.js";
import instructorRoutes from "./src/routes/instructorRoutes.js";
import courseSettingsRouter from "./src/routes/courseSettingsRoutes.js";

dotenv.config();
const app = express();

// Allow override from env; otherwise use localhost:5173 for Vite dev server
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || "http://localhost:5173";

// -------------------- Middleware --------------------
app.use(cors({
  origin: FRONTEND_ORIGIN,
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
// serve uploads folder (make sure path exists)
app.use("/uploads", express.static("uploads"));

// -------------------- Routes --------------------
app.use("/api/auth", authRouter);
app.use("/api/company", companyRouter);
app.use("/api/email", emailRouter);
app.use("/api", chatRouter);
app.use("/api/documents", documentRouter);
app.use("/api/course", courseRouter);
app.use("/api/eligibility", eligibilityRouter);
app.use("/api/candidates", candidateRouter);
app.use("/api/centers", centerRouter);
app.use("/api/course-settings", courseSettingsRouter);
app.use("/api/customers", customerRouter);
app.use("/api/bookings", bookingCourseRoutes);
app.use("/api/deliveries", deliveriesRouter);
app.use("/api/orders", ordersRouter);
app.use("/api/instructors", instructorRoutes);

// inventory routes (mounted last among api-ish routes)
app.use("/api/inventory", inventoryRoutes);

// simple health route
app.get("/health", (req, res) => res.json({ ok: true, env: process.env.NODE_ENV || "development" }));

// central error handler (basic)
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  if (res.headersSent) return next(err);
  res.status(err.status || 500).json({ error: err.message || "Internal server error" });
});

// -------------------- Start Server --------------------
const PORT = process.env.PORT || 5000;
const startServer = async () => {
  try {
    await connectToDatabase();
    console.log("✅ Connected to database");

    app.listen(PORT, () => {
      console.log(`✅ Server running on port ${PORT}`);
      console.log(`➡️  API root: http://localhost:${PORT}/api`);
      console.log(`➡️  Frontend CORS origin: ${FRONTEND_ORIGIN}`);
    });
  } catch (error) {
    console.error("❌ Error starting server:", error && error.message ? error.message : error);
    process.exit(1);
  }
};

startServer();

// ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++

// import express from "express";
// import cors from "cors";
// import dotenv from "dotenv";
// import cookieParser from "cookie-parser";
// import { connectToDatabase } from "./src/config/db.js";
// import { createTables } from "./src/utils/createTables.js"; // <-- ensure this path is correct

// // ⚠️ createTables removed earlier because it added FKs you didn't want.
// // Now we run a safer createTables (the one that avoids problematic FKs).
// // If you want to skip automatic migrations, set DISABLE_AUTO_MIGRATE=true in .env

// import { authRouter } from "./src/routes/authRoutes.js";
// import { companyRouter } from "./src/routes/companyRoutes.js";
// import { chatRouter } from "./src/routes/chatRoutes.js";
// import { emailRouter } from "./src/routes/emailRoutes.js";
// import { documentRouter } from "./src/routes/documentRoutes.js";
// import courseRouter from "./src/routes/courseRoutes.js";
// import { eligibilityRouter } from "./src/routes/eligibilityRoutes.js";
// import { candidateRouter } from "./src/routes/candidateRoutes.js";
// import { centerRouter } from "./src/routes/centerRoutes.js";
// import { customerRouter } from "./src/routes/customerRoutes.js";
// import bookingCourseRoutes from "./src/routes/bookingCourseRoutes.js";
// import deliveriesRouter from "./src/routes/deliveryRoutes.js";
// import { ordersRouter } from "./src/routes/ordersRoutes.js";
// import instructorRoutes from "./src/routes/instructorRoutes.js";
// import courseSettingsRouter from "./src/routes/courseSettingsRoutes.js";

// dotenv.config();
// const app = express();

// // -------------------- Middleware --------------------
// app.use(cors({
//   origin: "http://localhost:5173",  // React frontend
//   credentials: true
// }));
// app.use(express.json());
// app.use(express.urlencoded({ extended: true }));
// app.use(cookieParser());
// app.use("/uploads", express.static("uploads"));

// // -------------------- Routes --------------------
// app.use("/api/auth", authRouter);
// app.use("/api/company", companyRouter);
// app.use("/api/email", emailRouter);
// app.use("/api", chatRouter);
// app.use("/api/documents", documentRouter);
// app.use("/api/course", courseRouter);
// app.use("/api/eligibility", eligibilityRouter);
// app.use("/api/candidates", candidateRouter);
// app.use("/api/centers", centerRouter);
// app.use("/api/course-settings", courseSettingsRouter);
// app.use("/api/customers", customerRouter);
// app.use("/api/bookings", bookingCourseRoutes);
// app.use("/api/deliveries", deliveriesRouter);
// app.use("/api/orders", ordersRouter);
// app.use("/api/instructors", instructorRoutes);

// // -------------------- Start Server --------------------
// const PORT = process.env.PORT || 5000;
// const startServer = async () => {
//   try {
//     await connectToDatabase();

//     // Run migrations automatically unless explicitly disabled
//     if (process.env.DISABLE_AUTO_MIGRATE === "true") {
//       console.log("DISABLE_AUTO_MIGRATE=true — skipping automatic createTables()");
//     } else {
//       console.log("Running createTables() to ensure DB schema exists...");
//       try {
//         await createTables();
//         console.log("✅ createTables() completed");
//       } catch (migrateErr) {
//         console.error("❌ createTables() failed:", migrateErr && migrateErr.message ? migrateErr.message : migrateErr);
//         // Stop startup so you don't run with an incomplete schema
//         process.exit(1);
//       }
//     }

//     app.listen(PORT, () => {
//       console.log(`✅ Server running on port ${PORT}`);
//     });
//   } catch (error) {
//     console.error("❌ Error starting server:", error && error.message ? error.message : error);
//     process.exit(1);
//   }
// };

// startServer();
