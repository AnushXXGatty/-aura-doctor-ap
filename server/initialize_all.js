const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

async function initialize() {
    console.log('--- STARTING COMPREHENSIVE DB INITIALIZATION ---');

    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        multipleStatements: true
    });

    try {
        console.log('1. Recreating Database Schema...');
        const sqlPath = path.join(__dirname, 'full_schema.sql');
        const schema = fs.readFileSync(sqlPath, 'utf8');
        await connection.query(schema);

        // Use the database
        await connection.query('USE aura_health');

        console.log('2. Disabling Foreign Key Checks for Seeding...');
        await connection.query('SET FOREIGN_KEY_CHECKS = 0');

        console.log('3. Seeding Users...');
        const adminPass = await bcrypt.hash('admin123', 10);
        const userPass = await bcrypt.hash('user123', 10);

        await connection.query('DELETE FROM users');
        await connection.query(`INSERT INTO users (name, email, password, role, phone) VALUES 
            ('System Admin', 'admin@aura.com', ?, 'admin', '0000000000'),
            ('Test Patient', 'patient@aura.com', ?, 'patient', '9988776655')`, [adminPass, userPass]);

        console.log('3. Seeding Doctors...');
        await connection.query('DELETE FROM doctors');
        const doctors = [
            ['Dr. Sarah Smith', 'General Physician', 'https://img.freepik.com/free-photo/woman-doctor-wearing-lab-coat-with-stethoscope-isolated_1303-29791.jpg', '+91 9876543210', '10 Years', 'Mon,Tue,Wed,Thu,Fri', '09:00', '21:00', 500.00, 4.8],
            ['Dr. Rajesh Kumar', 'Cardiologist', 'https://img.freepik.com/free-photo/doctor-offering-medical-advice_23-2147796520.jpg', '+91 9876543211', '15 Years', 'Mon,Wed,Fri', '10:00', '16:00', 1000.00, 4.9],
            ['Dr. Emily Chen', 'Pediatrician', 'https://img.freepik.com/free-photo/pleased-young-female-doctor-wearing-medical-robe-stethoscope-around-neck-standing-with-closed-posture_409827-254.jpg', '+91 9876543212', '8 Years', 'Tue,Thu,Sat', '09:00', '18:00', 600.00, 4.7]
        ];
        await connection.query("INSERT INTO doctors (name, specialist, image, contact, experience, available_days, start_time, end_time, fee, rating) VALUES ?", [doctors]);

        console.log('4. Seeding Medicines...');
        await connection.query('DELETE FROM medicines');
        const meds = [
            ["Dolo 650", "Relief from fever and mild to moderate pain", 30.00, 100, "https://img.freepik.com/free-vector/realistic-medical-pill-box-mockup-white_1017-38079.jpg", "fever, headache, body ache, chills, jvara", "Fever"],
            ["Calpol 500", "Effective relief from fever and pain", 25.00, 150, "https://img.freepik.com/free-vector/white-medicine-bottle-design_1017-6401.jpg", "fever, body ache, temperature, jvara", "Fever"],
            ["Krack Cream", "Heals cracked heels and dry skin", 120.00, 50, "https://cdn-icons-png.flaticon.com/512/883/883356.png", "crack, cracked heels, dry skin, foot care", "Skin Care"],
            ["Moov Gel", "Back pain specialist cream", 165.00, 40, "https://cdn-icons-png.flaticon.com/512/822/822102.png", "/images/moov gel.jpg", "Pain Relief"],
            ["Volini Spray", "Instant pain relief spray", 280.00, 30, "https://cdn-icons-png.flaticon.com/512/3022/3022319.png", "/images/volini spray.jpg", "Pain Relief"],
            ["ORS (Sachet)", "Instant energy and hydration", 20.00, 300, "https://cdn-icons-png.flaticon.com/512/1012/1012675.png", "/images/electral.webp", "Wellness"],
            ["Betadine Ointment", "Antiseptic for minor cuts and wounds", 110.00, 60, "https://cdn-icons-png.flaticon.com/512/883/883356.png", "/images/betadine.webp", "First Aid"],
            ["Eno (Lemon)", "Relief from acidity in 6 seconds", 9.00, 200, "https://cdn-icons-png.flaticon.com/512/2864/2864350.png", "/images/eno.webp", "Digestion"],
            ["Pudin Hara", "Quick relief from stomach ache and gas", 35.00, 60, "https://cdn-icons-png.flaticon.com/512/1344/1344158.png", "/images/pudinhara.webp", "Digestion"]
        ];
        await connection.query("INSERT INTO medicines (name, description, price, stock, image, symptoms, category) VALUES ?", [meds]);

        console.log('7. Re-enabling Foreign Key Checks...');
        await connection.query('SET FOREIGN_KEY_CHECKS = 1');

        console.log('✅ ALL TABLES INITIALIZED AND SEEDED SUCCESSFULLY');

    } catch (err) {
        console.error('❌ Initialization Failed:', err);
    } finally {
        await connection.end();
        process.exit(0);
    }
}

initialize();
