// import mysql from 'mysql2/promise';
// import dotenv from 'dotenv';
// dotenv.config();

// const pool = mysql.createPool({
//   host: process.env.DB_HOST || 'localhost',
//   user: process.env.DB_USER || 'root',
//   password: process.env.DB_PASSWORD || '',
//   database: process.env.DB_NAME || 'inventory_db',
//   waitForConnections: true,
//   connectionLimit: 10,
//   queueLimit: 0
// });

// /** Helpers **/
// function toInt(val, fallback = null) {
//   if (val === undefined || val === null) return fallback;
//   const n = Number.parseInt(val, 10);
//   return Number.isInteger(n) ? n : fallback;
// }
// function isPositiveInt(val) {
//   return Number.isInteger(val) && val > 0;
// }

// /**
//  * InventoryController
//  * - Uses the same DB schema and logic as the uploaded PDF (cards & certificates,
//  *   inventory_transactions with reference_type, initialize INSERT IGNORE).
//  */
// export class InventoryController {
//   // GET /api/inventory
//   // query: item_type, category_id, level_id, low_stock_only (true/1), q (search)
//   static async getAllInventoryItems(req, res) {
//     try {
//       const { item_type, category_id, level_id, low_stock_only, q: search } = req.query;
//       const params = [];

//       let query = `
//         SELECT
//           ii.*,
//           cc.name AS category_name,
//           ccl.level_name AS level_name,
//           CASE WHEN ii.current_stock <= ii.minimum_threshold THEN 1 ELSE 0 END AS is_low_stock
//         FROM inventory_items ii
//         LEFT JOIN course_categories cc ON ii.category_id = cc.id
//         LEFT JOIN course_category_levels ccl ON ii.level_id = ccl.id
//         WHERE ii.is_active = 1
//       `;

//       if (item_type) {
//         query += ' AND ii.item_type = ?';
//         params.push(item_type);
//       }

//       const cid = toInt(category_id);
//       if (cid !== null) {
//         query += ' AND ii.category_id = ?';
//         params.push(cid);
//       }

//       const lid = toInt(level_id);
//       if (lid !== null) {
//         query += ' AND ii.level_id = ?';
//         params.push(lid);
//       }

//       if (low_stock_only === 'true' || low_stock_only === '1') {
//         query += ' AND ii.current_stock <= ii.minimum_threshold';
//       }

//       if (search && String(search).trim().length) {
//         const s = `%${String(search).trim()}%`;
//         query += ` AND (
//           ii.item_name LIKE ?
//           OR cc.name LIKE ?
//           OR ccl.level_name LIKE ?
//           OR CAST(ii.category_id AS CHAR) LIKE ?
//           OR CAST(ii.level_id AS CHAR) LIKE ?
//         )`;
//         params.push(s, s, s, s, s);
//       }

//       query += ' ORDER BY ii.item_type, cc.name, ccl.level_number, ii.item_name';

//       const [rows] = await pool.execute(query, params);
//       return res.json({ success: true, data: rows, count: rows.length });
//     } catch (err) {
//       console.error('getAllInventoryItems:', err);
//       return res.status(500).json({ success: false, message: err.message });
//     }
//   }

//   // GET /api/inventory/:id
//   static async getInventoryItemById(req, res) {
//     try {
//       const id = toInt(req.params.id);
//       if (!isPositiveInt(id)) return res.status(400).json({ success: false, message: 'Valid id required' });

//       const [rows] = await pool.execute(
//         `SELECT ii.*,
//                 cc.name AS category_name,
//                 ccl.level_name AS level_name,
//                 CASE WHEN ii.current_stock <= ii.minimum_threshold THEN 1 ELSE 0 END AS is_low_stock
//          FROM inventory_items ii
//          LEFT JOIN course_categories cc ON ii.category_id = cc.id
//          LEFT JOIN course_category_levels ccl ON ii.level_id = ccl.id
//          WHERE ii.id = ? AND ii.is_active = 1`,
//         [id]
//       );

//       if (rows.length === 0) return res.status(404).json({ success: false, message: 'Inventory item not found' });
//       return res.json({ success: true, data: rows[0] });
//     } catch (err) {
//       console.error('getInventoryItemById:', err);
//       return res.status(500).json({ success: false, message: err.message });
//     }
//   }

//   // POST /api/inventory  (create item manually)
//   static async createInventoryItem(req, res) {
//     try {
//       const item_type = req.body.item_type;
//       const category_id = toInt(req.body.category_id);
//       const level_id = toInt(req.body.level_id);
//       const item_name = req.body.item_name;
//       const current_stock = toInt(req.body.current_stock, 0);
//       const minimum_threshold = toInt(req.body.minimum_threshold, 10);
//       const is_active = req.body.is_active === undefined ? 1 : (req.body.is_active ? 1 : 0);

//       if (!item_type || !isPositiveInt(category_id) || !isPositiveInt(level_id) || !item_name) {
//         return res.status(400).json({
//           success: false,
//           message: 'item_type, numeric category_id, numeric level_id and item_name are required'
//         });
//       }

//       try {
//         const [result] = await pool.execute(
//           `INSERT INTO inventory_items (item_type, category_id, level_id, item_name, current_stock, minimum_threshold, is_active)
//            VALUES (?, ?, ?, ?, ?, ?, ?)`,
//           [item_type, category_id, level_id, item_name, current_stock, minimum_threshold, is_active]
//         );

//         const insertedId = result.insertId;
//         const [rows] = await pool.execute(
//           `SELECT ii.*, cc.name AS category_name, ccl.level_name AS level_name
//            FROM inventory_items ii
//            LEFT JOIN course_categories cc ON ii.category_id = cc.id
//            LEFT JOIN course_category_levels ccl ON ii.level_id = ccl.id
//            WHERE ii.id = ?`, [insertedId]);

//         return res.status(201).json({ success: true, data: rows[0] });
//       } catch (err) {
//         if (err && err.code === 'ER_DUP_ENTRY') {
//           return res.status(409).json({ success: false, message: 'Inventory item with same type/category/level already exists' });
//         }
//         throw err;
//       }
//     } catch (err) {
//       console.error('createInventoryItem:', err);
//       return res.status(500).json({ success: false, message: err.message });
//     }
//   }

//   // POST /api/inventory/:id/add-stock
//   // body: { quantity, notes (optional), user (optional) }
//   static async addStock(req, res) {
//     let connection = null;
//     try {
//       const id = toInt(req.params.id);
//       const quantity = toInt(req.body.quantity);
//       const notes = req.body.notes || null;
//       const user = req.userName || req.body.user || 'admin';
//       const reference_type = req.body.reference_type || 'manual';
//       const reference_id = req.body.reference_id || null;

//       if (!isPositiveInt(id) || !isPositiveInt(quantity)) {
//         return res.status(400).json({ success: false, message: 'Valid item id and positive quantity required' });
//       }

//       connection = await pool.getConnection();
//       await connection.beginTransaction();

//       // lock row
//       const [itemRows] = await connection.execute(
//         'SELECT current_stock FROM inventory_items WHERE id = ? AND is_active = 1 FOR UPDATE',
//         [id]
//       );

//       if (itemRows.length === 0) {
//         await connection.rollback();
//         return res.status(404).json({ success: false, message: 'Inventory item not found' });
//       }

//       const previous_stock = Number.isFinite(Number(itemRows[0].current_stock)) ? itemRows[0].current_stock : 0;
//       const new_stock = previous_stock + quantity;

//       await connection.execute(
//         'UPDATE inventory_items SET current_stock = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
//         [new_stock, id]
//       );

//       await connection.execute(
//         `INSERT INTO inventory_transactions
//          (inventory_item_id, transaction_type, quantity, previous_stock, new_stock, reference_type, reference_id, notes, created_by_user)
//          VALUES (?, 'add', ?, ?, ?, ?, ?, ?, ?)`,
//         [id, quantity, previous_stock, new_stock, reference_type, reference_id, notes, user]
//       );

//       await connection.commit();
//       return res.json({ success: true, previous_stock, new_stock, message: `Added ${quantity} to item ${id}` });
//     } catch (err) {
//       if (connection) {
//         try { await connection.rollback(); } catch (rbErr) { console.error('rollback error', rbErr); }
//       }
//       console.error('addStock:', err);
//       return res.status(500).json({ success: false, message: err.message });
//     } finally {
//       if (connection) connection.release();
//     }
//   }

//   // GET /api/inventory/check-certificate?inventory_item_id=&reference_id=
//   // Returns whether a certificate with this reference_id was printed or marked damaged.
//   static async checkCertificateStatus(req, res) {
//     try {
//       const inventory_item_id = toInt(req.query.inventory_item_id);
//       const reference_id = req.query.reference_id ? String(req.query.reference_id).trim() : null;

//       if (!isPositiveInt(inventory_item_id) || !reference_id) {
//         return res.status(400).json({ success: false, message: 'inventory_item_id and reference_id required' });
//       }

//       const [rows] = await pool.execute(
//         `SELECT reference_type, reference_id, created_at, created_by_user, quantity, previous_stock, new_stock
//          FROM inventory_transactions
//          WHERE inventory_item_id = ? AND reference_id = ? AND reference_type IN (?, ?)
//          ORDER BY created_at ASC`,
//         [inventory_item_id, reference_id, 'certificate_printed', 'certificate_damaged']
//       );

//       let printed = false, damaged = false, printed_tx = null, damaged_tx = null;
//       for (const r of rows) {
//         if (r.reference_type === 'certificate_printed' && !printed) {
//           printed = true;
//           printed_tx = r;
//         } else if (r.reference_type === 'certificate_damaged' && !damaged) {
//           damaged = true;
//           damaged_tx = r;
//         }
//       }

//       return res.json({ success: true, printed, printed_tx, damaged, damaged_tx });
//     } catch (err) {
//       console.error('checkCertificateStatus:', err);
//       return res.status(500).json({ success: false, message: err.message });
//     }
//   }

