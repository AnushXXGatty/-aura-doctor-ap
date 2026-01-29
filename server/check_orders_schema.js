const mysql = require('mysql2/promise');

async function checkSchema() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'aura_health'
    });

    try {
        const [rows] = await connection.execute("SHOW COLUMNS FROM orders");
        console.log("--- ORDERS TABLE COLUMNS ---");
        rows.forEach(row => console.log(row.Field));
    } catch (err) {
        console.error("Schema Check Error:", err);
    } finally {
        await connection.end();
    }
}

checkSchema();
