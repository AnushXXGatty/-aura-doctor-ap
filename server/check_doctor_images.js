const mysql = require('mysql2/promise');
const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'aura_health'
};

async function checkDoctors() {
    try {
        const connection = await mysql.createConnection(dbConfig);
        console.log("Connected to database.");

        const [rows] = await connection.execute("SELECT id, name, specialist, image FROM doctors");
        console.table(rows);

        await connection.end();
    } catch (error) {
        console.error("Error:", error);
    }
}

checkDoctors();