//   // POST /api/inventory/:id/deduct-stock
//   // body: { quantity (optional, default 1), reference_type (optional), reference_id (optional), notes (optional), user (optional) }
//   static async deductStock(req, res) {
//     let connection = null;
//     try {
//       const id = toInt(req.params.id);
//       let quantity = toInt(req.body.quantity);
//       if (!isPositiveInt(quantity)) quantity = 1;

//       const reference_type = req.body.reference_type ? String(req.body.reference_type) : 'manual'; // e.g. 'card_printed' or 'certificate_printed'
//       const reference_id = req.body.reference_id ? String(req.body.reference_id).trim() : null;
//       const notes = req.body.notes || null;
//       const user = req.userName || req.body.user || 'admin';

//       if (!isPositiveInt(id) || !isPositiveInt(quantity)) {
//         return res.status(400).json({ success: false, message: 'Valid item id and positive quantity required' });
//       }

//       connection = await pool.getConnection();
//       await connection.beginTransaction();

//       const [itemRows] = await connection.execute(
//         'SELECT current_stock FROM inventory_items WHERE id = ? AND is_active = 1 FOR UPDATE',
//         [id]
//       );

//       if (itemRows.length === 0) {
//         await connection.rollback();
//         return res.status(404).json({ success: false, message: 'Inventory item not found' });
//       }

//       const previous_stock = Number.isFinite(Number(itemRows[0].current_stock)) ? Number(itemRows[0].current_stock) : 0;
//       if (previous_stock < quantity) {
//         await connection.rollback();
//         return res.status(400).json({ success: false, message: 'Not enough stock to deduct' });
//       }

//       // certificate-specific checks
//       if (reference_id && reference_type && reference_type.startsWith('certificate')) {
//         // Prevent duplicate printing
//         if (reference_type === 'certificate_printed') {
//           const [existingPrinted] = await connection.execute(
//             `SELECT id FROM inventory_transactions
//              WHERE inventory_item_id = ? AND reference_type = ? AND reference_id = ? LIMIT 1`,
//             [id, reference_type, reference_id]
//           );
//           if (existingPrinted.length > 0) {
//             await connection.rollback();
//             return res.status(409).json({ success: false, message: 'Stock already deducted for this certificate_printed' });
//           }
//         }

//         // Damaged: require printed exists, and not already damaged
//         if (reference_type === 'certificate_damaged') {
//           const [printedRows] = await connection.execute(
//             `SELECT id FROM inventory_transactions
//              WHERE inventory_item_id = ? AND reference_type = ? AND reference_id = ? LIMIT 1`,
//             [id, 'certificate_printed', reference_id]
//           );
//           if (printedRows.length === 0) {
//             await connection.rollback();
//             return res.status(400).json({ success: false, message: 'Cannot mark damaged: certificate not recorded as printed' });
//           }

//           const [existingDamaged] = await connection.execute(
//             `SELECT id FROM inventory_transactions
//              WHERE inventory_item_id = ? AND reference_type = ? AND reference_id = ? LIMIT 1`,
//             [id, 'certificate_damaged', reference_id]
//           );
//           if (existingDamaged.length > 0) {
//             await connection.rollback();
//             return res.status(409).json({ success: false, message: 'Certificate already marked damaged' });
//           }
//         }
//       }

//       const new_stock = previous_stock - quantity;

//       await connection.execute(
//         'UPDATE inventory_items SET current_stock = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
//         [new_stock, id]
//       );

//       await connection.execute(
//         `INSERT INTO inventory_transactions
//          (inventory_item_id, transaction_type, quantity, previous_stock, new_stock, reference_type, reference_id, notes, created_by_user)
//          VALUES (?, 'deduct', ?, ?, ?, ?, ?, ?, ?)`,
//         [id, quantity, previous_stock, new_stock, reference_type, reference_id, notes, user]
//       );

//       await connection.commit();
//       return res.json({ success: true, previous_stock, new_stock, message: `Deducted ${quantity} from item ${id}` });
//     } catch (err) {
//       if (connection) {
//         try { await connection.rollback(); } catch (rbErr) { console.error('rollback error', rbErr); }
//       }
//       console.error('deductStock:', err);
//       return res.status(500).json({ success: false, message: err.message });
//     } finally {
//       if (connection) connection.release();
//     }
//   }

//   // PUT /api/inventory/:id/update-stock  (set absolute)
//   // body: { new_stock, notes (optional), user (optional) }
//   static async updateStock(req, res) {
//     let connection = null;
//     try {
//       const id = toInt(req.params.id);
//       const newStock = toInt(req.body.new_stock);
//       const notes = req.body.notes || null;
//       const user = req.userName || req.body.user || 'admin';
//       const reference_type = req.body.reference_type || 'manual';
//       const reference_id = req.body.reference_id || null;

//       if (!isPositiveInt(id) || newStock === null || newStock < 0) {
//         return res.status(400).json({ success: false, message: 'Valid id and non-negative new_stock required' });
//       }

//       connection = await pool.getConnection();
//       await connection.beginTransaction();

//       const [itemRows] = await connection.execute(
//         'SELECT current_stock FROM inventory_items WHERE id = ? AND is_active = 1 FOR UPDATE',
//         [id]
//       );

//       if (itemRows.length === 0) {
//         await connection.rollback();
//         return res.status(404).json({ success: false, message: 'Inventory item not found' });
//       }

//       const previous_stock = Number.isFinite(Number(itemRows[0].current_stock)) ? itemRows[0].current_stock : 0;
//       if (previous_stock === newStock) {
//         await connection.rollback();
//         return res.json({ success: true, message: 'No change in stock', previous_stock, new_stock: newStock });
//       }

//       const diff = newStock - previous_stock;
//       const txType = diff > 0 ? 'add' : 'deduct';

//       await connection.execute(
//         'UPDATE inventory_items SET current_stock = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
//         [newStock, id]
//       );

//       await connection.execute(
//         `INSERT INTO inventory_transactions
//          (inventory_item_id, transaction_type, quantity, previous_stock, new_stock, reference_type, reference_id, notes, created_by_user)
//          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
//         [id, txType, Math.abs(diff), previous_stock, newStock, reference_type, reference_id, notes, user]
//       );

//       await connection.commit();
//       return res.json({ success: true, previous_stock, new_stock: newStock, difference: diff, message: 'Stock updated' });
//     } catch (err) {
//       if (connection) {
//         try { await connection.rollback(); } catch (rbErr) { console.error('rollback error', rbErr); }
//       }
//       console.error('updateStock:', err);
//       return res.status(500).json({ success: false, message: err.message });
//     } finally {
//       if (connection) connection.release();
//     }
//   }

//   // GET /api/inventory/transactions?item_id=&limit=
//   static async getTransactions(req, res) {
//     try {
//       const itemId = req.query.item_id ? toInt(req.query.item_id) : null;

//       // parse and validate limit, then interpolate into SQL (prepared placeholders don't work reliably with LIMIT)
//       let limit = toInt(req.query.limit, 50);
//       if (limit === null || !isPositiveInt(limit)) limit = 50;
//       // cap to prevent abuse
//       const MAX_LIMIT = 500;
//       if (limit > MAX_LIMIT) limit = MAX_LIMIT;

//       const params = [];
//       let query = `
//         SELECT it.*,
//                ii.item_name,
//                ii.item_type,
//                cc.name AS category_name,
//                ccl.level_name
//         FROM inventory_transactions it
//         LEFT JOIN inventory_items ii ON it.inventory_item_id = ii.id
//         LEFT JOIN course_categories cc ON ii.category_id = cc.id
//         LEFT JOIN course_category_levels ccl ON ii.level_id = ccl.id
//         WHERE 1=1
//       `;

//       if (itemId !== null && isPositiveInt(itemId)) {
//         query += ' AND it.inventory_item_id = ?';
//         params.push(itemId);
//       }

//       // interpolate validated numeric limit directly (avoids ER_WRONG_ARGUMENTS)
//       query += ` ORDER BY it.created_at DESC LIMIT ${limit}`;

//       const [rows] = await pool.execute(query, params);
//       return res.json({ success: true, data: rows, count: rows.length });
//     } catch (err) {
//       console.error('getTransactions:', err);
//       return res.status(500).json({ success: false, message: err.message });
//     }
//   }

//   // GET /api/inventory/low-stock
//   static async getLowStockItems(req, res) {
//     try {
//       const [rows] = await pool.execute(
//         `SELECT ii.*, cc.name AS category_name, ccl.level_name,
//                 1 AS is_low_stock
//          FROM inventory_items ii
//          LEFT JOIN course_categories cc ON ii.category_id = cc.id
//          LEFT JOIN course_category_levels ccl ON ii.level_id = ccl.id
//          WHERE ii.is_active = 1 AND ii.current_stock <= ii.minimum_threshold
//          ORDER BY ii.current_stock ASC, ii.item_type, cc.name, ccl.level_number`
//       );
//       return res.json({ success: true, data: rows, count: rows.length });
//     } catch (err) {
//       console.error('getLowStockItems:', err);
//       return res.status(500).json({ success: false, message: err.message });
//     }
//   }

//   // GET /api/inventory/dashboard
//   static async getInventoryDashboard(req, res) {
//     try {
//       const [summaryRows] = await pool.execute(
//         `SELECT item_type, COUNT(*) AS total_items, SUM(current_stock) AS total_stock,
//                 SUM(CASE WHEN current_stock <= minimum_threshold THEN 1 ELSE 0 END) AS low_stock_items
//          FROM inventory_items WHERE is_active = 1 GROUP BY item_type`
//       );

//       const [lowStockRows] = await pool.execute(
//         `SELECT id, item_type, item_name, category_id, level_id, current_stock, minimum_threshold
//          FROM inventory_items WHERE is_active = 1 AND current_stock <= minimum_threshold
//          ORDER BY current_stock ASC LIMIT 20`
//       );

