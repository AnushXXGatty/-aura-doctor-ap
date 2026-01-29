-- Seeding Medicines for Interactive Anatomy
INSERT INTO medicines (name, price, stock, description, symptoms, image, precautions) VALUES
-- Head (Headache, Fever, Migraine)
('Vaso-Mig 10mg', 120, 50, 'Specific relief from migraine attacks', 'headache, migraine, severe headache, thale novu', 'https://cdn-icons-png.flaticon.com/512/883/883356.png', 'Avoid if you have heart conditions.'),
('Disprin', 15, 200, 'Soluble aspirin for quick headache relief', 'headache, fever, pain, thale novu', 'https://cdn-icons-png.flaticon.com/512/883/883356.png', 'Not for children under 16.'),
('Paracetamol 500mg', 20, 300, 'Standard fever and pain reliever', 'fever, pain, chills, jvara', 'https://cdn-icons-png.flaticon.com/512/883/883356.png', 'Maximum 4g per 24 hours.'),

-- Chest (Cough, Cold, Breathing, Chest)
('Benadryl Syrup', 115, 80, 'Cough suppressant for dry cough', 'cough, chest, cold, throat irritation, kasa', 'https://cdn-icons-png.flaticon.com/512/3022/3022319.png', 'May cause drowsiness. Do not drive.'),
('Ascoril LS', 130, 45, 'Expectorant for wet cough and chest congestion', 'cough, chest, breathing, wet cough, cold', 'https://cdn-icons-png.flaticon.com/512/3022/3022319.png', 'Consult doctor if heart rate increases.'),
('Grilinctus-L', 140, 60, 'Advanced cough and allergy relief syrup', 'cough, chest, cold, congestion, sneezing', 'https://cdn-icons-png.flaticon.com/512/3022/3022319.png', 'Strictly follow the prescribed dosage.'),
('Strepsils Lemon', 40, 150, 'Soothing lozenges for sore throat', 'cough, chest, cold, throat pain, sore throat', 'https://cdn-icons-png.flaticon.com/512/880/880621.png', 'Maximum 8 lozenges in 24 hours.'),

-- Abdomen (Stomach, Digestion, Acidity)
('Zantac 150mg', 85, 100, 'Reduces stomach acid and treats heartburn', 'stomach, acidity, digestion, heartburn, hotte novu', 'https://cdn-icons-png.flaticon.com/512/1032/1032989.png', 'Take 30-60 mins before trigger foods.'),
('Gelusil Liquid', 155, 40, 'Antacid gel for quick relief from gas/acidity', 'stomach, acidity, gas, digestion, indigestion', 'https://cdn-icons-png.flaticon.com/512/1032/1032989.png', 'Shake well before using.'),
('Meftal Spas', 45, 120, 'Antispasmodic for stomach cramps and pain', 'stomach, pain, cramps, period pain, hotte novu', 'https://cdn-icons-png.flaticon.com/512/883/883356.png', 'Do not take on an empty stomach.'),
('Cremaffin', 210, 30, 'Laxative for smooth bowel movement', 'stomach, digestion, constipation, hard stool', 'https://cdn-icons-png.flaticon.com/512/1032/1032989.png', 'Best taken at bedtime with water.'),

-- Knees (Knee pain, Joint, Sprain, Leg)
('Iodex Ultragel', 185, 55, 'Fast acting pain relief for joints', 'knee pain, joint, sprain, leg pain, novu', 'https://cdn-icons-png.flaticon.com/512/822/822102.png', 'For external application only.'),
('Amrutanjan Strong', 45, 90, 'The legendary yellow balm for all pains', 'knee pain, joint, sprain, headache, thale novu', 'https://cdn-icons-png.flaticon.com/512/822/822102.png', 'Store in a cool dry place.'),
('Fastum Gel', 240, 25, 'Topical NSAID for inflammation and pain', 'knee pain, joint, sprain, inflammation, leg', 'https://cdn-icons-png.flaticon.com/512/822/822102.png', 'Avoid exposure to direct sunlight on applied area.'),
('Calcium D3 Max', 350, 40, 'Supplements for bone and joint health', 'knee pain, joint, bone, strength, leg', 'https://cdn-icons-png.flaticon.com/512/883/883356.png', 'Usually taken once daily or as prescribed.');

