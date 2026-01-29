const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.resolve(__dirname, 'server', 'healthcare.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
    db.all("PRAGMA table_info(orders)", (err, rows) => {
        if (err) {
            console.error(err);
        } else {
            console.log("Columns in 'orders' table:");
            console.table(rows);
        }
    });

    db.all("SELECT sql FROM sqlite_master WHERE type='table' AND name='orders'", (err, rows) => {
        if (err) {
            console.error(err);
        } else {
            console.log("SQL for 'orders' table:");
            console.log(rows[0]?.sql);
        }
        db.close();
    });
});