//       const [recentTx] = await pool.execute(
//         `SELECT it.*, ii.item_name, ii.item_type
//          FROM inventory_transactions it
//          LEFT JOIN inventory_items ii ON it.inventory_item_id = ii.id
//          ORDER BY it.created_at DESC LIMIT 10`
//       );

//       return res.json({
//         success: true,
//         data: {
//           summary: summaryRows,
//           lowStockItems: lowStockRows,
//           recentTransactions: recentTx
//         }
//       });
//     } catch (err) {
//       console.error('getInventoryDashboard:', err);
//       return res.status(500).json({ success: false, message: err.message });
//     }
//   }

//   // POST /api/inventory/initialize
//   // body: { items: [ { item_type, category_id, level_id, item_name, current_stock, minimum_threshold, is_active } , ... ] }
//   // If no items array is supplied, this method will also insert default card & certificate items for all active categories/levels
//   static async initializeInventoryItems(req, res) {
//     let connection = null;
//     try {
//       const items = Array.isArray(req.body.items) ? req.body.items : [];

//       connection = await pool.getConnection();
//       await connection.beginTransaction();

//       if (items.length > 0) {
//         for (const it of items) {
//           const item_type = it.item_type;
//           const category_id = toInt(it.category_id);
//           const level_id = toInt(it.level_id);
//           const item_name = it.item_name;
//           const current_stock = toInt(it.current_stock, 0);
//           const minimum_threshold = toInt(it.minimum_threshold, 10);
//           const is_active = it.is_active === undefined ? 1 : (it.is_active ? 1 : 0);

//           if (!item_type || !isPositiveInt(category_id) || !isPositiveInt(level_id) || !item_name) {
//             await connection.rollback();
//             return res.status(400).json({ success: false, message: 'Each item requires item_type, category_id, level_id, item_name' });
//           }

//           await connection.execute(
//             `INSERT IGNORE INTO inventory_items (item_type, category_id, level_id, item_name, current_stock, minimum_threshold, is_active)
//              VALUES (?, ?, ?, ?, ?, ?, ?)`,
//             [item_type, category_id, level_id, item_name, current_stock, minimum_threshold, is_active]
//           );
//         }
//       } else {
//         // Insert default items for all active categories and levels (cards + certificates) - matches the PDF pattern
//         await connection.execute(
//           `INSERT IGNORE INTO inventory_items (item_type, category_id, level_id, item_name, current_stock, minimum_threshold)
//            SELECT 'card' as item_type, cc.id as category_id, ccl.id as level_id,
//                   CONCAT(cc.name, ' - ', ccl.level_name, ' Card') as item_name,
//                   0 as current_stock, 10 as minimum_threshold
//            FROM course_categories cc
//            JOIN course_category_levels ccl ON cc.id = ccl.category_id
//            WHERE cc.is_active = 1 AND ccl.is_active = 1`
//         );

//         await connection.execute(
//           `INSERT IGNORE INTO inventory_items (item_type, category_id, level_id, item_name, current_stock, minimum_threshold)
//            SELECT 'certificate' as item_type, cc.id as category_id, ccl.id as level_id,
//                   CONCAT(cc.name, ' - ', ccl.level_name, ' Certificate') as item_name,
//                   0 as current_stock, 10 as minimum_threshold
//            FROM course_categories cc
//            JOIN course_category_levels ccl ON cc.id = ccl.category_id
//            WHERE cc.is_active = 1 AND ccl.is_active = 1`
//         );
//       }

//       await connection.commit();
//       return res.json({ success: true, message: 'Inventory initialized' });
//     } catch (err) {
//       if (connection) {
//         try { await connection.rollback(); } catch (_) {}
//       }
//       console.error('initializeInventoryItems:', err);
//       return res.status(500).json({ success: false, message: err.message });
//     } finally {
//       if (connection) connection.release();
//     }
//   }
// }

// /*
//   DB recommendations (run separately in your DB):

//   -- index for fast lookups
//   CREATE INDEX idx_tx_item_ref
//     ON inventory_transactions (inventory_item_id, reference_type, reference_id);

//   -- optional: enforce uniqueness for non-null reference_ids
//   ALTER TABLE inventory_transactions
//     ADD UNIQUE KEY ux_item_ref (inventory_item_id, reference_type, reference_id);

//   -- consider making reference_type an ENUM or lookup table to avoid typos
// */
// ===================================================================


// import mysql from 'mysql2/promise';
// import dotenv from 'dotenv';
// dotenv.config();

// const pool = mysql.createPool({
//   host: process.env.DB_HOST || 'localhost',
//   user: process.env.DB_USER || 'root',
//   password: process.env.DB_PASSWORD || '',
//   database: process.env.DB_NAME || 'inventory_db',
//   waitForConnections: true,
//   connectionLimit: 10,
//   queueLimit: 0,
//   // optional: set connection charset if needed
//   // charset: 'utf8mb4'
// });

// /** Helpers **/
// function toInt(val, fallback = null) {
//   if (val === undefined || val === null) return fallback;
//   const n = Number.parseInt(val, 10);
//   return Number.isInteger(n) ? n : fallback;
// }
// function isPositiveInt(val) {
//   return Number.isInteger(val) && val > 0;
// }
// function isNonNegativeInt(val) {
//   return Number.isInteger(val) && val >= 0;
// }

// // sanitize incoming reference strings and validate length
// const MAX_REF_TYPE_LENGTH = 60;   // tune to match your DB column size
// const MAX_REF_ID_LENGTH = 191;    // common index-friendly length

// function sanitizeReferenceType(rt) {
//   if (!rt) return null;
//   if (typeof rt !== 'string') rt = String(rt);
//   const trimmed = rt.trim();
//   if (trimmed.length === 0) return null;
//   if (trimmed.length > MAX_REF_TYPE_LENGTH) return null; // treat as invalid
//   return trimmed;
// }
// function sanitizeReferenceId(rid) {
//   if (!rid && rid !== 0) return null;
//   if (typeof rid !== 'string') rid = String(rid);
//   const trimmed = rid.trim();
//   if (trimmed.length === 0) return null;
//   if (trimmed.length > MAX_REF_ID_LENGTH) return null;
//   return trimmed;
// }

// // Ensure numeric stock values are numbers, not strings
// function toNumberStock(v) {
//   const n = Number(v);
//   return Number.isFinite(n) ? n : 0;
// }

// /**
//  * InventoryController
//  */
// export class InventoryController {
//   // GET /api/inventory
//   static async getAllInventoryItems(req, res) {
//     try {
//       const { item_type, category_id, level_id, low_stock_only, q: search } = req.query;
//       const params = [];

//       let query = `
//         SELECT
//           ii.*,
//           cc.name AS category_name,
//           ccl.level_name AS level_name,
//           CASE WHEN ii.current_stock <= ii.minimum_threshold THEN 1 ELSE 0 END AS is_low_stock
//         FROM inventory_items ii
//         LEFT JOIN course_categories cc ON ii.category_id = cc.id
//         LEFT JOIN course_category_levels ccl ON ii.level_id = ccl.id
//         WHERE ii.is_active = 1
//       `;

//       if (item_type) {
//         query += ' AND ii.item_type = ?';
//         params.push(item_type);
//       }

//       const cid = toInt(category_id);
//       if (cid !== null) {
//         query += ' AND ii.category_id = ?';
//         params.push(cid);
//       }

//       const lid = toInt(level_id);
//       if (lid !== null) {
//         query += ' AND ii.level_id = ?';
//         params.push(lid);
//       }

//       if (low_stock_only === 'true' || low_stock_only === '1') {
//         query += ' AND ii.current_stock <= ii.minimum_threshold';
//       }

//       if (search && String(search).trim().length) {
//         const s = `%${String(search).trim()}%`;
//         query += ` AND (
//           ii.item_name LIKE ?
//           OR cc.name LIKE ?
//           OR ccl.level_name LIKE ?
//           OR CAST(ii.category_id AS CHAR) LIKE ?
//           OR CAST(ii.level_id AS CHAR) LIKE ?
//         )`;
//         params.push(s, s, s, s, s);
//       }

//       query += ' ORDER BY ii.item_type, cc.name, ccl.level_number, ii.item_name';

//       const [rows] = await pool.execute(query, params);
//       // normalize numeric fields
//       const normalized = rows.map(r => ({ ...r, current_stock: toNumberStock(r.current_stock), minimum_threshold: toNumberStock(r.minimum_threshold) }));
//       return res.json({ success: true, data: normalized, count: normalized.length });
//     } catch (err) {
//       console.error('getAllInventoryItems:', err);
//       return res.status(500).json({ success: false, message: 'Failed to fetch inventory items' });
//     }
//   }

//   // GET /api/inventory/:id
//   static async getInventoryItemById(req, res) {
//     try {
//       const id = toInt(req.params.id);
//       if (!isPositiveInt(id)) return res.status(400).json({ success: false, message: 'Valid id required' });

//       const [rows] = await pool.execute(
//         `SELECT ii.*,
//                 cc.name AS category_name,
//                 ccl.level_name AS level_name,
//                 CASE WHEN ii.current_stock <= ii.minimum_threshold THEN 1 ELSE 0 END AS is_low_stock
//          FROM inventory_items ii
//          LEFT JOIN course_categories cc ON ii.category_id = cc.id
//          LEFT JOIN course_category_levels ccl ON ii.level_id = ccl.id
//          WHERE ii.id = ? AND ii.is_active = 1`,
//         [id]
//       );

//       if (rows.length === 0) return res.status(404).json({ success: false, message: 'Inventory item not found' });

//       const r = rows[0];
//       r.current_stock = toNumberStock(r.current_stock);
//       r.minimum_threshold = toNumberStock(r.minimum_threshold);

