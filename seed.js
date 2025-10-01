import bcrypt from "bcryptjs";
import { connectToDatabase, getDB } from "./src/config/db.js";

async function seed() {
  await connectToDatabase();
  const db = getDB();

  // Clear existing data
  await db.execute("DELETE FROM users");

  // Get role IDs (map with lowercase keys)
  const [roleRows] = await db.execute("SELECT id, name FROM roles");
  const roleMap = {};
  roleRows.forEach((r) => (roleMap[r.name.toLowerCase()] = r.id));
  console.log("Role Map:", roleMap);

  // Seed users
  const users = [
    { name: "sikandar", email: "sayyadsikandar475@gmail.com", password: "new123", role: "admin" },
    { name: "sammad", email: "sayyadsikandar476@gmail.com", password: "new123", role: "instructor" },
    { name: "sayyad", email: "sayyadsikandar477@gmail.com", password: "new123", role: "center" },
  ];

  for (const user of users) {
    const hashedPassword = await bcrypt.hash(user.password, 10);
    console.log(`Inserting user: ${user.name} with role: ${user.role}`);
    await db.execute(
      "INSERT INTO users (name, email, password, role_id) VALUES (?, ?, ?, ?)",
      [user.name, user.email, hashedPassword, roleMap[user.role.toLowerCase()]]
    );
  }

  console.log("Users inserted");
  process.exit(0);
}

seed().catch((error) => {
  console.error("Seeding failed:", error);
  process.exit(1);
});
