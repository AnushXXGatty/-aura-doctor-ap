const mysql = require('mysql2/promise');

const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: '', // Default XAMPP password
    database: 'aura_health'
};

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

async function expandData() {
    let connection;
    try {
        connection = await mysql.createConnection(dbConfig);
        console.log('Connected to MySQL.');

        // 1. Insert New Doctors
        console.log('Inserting expanded doctors list...');
        const docQuery = "INSERT INTO doctors (name, specialist, image, contact, experience, available_days, start_time, end_time) VALUES ?";
        await connection.query(docQuery, [newDoctors]);
        console.log(`Success: Added ${newDoctors.length} new doctors.`);

        // 2. Insert New Medicines
        console.log('Inserting expanded medicine catalog...');
        const medQuery = "INSERT INTO medicines (name, price, stock, description, symptoms, image, precautions) VALUES ?";
        await connection.query(medQuery, [newMedicines]);
        console.log(`Success: Added ${newMedicines.length} new medicines.`);

        console.log('Data Expansion Complete!');
    } catch (err) {
        console.error('Data Expansion Failed:', err);
    } finally {
        if (connection) await connection.end();
    }
}

expandData();
