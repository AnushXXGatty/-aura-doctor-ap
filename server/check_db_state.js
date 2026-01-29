const pool = require('./database');

async function checkUser() {
    try {
        const [rows] = await pool.execute("SELECT name, email, role FROM users WHERE email = 'pbpereira358@gmail.com'");
        console.log("User existence check for pbpereira358@gmail.com:");
        console.log(rows.length > 0 ? rows[0] : "User not found.");

        const [allUsers] = await pool.execute("SELECT email, role FROM users LIMIT 10");
        console.log("\nRecently registered users:");
        console.table(allUsers);

        process.exit(0);
    } catch (err) {
        console.error("Database query error:", err.message);
        process.exit(1);
    }
}

checkUser();
