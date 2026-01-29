const mysql = require('mysql2');
const bcrypt = require('bcryptjs');

require('dotenv').config(); // Load environment variables

// Configuration for MySQL (Supports both Local XAMPP & Cloud Aiven)
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD !== undefined ? process.env.DB_PASSWORD : '',
    database: process.env.DB_NAME || 'aura_health',
    port: process.env.DB_PORT || 3306,
    multipleStatements: true,
    ssl: process.env.DB_HOST ? { rejectUnauthorized: false } : undefined // Enable SSL for Cloud (Aiven)
};

const connection = mysql.createConnection(dbConfig);

function initDb() {
    connection.query('CREATE DATABASE IF NOT EXISTS aura_health', (err) => {
        if (err) throw err;

        const db = mysql.createConnection(dbConfig);

        const schema = `
            SET FOREIGN_KEY_CHECKS = 0;
            DROP TABLE IF EXISTS lab_tests;
            
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                email VARCHAR(255) NOT NULL UNIQUE,
                password VARCHAR(255) NOT NULL,
                phone VARCHAR(20),
                role VARCHAR(50) DEFAULT 'patient',
                language VARCHAR(10) DEFAULT 'en',
                address TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS doctors (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                specialist VARCHAR(255) NOT NULL,
                image TEXT,
                contact VARCHAR(20),
                experience VARCHAR(50),
                available_days VARCHAR(255),
                start_time VARCHAR(10),
                end_time VARCHAR(10),
                fee DECIMAL(10, 2) DEFAULT 500.00,
                rating DECIMAL(2, 1) DEFAULT 4.5
            );

            CREATE TABLE IF NOT EXISTS medicines (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                description TEXT,
                price DECIMAL(10, 2) NOT NULL,
                stock INT DEFAULT 0,
                image TEXT,
                symptoms TEXT,
                category VARCHAR(100) DEFAULT 'General',
                precautions TEXT
            );

            CREATE TABLE IF NOT EXISTS appointments (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT,
                doctor_id INT,
                doctor_name VARCHAR(255),
                date DATE NOT NULL,
                time VARCHAR(20) NOT NULL,
                status VARCHAR(50) DEFAULT 'pending',
                type VARCHAR(50) DEFAULT 'General Consultation',
                notes TEXT,
                FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY(doctor_id) REFERENCES doctors(id) ON DELETE SET NULL
            );

            CREATE TABLE IF NOT EXISTS orders (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT,
                total_amount DECIMAL(10, 2) NOT NULL,
                status VARCHAR(50) DEFAULT 'pending',
                items JSON,
                address TEXT,
                date DATE,
                delivery_date DATE,
                delivery_time VARCHAR(20),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS messages (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT,
                content TEXT,
                type VARCHAR(50),
                \`read\` TINYINT(1) DEFAULT 0,
                timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS chat_logs (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NULL,
                user_message TEXT,
                bot_response TEXT,
                timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE SET NULL
            );
            
            CREATE TABLE IF NOT EXISTS feedback (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NULL,
                name VARCHAR(255),
                email VARCHAR(255),
                rating INT,
                message TEXT,
                timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE SET NULL
            );

            CREATE TABLE IF NOT EXISTS ayurvedic_medicines (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                description TEXT,
                price DECIMAL(10, 2) NOT NULL,
                stock INT DEFAULT 100,
                image TEXT,
                category VARCHAR(100) DEFAULT 'General',
                benefits TEXT
            );

            CREATE TABLE IF NOT EXISTS lab_tests (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                description TEXT,
                price DECIMAL(10, 2) NOT NULL,
                category VARCHAR(100),
                sample_type VARCHAR(100),
                report_time VARCHAR(100),
                preparation_required VARCHAR(255) DEFAULT 'No fasting required'
            );

            CREATE TABLE IF NOT EXISTS lab_bookings (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT,
                test_id INT,
                booking_date DATE,
                time_slot VARCHAR(50),
                address TEXT,
                contact VARCHAR(50),
                phlebotomist_name VARCHAR(255),
                tracking_status VARCHAR(255) DEFAULT 'Booking Confirmed',
                phlebotomist_location VARCHAR(255),
                report_url TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE SET NULL,
                FOREIGN KEY(test_id) REFERENCES lab_tests(id) ON DELETE SET NULL
            );
            CREATE TABLE IF NOT EXISTS support_messages (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT,
                order_id INT NULL,
                lab_booking_id INT NULL,
                sender_role ENUM('user', 'admin') NOT NULL,
                message TEXT NOT NULL,
                is_read TINYINT(1) DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
            );
            SET FOREIGN_KEY_CHECKS = 1;
        `;

        db.query(schema, (err) => {
            if (err) {
                console.error('Error creating tables:', err);
                return;
            }

            // Explicitly ensure 'status' columns exist to support the new cancellation feature
            // We do this by trying to add them and ignoring errors if they already exist
            // This is safer than IF NOT EXISTS on older MariaDB/MySQL versions
            db.query("ALTER TABLE orders ADD COLUMN status VARCHAR(50) DEFAULT 'pending' AFTER total_amount", (err) => {
                // Ignore error if column already exists
            });
            db.query("ALTER TABLE appointments ADD COLUMN status VARCHAR(50) DEFAULT 'pending' AFTER time", (err) => {
                // Ignore error if column already exists
            });

            console.log('MySQL Database Structure Verified.');

            // Seed Admin
            db.query("SELECT * FROM users WHERE email = 'admin@aura.com'", (err, rows) => {
                if (err) return;
                if (!rows || rows.length === 0) {
                    const password = bcrypt.hashSync('admin123', 8);
                    db.query("INSERT INTO users (name, email, password, phone, role) VALUES (?, ?, ?, ?, ?)",
                        ['System Admin', 'admin@aura.com', password, '0000000000', 'admin']);
                }
            });

            // Seed Medicines
            db.query("SELECT count(*) as count FROM medicines", (err, rows) => {
                if (rows[0].count === 0) {
                    const meds = [
                        ["Dolo 650", 30, 100, "Relief from fever and mild to moderate pain", "fever, headache, body ache, chills, jvara, televu, thale novu", "/images/dolo650.jpg", "Take after food. Do not exceed 4gms per day."],
                        ["Calpol 500", 25, 150, "Effective relief from fever and pain", "fever, body ache, temperature, jvara, novu", "/images/calpol500.jpg", "Avoid if you have liver issues."],
                        ["Crocin Advance", 25, 80, "Fast-acting fever and pain relief", "fever, headache, flu, body ache, jvara, televu", "/images/crocinadvnce.jpg", "Fast release - do not double dose."],
                        ["Krack Cream", 120, 50, "Heals cracked heels and dry skin", "crack, cracked heels, dry skin, foot care, heel pain, ointment", "/images/krackgel.jpg", "For external use only. Apply on clean skin."],
                        ["Moov Gel", 165, 40, "Back pain specialist cream", "back pain, muscle pain, sprain, leg pain, knee pain, shoulder pain, novu, sprains, muscle pull, ointment", "/images/moov gel.jpg", "Wash hands after use. Avoid eyes/sensitive areas."],
                        ["Volini Spray", 280, 30, "Instant pain relief spray", "joint pain, injury, neck pain, leg pain, ankle pain, muscle pull, sprain, sprains, back pain, novu", "/images/volini spray.jpg", "Flammable. Do not spray on open wounds."],
                        ["ORS (Sachet)", 20, 300, "Instant energy and hydration", "dehydration, vomiting, energy, dehydration relief, electral, bedi", "/images/electral.webp", "Use within 24 hours after mixing with water."],
                        ["Electral Powder", 22, 200, "WHO based ORS for rehydration", "dehydration, fatigue, liquid loss, dehydration support", "/images/electral.webp", "Monitor sugar if diabetic. Drink as prescribed."],
                        ["Betadine Ointment", 110, 60, "Antiseptic for minor cuts and wounds", "ointment, cut, wound, antiseptic, skin injury, ghaaya", "/images/betadine.webp", "Check for iodine allergy. May stain fabric."],
                        ["Vicco Turmeric", 150, 45, "Ayurvedic skin cream", "ointment, skin care, pimples, turmeric cream", "/images/vicco.webp", "Safe for most skin types. Natural ingredients."],
                        ["Saridon", 15, 120, "For effective relief from headache", "headache, migraine, sinus, televu, thale novu", "/images/saridon.webp", "Avoid caffeine while taking this tablet."],
                        ["Eno (Lemon)", 9, 200, "Relief from acidity in 6 seconds", "acidity, gas, bloating, heart burn, indigestion, hotte novu", "/images/eno.webp", "Do not take more than 2 sachets in 24 hours."],
                        ["Digene Tablet", 20, 150, "Antacid and anti-gas tablet", "gas, acidity, stomach ache, indigestion, hotte novu", "/images/digene.webp", "Chew tablet thoroughly before swallowing."],
                        ["Pudin Hara", 35, 60, "Quick relief from stomach ache and gas", "gas, stomach pain, gas relief, hotte novu", "/images/pudinhara.webp", "May cause temporary minty aftertaste."],
                        ["Itch Guard", 95, 50, "For topical fungal infections", "itching, rash, fungal infection, skin irritation, nage, ointment", "/images/itch.webp", "Continue use for full prescribed duration."],
                        ["Burnol", 75, 40, "The original burn cream", "burns, scalds, minor heat injury, skin burn, ghaaya, ointment", "/images/burnol.webp", "Apply thick layer. Do not rub in."],
                        ["Vicks Vaporub", 145, 100, "Reliable relief from cold and cough", "cold, cough, nose block, sheeta, kasa", "/images/vicks.webp", "Apply only on chest, neck, and back. Do not ingest."],
                        ["Vaso-Mig 10mg", 120, 50, "Specific relief from migraine attacks", "headache, migraine, severe headache, thale novu", "https://cdn-icons-png.flaticon.com/512/883/883356.png", "Avoid if you have heart conditions."],
                        ["Disprin", 15, 200, "Soluble aspirin for quick headache relief", "headache, fever, pain, thale novu", "https://cdn-icons-png.flaticon.com/512/883/883356.png", "Not for children under 16."],
                        ["Paracetamol 500mg", 20, 300, "Standard fever and pain reliever", "fever, pain, chills, jvara", "https://cdn-icons-png.flaticon.com/512/883/883356.png", "Maximum 4g per 24 hours."],
                        ["Benadryl Syrup", 115, 80, "Cough suppressant for dry cough", "cough, chest, cold, throat irritation, kasa", "https://cdn-icons-png.flaticon.com/512/3022/3022319.png", "May cause drowsiness. Do not drive."],
                        ["Ascoril LS", 130, 45, "Expectorant for wet cough and chest congestion", "cough, chest, breathing, wet cough, cold", "https://cdn-icons-png.flaticon.com/512/3022/3022319.png", "Consult doctor if heart rate increases."],
                        ["Grilinctus-L", 140, 60, "Advanced cough and allergy relief syrup", "cough, chest, cold, congestion, sneezing", "https://cdn-icons-png.flaticon.com/512/3022/3022319.png", "Strictly follow the prescribed dosage."],
                        ["Strepsils Lemon", 40, 150, "Soothing lozenges for sore throat", "cough, chest, cold, throat pain, sore throat", "https://cdn-icons-png.flaticon.com/512/880/880621.png", "Maximum 8 lozenges in 24 hours."],
                        ["Zantac 150mg", 85, 100, "Reduces stomach acid and treats heartburn", "stomach, acidity, digestion, heartburn, hotte novu", "https://cdn-icons-png.flaticon.com/512/1032/1032989.png", "Take 30-60 mins before trigger foods."],
                        ["Gelusil Liquid", 155, 40, "Antacid gel for quick relief from gas/acidity", "stomach, acidity, gas, digestion, indigestion", "https://cdn-icons-png.flaticon.com/512/1032/1032989.png", "Shake well before using."],
                        ["Meftal Spas", 45, 120, "Antispasmodic for stomach cramps and pain", "stomach, pain, cramps, period pain, hotte novu", "https://cdn-icons-png.flaticon.com/512/883/883356.png", "Do not take on an empty stomach."],
                        ["Cremaffin", 210, 30, "Laxative for smooth bowel movement", "stomach, digestion, constipation, hard stool", "https://cdn-icons-png.flaticon.com/512/1032/1032989.png", "Best taken at bedtime with water."],
                        ["Iodex Ultragel", 185, 55, "Fast acting pain relief for joints", "knee pain, joint, sprain, leg pain, novu", "/images/krackgel.jpg", "For external application only."],
                        ["Amrutanjan Strong", 45, 90, "The legendary yellow balm for all pains", "knee pain, joint, sprain, headache, thale novu", "https://cdn-icons-png.flaticon.com/512/822/822102.png", "Store in a cool dry place."],
                        ["Fastum Gel", 240, 25, "Topical NSAID for inflammation and pain", "knee pain, joint, sprain, inflammation, leg", "https://cdn-icons-png.flaticon.com/512/822/822102.png", "Avoid exposure to direct sunlight on applied area."],
                        ["Calcium D3 Max", 350, 40, "Supplements for bone and joint health", "knee pain, joint, bone, strength, leg", "https://cdn-icons-png.flaticon.com/512/883/883356.png", "Usually taken once daily or as prescribed."],
                        ["Nitroglycerin (Angispan)", 180, 50, "Used for prevention of chest pain (angina)", "chest, heart, heart attack, chest pain, breathing", "https://cdn-icons-png.flaticon.com/512/883/883356.png", "Place under tongue if specified. Do not chew."],
                        ["Aspirin (Ecosprin 75)", 10, 500, "Blood thinner for heart attack prevention", "heart, chest, heart attack, clotting, breathing", "https://cdn-icons-png.flaticon.com/512/883/883356.png", "Follow doctor's advice on daily intake."]
                    ];
                    db.query("INSERT INTO medicines (name, price, stock, description, symptoms, image, precautions) VALUES ?", [meds], (err) => {
                        if (err) console.error('Error seeding medicines:', err);
                        else console.log("Successfully seeded Indian Medicine Catalog with Precautions in MySQL");
                    });
                }
            });

            // Seed Doctors
            db.query("SELECT count(*) as count FROM doctors", (err, rows) => {
                if (rows && rows[0].count === 0) {
                    const docs = [
                        ['Dr. Sarah Smith', 'General Physician', 'https://img.freepik.com/free-photo/woman-doctor-wearing-lab-coat-with-stethoscope-isolated_1303-29791.jpg', '+91 9876543210', '10 Years', 'Mon,Tue,Wed,Thu,Fri', '09:00', '21:00'],
                        ['Dr. Rajesh Kumar', 'Cardiologist', 'https://img.freepik.com/free-photo/doctor-offering-medical-advice_23-2147796520.jpg', '+91 9876543211', '15 Years', 'Mon,Wed,Fri', '10:00', '16:00'],
                        ['Dr. Emily Chen', 'Pediatrician', 'https://img.freepik.com/free-photo/pleased-young-female-doctor-wearing-medical-robe-stethoscope-around-neck-standing-with-closed-posture_409827-254.jpg', '+91 9876543212', '8 Years', 'Tue,Thu,Sat', '09:00', '18:00'],
                        ['Dr. Aryan Malhotra', 'Neurologist', 'https://img.freepik.com/free-photo/handsome-young-doctor-white-coat-with-stethoscope_23-2148739021.jpg', '+91 9998887771', '12 Years', 'Mon,Wed,Fri', '10:00', '18:00'],
                        ['Dr. Sneha Kapoor', 'Psychiatrist', 'https://img.freepik.com/free-photo/female-doctor-hospital_23-2148827841.jpg', '+91 9998887772', '10 Years', 'Tue,Thu,Sat', '11:00', '19:00'],
                        ['Dr. Vikram Rathore', 'Dentist', 'https://img.freepik.com/free-photo/doctor-presenting-something-empty-palm_144627-6064.jpg', '+91 9998887773', '8 Years', 'Mon,Tue,Wed,Thu,Fri', '09:00', '17:00'],
                        ['Dr. Ananya Iyer', 'ENT Specialist', 'https://img.freepik.com/free-photo/portrait-successful-mid-adult-doctor-with-stethoscope_1262-12439.jpg', '+91 9998887774', '15 Years', 'Wed,Thu,Sun', '14:00', '20:00'],
                        ['Dr. Sanjay Gupta', 'Cardiologist', 'https://img.freepik.com/free-photo/doctor-with-stethoscope-hands_23-2147823290.jpg', '+91 9998887775', '20 Years', 'Mon,Tue,Wed', '08:00', '14:00'],
                        ['Dr. Meera Rao', 'Pulmonologist', 'https://img.freepik.com/free-photo/asian-female-doctor-looking-camera_23-2148827827.jpg', '+91 9998887776', '14 Years', 'Mon,Fri,Sat', '10:00', '21:00'],
                        ['Dr. Karan Singh', 'Pulmonologist', 'https://img.freepik.com/free-photo/doctor-showing-empty-palm_23-2147823306.jpg', '+91 9998887777', '9 Years', 'Tue,Thu,Fri', '09:00', '15:00'],
                        ['Dr. Amit Shah', 'Gastroenterologist', 'https://img.freepik.com/free-photo/portrait-of-doctor-standing-in-front-of-white-background_23-2148239021.jpg', '+91 9998887778', '18 Years', 'Mon,Wed,Fri', '10:30', '17:30'],
                        ['Dr. Preeti Verma', 'Gastroenterologist', 'https://img.freepik.com/free-photo/young-female-doctor-isolated-on-white_23-2148827834.jpg', '+91 9998887779', '11 Years', 'Tue,Thu,Sat', '12:00', '20:00'],
                        ['Dr. Rohan Joshi', 'Dietitian', 'https://img.freepik.com/free-photo/handsome-young-doctor_23-2148739023.jpg', '+91 9998887780', '6 Years', 'Mon,Tue,Wed,Thu,Fri', '09:00', '16:00'],
                        ['Dr. Kavita Reddy', 'Dietitian', 'https://img.freepik.com/free-photo/female-doctor-with-stethoscope_23-2148827845.jpg', '+91 9998887781', '7 Years', 'Mon,Wed,Sun', '10:00', '15:00'],
                        ['Dr. Suresh Prabhu', 'Orthopedic', 'https://img.freepik.com/free-photo/doctor-with-crossed-arms_23-2147823280.jpg', '+91 9998887782', '25 Years', 'Mon,Tue,Thu,Fri', '11:00', '19:00'],
                        ['Dr. Neha Sharma', 'Orthopedic', 'https://img.freepik.com/free-photo/doctor-working-hospital_23-2148827834.jpg', '+91 9998887783', '12 Years', 'Tue,Wed,Sat', '09:00', '18:00'],
                        ['Dr. Rahul Deshmukh', 'Physical Therapist', 'https://img.freepik.com/free-photo/doctor-with-white-coat_23-2147823285.jpg', '+91 9998887784', '8 Years', 'Mon,Wed,Fri,Sun', '08:00', '16:00'],
                        ['Dr. Shalini Mittal', 'Physical Therapist', 'https://img.freepik.com/free-photo/female-doctor-with-stethoscope-isolated_23-2148827840.jpg', '+91 9998887785', '10 Years', 'Tue,Thu,Sat', '10:00', '19:00']
                    ];
                    db.query("INSERT INTO doctors (name, specialist, image, contact, experience, available_days, start_time, end_time) VALUES ?", [docs], (err) => {
                        if (err) console.error('Error seeding doctors:', err);
                    });
                }
            });

            // Seed Lab Tests (New Feature)
            db.query("SELECT count(*) as count FROM lab_tests", (err, rows) => {
                // Force re-seeding to apply the 3-tests-per-category rule
                if (true) {
                    const tests = [
                        // Blood Studies
                        ['Complete Blood Count (CBC)', 'Checks overall health and detects disorders like anemia and infection.', 450, 'Blood Studies', 'Blood Sample', '12-24 Hours', 'No fasting required'],
                        ['Erythrocyte Sedimentation Rate (ESR)', 'Detects inflammation in the body.', 150, 'Blood Studies', 'Blood Sample', '4 Hours', 'No fasting required'],
                        ['Hemoglobin Test', 'Measures amount of hemoglobin in blood.', 150, 'Blood Studies', 'Blood Sample', '2 Hours', 'No fasting required'],
                        ['Blood Glucose Fasting', 'Measures blood sugar level after an overnight fast.', 100, 'Blood Studies', 'Blood Sample', '4 Hours', '8-10 hours fasting required'],

                        // Health Checkups
                        ['Thyroid Profile (Total)', 'Measures T3, T4, and TSH levels to check thyroid function.', 600, 'Health Checkups', 'Blood Sample', '24 Hours', 'Fasting preferred'],
                        ['Lipid Profile', 'Measures cholesterol and triglycerides to assess heart health.', 700, 'Health Checkups', 'Blood Sample', '24 Hours', '10-12 hours fasting required'],
                        ['Full Body Checkup (Basic)', 'Includes CBC, Lipid, Thyroid, and Urine routine.', 1500, 'Health Checkups', 'Blood & Urine', '24-48 Hours', '10-12 hours fasting required'],
                        ['Kidney Function Test (KFT)', 'Evaluates kidney filtration and waste removal.', 800, 'Health Checkups', 'Blood & Urine', '24 Hours', 'No fasting required'],

                        // Cardiac Risk
                        ['Cardiac Risk Profile (Mini)', 'Essential markers for heart health evaluation.', 1800, 'Cardiac Risk', 'Blood Sample', '24 Hours', 'Fasting required'],
                        ['Hs-CRP', 'High-sensitivity C-reactive protein test to assess heart risk.', 850, 'Cardiac Risk', 'Blood Sample', '24 Hours', 'No fasting required'],
                        ['Lipoprotein (a)', 'Genetic heart risk marker.', 1200, 'Cardiac Risk', 'Blood Sample', '24 Hours', 'No fasting required'],
                        ['Homocysteine Test', 'Checks for increased risk of heart disease and stroke.', 1100, 'Cardiac Risk', 'Blood Sample', '24 Hours', 'Fasting required'],

                        // Hormonal Profile
                        ['PCOS Profile', 'Screening for Polycystic Ovary Syndrome.', 2500, 'Hormonal Profile', 'Blood Sample', '48 Hours', 'Cycle day specific'],
                        ['Testosterone Total', 'Measures total male hormone levels.', 800, 'Hormonal Profile', 'Blood Sample', '24 Hours', 'Morning sample preferred'],
                        ['Prolactin Test', 'Checks pituitary gland function.', 650, 'Hormonal Profile', 'Blood Sample', '24 Hours', 'Morning sample preferred'],
                        ['TSH (Ultra-sensitive)', 'Highly accurate thyroid stimulating hormone test.', 400, 'Hormonal Profile', 'Blood Sample', '12 Hours', 'No fasting required'],

                        // Vitamins & Nutrition
                        ['Vitamin D Total', 'Checks for Vitamin D deficiency related to bone health.', 1200, 'Vitamins & Nutrition', 'Blood Sample', '24-48 Hours', 'No fasting required'],
                        ['Vitamin B12', 'Essential for nerve function and red blood cell formation.', 900, 'Vitamins & Nutrition', 'Blood Sample', '24 Hours', 'No fasting required'],
                        ['Iron Studies', 'Check iron levels, ferritin, and TIBC.', 750, 'Vitamins & Nutrition', 'Blood Sample', '24 Hours', 'Fasting preferred'],
                        ['Vitamin C Test', 'Measures ascorbic acid levels in blood.', 1100, 'Vitamins & Nutrition', 'Blood Sample', '24 Hours', 'No fasting required'],

                        // Infection Screening
                        ['Dengue Antigen NS1', 'Early detection of dengue virus.', 900, 'Infection Screening', 'Blood Sample', '6-12 Hours', 'No fasting required'],
                        ['Malaria Parasite (MP)', 'Detects presence of malaria parasites.', 250, 'Infection Screening', 'Blood Sample', '4-6 Hours', 'No fasting required'],
                        ['COVID Antibody IgG', 'Checks for previous COVID exposure or vaccination response.', 1200, 'Infection Screening', 'Blood Sample', '24 Hours', 'No fasting required'],
                        ['Typhoid (Widal)', 'Tests for typhoid fever.', 200, 'Infection Screening', 'Blood Sample', '12 Hours', 'No fasting required']
                    ];

                    db.query("DELETE FROM lab_tests", (err) => {
                        if (err) {
                            console.error('Error clearing lab_tests table:', err);
                            return;
                        }
                        db.query("INSERT INTO lab_tests (name, description, price, category, sample_type, report_time, preparation_required) VALUES ?", [tests], (err) => {
                            if (err) console.error('Error seeding lab tests:', err);
                            else console.log("Successfully seeded Expanded Lab Tests Catalog (4 per section).");
                        });
                    });
                }
            });
        });
    });
}

initDb();

// Export a pool for easier use in server.js
const pool = mysql.createPool(dbConfig);
module.exports = pool.promise();

