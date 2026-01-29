const mysql = require('mysql2/promise');

const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'aura_health'
};

async function check() {
    try {
        const connection = await mysql.createConnection(dbConfig);
        console.log("Connected to aura_health.");

        const [tables] = await connection.execute("SHOW TABLES");
        console.log("Tables:", tables.map(t => Object.values(t)[0]));

        const [ordersSchema] = await connection.execute("DESCRIBE orders");
        console.log("Orders Schema:", ordersSchema.map(s => `${s.Field} (${s.Type})`));

        const [appointmentsSchema] = await connection.execute("DESCRIBE appointments");
        console.log("Appointments Schema:", appointmentsSchema.map(s => `${s.Field} (${s.Type})`));

        const [orders] = await connection.execute("SELECT * FROM orders LIMIT 5");
        console.log("Orders Data:", JSON.stringify(orders, null, 2));

        const [users] = await connection.execute("SELECT id, name, role FROM users LIMIT 5");
        console.log("Users:", users);

        await connection.end();
    } catch (err) {
        console.error("Check failed:", err);
    }
}

check();