//       return res.json({ success: true, data: r });
//     } catch (err) {
//       console.error('getInventoryItemById:', err);
//       return res.status(500).json({ success: false, message: 'Failed to fetch item' });
//     }
//   }

//   // POST /api/inventory  (create item manually)
//   static async createInventoryItem(req, res) {
//     try {
//       const item_type = req.body.item_type;
//       const category_id = toInt(req.body.category_id);
//       const level_id = toInt(req.body.level_id);
//       const item_name = req.body.item_name;
//       const current_stock = toInt(req.body.current_stock, 0);
//       const minimum_threshold = toInt(req.body.minimum_threshold, 10);
//       const is_active = req.body.is_active === undefined ? 1 : (req.body.is_active ? 1 : 0);

//       if (!item_type || !isPositiveInt(category_id) || !isPositiveInt(level_id) || !item_name) {
//         return res.status(400).json({
//           success: false,
//           message: 'item_type, numeric category_id, numeric level_id and item_name are required'
//         });
//       }

//       try {
//         const [result] = await pool.execute(
//           `INSERT INTO inventory_items (item_type, category_id, level_id, item_name, current_stock, minimum_threshold, is_active)
//            VALUES (?, ?, ?, ?, ?, ?, ?)`,
//           [item_type, category_id, level_id, item_name, current_stock, minimum_threshold, is_active]
//         );

//         const insertedId = result.insertId;
//         const [rows] = await pool.execute(
//           `SELECT ii.*, cc.name AS category_name, ccl.level_name AS level_name
//            FROM inventory_items ii
//            LEFT JOIN course_categories cc ON ii.category_id = cc.id
//            LEFT JOIN course_category_levels ccl ON ii.level_id = ccl.id
//            WHERE ii.id = ?`, [insertedId]);

//         const r = rows[0];
//         r.current_stock = toNumberStock(r.current_stock);
//         r.minimum_threshold = toNumberStock(r.minimum_threshold);

//         return res.status(201).json({ success: true, data: r });
//       } catch (err) {
//         if (err && err.code === 'ER_DUP_ENTRY') {
//           return res.status(409).json({ success: false, message: 'Inventory item with same type/category/level already exists' });
//         }
//         throw err;
//       }
//     } catch (err) {
//       console.error('createInventoryItem:', err);
//       return res.status(500).json({ success: false, message: 'Failed to create inventory item' });
//     }
//   }

//   // POST /api/inventory/:id/add-stock
//   static async addStock(req, res) {
//     let connection = null;
//     try {
//       const id = toInt(req.params.id);
//       const quantity = toInt(req.body.quantity);
//       const notes = req.body.notes || null;
//       const user = req.userName || req.body.user || 'admin';
//       const rawRefType = req.body.reference_type || 'manual';
//       const rawRefId = req.body.reference_id || null;

//       if (!isPositiveInt(id) || !isPositiveInt(quantity)) {
//         return res.status(400).json({ success: false, message: 'Valid item id and positive quantity required' });
//       }

//       const reference_type = sanitizeReferenceType(rawRefType);
//       if (rawRefType && !reference_type) {
//         return res.status(400).json({ success: false, message: `reference_type invalid or too long (max ${MAX_REF_TYPE_LENGTH})` });
//       }
//       const reference_id = sanitizeReferenceId(rawRefId);
//       if (rawRefId && !reference_id) {
//         return res.status(400).json({ success: false, message: `reference_id invalid or too long (max ${MAX_REF_ID_LENGTH})` });
//       }

//       connection = await pool.getConnection();
//       await connection.beginTransaction();

//       const [itemRows] = await connection.execute(
//         'SELECT current_stock FROM inventory_items WHERE id = ? AND is_active = 1 FOR UPDATE',
//         [id]
//       );

//       if (itemRows.length === 0) {
//         await connection.rollback();
//         return res.status(404).json({ success: false, message: 'Inventory item not found' });
//       }

//       const previous_stock = toNumberStock(itemRows[0].current_stock);
//       const new_stock = previous_stock + quantity;

//       await connection.execute(
//         'UPDATE inventory_items SET current_stock = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
//         [new_stock, id]
//       );

//       await connection.execute(
//         `INSERT INTO inventory_transactions
//          (inventory_item_id, transaction_type, quantity, previous_stock, new_stock, reference_type, reference_id, notes, created_by_user)
//          VALUES (?, 'add', ?, ?, ?, ?, ?, ?, ?)`,
//         [id, quantity, previous_stock, new_stock, reference_type, reference_id, notes, user]
//       );

//       await connection.commit();
//       return res.json({ success: true, previous_stock, new_stock, message: `Added ${quantity} to item ${id}` });
//     } catch (err) {
//       if (connection) {
//         try { await connection.rollback(); } catch (rbErr) { console.error('rollback error', rbErr); }
//       }
//       console.error('addStock:', err);
//       return res.status(500).json({ success: false, message: 'Failed to add stock' });
//     } finally {
//       if (connection && typeof connection.release === 'function') connection.release();
//     }
//   }

//   // GET /api/inventory/check-certificate?inventory_item_id=&reference_id=
//   static async checkCertificateStatus(req, res) {
//     try {
//       const inventory_item_id = toInt(req.query.inventory_item_id);
//       const reference_id_raw = req.query.reference_id ? String(req.query.reference_id).trim() : null;
//       const reference_id = sanitizeReferenceId(reference_id_raw);

//       if (!isPositiveInt(inventory_item_id) || !reference_id) {
//         return res.status(400).json({ success: false, message: 'inventory_item_id and reference_id required and valid' });
//       }

//       const [rows] = await pool.execute(
//         `SELECT reference_type, reference_id, created_at, created_by_user, quantity, previous_stock, new_stock
//          FROM inventory_transactions
//          WHERE inventory_item_id = ? AND reference_id = ? AND reference_type IN (?, ?)
//          ORDER BY created_at ASC`,
//         [inventory_item_id, reference_id, 'certificate_printed', 'certificate_damaged']
//       );

//       let printed = false, damaged = false, printed_tx = null, damaged_tx = null;
//       for (const r of rows) {
//         if (r.reference_type === 'certificate_printed' && !printed) {
//           printed = true;
//           printed_tx = r;
//         } else if (r.reference_type === 'certificate_damaged' && !damaged) {
//           damaged = true;
//           damaged_tx = r;
//         }
//       }

//       return res.json({ success: true, printed, printed_tx, damaged, damaged_tx });
//     } catch (err) {
//       console.error('checkCertificateStatus:', err);
//       return res.status(500).json({ success: false, message: 'Failed to check certificate status' });
//     }
//   }

//   // POST /api/inventory/:id/deduct-stock
//   static async deductStock(req, res) {
//     let connection = null;
//     try {
//       const id = toInt(req.params.id);
//       let quantity = toInt(req.body.quantity);
//       if (!isPositiveInt(quantity)) quantity = 1;

//       const rawRefType = req.body.reference_type ? String(req.body.reference_type) : 'manual';
//       const rawRefId = req.body.reference_id ? String(req.body.reference_id) : null;
//       const reference_type = sanitizeReferenceType(rawRefType);
//       const reference_id = sanitizeReferenceId(rawRefId);
//       const notes = req.body.notes || null;
//       const user = req.userName || req.body.user || 'admin';

//       if (!isPositiveInt(id) || !isPositiveInt(quantity)) {
//         return res.status(400).json({ success: false, message: 'Valid item id and positive quantity required' });
//       }

//       if (rawRefType && !reference_type) {
//         return res.status(400).json({ success: false, message: `reference_type invalid or too long (max ${MAX_REF_TYPE_LENGTH})` });
//       }
//       if (rawRefId && !reference_id) {
//         return res.status(400).json({ success: false, message: `reference_id invalid or too long (max ${MAX_REF_ID_LENGTH})` });
//       }

//       connection = await pool.getConnection();
//       await connection.beginTransaction();

//       const [itemRows] = await connection.execute(
//         'SELECT current_stock FROM inventory_items WHERE id = ? AND is_active = 1 FOR UPDATE',
//         [id]
//       );

//       if (itemRows.length === 0) {
//         await connection.rollback();
//         return res.status(404).json({ success: false, message: 'Inventory item not found' });
//       }

//       const previous_stock = toNumberStock(itemRows[0].current_stock);
//       if (previous_stock < quantity) {
//         await connection.rollback();
//         return res.status(400).json({ success: false, message: 'Not enough stock to deduct' });
//       }

//       // certificate-specific checks
//       if (reference_id && reference_type && reference_type.startsWith('certificate')) {
//         if (reference_type === 'certificate_printed') {
//           const [existingPrinted] = await connection.execute(
//             `SELECT id FROM inventory_transactions
//              WHERE inventory_item_id = ? AND reference_type = ? AND reference_id = ? LIMIT 1`,
//             [id, reference_type, reference_id]
//           );
//           if (existingPrinted.length > 0) {
//             await connection.rollback();
//             return res.status(409).json({ success: false, message: 'Stock already deducted for this certificate_printed' });
//           }
//         }

//         if (reference_type === 'certificate_damaged') {
//           const [printedRows] = await connection.execute(
//             `SELECT id FROM inventory_transactions
//              WHERE inventory_item_id = ? AND reference_type = ? AND reference_id = ? LIMIT 1`,
//             [id, 'certificate_printed', reference_id]
//           );
//           if (printedRows.length === 0) {
//             await connection.rollback();
//             return res.status(400).json({ success: false, message: 'Cannot mark damaged: certificate not recorded as printed' });
//           }

//           const [existingDamaged] = await connection.execute(
//             `SELECT id FROM inventory_transactions
//              WHERE inventory_item_id = ? AND reference_type = ? AND reference_id = ? LIMIT 1`,
//             [id, 'certificate_damaged', reference_id]
//           );
//           if (existingDamaged.length > 0) {
//             await connection.rollback();
//             return res.status(409).json({ success: false, message: 'Certificate already marked damaged' });
//           }
//         }
//       }

