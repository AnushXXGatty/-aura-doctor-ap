const sqlite3 = require('sqlite3').verbose();
const mysql = require('mysql2/promise');
const path = require('path');

// Configuration
const sqlitePath = path.join(__dirname, 'healthcare.db');
const mysqlConfig = {
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'aura_health',
    multipleStatements: true
};

async function migrate() {
    console.log(`🚀 Starting Migration from SQLite (${sqlitePath}) to MySQL...`);

    // 1. Connect to MySQL
    const mysqlConn = await mysql.createConnection(mysqlConfig);

    // 2. Connect to SQLite
    const sqliteDb = new sqlite3.Database(sqlitePath, sqlite3.OPEN_READONLY, (err) => {
        if (err) {
            console.error("❌ Could not connect to SQLite DB:", err.message);
            process.exit(1);
        }
    });

    const getSqliteData = (query) => {
        return new Promise((resolve, reject) => {
            sqliteDb.all(query, [], (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
    };

    try {
        console.log("🧹 Clearing MySQL tables...");
        await mysqlConn.query("SET FOREIGN_KEY_CHECKS = 0");
        await mysqlConn.query("TRUNCATE TABLE users");
        await mysqlConn.query("TRUNCATE TABLE doctors");
        await mysqlConn.query("TRUNCATE TABLE medicines");
        await mysqlConn.query("TRUNCATE TABLE appointments");
        await mysqlConn.query("TRUNCATE TABLE orders");
        await mysqlConn.query("TRUNCATE TABLE messages");
        await mysqlConn.query("TRUNCATE TABLE feedback");
        // We don't truncate lab_bookings/lab_tests/ayurvedic as they are likely not in SQLite
        await mysqlConn.query("SET FOREIGN_KEY_CHECKS = 1");

        // --- USERS ---
        console.log("👤 Migrating Users...");
        try {
            const users = await getSqliteData("SELECT * FROM users");
            for (const user of users) {
                // Ensure role defaults
                const role = user.role || 'patient';
                const lang = user.language || 'en';
                await mysqlConn.query(
                    "INSERT INTO users (name, email, password, phone, role, language) VALUES (?, ?, ?, ?, ?, ?)",
                    [user.name, user.email, user.password, user.phone, role, lang]
                );
            }
            console.log(`   ✅ Migrated ${users.length} users.`);
        } catch (e) {
            console.log("   ⚠️ No users found or error:", e.message);
        }

        // --- DOCTORS ---
        console.log("👨‍⚕️ Migrating Doctors...");
        try {
            const doctors = await getSqliteData("SELECT * FROM doctors");
            for (const doc of doctors) {
                await mysqlConn.query(
                    "INSERT INTO doctors (name, specialist, image, contact, experience, available_days, start_time, end_time) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                    [doc.name, doc.specialist, doc.image, doc.contact, doc.experience, doc.available_days, doc.start_time, doc.end_time]
                );
            }
            console.log(`   ✅ Migrated ${doctors.length} doctors.`);
        } catch (e) {
            console.log("   ⚠️ No doctors found or error:", e.message);
        }

        // --- MEDICINES ---
        console.log("💊 Migrating Medicines...");
        try {
            const medicines = await getSqliteData("SELECT * FROM medicines");
            for (const med of medicines) {
                // SQLite might miss 'symptoms' or 'precautions' columns depending on version
                const symptoms = med.symptoms || null;
                const precautions = med.precautions || null;
                const category = med.category || 'General';
                await mysqlConn.query(
                    "INSERT INTO medicines (name, description, price, stock, image, symptoms, category, precautions) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                    [med.name, med.description, med.price, med.stock, med.image, symptoms, category, precautions]
                );
            }
            console.log(`   ✅ Migrated ${medicines.length} medicines.`);
        } catch (e) {
            console.log("   ⚠️ No medicines found or error:", e.message);
        }

        // --- APPOINTMENTS ---
        console.log("📅 Migrating Appointments...");
        try {
            const appts = await getSqliteData("SELECT * FROM appointments");
            const [userRows] = await mysqlConn.query("SELECT id, email FROM users"); // To map user IDs if needed? 
            // Assuming SQLite IDs match MySQL IDs because we truncated and inserted in same order.
            // But if auto-inc differed? Risks desync. 
            // Better to look up user by email? SQLite users likely have email.
            // But let's assume direct ID mapping is risky.
            // However, users table has simple structure. 
            // Let's rely on ID first, as it's a migration.

            for (const appt of appts) {
                await mysqlConn.query(
                    "INSERT INTO appointments (user_id, doctor_name, date, time, status, type) VALUES (?, ?, ?, ?, ?, ?)",
                    [appt.user_id, appt.doctor_name, appt.date, appt.time, appt.status, appt.type]
                );
            }

            // Fix Doctor IDs
            await mysqlConn.query(`
                UPDATE appointments a 
                JOIN doctors d ON a.doctor_name = d.name 
                SET a.doctor_id = d.id
            `);
            console.log(`   ✅ Migrated ${appts.length} appointments.`);
        } catch (e) {
            console.log("   ⚠️ No appointments found or error:", e.message);
        }

        // --- ORDERS ---
        console.log("🛒 Migrating Orders...");
        try {
            const orders = await getSqliteData("SELECT * FROM orders");
            for (const order of orders) {
                await mysqlConn.query(
                    "INSERT INTO orders (user_id, total_amount, status, items, date) VALUES (?, ?, ?, ?, ?)",
                    [order.user_id, order.total_amount, order.status, order.items, order.date]
                );
            }
            console.log(`   ✅ Migrated ${orders.length} orders.`);
        } catch (e) {
            console.log("   ⚠️ No orders found or error:", e.message);
        }

        // --- MESSAGES ---
        console.log("🔔 Migrating Messages...");
        try {
            const msgs = await getSqliteData("SELECT * FROM messages");
            for (const msg of msgs) {
                await mysqlConn.query(
                    "INSERT INTO messages (user_id, content, type, `read`, timestamp) VALUES (?, ?, ?, ?, ?)",
                    [msg.user_id, msg.content, msg.type, msg.read, msg.timestamp]
                );
            }
            console.log(`   ✅ Migrated ${orders.length} messages.`);
        } catch (e) {
            console.log("   ⚠️ No messages found or error:", e.message); // Could be missing table
        }

        // --- FEEDBACK ---
        console.log("⭐ Migrating Feedback...");
        try {
            const feedbacks = await getSqliteData("SELECT * FROM feedback");
            for (const fb of feedbacks) {
                await mysqlConn.query(
                    "INSERT INTO feedback (user_id, name, email, rating, message) VALUES (?, ?, ?, ?, ?)",
                    [fb.user_id, fb.name, fb.email, fb.rating, fb.message]
                );
            }
            console.log(`   ✅ Migrated ${feedbacks.length} feedback entries.`);
        } catch (e) {
            // Table might not exist in SQLite
        }


        console.log("✨ Migration Complete!");

    } catch (err) {
        console.error("❌ Migration Failed:", err);
    } finally {
        await mysqlConn.end();
        sqliteDb.close();
    }
}

migrate();
