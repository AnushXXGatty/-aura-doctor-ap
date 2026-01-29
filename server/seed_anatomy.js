const db = require('./database');
const fs = require('fs');
const path = require('path');

const seedSql = fs.readFileSync(path.join(__dirname, 'populate_anatomy_data.sql'), 'utf8');

// Split by semicolon and filter empty
const queries = seedSql.split(';').map(q => q.trim()).filter(q => q.length > 0);

async function runSeed() {
    console.log("Starting Anatomy Data Seeding...");
    for (let query of queries) {
        try {
            await db.execute(query);
            console.log("Executed segment successfully.");
        } catch (err) {
            console.error("Query Error:", err.message);
        }
    }
    console.log("Seeding Completed.");
    process.exit(0);
}

runSeed();
