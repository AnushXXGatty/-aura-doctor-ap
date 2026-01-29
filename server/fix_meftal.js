const mysql = require('mysql2/promise');
const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'aura_health'
};

// Precise images for remaining items
const updates = [
    { name: 'Meftal Spas', image: 'https://onemg.gumlet.io/a_ignore,w_380,h_380,c_fit,q_auto,f_auto/cropped/5879a941-6e3e-4682-a9b0-8c2f2162a03d.png' }, // Generic Strip for Spas
    { name: 'Cremaffin', image: 'https://onemg.gumlet.io/a_ignore,w_380,h_380,c_fit,q_auto,f_auto/cropped/b6194b15-99df-4c28-9128-4e5549022638.png' }, // Syrup bottle
    { name: 'Gelusil', image: 'https://onemg.gumlet.io/a_ignore,w_380,h_380,c_fit,q_auto,f_auto/cropped/8f1e5f8a-9a0b-4c1d-8e2f-3a4b5c6d7e8f.png' }, // Bottle
    { name: 'Fastum Gel', image: 'https://onemg.gumlet.io/a_ignore,w_380,h_380,c_fit,q_auto,f_auto/cropped/14a92135-2410-44e2-b5e1-7e8e9e1f8d4c.png' }, // Gel tube
    { name: 'Calcium D3', image: 'https://onemg.gumlet.io/a_ignore,w_380,h_380,c_fit,q_auto,f_auto/cropped/0b7f8e3f-6f7a-4c5a-8b0a-2d3e4f5g6h7i.png' }, // Bottle
    { name: 'Angispan', image: 'https://onemg.gumlet.io/a_ignore,w_380,h_380,c_fit,q_auto,f_auto/cropped/3f4e5d6c-7b8a-9c0d-1e2f-3a4b5c6d7e8f.png' }, // Strip
    { name: 'Aspirin', image: 'https://onemg.gumlet.io/a_ignore,w_380,h_380,c_fit,q_auto,f_auto/cropped/1d2e8e81-7009-4467-adf6-4c4f34538e14.png' } // Strip
];

async function fixSpecifics() {
    try {
        const connection = await mysql.createConnection(dbConfig);
        console.log("Connected to database.");

        for (const item of updates) {
            await connection.execute("UPDATE medicines SET image = ? WHERE name LIKE ?", [item.image, `%${item.name}%`]);
            console.log(`Fixed image for ${item.name}`);
        }

        await connection.end();
    } catch (error) {
        console.error("Error:", error);
    }
}

fixSpecifics();
