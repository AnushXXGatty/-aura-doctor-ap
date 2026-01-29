const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./healthcare.db');

const doctors = [
    {
        name: 'Dr. Sarah Smith',
        specialist: 'General Physician',
        image: 'https://img.freepik.com/free-photo/woman-doctor-wearing-lab-coat-with-stethoscope-isolated_1303-29791.jpg',
        contact: '+91 9876543210',
        experience: '10 Years',
        available_days: 'Mon,Tue,Wed,Thu,Fri',
        start_time: '09:00',
        end_time: '21:00'
    },
    {
        name: 'Dr. Rajesh Kumar',
        specialist: 'Cardiologist',
        image: 'https://img.freepik.com/free-photo/doctor-offering-medical-advice_23-2147796520.jpg',
        contact: '+91 9876543211',
        experience: '15 Years',
        available_days: 'Mon,Wed,Fri',
        start_time: '10:00',
        end_time: '16:00'
    },
    {
        name: 'Dr. Emily Chen',
        specialist: 'Pediatrician',
        image: 'https://img.freepik.com/free-photo/pleased-young-female-doctor-wearing-medical-robe-stethoscope-around-neck-standing-with-closed-posture_409827-254.jpg',
        contact: '+91 9876543212',
        experience: '8 Years',
        available_days: 'Tue,Thu,Sat',
        start_time: '09:00',
        end_time: '18:00'
    },
    {
        name: 'Dr. Arjun Mehta',
        specialist: 'Neurologist',
        image: 'https://img.freepik.com/free-photo/portrait-hansome-young-male-doctor-man_171337-5068.jpg',
        contact: '+91 9876543300',
        experience: '12 Years',
        available_days: 'Mon,Thu',
        start_time: '11:00',
        end_time: '15:00'
    }
];

db.serialize(() => {
    // Create table if not exists
    db.run(`CREATE TABLE IF NOT EXISTS doctors (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        specialist TEXT,
        image TEXT,
        contact TEXT,
        experience TEXT,
        available_days TEXT,
        start_time TEXT,
        end_time TEXT
    )`);

    // Insert Doctors
    const stmt = db.prepare("INSERT INTO doctors (name, specialist, image, contact, experience, available_days, start_time, end_time) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");

    doctors.forEach(doc => {
        stmt.run(doc.name, doc.specialist, doc.image, doc.contact, doc.experience, doc.available_days, doc.start_time, doc.end_time);
    });

    stmt.finalize();

    console.log("Seeding Complete: Doctors Added.");
});

db.close();
