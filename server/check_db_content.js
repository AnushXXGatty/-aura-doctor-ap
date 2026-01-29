const mysql = require('mysql2/promise');

async function checkMeds() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'aura_health'
    });

    try {
        const [rows] = await connection.execute("SELECT * FROM medicines");
        console.log("--- MEDICINES DATA ---");
        rows.forEach(row => {
            console.log(`ID: ${row.id}, Name: ${row.name}`);
            console.log(`Description: ${row.description}`);
            console.log(`Precautions: ${row.precautions}`);
            console.log("----------------------");
        });
    } catch (err) {
        console.error("DB Error:", err);
    } finally {
        await connection.end();
    }
}

checkMeds();
