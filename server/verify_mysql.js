const mysql = require('mysql2/promise');

const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'aura_health'
};

async function testConnection() {
    try {
        const connection = await mysql.createConnection(dbConfig);
        console.log("✅ Successfully connected to MySQL database 'aura_health'.");

        const [tables] = await connection.query("SHOW TABLES");
        console.log("Tables in database:");
        tables.forEach(row => {
            console.log(` - ${Object.values(row)[0]}`);
        });

        const [chatLogsCount] = await connection.query("SELECT COUNT(*) as count FROM chat_logs");
        console.log(`✅ chat_logs table exists and has ${chatLogsCount[0].count} entries.`);

        const [medsCount] = await connection.query("SELECT COUNT(*) as count FROM medicines");
        console.log(`✅ medicines table exists and has ${medsCount[0].count} products.`);

        await connection.end();
    } catch (err) {
        console.error("❌ MySQL Connection/Query Error:", err.message);
        console.log("\nTIP: Make sure XAMPP MySQL is running and the database 'aura_health' exists.");
    }
}

testConnection();
