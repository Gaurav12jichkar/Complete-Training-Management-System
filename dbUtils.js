// import {getDB} from "../config/db.js";
// import bcrypt from "bcryptjs";

// export const createTables = async () => {
// 	const db = getDB();

// 	try {
// 		// Drop tables (users first because it depends on roles)
// 		// await db.execute(`DROP TABLE IF EXISTS users`);
// 		// await db.execute(`DROP TABLE IF EXISTS roles`);
// 		// await db.execute(`DROP TABLE IF EXISTS messages`);

// 		// Create roles table
// 		await db.execute(`
//       CREATE TABLE IF NOT EXISTS roles (
//         id INT PRIMARY KEY,
//         name VARCHAR(50) NOT NULL UNIQUE
//       )
//     `);

// 		const roles = [
// 			[
// 				1, "Admin"
// 			],
// 			[
// 				2, "Center"
// 			],
// 			[
// 				3, "Instructor"
// 			],
// 		];

// 		// Insert roles only if they don't exist
// 		await db.query(`
//       INSERT INTO roles (id, name) VALUES ?
//       ON DUPLICATE KEY UPDATE name = VALUES(name)
//     `, [roles]);

// 		// Create users table
// 		await db.execute(`
//       CREATE TABLE IF NOT EXISTS users (
//         id INT AUTO_INCREMENT PRIMARY KEY,
//         name VARCHAR(100),
//         email VARCHAR(100) NOT NULL UNIQUE,
//         password VARCHAR(255) NOT NULL,
//         role VARCHAR(100),
//         role_id INT,
//         FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE SET NULL,
//         created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
//       )
//     `);
//     await db.execute(`
//   CREATE TABLE IF NOT EXISTS customers ( cust_id INT AUTO_INCREMENT PRIMARY KEY, company_name VARCHAR(255) NOT NULL, email VARCHAR(255) NOT NULL, phone_number VARCHAR(20), website VARCHAR(255), country VARCHAR(100), city VARCHAR(100), state VARCHAR(100), zip_code VARCHAR(20), address TEXT, status ENUM('Active', 'Inactive') DEFAULT 'Active', created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP );
//    `);
//       await db.execute(`
//   CREATE TABLE IF NOT EXISTS centers (
//   id INT AUTO_INCREMENT PRIMARY KEY,
//   center_name VARCHAR(255) NOT NULL,
//   center_email VARCHAR(255) NOT NULL,
//   center_code VARCHAR(50) NOT NULL UNIQUE,
//   center_phone VARCHAR(20) NOT NULL,
//   center_location VARCHAR(255) NOT NULL,
//   username VARCHAR(100) NOT NULL UNIQUE,
//   password VARCHAR(255) NOT NULL,
//   role ENUM('User','Admin','Manager') DEFAULT 'User',
//   status ENUM('Active','Inactive') DEFAULT 'Active',
//   file_path VARCHAR(255),
//   uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
// )
// `);
// 		await db.execute(`
//       CREATE TABLE IF NOT EXISTS company_settings (
//         id INT PRIMARY KEY AUTO_INCREMENT,
//         company_name VARCHAR(100) NOT NULL,
//         email VARCHAR(100) NOT NULL,
//         phone_number VARCHAR(20),
//         address VARCHAR(255),
//         city VARCHAR(100),
//         pincode VARCHAR(20),
//         country VARCHAR(100),
//         file_path VARCHAR(255) NOT NULL,
//         uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
//       )`);

// 		await db.execute(`
//       CREATE TABLE IF NOT EXISTS email_settings (
//         id INT PRIMARY KEY AUTO_INCREMENT,
//         protocol VARCHAR(100) NOT NULL,
//         smtpHost VARCHAR(100) NOT NULL,
//         smtpPort VARCHAR(100),
//         smtpUser VARCHAR(255),
//         smtpPassword VARCHAR(255),
//         fromEmail VARCHAR(255),
//         uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
//       )`);

// 		await db.execute(`
//           CREATE TABLE IF NOT EXISTS emails (
//             id INT AUTO_INCREMENT PRIMARY KEY,
//             from_email VARCHAR(255) NOT NULL,
//             to_email VARCHAR(255) NOT NULL,
//             subject VARCHAR(255) NOT NULL,
//             message TEXT NOT NULL,
//             folder ENUM('inbox','sent','draft','spam','bin') DEFAULT 'sent',
//             is_read BOOLEAN DEFAULT FALSE,
//             is_starred BOOLEAN DEFAULT FALSE,
//             created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
//           );
//         `);