//       const new_stock = previous_stock - quantity;

//       await connection.execute(
//         'UPDATE inventory_items SET current_stock = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
//         [new_stock, id]
//       );

//       await connection.execute(
//         `INSERT INTO inventory_transactions
//          (inventory_item_id, transaction_type, quantity, previous_stock, new_stock, reference_type, reference_id, notes, created_by_user)
//          VALUES (?, 'deduct', ?, ?, ?, ?, ?, ?, ?)`,
//         [id, quantity, previous_stock, new_stock, reference_type, reference_id, notes, user]
//       );

//       await connection.commit();
//       return res.json({ success: true, previous_stock, new_stock, message: `Deducted ${quantity} from item ${id}` });
//     } catch (err) {
//       if (connection) {
//         try { await connection.rollback(); } catch (rbErr) { console.error('rollback error', rbErr); }
//       }
//       console.error('deductStock:', err);
//       return res.status(500).json({ success: false, message: 'Failed to deduct stock' });
//     } finally {
//       if (connection && typeof connection.release === 'function') connection.release();
//     }
//   }

//   // PUT /api/inventory/:id/update-stock  (set absolute)
//   static async updateStock(req, res) {
//     let connection = null;
//     try {
//       const id = toInt(req.params.id);
//       const newStock = toInt(req.body.new_stock);
//       const notes = req.body.notes || null;
//       const user = req.userName || req.body.user || 'admin';
//       const rawRefType = req.body.reference_type || 'manual';
//       const rawRefId = req.body.reference_id || null;

//       if (!isPositiveInt(id) || newStock === null || newStock < 0) {
//         return res.status(400).json({ success: false, message: 'Valid id and non-negative new_stock required' });
//       }

//       const reference_type = sanitizeReferenceType(rawRefType);
//       const reference_id = sanitizeReferenceId(rawRefId);
//       if (rawRefType && !reference_type) {
//         return res.status(400).json({ success: false, message: `reference_type invalid or too long (max ${MAX_REF_TYPE_LENGTH})` });
//       }
//       if (rawRefId && !reference_id) {
//         return res.status(400).json({ success: false, message: `reference_id invalid or too long (max ${MAX_REF_ID_LENGTH})` });
//       }

//       connection = await pool.getConnection();
//       await connection.beginTransaction();

//       const [itemRows] = await connection.execute(
//         'SELECT current_stock FROM inventory_items WHERE id = ? AND is_active = 1 FOR UPDATE',
//         [id]
//       );

//       if (itemRows.length === 0) {
//         await connection.rollback();
//         return res.status(404).json({ success: false, message: 'Inventory item not found' });
//       }

//       const previous_stock = toNumberStock(itemRows[0].current_stock);
//       if (previous_stock === newStock) {
//         await connection.rollback();
//         return res.json({ success: true, message: 'No change in stock', previous_stock, new_stock: newStock });
//       }

//       const diff = newStock - previous_stock;
//       const txType = diff > 0 ? 'add' : 'deduct';

//       await connection.execute(
//         'UPDATE inventory_items SET current_stock = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
//         [newStock, id]
//       );

//       await connection.execute(
//         `INSERT INTO inventory_transactions
//          (inventory_item_id, transaction_type, quantity, previous_stock, new_stock, reference_type, reference_id, notes, created_by_user)
//          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
//         [id, txType, Math.abs(diff), previous_stock, newStock, reference_type, reference_id, notes, user]
//       );

//       await connection.commit();
//       return res.json({ success: true, previous_stock, new_stock: newStock, difference: diff, message: 'Stock updated' });
//     } catch (err) {
//       if (connection) {
//         try { await connection.rollback(); } catch (rbErr) { console.error('rollback error', rbErr); }
//       }
//       console.error('updateStock:', err);
//       return res.status(500).json({ success: false, message: 'Failed to update stock' });
//     } finally {
//       if (connection && typeof connection.release === 'function') connection.release();
//     }
//   }

//   // GET /api/inventory/transactions?item_id=&limit=
//   static async getTransactions(req, res) {
//     try {
//       const itemId = req.query.item_id ? toInt(req.query.item_id) : null;

//       // parse and validate limit, then interpolate into SQL (prepared placeholders don't work reliably with LIMIT)
//       let limit = toInt(req.query.limit, 50);
//       if (limit === null || !isPositiveInt(limit)) limit = 50;
//       // cap to prevent abuse
//       const MAX_LIMIT = 500;
//       if (limit > MAX_LIMIT) limit = MAX_LIMIT;

//       const params = [];
//       let query = `
//         SELECT it.*,
//                ii.item_name,
//                ii.item_type,
//                cc.name AS category_name,
//                ccl.level_name
//         FROM inventory_transactions it
//         LEFT JOIN inventory_items ii ON it.inventory_item_id = ii.id
//         LEFT JOIN course_categories cc ON ii.category_id = cc.id
//         LEFT JOIN course_category_levels ccl ON ii.level_id = ccl.id
//         WHERE 1=1
//       `;

//       if (itemId !== null && isPositiveInt(itemId)) {
//         query += ' AND it.inventory_item_id = ?';
//         params.push(itemId);
//       }

//       // interpolate validated numeric limit directly (avoids ER_WRONG_ARGUMENTS)
//       query += ` ORDER BY it.created_at DESC LIMIT ${limit}`;

//       const [rows] = await pool.execute(query, params);
//       // normalize numeric fields if present
//       const normalized = rows.map(r => ({ ...r, quantity: toInt(r.quantity, 0), previous_stock: toNumberStock(r.previous_stock), new_stock: toNumberStock(r.new_stock) }));
//       return res.json({ success: true, data: normalized, count: normalized.length });
//     } catch (err) {
//       console.error('getTransactions:', err);
//       return res.status(500).json({ success: false, message: 'Failed to fetch transactions' });
//     }
//   }

//   // ... remaining methods (getLowStockItems, getInventoryDashboard, initializeInventoryItems) unchanged except numeric normalization
//   static async getLowStockItems(req, res) {
//     try {
//       const [rows] = await pool.execute(
//         `SELECT ii.*, cc.name AS category_name, ccl.level_name,
//                 1 AS is_low_stock
//          FROM inventory_items ii
//          LEFT JOIN course_categories cc ON ii.category_id = cc.id
//          LEFT JOIN course_category_levels ccl ON ii.level_id = ccl.id
//          WHERE ii.is_active = 1 AND ii.current_stock <= ii.minimum_threshold
//          ORDER BY ii.current_stock ASC, ii.item_type, cc.name, ccl.level_number`
//       );
//       const normalized = rows.map(r => ({ ...r, current_stock: toNumberStock(r.current_stock), minimum_threshold: toNumberStock(r.minimum_threshold) }));
//       return res.json({ success: true, data: normalized, count: normalized.length });
//     } catch (err) {
//       console.error('getLowStockItems:', err);
//       return res.status(500).json({ success: false, message: 'Failed to fetch low stock items' });
//     }
//   }

//   static async getInventoryDashboard(req, res) {
//     try {
//       const [summaryRows] = await pool.execute(
//         `SELECT item_type, COUNT(*) AS total_items, SUM(current_stock) AS total_stock,
//                 SUM(CASE WHEN current_stock <= minimum_threshold THEN 1 ELSE 0 END) AS low_stock_items
//          FROM inventory_items WHERE is_active = 1 GROUP BY item_type`
//       );

//       const [lowStockRows] = await pool.execute(
//         `SELECT id, item_type, item_name, category_id, level_id, current_stock, minimum_threshold
//          FROM inventory_items WHERE is_active = 1 AND current_stock <= minimum_threshold
//          ORDER BY current_stock ASC LIMIT 20`
//       );

//       const [recentTx] = await pool.execute(
//         `SELECT it.*, ii.item_name, ii.item_type
//          FROM inventory_transactions it
//          LEFT JOIN inventory_items ii ON it.inventory_item_id = ii.id
//          ORDER BY it.created_at DESC LIMIT 10`
//       );

//       // normalize numeric values
//       const normSummary = summaryRows.map(r => ({ ...r, total_items: Number(r.total_items), total_stock: toNumberStock(r.total_stock), low_stock_items: Number(r.low_stock_items) }));
//       const normLow = lowStockRows.map(r => ({ ...r, current_stock: toNumberStock(r.current_stock), minimum_threshold: toNumberStock(r.minimum_threshold) }));
//       const normRecent = recentTx.map(r => ({ ...r, quantity: toInt(r.quantity, 0), previous_stock: toNumberStock(r.previous_stock), new_stock: toNumberStock(r.new_stock) }));

//       return res.json({
//         success: true,
//         data: {
//           summary: normSummary,
//           lowStockItems: normLow,
//           recentTransactions: normRecent
//         }
//       });
//     } catch (err) {
//       console.error('getInventoryDashboard:', err);
//       return res.status(500).json({ success: false, message: 'Failed to fetch dashboard' });
//     }
//   }

//   static async initializeInventoryItems(req, res) {
//     let connection = null;
//     try {
//       const items = Array.isArray(req.body.items) ? req.body.items : [];

//       connection = await pool.getConnection();
//       await connection.beginTransaction();

//       if (items.length > 0) {
//         for (const it of items) {
//           const item_type = it.item_type;
//           const category_id = toInt(it.category_id);
//           const level_id = toInt(it.level_id);
//           const item_name = it.item_name;
//           const current_stock = toInt(it.current_stock, 0);
//           const minimum_threshold = toInt(it.minimum_threshold, 10);
//           const is_active = it.is_active === undefined ? 1 : (it.is_active ? 1 : 0);

//           if (!item_type || !isPositiveInt(category_id) || !isPositiveInt(level_id) || !item_name) {
//             await connection.rollback();
//             return res.status(400).json({ success: false, message: 'Each item requires item_type, category_id, level_id, item_name' });
//           }

