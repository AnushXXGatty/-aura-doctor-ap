const db = require('./database');

async function verify() {
    const [medCount] = await db.execute("SELECT COUNT(*) as count FROM medicines");
    const [docCount] = await db.execute("SELECT COUNT(*) as count FROM doctors");
    console.log(`Medicines in DB: ${medCount[0].count}`);
    console.log(`Doctors in DB: ${docCount[0].count}`);
    process.exit(0);
}

verify();