// 		await db.execute(`
//     CREATE TABLE IF NOT EXISTS chat_settings (
//       id INT AUTO_INCREMENT PRIMARY KEY,  
//       appId VARCHAR(255) NOT NULL,
//       \`key\` VARCHAR(255) NOT NULL,  
//       secret VARCHAR(255) NOT NULL,
//       cluster VARCHAR(255) NOT NULL,
//       enableRealTime ENUM('yes', 'no') DEFAULT 'no',
//       enableDesktop ENUM('yes', 'no') DEFAULT 'no', 
//       autoDismiss VARCHAR(255)  DEFAULT '0',
//       created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
//     );
//   `);

// 		await db.execute(`
//   CREATE TABLE IF NOT EXISTS course_settings (
//   id INT AUTO_INCREMENT PRIMARY KEY,
//   name VARCHAR(255) NOT NULL,
//   categoryTypes TEXT,
//   duration INT NOT NULL,
//   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
// );
// `);

// 		await db.execute(`CREATE TABLE IF NOT EXISTS users (
//   id INT AUTO_INCREMENT PRIMARY KEY,
//   name VARCHAR(100) NOT NULL
// )
//   `);

// 		await db.execute(`CREATE TABLE IF NOT EXISTS chats (
//   id INT AUTO_INCREMENT PRIMARY KEY,
//   name VARCHAR(100) DEFAULT NULL
// )
//   `);
// 		await db.execute(`CREATE TABLE IF NOT EXISTS chat_participants (
//   id INT AUTO_INCREMENT PRIMARY KEY,
//   chat_id INT NOT NULL,
//   user_id INT NOT NULL,
//   FOREIGN KEY (chat_id) REFERENCES chats(id) ON DELETE CASCADE,
//   FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
// )
//   `);

// 		await db.execute(`CREATE TABLE IF NOT EXISTS messages (
//   id INT AUTO_INCREMENT PRIMARY KEY,
//   chat_id INT NOT NULL,
//   sender_id INT NOT NULL,
//   text TEXT,
//   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//   FOREIGN KEY (chat_id) REFERENCES chats(id) ON DELETE CASCADE,
//   FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE
// )
//   `);

// 		await db.execute(`CREATE TABLE IF NOT EXISTS chat_users (
//   id INT AUTO_INCREMENT PRIMARY KEY,
//   name VARCHAR(100) NOT NULL,
//   last_message TEXT,
//   last_time DATETIME,
//   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
// )
//   `);

// 		await db.execute(`
//   CREATE TABLE IF NOT EXISTS centers (
//   id INT AUTO_INCREMENT PRIMARY KEY,
//   center_name VARCHAR(255) NOT NULL,
//   center_email VARCHAR(255) NOT NULL,
//   center_code VARCHAR(50) NOT NULL UNIQUE,
//   center_phone VARCHAR(20) NOT NULL,
//   center_location VARCHAR(255) NOT NULL,
//   username VARCHAR(100) NOT NULL UNIQUE,
//   password VARCHAR(255) NOT NULL,
//   role ENUM('User','Admin','Manager') DEFAULT 'User',
//   status ENUM('Active','Inactive') DEFAULT 'Active',
//   file_path VARCHAR(255),
//   uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
// )
// `);
// await db.execute(`
//       CREATE TABLE IF NOT EXISTS documents (
//     id INT AUTO_INCREMENT PRIMARY KEY,
//     file_name VARCHAR(255) NOT NULL,
//     folder_name VARCHAR(255) NOT NULL,
//     file_path VARCHAR(255) NOT NULL,
//     is_pinned BOOLEAN DEFAULT FALSE,
//     uploaded_by INT,
//     FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE SET NULL,
//     uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
// );`);

// 		await db.execute(`
//       CREATE TABLE IF NOT EXISTS companies (
//         id INT AUTO_INCREMENT PRIMARY KEY,
//         name VARCHAR(100) NOT NULL,
//         email VARCHAR(100) NOT NULL UNIQUE,
//         phone VARCHAR(20),
//         website VARCHAR(255),
//         country VARCHAR(100),
//         city VARCHAR(100),
//         state VARCHAR(100),
//         pincode VARCHAR(20),
//         address VARCHAR(255),
//         status ENUM('active','inactive') NOT NULL DEFAULT 'active',
//         created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//         updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
//       )
//     `);

//     await db.execute(`CREATE TABLE IF NOT EXISTS eligibility_check (
//   id INT AUTO_INCREMENT PRIMARY KEY,
//   company_name VARCHAR(255) NOT NULL,
//   course_category VARCHAR(100) NOT NULL,
//   course_type VARCHAR(100) NOT NULL,
//   instructor_name VARCHAR(255) NOT NULL,
//   num_candidates INT NOT NULL,
//   document_path VARCHAR(255), -- store uploaded file path
//   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
// )`);

