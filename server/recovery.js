const mysql = require('mysql2/promise');

async function recovery() {
    console.log('--- STARTING TOTAL RECOVERY ---');
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'aura_health'
    });

    try {
        console.log('1. Cleaning old medicines...');
        await connection.execute('DELETE FROM medicines');
        await connection.execute('ALTER TABLE medicines AUTO_INCREMENT = 1');

        const meds = [
            ["Dolo 650", 30.00, 100, "Relief from fever and mild to moderate pain", "fever, headache, body ache, chills, jvara, televu, thale novu", "https://img.freepik.com/free-vector/realistic-medical-pill-box-mockup-white_1017-38079.jpg"],
            ["Calpol 500", 25.00, 150, "Effective relief from fever and pain", "fever, body ache, temperature, jvara, novu", "https://img.freepik.com/free-vector/white-medicine-bottle-design_1017-6401.jpg"],
            ["Crocin Advance", 25.00, 80, "Fast-acting fever and pain relief", "fever, headache, flu, body ache, jvara, televu", "https://img.freepik.com/free-vector/white-medicine-bottle-design_1017-6401.jpg"],
            ["Krack Cream", 120.00, 50, "Heals cracked heels and dry skin", "crack, cracked heels, dry skin, foot care, heel pain, ointment", "https://cdn-icons-png.flaticon.com/512/883/883356.png"],
            ["Moov Gel", 165.00, 40, "Back pain specialist cream", "back pain, muscle pain, sprain, leg pain, knee pain, shoulder pain, novu, sprains, muscle pull, ointment", "https://cdn-icons-png.flaticon.com/512/822/822102.png"],
            ["Volini Spray", 280.00, 30, "Instant pain relief spray", "joint pain, injury, neck pain, leg pain, ankle pain, muscle pull, sprain, sprains, back pain, novu", "https://cdn-icons-png.flaticon.com/512/3022/3022319.png"],
            ["ORS (Sachet)", 20.00, 300, "Instant energy and hydration", "dehydration, vomiting, energy, dehydration relief, electral, bedi", "https://cdn-icons-png.flaticon.com/512/1012/1012675.png"],
            ["Electral Powder", 22.00, 200, "WHO based ORS for rehydration", "dehydration, fatigue, liquid loss, dehydration support", "https://cdn-icons-png.flaticon.com/512/1012/1012675.png"],
            ["Betadine Ointment", 110.00, 60, "Antiseptic for minor cuts and wounds", "ointment, cut, wound, antiseptic, skin injury, ghaya", "https://cdn-icons-png.flaticon.com/512/883/883356.png"],
            ["Vicco Turmeric", 150.00, 45, "Ayurvedic skin cream", "ointment, skin care, pimples, turmeric cream", "https://cdn-icons-png.flaticon.com/512/883/883356.png"],
            ["Saridon", 15.00, 120, "For effective relief from headache", "headache, migraine, sinus, televu, thale novu", "https://cdn-icons-png.flaticon.com/512/883/883356.png"],
            ["Eno (Lemon)", 9.00, 200, "Relief from acidity in 6 seconds", "acidity, gas, bloating, heart burn, indigestion, hotte novu", "https://cdn-icons-png.flaticon.com/512/2864/2864350.png"],
            ["Digene Tablet", 20.00, 150, "Antacid and anti-gas tablet", "gas, acidity, stomach ache, indigestion, hotte novu", "https://cdn-icons-png.flaticon.com/512/1032/1032989.png"],
            ["Pudin Hara", 35.00, 60, "Quick relief from stomach ache and gas", "gas, stomach pain, gas relief, hotte novu", "https://cdn-icons-png.flaticon.com/512/1344/1344158.png"],
            ["Itch Guard", 95.00, 50, "For topical fungal infections", "itching, rash, fungal infection, skin irritation, nage, ointment", "https://cdn-icons-png.flaticon.com/512/883/883356.png"],
            ["Burnol", 75.00, 40, "The original burn cream", "burns, scalds, minor heat injury, skin burn, ghaya, ointment", "https://cdn-icons-png.flaticon.com/512/883/883356.png"],
            ["Vicks Vaporub", 145.00, 100, "Reliable relief from cold and cough", "cold, cough, nose block, sheeta, kasa", "https://cdn-icons-png.flaticon.com/512/3022/3022319.png"]
        ];

        console.log('2. Seeding 17 fresh records...');
        await connection.query("INSERT INTO medicines (name, price, stock, description, symptoms, image) VALUES ?", [meds]);

        console.log('3. Verifying...');
        const [rows] = await connection.execute('SELECT COUNT(*) as count FROM medicines');
        console.log(`✅ Success! Medicines in DB: ${rows[0].count}`);

    } catch (err) {
        console.error('❌ Recovery Failed:', err);
    } finally {
        await connection.end();
        console.log('--- RECOVERY DONE ---');
        process.exit(0);
    }
}

recovery();
