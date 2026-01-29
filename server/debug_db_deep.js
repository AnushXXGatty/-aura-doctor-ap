const mysql = require('mysql2/promise');

async function debugDb() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'aura_health'
    });

    try {
        console.log("--- COLUMNS IN medicines ---");
        const [cols] = await connection.execute("SHOW COLUMNS FROM medicines");
        cols.forEach(c => console.log(c.Field));

        console.log("\n--- SEARCHING FOR 'dealing' IN medicines ---");
        const [rows] = await connection.execute("SELECT * FROM medicines WHERE description LIKE '%dealing%' OR symptoms LIKE '%dealing%'");
        rows.forEach(r => console.log(`ID: ${r.id}, Name: ${r.name}, Desc: ${r.description}`));

        console.log("\n--- SEARCHING FOR 'sorry' IN chat_logs ---");
        const [logs] = await connection.execute("SELECT * FROM chat_logs WHERE bot_response LIKE '%sorry%' LIMIT 5");
        logs.forEach(l => console.log(`LOG ID: ${l.id}, Response: ${l.bot_response}`));

    } catch (err) {
        console.error("Debug Error:", err);
    } finally {
        await connection.end();
    }
}

debugDb();
