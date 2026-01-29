const db = require('./database');

async function createFeedbackTable() {
    try {
        console.log("Creating 'feedback' table...");
        await db.execute(`
            CREATE TABLE IF NOT EXISTS feedback (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NULL,
                name VARCHAR(255),
                email VARCHAR(255),
                rating INT,
                message TEXT,
                timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE SET NULL
            )
        `);
        console.log("✅ 'feedback' table created successfully.");
        process.exit(0);
    } catch (err) {
        console.error("❌ Error creating table:", err.message);
        process.exit(1);
    }
}

createFeedbackTable();
