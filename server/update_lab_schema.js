const mysql = require('mysql2/promise');

async function updateSchema() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'aura_health'
    });

    try {
        console.log('Checking lab_bookings table schema...');

        // Check if report_url column exists
        const [columns] = await connection.execute("SHOW COLUMNS FROM lab_bookings LIKE 'report_url'");

        if (columns.length === 0) {
            console.log('Adding report_url column to lab_bookings...');
            await connection.execute("ALTER TABLE lab_bookings ADD COLUMN report_url TEXT AFTER tracking_status");
            console.log('✅ Added report_url column successfully.');
        } else {
            console.log('ℹ️ report_url column already exists.');
        }

    } catch (error) {
        console.error('Error updating schema:', error);
    } finally {
        await connection.end();
    }
}

updateSchema();
