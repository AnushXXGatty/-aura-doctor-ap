USE aura_health;

-- 1. Create lab_tests table (Missing in original schema)
CREATE TABLE IF NOT EXISTS lab_tests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100),
    price DECIMAL(10, 2),
    description TEXT,
    report_time VARCHAR(50)
);

-- 2. Create lab_bookings table (Failed originally due to missing FK)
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

-- 3. Populate Lab Tests
INSERT INTO lab_tests (name, category, price, description, report_time) VALUES 
('Complete Blood Count (CBC)', 'Blood Test', 450.00, 'Checks overall health and disorders', '24 Hours'),
('Thyroid Profile (Total)', 'Hormone Test', 800.00, 'T3, T4, and TSH levels check', '24 Hours'),
('Diabetes Screening (HbA1c)', 'Diabetes', 600.00, 'Average blood sugar over past 3 months', '12 Hours'),
('Lipid Profile', 'Heart Health', 750.00, 'Cholesterol and triglycerides check', '24 Hours'),
('Vitamin D Total', 'Vitamin', 1200.00, 'Bone health and immunity check', '48 Hours'),
('Liver Function Test', 'Health Check', 900.00, 'Liver enzyme levels check', '24 Hours'),
('Kidney Function Test', 'Health Check', 1000.00, 'Creatinine and Urea levels', '24 Hours');

-- 4. Populate Ayurvedic Medicines (If empty)
INSERT INTO ayurvedic_medicines (name, category, price, stock, description, benefits, image) VALUES 
('Ashwagandha Powder', 'Immunity', 250.00, 50, 'Pure organic Ashwagandha root powder', 'Reduces stress and improves energy', 'https://cdn-icons-png.flaticon.com/512/3022/3022319.png'),
('Triphala Churna', 'Digestion', 120.00, 60, 'Traditional blend of three fruits', 'Improves digestion and detoxifies', 'https://cdn-icons-png.flaticon.com/512/1032/1032989.png'),
('Chyawanprash', 'Immunity', 375.00, 100, 'Herbal jam for immunity', 'Boosts immunity and respiratory health', 'https://cdn-icons-png.flaticon.com/512/883/883356.png'),
('Brahmi Tablets', 'Brain Health', 180.00, 40, 'Memory booster supplement', 'Enhances memory and concentration', 'https://cdn-icons-png.flaticon.com/512/822/822102.png'),
('Neem Capsules', 'Skin Care', 150.00, 80, 'Blood purifier and skin care', 'Clears skin and purifies blood', 'https://cdn-icons-png.flaticon.com/512/883/883356.png');

-- 5. Ensure Feedback table exists (just in case)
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
