const mysql = require('mysql2/promise');

async function createLabTestsTables() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'aura_health'
    });

    try {
        console.log('Creating lab_tests table...');
        await connection.execute(`
            CREATE TABLE IF NOT EXISTS lab_tests (
                id INT PRIMARY KEY AUTO_INCREMENT,
                name VARCHAR(255) NOT NULL,
                category VARCHAR(100),
                description TEXT,
                price DECIMAL(10,2),
                preparation_required TEXT,
                sample_type VARCHAR(100),
                report_time VARCHAR(50),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log('✓ lab_tests table created');

        console.log('Creating lab_bookings table...');
        await connection.execute(`
            CREATE TABLE IF NOT EXISTS lab_bookings (
                id INT PRIMARY KEY AUTO_INCREMENT,
                user_id INT,
                test_id INT,
                booking_date DATE,
                time_slot VARCHAR(50),
                address TEXT,
                contact VARCHAR(20),
                status VARCHAR(50) DEFAULT 'pending',
                phlebotomist_name VARCHAR(255),
                phlebotomist_location VARCHAR(255),
                tracking_status VARCHAR(100) DEFAULT 'Booking Confirmed',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id),
                FOREIGN KEY (test_id) REFERENCES lab_tests(id)
            )
        `);
        console.log('✓ lab_bookings table created');

        console.log('Seeding lab tests data...');
        await connection.execute(`
            INSERT INTO lab_tests (name, category, description, price, preparation_required, sample_type, report_time) VALUES
            ('Complete Blood Count (CBC)', 'Blood Tests', 'Measures different components of blood including RBC, WBC, platelets', 350.00, 'No fasting required', 'Blood', '6 hours'),
            ('Lipid Profile', 'Blood Tests', 'Checks cholesterol levels and heart disease risk', 450.00, '12 hours fasting required', 'Blood', '12 hours'),
            ('Thyroid Function Test', 'Blood Tests', 'Measures thyroid hormone levels (T3, T4, TSH)', 500.00, 'No fasting required', 'Blood', '24 hours'),
            ('Liver Function Test (LFT)', 'Blood Tests', 'Evaluates liver health and function', 550.00, '8 hours fasting required', 'Blood', '12 hours'),
            ('Kidney Function Test (KFT)', 'Blood Tests', 'Assesses kidney health and filtration', 500.00, 'No fasting required', 'Blood', '12 hours'),
            ('HbA1c (Diabetes)', 'Blood Tests', 'Measures average blood sugar over 3 months', 400.00, 'No fasting required', 'Blood', '24 hours'),
            ('Vitamin D Test', 'Specialized Tests', 'Checks vitamin D levels in blood', 800.00, 'No fasting required', 'Blood', '48 hours'),
            ('Vitamin B12 Test', 'Specialized Tests', 'Measures vitamin B12 levels', 600.00, 'No fasting required', 'Blood', '24 hours'),
            ('Full Body Checkup', 'Health Checkups', 'Comprehensive health screening with 60+ parameters', 2500.00, '12 hours fasting required', 'Blood & Urine', '48 hours'),
            ('Diabetes Checkup', 'Health Checkups', 'Complete diabetes screening package', 1200.00, '12 hours fasting required', 'Blood', '24 hours'),
            ('Heart Health Package', 'Health Checkups', 'Cardiac risk assessment with ECG', 1800.00, '12 hours fasting required', 'Blood', '48 hours'),
            ('Women Wellness Package', 'Health Checkups', 'Specialized tests for women health', 2200.00, 'No fasting required', 'Blood', '48 hours')
            ON DUPLICATE KEY UPDATE name=name
        `);
        console.log('✓ Lab tests seeded successfully');

        console.log('\n✅ All lab test tables created and seeded successfully!');
    } catch (error) {
        console.error('Error creating tables:', error);
    } finally {
        await connection.end();
    }
}

createLabTestsTables();
