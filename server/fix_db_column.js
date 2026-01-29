const mysql = require('mysql2/promise');

async function fixDb() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'aura_health'
    });

    try {
        const [cols] = await connection.execute("SHOW COLUMNS FROM medicines");
        const hasPrecautions = cols.some(c => c.Field === 'precautions');

        if (!hasPrecautions) {
            console.log("Adding 'precautions' column...");
            await connection.execute("ALTER TABLE medicines ADD COLUMN precautions TEXT");
            console.log("Column added successfully.");
        } else {
            console.log("'precautions' column already exists.");
        }
    } catch (err) {
        console.error("Fix Error:", err);
    } finally {
        await connection.end();
    }
}

fixDb();
