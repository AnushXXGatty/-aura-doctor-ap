const fetch = require('node-fetch');

const API_BASE_URL = 'http://localhost:3000';

async function testAnatomy() {
    const parts = [
        { name: "Head", symptom: "headache fever migraine", specialists: "Neurologist, Psychiatrist, Dentist, ENT Specialist" },
        { name: "Chest", symptom: "cough chest cold breathing", specialists: "Pulmonologist, Cardiologist" },
        { name: "Abdomen", symptom: "stomach digestion acidity", specialists: "Gastroenterologist, Dietitian" },
        { name: "Knees", symptom: "knee pain joint sprain leg", specialists: "Orthopedic, Physical Therapist" }
    ];

    console.log("--- TEST START ---");

    for (const part of parts) {
        console.log(`\nTesting Part: ${part.name}`);

        // Test Medicines
        try {
            const medRes = await fetch(`${API_BASE_URL}/api/chat/medicines`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: part.symptom })
            });
            const medData = await medRes.json();
            console.log(`  Medicines Found: ${medData.medicines.length}`);
            medData.medicines.slice(0, 4).forEach(m => console.log(`    - ${m.name}`));
        } catch (e) {
            console.log(`  Medicine Error: ${e.message}`);
        }

        // Test Doctors
        try {
            const docRes = await fetch(`${API_BASE_URL}/api/doctors`);
            const docData = await docRes.json();
            const filtered = docData.filter(d => part.specialists.includes(d.specialist));
            console.log(`  Doctors Found (Filtered): ${filtered.length}`);
            filtered.forEach(d => console.log(`    - ${d.name} (${d.specialist})`));
        } catch (e) {
            console.log(`  Doctor Error: ${e.message}`);
        }
    }
}

testAnatomy();
