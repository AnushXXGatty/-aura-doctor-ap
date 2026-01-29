const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'aura_health',
    multipleStatements: true
};

async function masterSeed() {
    console.log("🚀 Starting Master Database Seed...");
    const connection = await mysql.createConnection(dbConfig);

    try {
        // --- PART 1: CLEAR DATA ---
        console.log("🧹 Clearing existing data...");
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

        // --- PART 2: BASE DATA (from full_seed.js) ---
        console.log("👤 Seeding Users & Base Data...");
        const adminPass = bcrypt.hashSync('admin123', 8);
        const userPass = bcrypt.hashSync('user123', 8);

        await connection.query(
            "INSERT INTO users (name, email, password, phone, role) VALUES (?, ?, ?, ?, ?)",
            ['System Admin', 'admin@aura.com', adminPass, '9999999999', 'admin']
        );

        const [userResult] = await connection.query(
            "INSERT INTO users (name, email, password, phone, role) VALUES (?, ?, ?, ?, ?)",
            ['Alice Test', 'alice@test.com', userPass, '9876543210', 'patient']
        );
        const userId = userResult.insertId;

        console.log("👨‍⚕️ Seeding Base Doctors...");
        await connection.query(`
            INSERT INTO doctors (name, specialist, image, contact, experience, available_days, start_time, end_time) VALUES 
            ('Dr. Sarah Smith', 'General Physician', 'https://img.freepik.com/free-photo/woman-doctor-wearing-lab-coat-with-stethoscope-isolated_1303-29791.jpg', '+91 9876543210', '10 Years', 'Mon,Tue,Wed,Thu,Fri', '09:00', '21:00'),
            ('Dr. Rajesh Kumar', 'Cardiologist', 'https://img.freepik.com/free-photo/doctor-offering-medical-advice_23-2147796520.jpg', '+91 9876543211', '15 Years', 'Mon,Wed,Fri', '10:00', '16:00'),
            ('Dr. Emily Chen', 'Pediatrician', 'https://img.freepik.com/free-photo/pleased-young-female-doctor-wearing-medical-robe-stethoscope-around-neck-standing-with-closed-posture_409827-254.jpg', '+91 9876543212', '8 Years', 'Tue,Thu,Sat', '09:00', '18:00')
        `);

        console.log("💊 Seeding Base Medicines...");
        const baseMeds = [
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
        await connection.query("INSERT INTO medicines (name, price, stock, description, symptoms, image, precautions) VALUES ?", [baseMeds]);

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

        // --- PART 3: PATANJALI PRODUCTS (from add_patanjali_products.js) ---
        console.log("🌿 Seeding Patanjali Products...");
        const patanjaliProducts = [
            { name: "Patanjali Chyawanprash", desc: "Traditional immunity booster with 40+ herbs", price: 280.00, stock: 100, image: "/images/ayurvedic/patanjali chyawanprash.webp", category: "Immunity", benefits: "Boosts immunity, improves digestion, enhances strength and stamina" },
            { name: "Patanjali Giloy Ghanvati", desc: "Pure Giloy extract for immunity and fever", price: 90.00, stock: 150, image: "/images/ayurvedic/Patanjali Giloy Ghanvati.webp", category: "Immunity", benefits: "Fights fever, boosts immunity, purifies blood" },
            { name: "Patanjali Ashwagandha Capsules", desc: "Stress relief and vitality booster", price: 140.00, stock: 120, image: "/images/ayurvedic/Patanjali Ashwagandha Capsules.webp", category: "Wellness", benefits: "Reduces stress, improves strength, enhances vitality" },
            { name: "Patanjali Amla Juice", desc: "Rich in Vitamin C for immunity", price: 120.00, stock: 80, image: "/images/ayurvedic/Patanjali Amla Juice.webp", category: "Immunity", benefits: "Rich in Vitamin C, improves digestion, enhances skin health" },
            { name: "Patanjali Tulsi Ghanvati", desc: "Holy basil extract for respiratory health", price: 75.00, stock: 100, image: "/images/ayurvedic/Patanjali Tulsi Ghanvati.webp", category: "Respiratory", benefits: "Relieves cold and cough, boosts immunity" },
            { name: "Patanjali Divya Churna", desc: "Herbal powder for constipation relief", price: 55.00, stock: 200, image: "/images/ayurvedic/Patanjali Divya Churna.webp", category: "Digestive", benefits: "Relieves constipation, improves digestion" },
            { name: "Patanjali Triphala Churna", desc: "Three-fruit powder for digestive health", price: 65.00, stock: 180, image: "/images/ayurvedic/Patanjali Triphala Churna.webp", category: "Digestive", benefits: "Detoxifies body, improves digestion, supports eye health" },
            { name: "Patanjali Pachak Hing Goli", desc: "Digestive tablets with asafoetida", price: 40.00, stock: 150, image: "/images/ayurvedic/Patanjali Pachak Hing Goli.webp", category: "Digestive", benefits: "Relieves gas and bloating, aids digestion" },
            { name: "Patanjali Gashar Churna", desc: "Gas relief herbal powder", price: 45.00, stock: 120, image: "/images/ayurvedic/Patanjali Gashar Churna.webp", category: "Digestive", benefits: "Relieves gas, acidity and indigestion" },
            { name: "Patanjali Sat Isabgol", desc: "Natural fiber for digestive health", price: 95.00, stock: 100, image: "/images/ayurvedic/Patanjali Sat Isabgol.webp", category: "Digestive", benefits: "Relieves constipation, maintains gut health" },
            { name: "Patanjali Peedantak Vati", desc: "Joint pain and arthritis relief", price: 160.00, stock: 90, image: "/images/ayurvedic/Patanjali Peedantak Vati.webp", category: "Pain Relief", benefits: "Relieves joint pain, reduces inflammation" },
            { name: "Patanjali Pain Relief Balm", desc: "Topical pain relief ointment", price: 45.00, stock: 200, image: "/images/ayurvedic/Patanjali Pain Relief Balm.webp", category: "Pain Relief", benefits: "Quick relief from headache, body pain" },
            { name: "Patanjali Peedantak Oil", desc: "Ayurvedic massage oil for pain", price: 195.00, stock: 80, image: "/images/ayurvedic/Patanjali Peedantak Oil.webp", category: "Pain Relief", benefits: "Relieves muscle and joint pain, improves mobility" },
            { name: "Patanjali Shilajit Capsules", desc: "For strength and stamina", price: 250.00, stock: 70, image: "/images/ayurvedic/Patanjali Shilajit Capsules.webp", category: "Wellness", benefits: "Boosts energy, improves stamina and recovery" },
            { name: "Patanjali Dant Kanti Toothpaste", desc: "Herbal toothpaste for oral care", price: 55.00, stock: 300, image: "/images/ayurvedic/Patanjali Dant Kanti Toothpaste.webp", category: "Personal Care", benefits: "Prevents cavities, freshens breath, strengthens gums" },
            { name: "Patanjali Aloe Vera Gel", desc: "Pure aloe vera for skin care", price: 85.00, stock: 150, image: "/images/ayurvedic/Patanjali Aloe Vera Gel.webp", category: "Personal Care", benefits: "Moisturizes skin, heals burns, anti-aging benefits" },
            { name: "Patanjali Kesh Kanti Shampoo", desc: "Herbal shampoo for hair care", price: 110.00, stock: 120, image: "/images/ayurvedic/atanjali Kesh Kanti Shampoo.webp", category: "Personal Care", benefits: "Reduces hair fall, promotes hair growth" },
            { name: "Patanjali Saundarya Face Wash", desc: "Natural face wash for glowing skin", price: 65.00, stock: 140, image: "/images/ayurvedic/Patanjali Saundarya Face Wash.webp", category: "Personal Care", benefits: "Deep cleansing, prevents acne, brightens skin" },
            { name: "Patanjali Anti-Wrinkle Cream", desc: "Ayurvedic anti-aging cream", price: 175.00, stock: 80, image: "/images/ayurvedic/Patanjali Anti-Wrinkle Cream.webp", category: "Personal Care", benefits: "Reduces wrinkles, firms skin, natural glow" },
            { name: "Patanjali Pure Honey", desc: "100% pure natural honey", price: 225.00, stock: 100, image: "/images/ayurvedic/Patanjali Pure Honey.webp", category: "Nutrition", benefits: "Natural sweetener, boosts immunity, energy source" },
            { name: "Patanjali Cow Ghee", desc: "Pure desi cow ghee", price: 520.00, stock: 60, image: "/images/ayurvedic/Patanjali Cow Ghee.webp", category: "Nutrition", benefits: "Good for digestion, brain health, improves immunity" },
            { name: "Patanjali Nutrela Soya Chunks", desc: "High protein vegetarian food", price: 85.00, stock: 200, image: "/images/ayurvedic/Patanjali Nutrela Soya Chunks.webp", category: "Nutrition", benefits: "High protein, low fat, muscle building" },
            { name: "Patanjali Badam Pak", desc: "Almond-based energy supplement", price: 320.00, stock: 50, image: "/images/ayurvedic/Patanjali Badam Pak.webp", category: "Nutrition", benefits: "Brain tonic, improves memory, enhances strength" },
            { name: "Patanjali Protein Powder", desc: "Herbal protein supplement", price: 450.00, stock: 40, image: "/images/ayurvedic/Patanjali Protein Powder.webp", category: "Nutrition", benefits: "Builds muscle, improves recovery, natural ingredients" },
            { name: "Patanjali Shatavar Churna", desc: "Women's health supplement", price: 120.00, stock: 90, image: "/images/ayurvedic/Patanjali Shatavar Churna.webp", category: "Women's Health", benefits: "Hormonal balance, improves lactation, women's wellness" },
            { name: "Patanjali Divya Mukta Vati", desc: "Natural support for blood pressure and heart health", price: 210.00, stock: 150, image: "/images/ayurvedic/Patanjali Divya Mukta Vati.webp", category: "Heart Health", benefits: "Manages high blood pressure, calms the mind, supports cardiac wellness" },
            { name: "Patanjali Divya Madhunashini Vati", desc: "Herbal support for diabetes management", price: 210.00, stock: 120, image: "/images/ayurvedic/Patanjali Divya Madhunashini Vati.webp", category: "Diabetes", benefits: "Helps regulate blood sugar levels, improves insulin sensitivity" },
            { name: "Patanjali Divya Medha Vati", desc: "Brain tonic for memory and concentration", price: 225.00, stock: 100, image: "/images/ayurvedic/Patanjali Divya Medha Vati.webp", category: "Cognitive Health", benefits: "Enhances memory, reduces stress and anxiety, improves focus" },
            { name: "Patanjali Divya Coronil Kit", desc: "Immunity booster and respiratory support kit", price: 545.00, stock: 50, image: "/images/ayurvedic/Patanjali Divya Coronil Kit.webp", category: "Immunity", benefits: "Includes Coronil, Shwasari and Anu Tail for complete health protection" },
            { name: "Patanjali Divya Sanjivani Vati", desc: "Traditional relief for fever and cold", price: 45.00, stock: 200, image: "/images/ayurvedic/Patanjali Divya Sanjivani Vati.webp", category: "General Health", benefits: "Effective for fever, cold, cough and respiratory infections" },
            { name: "Ashwagandha Powder", desc: "Pure organic Ashwagandha root powder", price: 250.00, stock: 50, image: "/images/ayurvedic/ashwaganda powder.webp", category: "Immunity", benefits: "Reduces stress and improves energy" },
            { name: "Brahmi Tablets", desc: "Memory booster supplement", price: 180.00, stock: 40, image: "/images/ayurvedic/brahmi tablets.jpeg", category: "Brain Health", benefits: "Enhances memory and concentration" },
            { name: "Neem Capsules", desc: "Blood purifier and skin care", price: 150.00, stock: 80, image: "/images/ayurvedic/neem capsules.jpg", category: "Skin Care", benefits: "Clears skin and purifies blood" }
        ];

        const patanjaliValues = patanjaliProducts.map(p => [p.name, p.category, p.price, p.stock, p.desc, p.benefits, p.image]);
        await connection.query("INSERT INTO ayurvedic_medicines (name, category, price, stock, description, benefits, image) VALUES ?", [patanjaliValues]);

        // --- PART 4: EXPANDED DATA (from expand_data.js) ---
        console.log("📈 Seeding Expanded Data...");
        
        // Expanded Doctors
        const newDoctors = [
            ['Dr. Anjali Rao', 'Pulmonologist', 'https://img.freepik.com/free-photo/doctor-with-stethoscope-hospital_23-2148139493.jpg', '+91 9123456780', '12 Years', 'Mon,Wed,Fri', '10:00', '17:00'],
            ['Dr. Vikram Singh', 'Gastroenterologist', 'https://img.freepik.com/free-photo/pleased-young-female-doctor-wearing-medical-robe-stethoscope-around-neck-standing-with-closed-posture_409827-254.jpg', '+91 9123456781', '14 Years', 'Tue,Thu,Sat', '09:00', '15:00'],
            ['Dr. Sameer Khan', 'Orthopedic', 'https://img.freepik.com/free-photo/portrait-hansome-young-male-doctor-man_171337-5068.jpg', '+91 9123456782', '18 Years', 'Mon,Tue,Wed,Thu,Fri', '11:00', '19:00'],
            ['Dr. Neha Sharma', 'ENT Specialist', 'https://img.freepik.com/free-photo/woman-doctor-wearing-lab-coat-with-stethoscope-isolated_1303-29791.jpg', '+91 9123456783', '9 Years', 'Mon,Wed,Sat', '08:00', '13:00'],
            ['Dr. Amit Das', 'Neurologist', 'https://img.freepik.com/free-photo/doctor-offering-medical-advice_23-2147796520.jpg', '+91 9123456784', '20 Years', 'Tue,Fri', '12:00', '18:00'],
            ['Dr. Preeti Verma', 'Psychiatrist', 'https://img.freepik.com/free-photo/female-doctor-hospital-with-stethoscope_23-2148827774.jpg', '+91 9123456785', '7 Years', 'Wed,Thu', '14:00', '20:00'],
            ['Dr. Naveen Kumar', 'Dentist', 'https://img.freepik.com/free-photo/dentist-working-with-patient-dental-clinic_23-2148827772.jpg', '+91 9123456786', '11 Years', 'Mon,Thu,Sat', '10:00', '18:00'],
            ['Dr. Sonal Jain', 'Dermatologist', 'https://img.freepik.com/free-photo/woman-doctor-smiling-modern-office_23-2148139493.jpg', '+91 9123456787', '6 Years', 'Tue,Fri,Sun', '11:00', '16:00'],
            ['Dr. Rohan Gupta', 'Dietitian', 'https://img.freepik.com/free-photo/nutritionist-doctor-working-with-patient-clinic_23-2148827773.jpg', '+91 9123456788', '5 Years', 'Mon,Wed,Fri', '09:00', '14:00'],
            ['Dr. Meera Nair', 'Physical Therapist', 'https://img.freepik.com/free-photo/physiotherapist-working-with-patient-clinic_23-2148827771.jpg', '+91 9123456789', '8 Years', 'Tue,Thu,Sat', '08:00', '16:00']
        ];
        await connection.query("INSERT INTO doctors (name, specialist, image, contact, experience, available_days, start_time, end_time) VALUES ?", [newDoctors]);

        // Expanded Medicines
        const newMedicines = [
            ["Ventolin Inhaler", 450, 50, "Relieves bronchospasm in asthma and COPD", "chest, breathing, asthma, wheezing, cough", "/images/ventolin.webp", "Rinse mouth after use. Follow inhaler technique."],
            ["Alex Syrup", 145, 100, "Cough suppressant for dry cough", "cough, dry cough, throat irritation", "/images/alex syrup.webp", "May cause drowsiness. Do not drive after dose."],
            ["Pantocid 40", 120, 200, "Reduces stomach acid for acidity and GERD", "abdomen, acidity, bloating, stomach, heartburn", "/images/pantocid.webp", "Take on empty stomach, 30 mins before breakfast."],
            ["Gelusil Liquid", 160, 80, "Instant relief from acidity and gas", "abdomen, digestion, gas, stomach pain", "/images/gelusil.webp", "Shake well before use. Do not exceed 4 doses daily."],
            ["Brufen 400", 15, 300, "NSAID for pain and inflammation relief", "knees, joint pain, leg, body ache, fever", "/images/brufen.webp", "Take after meals. Avoid if you have stomach ulcers."],
            ["Myospaz", 85, 150, "Muscle relaxant for spasms and sprains", "knees, muscle pain, sprain, joints", "/images/myospaz.webp", "Can cause dizziness. Avoid alcohol."],
            ["Otogesic", 95, 40, "Ear drops for pain and infection", "head, ear pain, ear infection", "/images/otogesic.webp", "For ear use only. Consult if eardrum is ruptured."],
            ["Clearear", 130, 30, "Wax removal and ear canal cleaning", "head, ear wax, hearing block", "/images/clearear.webp", "Do not use if ear is inflamed."],
            ["Itone", 65, 100, "Herbal eye drops for strain and redness", "head, eye strain, red eye", "/images/itone.webp", "Safe for daily use. Do not touch nozzle."],
            ["Refresh Tears", 185, 60, "Lubricating eye drops for dry eyes", "head, dry eyes, eye irritation", "/images/refresh tears.webp", "Remove contact lenses before use."]
        ];
        await connection.query("INSERT INTO medicines (name, price, stock, description, symptoms, image, precautions) VALUES ?", [newMedicines]);

        console.log("✅ Master Database Seed Completed Successfully!");
        console.log("   - Stats:");
        console.log("     - Doctors: " + (3 + newDoctors.length));
        console.log("     - Medicines: " + (baseMeds.length + newMedicines.length));
        console.log("     - Ayurvedic: " + patanjaliProducts.length);

    } catch (err) {
        console.error("❌ Seeding Failed:", err);
    } finally {
        await connection.end();
    }
}

masterSeed();