// await db.execute(`
//       CREATE TABLE IF NOT EXISTS candidates (
//       id INT AUTO_INCREMENT PRIMARY KEY,
//       ec_id INT NOT NULL, -- Eligibility Form ID (FK)
//       first_name VARCHAR(100) NOT NULL,
//       last_name VARCHAR(100) NOT NULL,
//       date_of_birth DATE,
//       status ENUM('approved', 'rejected') DEFAULT 'approved',
//       reason_notes TEXT,
//       img_path VARCHAR(255), -- uploaded image
//       created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//       updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
//     );

//   `);

// 		console.log("Table is created or already exists");
// 	} catch (err) {
// 		console.error("Error creating tables:", err.message);
// 		process.exit(1);
// 	}
// };



// ======================================================



// src/utils/createTables.js
// Creates all tables WITHOUT any FOREIGN KEY constraints to avoid FK type incompatibility errors.
// Replace your existing createTables.js with this file.

// src/services/db.setup.js
import { getDB } from "../config/db.js";

export const createTables = async () => {
  const db = getDB();

  try {
    console.log("Database connection OK — creating tables (no foreign keys)...");

    // Roles (small lookup) - INT UNSIGNED
    await db.execute(`
      CREATE TABLE IF NOT EXISTS roles (
        id INT UNSIGNED PRIMARY KEY,
        name VARCHAR(50) NOT NULL UNIQUE
      ) ENGINE=InnoDB;
    `);

    const roles = [
      [1, "Admin"],
      [2, "Center"],
      [3, "Instructor"]
    ];

    try {
      await db.query(
        `INSERT INTO roles (id, name) VALUES ? ON DUPLICATE KEY UPDATE name = VALUES(name)`,
        [roles]
      );
    } catch (e) {
      console.warn("roles insert warning:", e.message);
    }

    // Users
    await db.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100),
        email VARCHAR(100) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(100),
        role_id INT UNSIGNED,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);

    // Customers (keeping cust_id as you had)
    await db.execute(`
      CREATE TABLE IF NOT EXISTS customers (
        cust_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        company_name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        phone_number VARCHAR(20),
        website VARCHAR(255),
        country VARCHAR(100),
        city VARCHAR(100),
        state VARCHAR(100),
        zip_code VARCHAR(20),
        address TEXT,
        status ENUM('Active', 'Inactive') DEFAULT 'Active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);

    // Centers
    await db.execute(`
      CREATE TABLE IF NOT EXISTS centers (
        id INT AUTO_INCREMENT PRIMARY KEY,
        center_name VARCHAR(255) NOT NULL,
        center_email VARCHAR(255) NOT NULL,
        center_code VARCHAR(50) NOT NULL UNIQUE,
        center_phone VARCHAR(20) NOT NULL,
        center_location VARCHAR(255) NOT NULL,
        username VARCHAR(100) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        role ENUM('User','Admin','Manager') DEFAULT 'User',
        status ENUM('Active','Inactive') DEFAULT 'Active',
        file_path VARCHAR(255),
        uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Company / email / emails
    await db.execute(`
      CREATE TABLE IF NOT EXISTS company_settings (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        company_name VARCHAR(100) NOT NULL,
        email VARCHAR(100) NOT NULL,
        phone_number VARCHAR(20),
        address VARCHAR(255),
        city VARCHAR(100),
        pincode VARCHAR(20),
        country VARCHAR(100),
        file_path VARCHAR(255) NOT NULL,
        uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS email_settings (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        protocol VARCHAR(100) NOT NULL,
        smtpHost VARCHAR(100) NOT NULL,
        smtpPort VARCHAR(100),
        smtpUser VARCHAR(255),
        smtpPassword VARCHAR(255),
        fromEmail VARCHAR(255),
        uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS emails (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        from_email VARCHAR(255) NOT NULL,
        to_email VARCHAR(255) NOT NULL,
        subject VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        folder ENUM('inbox','sent','draft','spam','bin') DEFAULT 'sent',
        is_read BOOLEAN DEFAULT FALSE,
        is_starred BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);

    // Chat settings and chat tables
    await db.execute(`
      CREATE TABLE IF NOT EXISTS chat_settings (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        appId VARCHAR(255) NOT NULL,
        \`key\` VARCHAR(255) NOT NULL,
        secret VARCHAR(255) NOT NULL,
        cluster VARCHAR(255) NOT NULL,
        enableRealTime ENUM('yes', 'no') DEFAULT 'no',
        enableDesktop ENUM('yes', 'no') DEFAULT 'no',
        autoDismiss VARCHAR(255) DEFAULT '0',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS chats (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) DEFAULT NULL
      ) ENGINE=InnoDB;
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS chat_participants (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        chat_id BIGINT UNSIGNED NOT NULL,
        user_id BIGINT UNSIGNED NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS messages (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        chat_id BIGINT UNSIGNED NOT NULL,
        sender_id BIGINT UNSIGNED NOT NULL,
        text TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS chat_users (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        last_message TEXT,
        last_time DATETIME,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);

    // Documents
    await db.execute(`
      CREATE TABLE IF NOT EXISTS documents (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        file_name VARCHAR(255) NOT NULL,
        folder_name VARCHAR(255) NOT NULL,
        file_path VARCHAR(255) NOT NULL,
        is_pinned BOOLEAN DEFAULT FALSE,
        uploaded_by BIGINT UNSIGNED,
        uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);

    // Companies, eligibility, candidates
    await db.execute(`
      CREATE TABLE IF NOT EXISTS companies (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) NOT NULL UNIQUE,
        phone VARCHAR(20),
        website VARCHAR(255),
        country VARCHAR(100),
        city VARCHAR(100),
        state VARCHAR(100),
        pincode VARCHAR(20),
        address VARCHAR(255),
        status ENUM('active','inactive') NOT NULL DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS eligibility_check (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        company_name VARCHAR(255) NOT NULL,
        course_category VARCHAR(100) NOT NULL,
        course_type VARCHAR(100) NOT NULL,
        instructor_name VARCHAR(255) NOT NULL,
        num_candidates INT NOT NULL,
        document_path VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS candidates (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        ec_id BIGINT UNSIGNED NOT NULL,
        first_name VARCHAR(100) NOT NULL,
        last_name VARCHAR(100) NOT NULL,
        date_of_birth DATE,
        status ENUM('approved', 'rejected') DEFAULT 'approved',
        reason_notes TEXT,
        img_path VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);

    // ----------------------------
    // COURSE RELATED (parents first)
    // ----------------------------
    await db.execute(`
      CREATE TABLE IF NOT EXISTS course_categories (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL UNIQUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS course_types (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL UNIQUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);

    // instructor profile fields block (kept intact)
    try {
      // 1. Ensure instructors exists
      await db.execute(`CREATE TABLE IF NOT EXISTS instructors (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(200),
        email VARCHAR(150) UNIQUE,
        phone VARCHAR(50)
      )`);

      // 2. Alter instructors (IF NOT EXISTS for each column)
      await db.execute(`ALTER TABLE instructors
        ADD COLUMN IF NOT EXISTS first_name VARCHAR(100) AFTER id,
        ADD COLUMN IF NOT EXISTS last_name VARCHAR(100) AFTER first_name,
        ADD COLUMN IF NOT EXISTS course_type VARCHAR(100) AFTER phone,
        ADD COLUMN IF NOT EXISTS course_level VARCHAR(100) AFTER course_type,
        ADD COLUMN IF NOT EXISTS bio TEXT AFTER course_level,
        ADD COLUMN IF NOT EXISTS profile_path TEXT AFTER bio,
        ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'Active' AFTER profile_path;
      `);

      // 3. Create instructor_documents
      await db.execute(`CREATE TABLE IF NOT EXISTS instructor_documents (
        id INT AUTO_INCREMENT PRIMARY KEY,
        instructor_id INT NOT NULL,
        title VARCHAR(200) NOT NULL,
        category VARCHAR(100) NOT NULL,
        type VARCHAR(100),
        card_number VARCHAR(100),
        issued_by VARCHAR(150),
        issue_date DATE,
        expiry_date DATE,
        file_path TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (instructor_id) REFERENCES instructors(id) ON DELETE CASCADE,
        INDEX (instructor_id)
      )`);

      // 4. Create instructor_earnings
      await db.execute(`CREATE TABLE IF NOT EXISTS instructor_earnings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        instructor_id INT NOT NULL,
        status VARCHAR(50) DEFAULT 'pending',
        amount DECIMAL(10,2) DEFAULT 0.00,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (instructor_id) REFERENCES instructors(id) ON DELETE CASCADE,
        INDEX (instructor_id),
        INDEX (status)
      )`);

      console.log("✅ Instructor migration ran successfully");
    } catch (err) {
      console.error("❌ Instructor migration error:", err.message);
    }

    // Main courses (no FKs)
    await db.execute(`
      CREATE TABLE IF NOT EXISTS courses (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        course_number VARCHAR(64) UNIQUE,
        course_type ENUM('uae','overseas') NOT NULL,
        course_category_id BIGINT UNSIGNED NOT NULL,
        course_type_id BIGINT UNSIGNED NOT NULL,
        start_date DATE,
        end_date DATE,
        actual_instructor_id BIGINT UNSIGNED NULL,
        document_instructor_id BIGINT UNSIGNED NULL,
        training_type ENUM('onsite','offsite') DEFAULT 'onsite',
        center_id BIGINT UNSIGNED NOT NULL,
        primary_client_id BIGINT UNSIGNED NULL,
        total_attendees INT UNSIGNED DEFAULT 0,
        status ENUM('not_started','in_progress','completed','cancelled') DEFAULT 'not_started',
        notes TEXT,
        created_by BIGINT UNSIGNED NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);

    //
    // -------------------------
    // === UPDATED: Inventory ===
    // -------------------------
    //
    // Replace older inventory definitions with a non-destructive, compatible schema.
    //
    await db.execute(`
      CREATE TABLE IF NOT EXISTS inventory_items (
        id INT PRIMARY KEY AUTO_INCREMENT,
        item_type VARCHAR(50) NOT NULL,
        category_id BIGINT UNSIGNED NOT NULL,
        level_id BIGINT UNSIGNED NOT NULL,
        item_name VARCHAR(255) NOT NULL,
        current_stock INT DEFAULT 0,
        minimum_threshold INT DEFAULT 10,
        is_active TINYINT(1) DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);

    // Ensure canonical unique index (item_type + category_id + level_id) — non-destructive.
    try {
      // attempt to drop any old index with a conflicting name (ignore errors)
      await db.execute(`DROP INDEX IF EXISTS unique_inventory_item ON inventory_items`);
    } catch (e) { /* ignore */ }
    try {
      await db.execute(`CREATE UNIQUE INDEX unique_inventory_item ON inventory_items (item_type, category_id, level_id)`);
    } catch (e) {
      // may fail if index exists with another name or engine/version differences — ignore
    }

    // Transactions table
    await db.execute(`
      CREATE TABLE IF NOT EXISTS inventory_transactions (
        id BIGINT PRIMARY KEY AUTO_INCREMENT,
        inventory_item_id INT NOT NULL,
        transaction_type ENUM('add','deduct') NOT NULL,
        quantity INT NOT NULL,
        previous_stock INT NOT NULL,
        new_stock INT NOT NULL,
        reference_type VARCHAR(50) DEFAULT 'manual',
        reference_id BIGINT DEFAULT NULL,
        notes TEXT NULL,
        created_by_user VARCHAR(100) NOT NULL DEFAULT 'system',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);

    // Try to add missing columns if older schema lacks them (idempotent attempts)
    try { await db.execute(`ALTER TABLE inventory_transactions ADD COLUMN IF NOT EXISTS reference_type VARCHAR(50) DEFAULT 'manual'`); } catch(e) {}
    try { await db.execute(`ALTER TABLE inventory_transactions ADD COLUMN IF NOT EXISTS reference_id BIGINT DEFAULT NULL`); } catch(e) {}
    try { await db.execute(`ALTER TABLE inventory_transactions ADD COLUMN IF NOT EXISTS created_by_user VARCHAR(100) NOT NULL DEFAULT 'system'`); } catch(e) {}

    //
    // Candidate print tables (these are used by triggers to auto-deduct stock)
    //
    await db.execute(`
      CREATE TABLE IF NOT EXISTS candidate_cards (
        id BIGINT PRIMARY KEY AUTO_INCREMENT,
        candidate_id BIGINT NOT NULL,
        course_id BIGINT NULL,
        category_id BIGINT UNSIGNED NOT NULL,
        level_id BIGINT UNSIGNED NOT NULL,
        printed_at TIMESTAMP NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS candidate_certificates (
        id BIGINT PRIMARY KEY AUTO_INCREMENT,
        candidate_id BIGINT NOT NULL,
        course_id BIGINT NULL,
        category_id BIGINT UNSIGNED NOT NULL,
        level_id BIGINT UNSIGNED NOT NULL,
        printed_at TIMESTAMP NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);

    //
    // Triggers: auto-deduct upon insertion into candidate_cards / candidate_certificates
    // These are wrapped in try/catch. If creation fails due to DELIMITER issues in some clients,
    // run the trigger SQL directly in MySQL CLI / Workbench.
    //
    try {
      await db.execute(`DROP TRIGGER IF EXISTS trg_deduct_card`);
    } catch (e) { /* ignore */ }

    try {
      await db.execute(`
        CREATE TRIGGER trg_deduct_card AFTER INSERT ON candidate_cards
        FOR EACH ROW
        BEGIN
          DECLARE inv_id INT;
          DECLARE prev_stock INT;
          DECLARE new_stock INT;

          SELECT id, current_stock INTO inv_id, prev_stock
          FROM inventory_items
          WHERE item_type = 'card'
            AND category_id = NEW.category_id
            AND level_id = NEW.level_id
          LIMIT 1;

          IF inv_id IS NOT NULL THEN
            SET new_stock = prev_stock - 1;
            IF new_stock < 0 THEN SET new_stock = 0; END IF;

            UPDATE inventory_items
            SET current_stock = new_stock, updated_at = CURRENT_TIMESTAMP
            WHERE id = inv_id;

            INSERT INTO inventory_transactions
              (inventory_item_id, transaction_type, quantity, previous_stock, new_stock, reference_type, reference_id, notes, created_by_user)
            VALUES
              (inv_id, 'deduct', 1, prev_stock, new_stock, 'card_printed', NEW.id, 'Auto deduction (card printed)', 'system');
          END IF;
        END
      `);
    } catch (e) {
      console.warn("Warning creating trg_deduct_card trigger (run manually if needed):", e.message);
    }

    try {
      await db.execute(`DROP TRIGGER IF EXISTS trg_deduct_certificate`);
    } catch (e) { /* ignore */ }

    try {
      await db.execute(`
        CREATE TRIGGER trg_deduct_certificate AFTER INSERT ON candidate_certificates
        FOR EACH ROW
        BEGIN
          DECLARE inv_id INT;
          DECLARE prev_stock INT;
          DECLARE new_stock INT;

          SELECT id, current_stock INTO inv_id, prev_stock
          FROM inventory_items
          WHERE item_type = 'certificate'
            AND category_id = NEW.category_id
            AND level_id = NEW.level_id
          LIMIT 1;

          IF inv_id IS NOT NULL THEN
            SET new_stock = prev_stock - 1;
            IF new_stock < 0 THEN SET new_stock = 0; END IF;

            UPDATE inventory_items
            SET current_stock = new_stock, updated_at = CURRENT_TIMESTAMP
            WHERE id = inv_id;

            INSERT INTO inventory_transactions
              (inventory_item_id, transaction_type, quantity, previous_stock, new_stock, reference_type, reference_id, notes, created_by_user)
            VALUES
              (inv_id, 'deduct', 1, prev_stock, new_stock, 'certificate_printed', NEW.id, 'Auto deduction (certificate printed)', 'system');
          END IF;
        END
      `);
    } catch (e) {
      console.warn("Warning creating trg_deduct_certificate trigger (run manually if needed):", e.message);
    }

    // Optional: seed default inventory items for categories/levels (safe: wrapped in try/catch)
    try {
      // try with a table name variants - if course_category_levels exists use it, else try course_type_levels
      await db.execute(`
        INSERT IGNORE INTO inventory_items (item_type, category_id, level_id, item_name, current_stock, minimum_threshold)
        SELECT 'card', cc.id, ccl.id, CONCAT(cc.name, ' - ', ccl.level_name, ' Card'), 0, 10
        FROM course_categories cc
        JOIN course_category_levels ccl ON cc.id = ccl.category_id
      `);
      await db.execute(`
        INSERT IGNORE INTO inventory_items (item_type, category_id, level_id, item_name, current_stock, minimum_threshold)
        SELECT 'certificate', cc.id, ccl.id, CONCAT(cc.name, ' - ', ccl.level_name, ' Certificate'), 0, 10
        FROM course_categories cc
        JOIN course_category_levels ccl ON cc.id = ccl.category_id
      `);
    } catch (e) {
      // fallback: try course_type_levels (some projects use this naming)
      try {
        await db.execute(`
          INSERT IGNORE INTO inventory_items (item_type, category_id, level_id, item_name, current_stock, minimum_threshold)
          SELECT 'card', cc.id, ctl.id, CONCAT(cc.name, ' - ', ctl.level_name, ' Card'), 0, 10
          FROM course_categories cc
          JOIN course_type_levels ctl ON cc.id = ctl.course_category_id
        `);
        await db.execute(`
          INSERT IGNORE INTO inventory_items (item_type, category_id, level_id, item_name, current_stock, minimum_threshold)
          SELECT 'certificate', cc.id, ctl.id, CONCAT(cc.name, ' - ', ctl.level_name, ' Certificate'), 0, 10
          FROM course_categories cc
          JOIN course_type_levels ctl ON cc.id = ctl.course_category_id
        `);
      } catch (e2) {
        // it's okay if neither exists yet — seeding will be skipped silently
      }
    }

    // Useful indexes
    try { await db.execute(`CREATE INDEX IF NOT EXISTS idx_tx_item_id ON inventory_transactions (inventory_item_id)`); } catch(e) {}
    try { await db.execute(`CREATE INDEX IF NOT EXISTS idx_items_cat_level ON inventory_items (category_id, level_id)`); } catch(e) {}

    //
    // -------------------------
    // Continue with the rest of your original schema (unchanged)
    // -------------------------
    //
    await db.execute(`
      CREATE TABLE IF NOT EXISTS course_settings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        setting_type VARCHAR(255) NOT NULL DEFAULT 'default',
        name VARCHAR(255) NOT NULL,
        category_types VARCHAR(512) DEFAULT NULL,
        duration INT NOT NULL DEFAULT 1,
        candidate_limit INT NOT NULL DEFAULT 1,
        levels JSON DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);

    // Course candidates & dependent tables (no FKs)
    await db.execute(`
      CREATE TABLE IF NOT EXISTS course_candidates (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        course_id BIGINT UNSIGNED NOT NULL,
        client_id BIGINT UNSIGNED NOT NULL,
        candidate_name VARCHAR(255) NOT NULL,
        candidate_photo VARCHAR(500),
        gender ENUM('male','female','other') NOT NULL,
        date_of_birth DATE,
        card_type ENUM('new','renewal') NOT NULL,
        card_number VARCHAR(100),
        employee_id VARCHAR(100),
        attendance_status ENUM('unmarked','present','absent') DEFAULT 'unmarked',
        completion_status ENUM('active','failed','passed') DEFAULT 'active',
        is_active BOOLEAN DEFAULT TRUE,
        created_by BIGINT UNSIGNED NULL,
        updated_by BIGINT UNSIGNED NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS course_documents (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        course_id BIGINT UNSIGNED NOT NULL,
        document_type ENUM('course_material','assessment') NOT NULL,
        file_name VARCHAR(255) NOT NULL,
        original_name VARCHAR(255) NOT NULL,
        file_path VARCHAR(500) NOT NULL,
        file_size BIGINT NOT NULL,
        mime_type VARCHAR(100),
        uploaded_by BIGINT UNSIGNED,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS course_attendance (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        course_id BIGINT UNSIGNED NOT NULL,
        candidate_id BIGINT UNSIGNED NOT NULL,
        attendance_date DATE NOT NULL,
        status ENUM('present','absent','unmarked') DEFAULT 'unmarked',
        marked_by BIGINT UNSIGNED NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uq_attendance_candidate_date (candidate_id, attendance_date)
      ) ENGINE=InnoDB;
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS course_pos (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        course_id BIGINT UNSIGNED NOT NULL,
        client_id BIGINT UNSIGNED NOT NULL,
        po_number VARCHAR(100),
        po_date DATE,
        branch VARCHAR(255),
        po_document VARCHAR(500),
        status ENUM('applied','approved') DEFAULT 'applied',
        created_by BIGINT UNSIGNED NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS course_cwas (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        course_id BIGINT UNSIGNED NOT NULL,
        client_id BIGINT UNSIGNED NOT NULL,
        cwa_number VARCHAR(100),
        cwa_date DATE,
        cwa_document VARCHAR(500),
        created_by BIGINT UNSIGNED NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uq_cwa_course_client (course_id, client_id)
      ) ENGINE=InnoDB;
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS course_invoices (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        course_id BIGINT UNSIGNED NOT NULL,
        client_id BIGINT UNSIGNED NOT NULL,
        invoice_number VARCHAR(100),
        invoice_date DATE,
        invoice_file VARCHAR(500),
        payment_status ENUM('pending','partial','paid') DEFAULT 'pending',
        created_by BIGINT UNSIGNED NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);

    await db.query(`
      CREATE TABLE IF NOT EXISTS deliveries (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        course_number VARCHAR(100) NOT NULL,
        delivery_type VARCHAR(100) NOT NULL,
        transmittal VARCHAR(100),
        client_name VARCHAR(255),
        delivery_reference VARCHAR(255),
        status ENUM('Pending', 'In Progress', 'Completed', 'Cancelled') DEFAULT 'Pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // type levels/settings
    await db.execute(`
      CREATE TABLE IF NOT EXISTS course_type_levels (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        course_category_id BIGINT UNSIGNED NOT NULL,
        course_type_id BIGINT UNSIGNED NOT NULL,
        level_order INT NOT NULL,
        level_name VARCHAR(100) NOT NULL,
        prerequisite_type_id BIGINT UNSIGNED NULL,
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY uq_category_type_level (course_category_id, course_type_id, level_order)
      ) ENGINE=InnoDB;
    `);

    // audit / certificates
    await db.execute(`
      CREATE TABLE IF NOT EXISTS course_audit_log (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        course_id BIGINT UNSIGNED NOT NULL,
        table_name VARCHAR(100) NOT NULL,
        record_id BIGINT UNSIGNED NOT NULL,
        action ENUM('create','update','delete') NOT NULL,
        old_values JSON NULL,
        new_values JSON NULL,
        changed_by BIGINT UNSIGNED NULL,
        changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS course_completion_certificates (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        course_id BIGINT UNSIGNED NOT NULL,
        certificate_type ENUM('normal','duplicate') DEFAULT 'normal',
        validity_date DATE NOT NULL,
        certificate_file VARCHAR(500),
        candidates_included TEXT,
        created_by BIGINT UNSIGNED NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);

    // LPO / Orders
    await db.execute(`
      CREATE TABLE IF NOT EXISTS lpo_master (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        lpo_no VARCHAR(64) UNIQUE NOT NULL,
        client_id BIGINT UNSIGNED NOT NULL,
        order_date DATE,
        order_end_date DATE,
        grand_total DECIMAL(14,2) DEFAULT 0,
        status ENUM('active','expired','closed','cancelled') DEFAULT 'active',
        created_by BIGINT UNSIGNED NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS orders (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        status VARCHAR(50),
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      );
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS lpo_line_items (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        lpo_id BIGINT UNSIGNED NOT NULL,
        course_category_id BIGINT UNSIGNED NOT NULL,
        course_type_id BIGINT UNSIGNED NOT NULL,
        quantity INT UNSIGNED DEFAULT 0,
        reserved_candidates INT UNSIGNED DEFAULT 0,
        used_candidates INT UNSIGNED DEFAULT 0,
        available_balance INT UNSIGNED AS (quantity - used_candidates - reserved_candidates) STORED,
        price_per_unit DECIMAL(12,2) DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);

    // Inventory / Media
    await db.execute(`
      CREATE TABLE IF NOT EXISTS inventory_media (
        id TINYINT UNSIGNED PRIMARY KEY,
        code VARCHAR(32) UNIQUE NOT NULL,
        label VARCHAR(64) NOT NULL
      ) ENGINE=InnoDB;
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS inventory_batches (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        category_id BIGINT UNSIGNED NOT NULL,
        media_id TINYINT UNSIGNED NOT NULL,
        serial_from BIGINT NOT NULL,
        serial_to BIGINT NOT NULL,
        unit_price DECIMAL(12,2) NOT NULL,
        qty BIGINT AS (serial_to - serial_from + 1) STORED,
        total_amount DECIMAL(14,2) AS (qty * unit_price) STORED,
        created_by BIGINT UNSIGNED NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT chk_serial_range CHECK (serial_to >= serial_from)
      ) ENGINE=InnoDB;
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS booking_courses (
        id INT AUTO_INCREMENT PRIMARY KEY,
        course_type VARCHAR(50) NOT NULL,
        course_category VARCHAR(100),
        course_subtype VARCHAR(100),
        start_date DATE,
        end_date DATE,
        center_location VARCHAR(255),
        center_name VARCHAR(255),
        document_instructor VARCHAR(255),
        actual_instructor VARCHAR(255),
        lpo_no VARCHAR(100),
        lpo_type VARCHAR(100),
        company_name VARCHAR(255),
        qty INT,
        price DECIMAL(10,2),
        currency VARCHAR(10),
        branch VARCHAR(100),
        send_email BOOLEAN DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      );
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS order_items (
        id INT AUTO_INCREMENT PRIMARY KEY,
        order_id INT NOT NULL,
        product_id INT NOT NULL,
        quantity INT DEFAULT 1,
        price DECIMAL(10,2),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (order_id) REFERENCES orders(id)
      );
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS inventory_units (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        batch_id BIGINT UNSIGNED NOT NULL,
        category_id BIGINT UNSIGNED NOT NULL,
        media_id TINYINT UNSIGNED NOT NULL,
        serial_no BIGINT NOT NULL,
        status ENUM('available','printed','damaged') NOT NULL DEFAULT 'available',
        unit_price DECIMAL(12,2) NOT NULL,
        candidate_id BIGINT UNSIGNED NULL,
        printed_at DATETIME NULL,
        damaged_at DATETIME NULL,
        damaged_reason VARCHAR(255) NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY uq_serial (category_id, media_id, serial_no),
        INDEX idx_status (category_id, media_id, status)
      ) ENGINE=InnoDB;
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS inventory_unit_history (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        unit_id BIGINT UNSIGNED NOT NULL,
        old_status ENUM('available','printed','damaged') NULL,
        new_status ENUM('available','printed','damaged') NOT NULL,
        reason VARCHAR(255) NULL,
        candidate_id BIGINT UNSIGNED NULL,
        changed_by BIGINT UNSIGNED NULL,
        changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);

    // Helpful indexes
    try { await db.execute(`CREATE INDEX idx_courses_center ON courses(center_id)`); } catch(e){/*ignore*/ }
    try { await db.execute(`CREATE INDEX idx_course_category ON courses(course_category_id)`); } catch(e){/*ignore*/ }
    try { await db.execute(`CREATE INDEX idx_candidate_course ON course_candidates(course_id)`); } catch(e){/*ignore*/ }

    console.log("✅ Tables created (no foreign keys).");
  } catch (err) {
    console.error("❌ Error creating tables:", err.message);
    throw err;
  }
};

export default { createTables };