//           await connection.execute(
//             `INSERT IGNORE INTO inventory_items (item_type, category_id, level_id, item_name, current_stock, minimum_threshold, is_active)
//              VALUES (?, ?, ?, ?, ?, ?, ?)`,
//             [item_type, category_id, level_id, item_name, current_stock, minimum_threshold, is_active]
//           );
//         }
//       } else {
//         await connection.execute(
//           `INSERT IGNORE INTO inventory_items (item_type, category_id, level_id, item_name, current_stock, minimum_threshold)
//            SELECT 'card' as item_type, cc.id as category_id, ccl.id as level_id,
//                   CONCAT(cc.name, ' - ', ccl.level_name, ' Card') as item_name,
//                   0 as current_stock, 10 as minimum_threshold
//            FROM course_categories cc
//            JOIN course_category_levels ccl ON cc.id = ccl.category_id
//            WHERE cc.is_active = 1 AND ccl.is_active = 1`
//         );

//         await connection.execute(
//           `INSERT IGNORE INTO inventory_items (item_type, category_id, level_id, item_name, current_stock, minimum_threshold)
//            SELECT 'certificate' as item_type, cc.id as category_id, ccl.id as level_id,
//                   CONCAT(cc.name, ' - ', ccl.level_name, ' Certificate') as item_name,
//                   0 as current_stock, 10 as minimum_threshold
//            FROM course_categories cc
//            JOIN course_category_levels ccl ON cc.id = ccl.category_id
//            WHERE cc.is_active = 1 AND ccl.is_active = 1`
//         );
//       }

//       await connection.commit();
//       return res.json({ success: true, message: 'Inventory initialized' });
//     } catch (err) {
//       if (connection) {
//         try { await connection.rollback(); } catch (_) {}
//       }
//       console.error('initializeInventoryItems:', err);
//       return res.status(500).json({ success: false, message: 'Failed to initialize inventory' });
//     } finally {
//       if (connection && typeof connection.release === 'function') connection.release();
//     }
//   }
// }

// /*
//   DB recommendations (run separately in your DB):

//   -- index for fast lookups
//   CREATE INDEX idx_tx_item_ref
//     ON inventory_transactions (inventory_item_id, reference_type, reference_id);

//   -- optional: enforce uniqueness for non-null reference_ids
//   ALTER TABLE inventory_transactions
//     ADD UNIQUE KEY ux_item_ref (inventory_item_id, reference_type, reference_id);

//   -- consider making reference_type an ENUM or lookup table to avoid typos
// */






// src/controllers/inventory.controller.js

// src/controllers/inventory.controller.js
// src/controllers/inventory.controller.js
// controllers/InventoryController.js
// src/controllers/inventory.controller.js
// src/controllers/inventory.controller.js
import { z, ZodError } from "zod";
import { getDB } from "../config/db.js"; // should return a mysql2/promise pool or connection

// optional email sender (non-fatal)
let sendMail = async () => Promise.resolve();
(async () => {
  try {
    const mod = await import("../services/email.js");
    if (mod?.sendMail) sendMail = mod.sendMail.bind(mod);
    else if (mod?.default?.sendMail) sendMail = mod.default.sendMail.bind(mod.default);
  } catch (e) {
    // no email service available — that's fine
  }
})();

/* ---------------------------
   Helpers: normalize DB rows
   --------------------------- */
function normalizeRollupRow(row = {}) {
  return {
    media_id: row.media_id ?? row.mediaId ?? row.id ?? null,
    media_label:
      row.media_label ??
      row.mediaLabel ??
      row.label ??
      row.name ??
      row.item_name ??
      null,
    total_inventory:
      Number(row.total_inventory ?? row.total ?? row.inventory_total ?? 0) || 0,
    total_printed: Number(row.total_printed ?? row.printed ?? 0) || 0,
    total_available: Number(row.total_available ?? row.available ?? 0) || 0,
    total_damaged: Number(row.total_damaged ?? row.damaged ?? 0) || 0,
    total_value_all:
      Number(row.total_value_all ?? row.total_value ?? row.value_all ?? 0) || 0,
    raw: row,
  };
}

function normalizeGlobalRow(row = {}) {
  return {
    media_id: row.media_id ?? row.mediaId ?? row.id ?? null,
    media_label: row.media_label ?? row.mediaLabel ?? row.label ?? row.name ?? null,
    total: Number(row.total ?? row.global_total ?? 0) || 0,
    available: Number(row.available ?? row.global_available ?? 0) || 0,
    printed: Number(row.printed ?? row.global_printed ?? 0) || 0,
    damaged: Number(row.damaged ?? row.global_damaged ?? 0) || 0,
    total_value: Number(row.total_value ?? row.global_value_all ?? 0) || 0,
    raw: row,
  };
}

/* ---------------------------
   Internal: DB helpers
   --------------------------- */
async function withConn(fn) {
  const pool = getDB();
  let conn;
  try {
    if (typeof pool.getConnection === "function") {
      conn = await pool.getConnection();
      return await fn(conn);
    } else {
      // pool is actually a connection-like object
      return await fn(pool);
    }
  } finally {
    if (conn && typeof conn.release === "function") {
      try { conn.release(); } catch (e) {}
    }
  }
}

/* ---------------------------
   Service implementation
   --------------------------- */