-- Seeding Doctors for Interactive Anatomy
INSERT INTO doctors (name, specialist, image, contact, experience, available_days, start_time, end_time) VALUES
-- Head
('Dr. Aryan Malhotra', 'Neurologist', 'https://img.freepik.com/free-photo/handsome-young-doctor-white-coat-with-stethoscope_23-2148739021.jpg', '+91 9998887771', '12 Years', 'Mon,Wed,Fri', '10:00', '18:00'),
('Dr. Sneha Kapoor', 'Psychiatrist', 'https://img.freepik.com/free-photo/female-doctor-hospital_23-2148827841.jpg', '+91 9998887772', '10 Years', 'Tue,Thu,Sat', '11:00', '19:00'),
('Dr. Vikram Rathore', 'Dentist', 'https://img.freepik.com/free-photo/doctor-presenting-something-empty-palm_144627-6064.jpg', '+91 9998887773', '8 Years', 'Mon,Tue,Wed,Thu,Fri', '09:00', '17:00'),
('Dr. Ananya Iyer', 'ENT Specialist', 'https://img.freepik.com/free-photo/portrait-successful-mid-adult-doctor-with-stethoscope_1262-12439.jpg', '+91 9998887774', '15 Years', 'Wed,Thu,Sun', '14:00', '20:00'),

-- Chest
('Dr. Sanjay Gupta', 'Cardiologist', 'https://img.freepik.com/free-photo/doctor-with-stethoscope-hands_23-2147823290.jpg', '+91 9998887775', '20 Years', 'Mon,Tue,Wed', '08:00', '14:00'),
('Dr. Meera Rao', 'Pulmonologist', 'https://img.freepik.com/free-photo/asian-female-doctor-looking-camera_23-2148827827.jpg', '+91 9998887776', '14 Years', 'Mon,Fri,Sat', '10:00', '21:00'),
('Dr. Karan Singh', 'Pulmonologist', 'https://img.freepik.com/free-photo/doctor-showing-empty-palm_23-2147823306.jpg', '+91 9998887777', '9 Years', 'Tue,Thu,Fri', '09:00', '15:00'),

-- Abdomen
('Dr. Amit Shah', 'Gastroenterologist', 'https://img.freepik.com/free-photo/portrait-of-doctor-standing-in-front-of-white-background_23-2148239021.jpg', '+91 9998887778', '18 Years', 'Mon,Wed,Fri', '10:30', '17:30'),
('Dr. Preeti Verma', 'Gastroenterologist', 'https://img.freepik.com/free-photo/young-female-doctor-isolated-on-white_23-2148827834.jpg', '+91 9998887779', '11 Years', 'Tue,Thu,Sat', '12:00', '20:00'),
('Dr. Rohan Joshi', 'Dietitian', 'https://img.freepik.com/free-photo/handsome-young-doctor_23-2148739023.jpg', '+91 9998887780', '6 Years', 'Mon,Tue,Wed,Thu,Fri', '09:00', '16:00'),
('Dr. Kavita Reddy', 'Dietitian', 'https://img.freepik.com/free-photo/female-doctor-with-stethoscope_23-2148827845.jpg', '+91 9998887781', '7 Years', 'Mon,Wed,Sun', '10:00', '15:00'),

-- Knees
('Dr. Suresh Prabhu', 'Orthopedic', 'https://img.freepik.com/free-photo/doctor-with-crossed-arms_23-2147823280.jpg', '+91 9998887782', '25 Years', 'Mon,Tue,Thu,Fri', '11:00', '19:00'),
('Dr. Neha Sharma', 'Orthopedic', 'https://img.freepik.com/free-photo/doctor-working-hospital_23-2148827834.jpg', '+91 9998887783', '12 Years', 'Tue,Wed,Sat', '09:00', '18:00'),
('Dr. Rahul Deshmukh', 'Physical Therapist', 'https://img.freepik.com/free-photo/doctor-with-white-coat_23-2147823285.jpg', '+91 9998887784', '8 Years', 'Mon,Wed,Fri,Sun', '08:00', '16:00'),
('Dr. Shalini Mittal', 'Physical Therapist', 'https://img.freepik.com/free-photo/female-doctor-with-stethoscope-isolated_23-2148827840.jpg', '+91 9998887785', '10 Years', 'Tue,Thu,Sat', '10:00', '19:00');
