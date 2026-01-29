const db = require('./database');

async function seedHeartMeds() {
    const meds = [
        ["Nitroglycerin (Angispan)", 180, 50, "Used for prevention of chest pain (angina)", "chest, heart, heart attack, chest pain, breathing", "https://cdn-icons-png.flaticon.com/512/883/883356.png", "Place under tongue if specified. Do not chew."],
        ["Aspirin (Ecosprin 75)", 10, 500, "Blood thinner for heart attack prevention", "heart, chest, heart attack, clotting, breathing", "https://cdn-icons-png.flaticon.com/512/883/883356.png", "Follow doctor's advice on daily intake."]
    ];

    console.log("Adding heart medicines...");
    for (let med of meds) {
        try {
            await db.execute(
                "INSERT INTO medicines (name, price, stock, description, symptoms, image, precautions) VALUES (?, ?, ?, ?, ?, ?, ?)",
                med
            );
            console.log(`Added: ${med[0]}`);
        } catch (err) {
            console.error(`Error adding ${med[0]}:`, err.message);
        }
    }
    console.log("Done.");
    process.exit(0);
}

seedHeartMeds();
