const mysql = require('mysql2/promise');

async function check() {
    try {
        const db = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: '',
            database: 'aura_health'
        });

        const [rows] = await db.execute('SELECT * FROM lab_bookings');
        console.log('Total Booking Records:', rows.length);
        if (rows.length > 0) console.log('Sample Booking:', rows[0]);

        const [users] = await db.execute('SELECT * FROM users');
        console.log('Total Users:', users.length);

        const [tests] = await db.execute('SELECT * FROM lab_tests');
        console.log('Total Tests:', tests.length);

        // Check for orphaned records
        const [joined] = await db.execute(`
            SELECT lb.id 
            FROM lab_bookings lb 
            JOIN users u ON lb.user_id = u.id 
            JOIN lab_tests lt ON lb.test_id = lt.id
        `);
        console.log('Valid Joined Records (Visible in Admin):', joined.length);

        await db.end();
    } catch (err) {
        console.error('Database Error:', err);
    }
}

check();
