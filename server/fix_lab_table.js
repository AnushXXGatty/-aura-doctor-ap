const mysql = require('mysql2/promise');

async function fixTable() {
    const db = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'aura_health'
    });

    try {
        console.log("Checking lab_bookings table...");

        // Check columns
        const [columns] = await db.execute("SHOW COLUMNS FROM lab_bookings");
        const columnNames = columns.map(c => c.Field);

        if (!columnNames.includes('created_at')) {
            console.log("Adding created_at column...");
            await db.execute("ALTER TABLE lab_bookings ADD COLUMN created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP");
            console.log("created_at column added.");
        } else {
            console.log("created_at column already exists.");
        }

        if (!columnNames.includes('report_url')) {
            console.log("Adding report_url column...");
            await db.execute("ALTER TABLE lab_bookings ADD COLUMN report_url TEXT");
            console.log("report_url column added.");
        } else {
            console.log("report_url column already exists.");
        }

        console.log("Table structure verified.");

    } catch (err) {
        console.error("Error:", err);
    } finally {
        await db.end();
    }
}

fixTable();
