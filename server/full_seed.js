const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'aura_health',
    multipleStatements: true
};

async function seed() {
    console.log("🚀 Starting Full Database Seed...");
    const connection = await mysql.createConnection(dbConfig);

    try {
        console.log("🧹 Clearing existing data...");
        // Disable FK checks to allow truncation
        await connection.query("SET FOREIGN_KEY_CHECKS = 0");
        await connection.query("TRUNCATE TABLE users");
        await connection.query("TRUNCATE TABLE doctors");
        await connection.query("TRUNCATE TABLE medicines");
        await connection.query("TRUNCATE TABLE ayurvedic_medicines");
        await connection.query("TRUNCATE TABLE lab_tests");
        await connection.query("TRUNCATE TABLE appointments");
        await connection.query("TRUNCATE TABLE orders");
        await connection.query("TRUNCATE TABLE lab_bookings");
        await connection.query("SET FOREIGN_KEY_CHECKS = 1");

        console.log("👤 Seeding Users...");
        const adminPass = bcrypt.hashSync('admin123', 8);
        const userPass = bcrypt.hashSync('user123', 8);

        // 1. Admin
        await connection.query(
            "INSERT INTO users (name, email, password, phone, role) VALUES (?, ?, ?, ?, ?)",
            ['System Admin', 'admin@aura.com', adminPass, '9999999999', 'admin']
        );

        // 2. Patient
        const [userResult] = await connection.query(
            "INSERT INTO users (name, email, password, phone, role) VALUES (?, ?, ?, ?, ?)",
            ['Alice Test', 'alice@test.com', userPass, '9876543210', 'patient']
        );
        const userId = userResult.insertId;

        console.log("👨‍⚕️ Seeding Doctors...");
        await connection.query(`
            INSERT INTO doctors (name, specialist, image, contact, experience, available_days, start_time, end_time) VALUES 
            ('Dr. Sarah Smith', 'General Physician', 'https://img.freepik.com/free-photo/woman-doctor-wearing-lab-coat-with-stethoscope-isolated_1303-29791.jpg', '+91 9876543210', '10 Years', 'Mon,Tue,Wed,Thu,Fri', '09:00', '21:00'),
            ('Dr. Rajesh Kumar', 'Cardiologist', 'https://img.freepik.com/free-photo/doctor-offering-medical-advice_23-2147796520.jpg', '+91 9876543211', '15 Years', 'Mon,Wed,Fri', '10:00', '16:00'),
            ('Dr. Emily Chen', 'Pediatrician', 'https://img.freepik.com/free-photo/pleased-young-female-doctor-wearing-medical-robe-stethoscope-around-neck-standing-with-closed-posture_409827-254.jpg', '+91 9876543212', '8 Years', 'Tue,Thu,Sat', '09:00', '18:00')
        `);

        console.log("💊 Seeding Medicines...");
        const meds = [
            ["Dolo 650", 30, 100, "Relief from fever and mild to moderate pain", "fever, headache, body ache, chills, jvara, televu, thale novu", "/images/dolo650.jpg", "Take after food. Do not exceed 4gms per day."],
            ["Calpol 500", 25, 150, "Effective relief from fever and pain", "fever, body ache, temperature, jvara, novu", "/images/calpol500.jpg", "Avoid if you have liver issues."],
            ["Crocin Advance", 25, 80, "Fast-acting fever and pain relief", "fever, headache, flu, body ache, jvara, televu", "/images/crocin 650.webp", "Fast release - do not double dose."],
            ["Krack Cream", 120, 50, "Heals cracked heels and dry skin", "crack, cracked heels, dry skin, foot care, heel pain, ointment", "/images/krackgel.jpg", "For external use only. Apply on clean skin."],
            ["Moov Gel", 165, 40, "Back pain specialist cream", "back pain, muscle pain, sprain, leg pain, knee pain, shoulder pain, novu, sprains, muscle pull, ointment", "/images/moov gel.jpg", "Wash hands after use. Avoid eyes/sensitive areas."],
            ["Volini Spray", 280, 30, "Instant pain relief spray", "joint pain, injury, neck pain, leg pain, ankle pain, muscle pull, sprain, sprains, back pain, novu", "/images/volini spray.jpg", "Flammable. Do not spray on open wounds."],
            ["ORS (Sachet)", 20, 300, "Instant energy and hydration", "dehydration, vomiting, energy, dehydration relief, electral, bedi", "/images/ors sachet.webp", "Use within 24 hours after mixing with water."],
            ["Electral Powder", 22, 200, "WHO based ORS for rehydration", "dehydration, fatigue, liquid loss, dehydration support", "/images/electral.webp", "Monitor sugar if diabetic. Drink as prescribed."],
            ["Betadine Ointment", 110, 60, "Antiseptic for minor cuts and wounds", "ointment, cut, wound, antiseptic, skin injury, ghaaya", "/images/betadine.webp", "Check for iodine allergy. May stain fabric."],
            ["Vicco Turmeric", 150, 45, "Ayurvedic skin cream", "ointment, skin care, pimples, turmeric cream", "/images/vicco.webp", "Safe for most skin types. Natural ingredients."],
            ["Saridon", 15, 120, "For effective relief from headache", "headache, migraine, sinus, televu, thale novu", "/images/saridon.webp", "Avoid caffeine while taking this tablet."],
            ["Eno (Lemon)", 9, 200, "Relief from acidity in 6 seconds", "acidity, gas, bloating, heart burn, indigestion, hotte novu", "/images/eno.webp", "Do not take more than 2 sachets in 24 hours."],
            ["Digene Tablet", 20, 150, "Antacid and anti-gas tablet", "gas, acidity, stomach ache, indigestion, hotte novu", "/images/digene.webp", "Chew tablet thoroughly before swallowing."],
            ["Pudin Hara", 35, 60, "Quick relief from stomach ache and gas", "gas, stomach pain, gas relief, hotte novu", "/images/pudinhara.webp", "May cause temporary minty aftertaste."],
            ["Itch Guard", 95, 50, "For topical fungal infections", "itching, rash, fungal infection, skin irritation, nage, ointment", "/images/itch.webp", "Continue use for full prescribed duration."],
            ["Burnol", 75, 40, "The original burn cream", "burns, scalds, minor heat injury, skin burn, ghaaya, ointment", "/images/burnol.webp", "Apply thick layer. Do not rub in."],
            ["Vicks Vaporub", 145, 100, "Reliable relief from cold and cough", "cold, cough, nose block, sheeta, kasa", "/images/vicks.webp", "Apply only on chest, neck, and back. Do not ingest."]
        ];
        await connection.query("INSERT INTO medicines (name, price, stock, description, symptoms, image, precautions) VALUES ?", [meds]);



        console.log("🧪 Seeding Lab Tests...");
        await connection.query(`
            INSERT INTO lab_tests (name, category, price, description, report_time) VALUES 
            ('Complete Blood Count (CBC)', 'Blood Test', 450.00, 'Checks overall health and disorders', '24 Hours'),
            ('Thyroid Profile (Total)', 'Hormone Test', 800.00, 'T3, T4, and TSH levels check', '24 Hours'),
            ('Diabetes Screening (HbA1c)', 'Diabetes', 600.00, 'Average blood sugar over past 3 months', '12 Hours'),
            ('Lipid Profile', 'Heart Health', 750.00, 'Cholesterol and triglycerides check', '24 Hours'),
            ('Vitamin D Total', 'Vitamin', 1200.00, 'Bone health and immunity check', '48 Hours'),
            ('Liver Function Test', 'Health Check', 900.00, 'Liver enzyme levels check', '24 Hours'),
            ('Kidney Function Test', 'Health Check', 1000.00, 'Creatinine and Urea levels', '24 Hours')
        `);

        console.log("📅 Creating Sample Data for Alice...");

        // Sample Appointment
        await connection.query(`
            INSERT INTO appointments (user_id, doctor_id, doctor_name, date, time, status, type) 
            VALUES (?, 1, 'Dr. Sarah Smith', CURDATE() + INTERVAL 1 DAY, '10:00', 'pending', 'General Consultation')
        `, [userId]);

        // Sample Order
        const sampleItems = JSON.stringify([{ id: 1, name: 'Dolo 650', price: 30, quantity: 2 }]);
        await connection.query(`
            INSERT INTO orders (user_id, total_amount, status, items, address, date) 
            VALUES (?, 60.00, 'pending', ?, '123 Main St, Bangalore', CURDATE())
        `, [userId, sampleItems]);

        console.log("✅ Database Seeded Successfully!");
        console.log("   - Admin: admin@aura.com / admin123");
        console.log("   - User: alice@test.com / user123");

    } catch (err) {
        console.error("❌ Seeding Failed:", err);
    } finally {
        await connection.end();
    }
}

seed();
