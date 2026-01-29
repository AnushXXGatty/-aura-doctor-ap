const mysql = require('mysql2/promise');

async function checkData() {
    const db = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'aura_health'
    });

    try {
        console.log("--- Lab Bookings Columns ---");
        const [columns] = await db.execute("DESCRIBE lab_bookings");
        console.log(JSON.stringify(columns, null, 2));

        console.log("\n--- Users ---");
        const [users] = await db.execute("SELECT id, name, email FROM users");
        console.log(JSON.stringify(users, null, 2));

        console.log("\n--- Lab Tests ---");
        const [tests] = await db.execute("SELECT id, name FROM lab_tests");
        console.log(JSON.stringify(tests, null, 2));

        console.log("\n--- JOIN Query Result ---");
        const [joined] = await db.execute(`
            SELECT lb.id, u.name as patient_name, lt.name as test_name 
            FROM lab_bookings lb 
            LEFT JOIN users u ON lb.user_id = u.id 
            LEFT JOIN lab_tests lt ON lb.test_id = lt.id
        `);
        console.log(JSON.stringify(joined, null, 2));

    } catch (err) {
        console.error("Error:", err);
    } finally {
        await db.end();
    }
}

checkData();
