const mysql = require('mysql2/promise');

async function migrate() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'aura_health'
    });

    try {
        console.log("Checking for delivery_person_lat column...");
        const [rows] = await connection.execute("SHOW COLUMNS FROM orders LIKE 'delivery_person_lat'");

        if (rows.length === 0) {
            console.log("Adding delivery_person_lat/lng columns...");
            await connection.execute("ALTER TABLE orders ADD COLUMN delivery_person_lat DECIMAL(10, 8) DEFAULT 23.0225");
            await connection.execute("ALTER TABLE orders ADD COLUMN delivery_person_lng DECIMAL(10, 8) DEFAULT 72.5714");
            console.log("Columns added successfully.");
        } else {
            console.log("Columns already exist.");
        }
    } catch (err) {
        console.error("Migration error:", err);
    } finally {
        await connection.end();
    }
}

migrate();