const inventoryService = {
  /**
   * createAllocation:
   * - Prefer stored proc sp_create_inventory_batch(...) if present.
   * - If proc not present or fails, fallback:
   *    - insert row into inventory_batches (if table exists)
   *    - create inventory_units rows for each serial (or create qty units)
   *
   * Accepts:
   *  - categoryId (number)
   *  - mediaId (number|string) - if string, resolved by inventory_media.label if possible
   *  - serialFrom, serialTo (numbers) - optional
   *  - unitPrice (number) - optional
   *  - qty (number) - optional (used when no serial range provided)
   */
  createAllocation: async ({ categoryId, mediaId, serialFrom, serialTo, unitPrice = 0, qty = 0, userId = null }) => {
    return withConn(async (conn) => {
      // local helpers
      const beginIfSupported = async () => { if (typeof conn.beginTransaction === "function") await conn.beginTransaction(); };
      const commitIfSupported = async () => { if (typeof conn.commit === "function") await conn.commit(); };
      const rollbackIfSupported = async () => { if (typeof conn.rollback === "function") await conn.rollback(); };

      try {
        await beginIfSupported();

        // resolve numeric media id if label given
        let resolvedMediaId = Number(mediaId);
        if (!Number.isFinite(resolvedMediaId)) {
          try {
            const [foundRows] = await conn.query("SELECT id FROM inventory_media WHERE label = ? LIMIT 1", [String(mediaId)]);
            if (Array.isArray(foundRows) && foundRows[0] && foundRows[0].id) {
              resolvedMediaId = foundRows[0].id;
            }
          } catch (e) {
            // ignore resolution failure; fallback will use media_label string
          }
        }

        // compute quantity from serial range if present
        let computedQty = Number(qty || 0);
        let usingSerialRange = false;
        if (serialFrom != null && serialTo != null) {
          const from = Number(serialFrom);
          const to = Number(serialTo);
          if (Number.isFinite(from) && Number.isFinite(to) && to >= from) {
            computedQty = to - from + 1;
            usingSerialRange = true;
          } else {
            throw new Error("Invalid serialFrom/serialTo range");
          }
        }
        if (!computedQty || computedQty <= 0) computedQty = 1;

        // First attempt: call stored procedure if available (best path)
        let procOk = false;
        try {
          if (resolvedMediaId) {
            await conn.query("CALL sp_create_inventory_batch(?,?,?,?,?,?)", [
              categoryId,
              resolvedMediaId,
              serialFrom ?? null,
              serialTo ?? null,
              unitPrice,
              userId,
            ]);
            procOk = true;
          } else {
            // prefer calling proc even with label? only if proc expects numeric media id; skip
            procOk = false;
          }
        } catch (procErr) {
          // stored proc failed or does not exist; log and fall back
          console.warn("sp_create_inventory_batch failed:", procErr?.message ?? procErr);
          procOk = false;
        }

        // If proc succeeded, commit and return. Proc should create units/batches as DB logic.
        if (procOk) {
          await commitIfSupported();

          // gather names for response/email
          let categoryName = null, mediaLabel = null;
          try {
            const [cRows] = await conn.query("SELECT name FROM course_categories WHERE id = ? LIMIT 1", [categoryId]);
            categoryName = Array.isArray(cRows) && cRows[0] ? cRows[0].name : null;
          } catch (e) {}
          try {
            if (resolvedMediaId) {
              const [mRows] = await conn.query("SELECT label FROM inventory_media WHERE id = ? LIMIT 1", [resolvedMediaId]);
              mediaLabel = Array.isArray(mRows) && mRows[0] ? mRows[0].label : null;
            }
          } catch (e) {}

          try {
            await sendMail({
              to: process.env.INVENTORY_NOTIFY_TO || "admin@company.com",
              subject: `Inventory Allocated: ${categoryName ?? categoryId} - ${mediaLabel ?? resolvedMediaId}`,
              html: `<div>Allocated ${computedQty} units. Unit price: ${unitPrice}. Total: ${computedQty * Number(unitPrice)}</div>`,
            });
          } catch (n) { console.warn("sendMail failed:", n?.message ?? n); }

          return { qty: computedQty, total: computedQty * Number(unitPrice), mediaId: resolvedMediaId || mediaId, categoryId, categoryName, mediaLabel };
        }

        //
        // Stored proc missing or failed — fallback logic:
        // 1) insert into inventory_batches if table exists (best-effort)
        // 2) create inventory_units rows for each serial (or create sequential serials)
        //

        // Try to insert into inventory_batches (if table exists). Non-fatal.
        try {
          await conn.query(
            "INSERT INTO inventory_batches (category_id, media_label, serial_from, serial_to, unit_price, created_by) VALUES (?,?,?,?,?,?)",
            [categoryId, (resolvedMediaId ? null : String(mediaId)) || null, serialFrom ?? null, serialTo ?? null, unitPrice, userId]
          );
        } catch (e) {
          // not fatal — maybe table doesn't exist or disallows null media_label. Log and continue.
          console.warn("createAllocation: inventory_batches insert failed:", e?.message ?? e);
        }

        // Now ensure inventory_units rows exist (this is what views read)
        // Determine serial numbers to insert:
        const insertUnits = [];

        if (usingSerialRange) {
          // validate no overlap: if any serial in the range already exists for category+media, abort.
          const [overlapRows] = await conn.query(
            `SELECT serial_no FROM inventory_units WHERE category_id = ? AND media_id ${resolvedMediaId ? "= ?" : "IS NULL"} AND serial_no BETWEEN ? AND ? LIMIT 1`,
            resolvedMediaId ? [categoryId, resolvedMediaId, serialFrom, serialTo] : [categoryId, serialFrom, serialTo]
          );
          if (Array.isArray(overlapRows) && overlapRows.length > 0) {
            await rollbackIfSupported();
            throw new Error(`Serial range conflicts with existing unit starting at serial ${overlapRows[0].serial_no}`);
          }

          for (let s = Number(serialFrom); s <= Number(serialTo); s++) {
            insertUnits.push([categoryId, resolvedMediaId || null, s, unitPrice || 0, "available", null, null, null]);
          }
        } else {
          // no serial range; create `computedQty` units and assign serial numbers after the current max for this category+media
          // find max serial_no
          const [maxRows] = await conn.query(
            `SELECT MAX(serial_no) AS max_serial FROM inventory_units WHERE category_id = ? AND media_id ${resolvedMediaId ? "= ?" : "IS NULL"}`,
            resolvedMediaId ? [categoryId, resolvedMediaId] : [categoryId]
          );
          let startSerial = 1;
          if (Array.isArray(maxRows) && maxRows[0] && maxRows[0].max_serial != null) {
            startSerial = Number(maxRows[0].max_serial) + 1;
          }
          for (let i = 0; i < computedQty; i++) {
            insertUnits.push([categoryId, resolvedMediaId || null, startSerial + i, unitPrice || 0, "available", null, null, null]);
          }
        }

        // perform bulk insert into inventory_units
        if (insertUnits.length > 0) {
          // build values placeholder
          // inventory_units columns: (category_id, media_id, serial_no, unit_price, status, candidate_id, printed_at, damaged_at)
          const placeholders = insertUnits.map(() => "(?,?,?,?,?,?,?,?)").join(",");
          const flat = insertUnits.flat();
          try {
            await conn.query(
              `INSERT INTO inventory_units (category_id, media_id, serial_no, unit_price, status, candidate_id, printed_at, damaged_at) VALUES ${placeholders}`,
              flat
            );
          } catch (insErr) {
            // If bulk insert fails (e.g. duplicate key), try individual inserts so we can detect conflict
            console.warn("Bulk insert inventory_units failed, trying per-row insert:", insErr?.message ?? insErr);
            for (const row of insertUnits) {
              try {
                await conn.query(
                  `INSERT INTO inventory_units (category_id, media_id, serial_no, unit_price, status, candidate_id, printed_at, damaged_at)
                   VALUES (?,?,?,?,?,?,?,?)`,
                  row
                );
              } catch (singleErr) {
                // on single failure, rollback and bubble up
                console.warn("insert unit failed:", singleErr?.message ?? singleErr);
                await rollbackIfSupported();
                throw new Error("Failed to create inventory units (possible serial conflict or DB schema issue). " + (singleErr?.message ?? ""));
              }
            }
          }
        }

        // commit fallback changes
        await commitIfSupported();

        // lookup names for response/email
        let categoryName = null, mediaLabel = null;
        try {
          const [cRows] = await conn.query("SELECT name FROM course_categories WHERE id = ? LIMIT 1", [categoryId]);
          categoryName = Array.isArray(cRows) && cRows[0] ? cRows[0].name : null;
        } catch (e) {}
        try {
          if (resolvedMediaId) {
            const [mRows] = await conn.query("SELECT label FROM inventory_media WHERE id = ? LIMIT 1", [resolvedMediaId]);
            mediaLabel = Array.isArray(mRows) && mRows[0] ? mRows[0].label : null;
          } else {
            mediaLabel = String(mediaId ?? null);
          }
        } catch (e) {}

        try {
          await sendMail({
            to: process.env.INVENTORY_NOTIFY_TO || "admin@company.com",
            subject: `Inventory Allocated: ${categoryName ?? categoryId} - ${mediaLabel ?? resolvedMediaId ?? mediaId}`,
            html: `<div>Allocated ${computedQty} units. Unit price: ${unitPrice}. Total: ${computedQty * Number(unitPrice)}</div>`,
          });
        } catch (mailErr) {
          console.warn("sendMail failed:", mailErr?.message ?? mailErr);
        }

        return { qty: computedQty, total: computedQty * Number(unitPrice), mediaId: resolvedMediaId || mediaId, categoryId, categoryName, mediaLabel };
      } catch (err) {
        try { if (typeof conn.rollback === "function") await conn.rollback(); } catch (_) {}
        throw err;
      }
    });
  },

  // mark one available unit as printed
  markPrinted: async ({ categoryId, mediaId, candidateId = null, userId = null }) => {
    return withConn(async (conn) => {
      try {
        if (typeof conn.beginTransaction === "function") await conn.beginTransaction();

        // resolve mediaId numerically if needed
        let resolvedMediaId = Number(mediaId);
        if (!Number.isFinite(resolvedMediaId)) {
          try {
            const [found] = await conn.query("SELECT id FROM inventory_media WHERE label = ? LIMIT 1", [String(mediaId)]);
            if (Array.isArray(found) && found[0] && found[0].id) resolvedMediaId = found[0].id;
          } catch (e) {}
        }

        const [rows] = await conn.query(
          `SELECT id, serial_no, unit_price FROM inventory_units WHERE category_id=? AND media_id=? AND status='available' ORDER BY serial_no ASC LIMIT 1 FOR UPDATE`,
          [categoryId, resolvedMediaId]
        );

        if (!Array.isArray(rows) || rows.length === 0) {
          if (typeof conn.rollback === "function") await conn.rollback();
          return { ok: false, error: "OUT_OF_STOCK" };
        }

        const unit = rows[0];

        await conn.query(`UPDATE inventory_units SET status='printed', candidate_id=?, printed_at=NOW() WHERE id=?`, [candidateId, unit.id]);

        await conn.query(
          `INSERT INTO inventory_unit_history(unit_id, old_status, new_status, candidate_id, changed_by) VALUES (?, 'available', 'printed', ?, ?)`,
          [unit.id, candidateId, userId]
        );

        if (typeof conn.commit === "function") await conn.commit();

        return { ok: true, unitId: unit.id, serialNo: unit.serial_no, unitPrice: unit.unit_price };
      } catch (err) {
        try { if (typeof conn.rollback === "function") await conn.rollback(); } catch (_) {}
        throw err;
      }
    });
  },

  // revert printed -> available
  revertPrinted: async ({ categoryId, mediaId, serialNo, reason = null, userId = null }) => {
    return withConn(async (conn) => {
      try {
        if (typeof conn.beginTransaction === "function") await conn.beginTransaction();

        let resolvedMediaId = Number(mediaId);
        if (!Number.isFinite(resolvedMediaId)) {
          try {
            const [found] = await conn.query("SELECT id FROM inventory_media WHERE label = ? LIMIT 1", [String(mediaId)]);
            if (Array.isArray(found) && found[0] && found[0].id) resolvedMediaId = found[0].id;
          } catch (e) {}
        }

        const [rows] = await conn.query(
          `SELECT id, status FROM inventory_units WHERE category_id=? AND media_id=? AND serial_no=? LIMIT 1 FOR UPDATE`,
          [categoryId, resolvedMediaId, serialNo]
        );

        if (!Array.isArray(rows) || rows.length === 0 || rows[0].status !== "printed") {
          if (typeof conn.rollback === "function") await conn.rollback();
          return { ok: false, error: "SERIAL_NOT_PRINTED" };
        }

        const unit = rows[0];
        await conn.query(`UPDATE inventory_units SET status='available', candidate_id=NULL, printed_at=NULL WHERE id=?`, [unit.id]);

        await conn.query(
          `INSERT INTO inventory_unit_history(unit_id, old_status, new_status, reason, changed_by) VALUES (?, 'printed', 'available', ?, ?)`,
          [unit.id, reason, userId]
        );

        if (typeof conn.commit === "function") await conn.commit();
        return { ok: true };
      } catch (err) {
        try { if (typeof conn.rollback === "function") await conn.rollback(); } catch (_) {}
        throw err;
      }
    });
  },

  // mark a single unit as damaged
  markDamaged: async ({ categoryId, mediaId, serialNo, reason, userId = null, candidateId = null }) => {
    return withConn(async (conn) => {
      try {
        if (typeof conn.beginTransaction === "function") await conn.beginTransaction();

        let resolvedMediaId = Number(mediaId);
        if (!Number.isFinite(resolvedMediaId)) {
          try {
            const [found] = await conn.query("SELECT id FROM inventory_media WHERE label = ? LIMIT 1", [String(mediaId)]);
            if (Array.isArray(found) && found[0] && found[0].id) resolvedMediaId = found[0].id;
          } catch (e) {}
        }

        const [rows] = await conn.query(
          `SELECT id, status, unit_price FROM inventory_units WHERE category_id=? AND media_id=? AND serial_no=? LIMIT 1 FOR UPDATE`,
          [categoryId, resolvedMediaId, serialNo]
        );

        if (!Array.isArray(rows) || rows.length === 0) {
          if (typeof conn.rollback === "function") await conn.rollback();
          return { ok: false, error: "SERIAL_NOT_FOUND" };
        }

        const unit = rows[0];
        const oldStatus = unit.status;

        await conn.query(`UPDATE inventory_units SET status='damaged', damaged_at=NOW(), damaged_reason=? WHERE id=?`, [reason, unit.id]);

        await conn.query(
          `INSERT INTO inventory_unit_history(unit_id, old_status, new_status, reason, candidate_id, changed_by) VALUES (?, ?, 'damaged', ?, ?, ?)`,
          [unit.id, oldStatus, reason, candidateId, userId]
        );

        if (typeof conn.commit === "function") await conn.commit();

        try {
          await sendMail({
            to: process.env.INVENTORY_NOTIFY_TO || "admin@company.com",
            subject: `Inventory Damaged: cat ${categoryId} media ${resolvedMediaId || mediaId} (#${serialNo})`,
            html: `<div>Serial ${serialNo} damaged. Reason: ${reason}</div>`,
          });
        } catch (mailErr) {
          console.warn("Damage email failed:", mailErr?.message ?? mailErr);
        }

        return { ok: true, unitId: unit.id, prevStatus: oldStatus };
      } catch (err) {
        try { if (typeof conn.rollback === "function") await conn.rollback(); } catch (_) {}
        throw err;
      }
    });
  },

  assertAvailableCount: async ({ categoryId, mediaId, qty = 1 }) => {
    return withConn(async (conn) => {
      try {
        let resolvedMediaId = Number(mediaId);
        if (!Number.isFinite(resolvedMediaId)) {
          try {
            const [found] = await conn.query("SELECT id FROM inventory_media WHERE label = ? LIMIT 1", [String(mediaId)]);
            if (Array.isArray(found) && found[0] && found[0].id) resolvedMediaId = found[0].id;
          } catch (e) {}
        }
        if (!resolvedMediaId) return { ok: false, available: 0, required: qty };

        const [rows] = await conn.query(
          "SELECT COUNT(*) AS available FROM inventory_units WHERE category_id = ? AND media_id = ? AND status = 'available'",
          [categoryId, resolvedMediaId]
        );

        const available = Number(rows?.[0]?.available ?? 0);
        return { ok: available >= qty, available, required: qty };
      } catch (err) {
        throw err;
      }
    });
  },

  getCategoryDashboard: async ({ categoryId }) => {
    return withConn(async (conn) => {
      try {
        let mediaRows = [];
        try {
          const [raw] = await conn.query("SELECT * FROM v_inventory_rollup WHERE category_id = ?", [categoryId]);
          mediaRows = Array.isArray(raw) ? raw.map(normalizeRollupRow) : [];
        } catch (err) {
          console.warn("v_inventory_rollup read failed:", err?.message ?? err);
          mediaRows = [];
        }

        let catTotals = null;
        try {
          const [ct] = await conn.query("SELECT * FROM v_inventory_category_totals WHERE category_id = ?", [categoryId]);
          catTotals = Array.isArray(ct) && ct[0] ? ct[0] : null;
        } catch (err) {
          if (mediaRows.length) {
            catTotals = {
              cat_total_inventory: mediaRows.reduce((s, m) => s + (Number(m.total_inventory) || 0), 0),
              cat_total_printed: mediaRows.reduce((s, m) => s + (Number(m.total_printed) || 0), 0),
              cat_available: mediaRows.reduce((s, m) => s + (Number(m.total_available) || 0), 0),
              cat_total_damaged: mediaRows.reduce((s, m) => s + (Number(m.total_damaged) || 0), 0),
            };
          } else {
            catTotals = { cat_total_inventory: 0, cat_total_printed: 0, cat_available: 0, cat_total_damaged: 0 };
          }
        }

        let categoryName = "Unknown";
        try {
          const [nr] = await conn.query("SELECT name FROM course_categories WHERE id = ? LIMIT 1", [categoryId]);
          if (Array.isArray(nr) && nr[0] && nr[0].name) categoryName = nr[0].name;
        } catch (err) {}

        return { categoryName, categoryTotals: catTotals, media: mediaRows };
      } catch (err) {
        throw err;
      }
    });
  },

  getGlobalTotals: async () => {
    return withConn(async (conn) => {
      try {
        let rows = [];
        try {
          const [r] = await conn.query("SELECT * FROM v_inventory_global_totals");
          rows = Array.isArray(r) ? r.map(normalizeGlobalRow) : [];
        } catch (err) {
          console.warn("v_inventory_global_totals read failed:", err?.message ?? err);
          rows = [];
        }
        return rows;
      } catch (err) {
        throw err;
      }
    });
  },

  getAllCategories: async () => {
    return withConn(async (conn) => {
      try {
        const [rows] = await conn.query(`
          SELECT DISTINCT cc.id, cc.name, vct.cat_total_inventory as total_inventory,
                 vct.cat_available as available, vct.cat_total_printed as printed,
                 vct.cat_total_damaged as damaged
          FROM course_categories cc
          LEFT JOIN v_inventory_category_totals vct ON cc.id = vct.category_id
          WHERE cc.is_active = TRUE
          ORDER BY cc.name
        `);
        return Array.isArray(rows) ? rows : [];
      } catch (err) {
        throw err;
      }
    });
  },
};

