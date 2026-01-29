const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'aura_health'
};

const predefinedUsers = ['Sahil', 'Athul', 'Anush'];
const extraDoctors = [
    { name: 'Dr. Robert Wilson', spec: 'Neurologist', image: 'https://img.freepik.com/free-photo/doctor-with-his-arms-crossed-white-background_1368-5790.jpg' },
    { name: 'Dr. Linda Taylor', spec: 'Dermatologist', image: 'https://img.freepik.com/free-photo/beautiful-young-female-doctor-looking-camera-office_1301-7807.jpg' },
    { name: 'Dr. James Anderson', spec: 'Orthopedic', image: 'https://img.freepik.com/free-photo/portrait-smiling-handsome-male-doctor-man_171337-5055.jpg' },
    { name: 'Dr. Patricia Moore', spec: 'Gynecologist', image: 'https://img.freepik.com/free-photo/female-doctor-lab-coat-white-isolated-confident-smile_343596-6666.jpg' },
    { name: 'Dr. Michael Brown', spec: 'ENT Specialist', image: 'https://img.freepik.com/free-photo/portrait-successful-mid-adult-doctor-with-crossed-arms_1262-12865.jpg' }
];

async function run() {
    console.log("🚀 Populating Requested Data...");
    const conn = await mysql.createConnection(dbConfig);
    const pass = bcrypt.hashSync('user123', 8);

    try {
        // 1. Add Users
        console.log("👤 Adding Users (Sahil, Athul, Anush)...");
        const userIds = [];
        for (const name of predefinedUsers) {
            const email = `${name.toLowerCase()}@example.com`;
            try {
                const [res] = await conn.query(
                    "INSERT INTO users (name, email, password, phone) VALUES (?, ?, ?, ?)",
                    [name, email, pass, '9876543210']
                );
                userIds.push(res.insertId);
                console.log(`   + Added ${name}`);
            } catch (e) {
                console.log(`   - ${name} already exists (skipped)`);
                // Fetch ID if exists
                const [rows] = await conn.query("SELECT id FROM users WHERE email = ?", [email]);
                if (rows.length) userIds.push(rows[0].id);
            }
        }

        // 2. Add Doctors
        console.log("👨‍⚕️ Adding Extra Doctors...");
        for (const doc of extraDoctors) {
            const [res] = await conn.query(
                "INSERT INTO doctors (name, specialist, image, contact, experience, available_days, start_time, end_time) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                [doc.name, doc.spec, doc.image, '+91 9123456780', '12 Years', 'Mon,Wed,Fri', '10:00', '17:00']
            );
            // console.log(`   + Added ${doc.name}`);
        }

        // Fetch all doctor IDs
        const [doctors] = await conn.query("SELECT id, name FROM doctors");

        // 3. Add Appointments
        console.log("📅 Adding Appointments...");
        const statuses = ['pending', 'confirmed', 'completed'];
        const types = ['General Consultation', 'Routine Checkup', 'Follow-up'];

        for (let i = 0; i < 15; i++) {
            const userId = userIds[Math.floor(Math.random() * userIds.length)] || 1;
            const doctor = doctors[Math.floor(Math.random() * doctors.length)];
            const status = statuses[Math.floor(Math.random() * statuses.length)];
            const type = types[Math.floor(Math.random() * types.length)];
            const date = new Date();
            date.setDate(date.getDate() + Math.floor(Math.random() * 10)); // Next 10 days
            const dateStr = date.toISOString().split('T')[0];

            await conn.query(
                "INSERT INTO appointments (user_id, doctor_id, doctor_name, date, time, status, type) VALUES (?, ?, ?, ?, ?, ?, ?)",
                [userId, doctor.id, doctor.name, dateStr, '11:00', status, type]
            );
        }
        console.log("   + Added 15 random appointments");

        console.log("✅ Data Population Complete!");

    } catch (err) {
        console.error("❌ Error:", err);
    } finally {
        await conn.end();
    }
}

run();
