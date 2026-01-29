const mysql = require('mysql2/promise');

async function seedPrecautions() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'aura_health'
    });

    try {
        const medsData = [
            ["Dolo 650", "Take after food. Do not exceed 4gms per day."],
            ["Calpol 500", "Avoid if you have liver issues."],
            ["Crocin Advance", "Fast release - do not double dose."],
            ["Krack Cream", "For external use only. Apply on clean skin."],
            ["Moov Gel", "Wash hands after use. Avoid eyes/sensitive areas."],
            ["Volini Spray", "Flammable. Do not spray on open wounds."],
            ["ORS (Sachet)", "Use within 24 hours after mixing with water."],
            ["Electral Powder", "Monitor sugar if diabetic. Drink as prescribed."],
            ["Betadine Ointment", "Check for iodine allergy. May stain fabric."],
            ["Vicco Turmeric", "Safe for most skin types. Natural ingredients."],
            ["Saridon", "Avoid caffeine while taking this tablet."],
            ["Eno (Lemon)", "Do not take more than 2 sachets in 24 hours."],
            ["Digene Tablet", "Chew tablet thoroughly before swallowing."],
            ["Pudin Hara", "May cause temporary minty aftertaste."],
            ["Itch Guard", "Continue use for full prescribed duration."],
            ["Burnol", "Apply thick layer. Do not rub in."],
            ["Vicks Vaporub", "Apply only on chest, neck, and back. Do not ingest."]
        ];

        for (const [name, prec] of medsData) {
            await connection.execute("UPDATE medicines SET precautions = ? WHERE name = ?", [prec, name]);
        }
        console.log("Precautions seeded successfully.");
    } catch (err) {
        console.error("Seed Error:", err);
    } finally {
        await connection.end();
    }
}

seedPrecautions();