/* ---------------------------
   Controller (HTTP) handlers
   --------------------------- */

// flexible allocation schema: mediaId can be string (label) or number (id)
const allocationSchema = z.object({
  categoryId: z.coerce.number().int().positive(),
  mediaId: z.union([z.string(), z.number()]),
  serialFrom: z.optional(z.coerce.number().int().min(1)),
  serialTo: z.optional(z.coerce.number().int().min(1)),
  unitPrice: z.optional(z.coerce.number().min(0)),
  qty: z.optional(z.coerce.number().int().min(1)),
});

export async function postAllocation(req, res) {
  try {
    const body = allocationSchema.parse(req.body);
    const result = await inventoryService.createAllocation({
      categoryId: Number(body.categoryId),
      mediaId: body.mediaId,
      serialFrom: body.serialFrom ?? null,
      serialTo: body.serialTo ?? null,
      unitPrice: body.unitPrice ?? 0,
      qty: body.qty ?? 0,
      userId: req.user?.id ?? null,
    });
    return res.status(201).json({ success: true, message: "Inventory allocation created", data: result });
  } catch (err) {
    if (err instanceof ZodError) {
      return res.status(400).json({ success: false, message: "Validation failed", errors: err.errors });
    }
    console.error("postAllocation error:", err);
    return res.status(500).json({ success: false, message: err.message ?? "Failed to create allocation" });
  }
}

const damagedSchema = z.object({
  categoryId: z.coerce.number().int().positive(),
  mediaId: z.union([z.string(), z.number()]),
  serialNo: z.coerce.number().int().min(1),
  reason: z.string().min(2).max(1000),
  candidateId: z.optional(z.coerce.number().int().positive()),
});

export async function postDamaged(req, res) {
  try {
    const body = damagedSchema.parse(req.body);
    const result = await inventoryService.markDamaged({
      categoryId: Number(body.categoryId),
      mediaId: body.mediaId,
      serialNo: body.serialNo,
      reason: body.reason,
      candidateId: body.candidateId ?? null,
      userId: req.user?.id ?? null,
    });
    if (!result.ok) {
      return res.status(404).json({ success: false, message: result.error ?? "Failed to mark damaged" });
    }
    return res.json({ success: true, message: "Unit marked as damaged", data: result });
  } catch (err) {
    if (err instanceof ZodError) {
      return res.status(400).json({ success: false, message: "Validation failed", errors: err.errors });
    }
    console.error("postDamaged error:", err);
    return res.status(500).json({ success: false, message: err.message ?? "Failed to mark damaged" });
  }
}

const availableSchema = z.object({
  categoryId: z.coerce.number().int().positive(),
  mediaId: z.union([z.string(), z.number()]),
  qty: z.optional(z.coerce.number().int().positive()),
});

export async function getAvailable(req, res) {
  try {
    const q = availableSchema.parse(req.query);
    const result = await inventoryService.assertAvailableCount({
      categoryId: Number(q.categoryId),
      mediaId: q.mediaId,
      qty: q.qty ?? 1,
    });
    return res.json({ success: true, data: { available: result.available, required: result.required, ok: result.ok } });
  } catch (err) {
    if (err instanceof ZodError) {
      return res.status(400).json({ success: false, message: "Validation failed", errors: err.errors });
    }
    console.error("getAvailable error:", err);
    return res.status(500).json({ success: false, message: err.message ?? "Failed to check availability" });
  }
}

export async function getCategoryDashboard(req, res) {
  try {
    const categoryId = Number(req.params.categoryId);
    if (!Number.isFinite(categoryId) || categoryId <= 0) {
      return res.status(400).json({ success: false, message: "Invalid category ID" });
    }
    const data = await inventoryService.getCategoryDashboard({ categoryId });
    return res.json({ success: true, data });
  } catch (err) {
    console.error("getCategoryDashboard error:", err);
    return res.status(500).json({ success: false, message: err.message ?? "Failed to fetch category dashboard" });
  }
}

export async function getGlobalTotals(req, res) {
  try {
    const data = await inventoryService.getGlobalTotals();
    return res.json({ success: true, data });
  } catch (err) {
    console.error("getGlobalTotals error:", err);
    return res.status(500).json({ success: false, message: err.message ?? "Failed to fetch global totals" });
  }
}

export async function getAllCategories(req, res) {
  try {
    const data = await inventoryService.getAllCategories();
    return res.json({ success: true, data });
  } catch (err) {
    console.error("getAllCategories error:", err);
    return res.status(500).json({ success: false, message: err.message ?? "Failed to fetch categories" });
  }
}

// Export service if other modules want to call programmatically
export { inventoryService };
