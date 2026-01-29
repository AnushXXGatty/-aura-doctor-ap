USE aura_health;

-- 1. Seed Doctors
INSERT IGNORE INTO doctors (name, specialist, image, contact, experience, available_days, start_time, end_time) VALUES 
('Dr. Sarah Smith', 'General Physician', 'https://img.freepik.com/free-photo/woman-doctor-wearing-lab-coat-with-stethoscope-isolated_1303-29791.jpg', '+91 9876543210', '10 Years', 'Mon,Tue,Wed,Thu,Fri', '09:00', '21:00'),
('Dr. Rajesh Kumar', 'Cardiologist', 'https://img.freepik.com/free-photo/doctor-offering-medical-advice_23-2147796520.jpg', '+91 9876543211', '15 Years', 'Mon,Wed,Fri', '10:00', '16:00'),
('Dr. Emily Chen', 'Pediatrician', 'https://img.freepik.com/free-photo/pleased-young-female-doctor-wearing-medical-robe-stethoscope-around-neck-standing-with-closed-posture_409827-254.jpg', '+91 9876543212', '8 Years', 'Tue,Thu,Sat', '09:00', '18:00');

-- 2. Seed Medicines
INSERT IGNORE INTO medicines (name, price, stock, description, symptoms, image, precautions) VALUES 
('Dolo 650', 30.00, 100, 'Relief from fever and mild to moderate pain', 'fever, headache, body ache, chills, jvara, televu, thale novu', 'https://img.freepik.com/free-vector/realistic-medical-pill-box-mockup-white_1017-38079.jpg', 'Take after food. Do not exceed 4gms per day.'),
('Calpol 500', 25.00, 150, 'Effective relief from fever and pain', 'fever, body ache, temperature, jvara, novu', 'https://img.freepik.com/free-vector/white-medicine-bottle-design_1017-6401.jpg', 'Avoid if you have liver issues.'),
('Crocin Advance', 25.00, 80, 'Fast-acting fever and pain relief', 'fever, headache, flu, body ache, jvara, televu', 'https://img.freepik.com/free-vector/white-medicine-bottle-design_1017-6401.jpg', 'Fast release - do not double dose.'),
('Krack Cream', 120.00, 50, 'Heals cracked heels and dry skin', 'crack, cracked heels, dry skin, foot care, heel pain, ointment', 'https://cdn-icons-png.flaticon.com/512/883/883356.png', 'For external use only. Apply on clean skin.'),
('Moov Gel', 165.00, 40, 'Back pain specialist cream', 'back pain, muscle pain, sprain, leg pain, knee pain, shoulder pain, novu, sprains, muscle pull, ointment', 'https://cdn-icons-png.flaticon.com/512/822/822102.png', 'Wash hands after use. Avoid eyes/sensitive areas.'),
('Volini Spray', 280.00, 30, 'Instant pain relief spray', 'joint pain, injury, neck pain, leg pain, ankle pain, muscle pull, sprain, sprains, back pain, novu', 'https://cdn-icons-png.flaticon.com/512/3022/3022319.png', 'Flammable. Do not spray on open wounds.'),
('ORS (Sachet)', 20.00, 300, 'Instant energy and hydration', 'dehydration, vomiting, energy, dehydration relief, electral, bedi', 'https://cdn-icons-png.flaticon.com/512/1012/1012675.png', 'Use within 24 hours after mixing with water.'),
('Electral Powder', 22.00, 200, 'WHO based ORS for rehydration', 'dehydration, fatigue, liquid loss, dehydration support', 'https://cdn-icons-png.flaticon.com/512/1012/1012675.png', 'Monitor sugar if diabetic. Drink as prescribed.'),
('Betadine Ointment', 110.00, 60, 'Antiseptic for minor cuts and wounds', 'ointment, cut, wound, antiseptic, skin injury, ghaaya', 'https://cdn-icons-png.flaticon.com/512/883/883356.png', 'Check for iodine allergy. May stain fabric.'),
('Vicco Turmeric', 150.00, 45, 'Ayurvedic skin cream', 'ointment, skin care, pimples, turmeric cream', 'https://cdn-icons-png.flaticon.com/512/883/883356.png', 'Safe for most skin types. Natural ingredients.'),
('Saridon', 15.00, 120, 'For effective relief from headache', 'headache, migraine, sinus, televu, thale novu', 'https://cdn-icons-png.flaticon.com/512/883/883356.png', 'Avoid caffeine while taking this tablet.'),
('Eno (Lemon)', 9.00, 200, 'Relief from acidity in 6 seconds', 'acidity, gas, bloating, heart burn, indigestion, hotte novu', 'https://cdn-icons-png.flaticon.com/512/2864/2864350.png', 'Do not take more than 2 sachets in 24 hours.'),
('Digene Tablet', 20.00, 150, 'Antacid and anti-gas tablet', 'gas, acidity, stomach ache, indigestion, hotte novu', 'https://cdn-icons-png.flaticon.com/512/1032/1032989.png', 'Chew tablet thoroughly before swallowing.'),
('Pudin Hara', 35.00, 60, 'Quick relief from stomach ache and gas', 'gas, stomach pain, gas relief, hotte novu', 'https://cdn-icons-png.flaticon.com/512/1344/1344158.png', 'May cause temporary minty aftertaste.'),
('Itch Guard', 95.00, 50, 'For topical fungal infections', 'itching, rash, fungal infection, skin irritation, nage, ointment', 'https://cdn-icons-png.flaticon.com/512/883/883356.png', 'Continue use for full prescribed duration.'),
('Burnol', 75.00, 40, 'The original burn cream', 'burns, scalds, minor heat injury, skin burn, ghaaya, ointment', 'https://cdn-icons-png.flaticon.com/512/883/883356.png', 'Apply thick layer. Do not rub in.'),
('Vicks Vaporub', 145.00, 100, 'Reliable relief from cold and cough', 'cold, cough, nose block, sheeta, kasa', 'https://cdn-icons-png.flaticon.com/512/3022/3022319.png', 'Apply only on chest, neck, and back. Do not ingest.');
