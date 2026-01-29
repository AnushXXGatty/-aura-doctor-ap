const mysql = require('mysql2');

const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'aura_health',
    multipleStatements: true
});

const updates = [
    { name: 'Patanjali Divya Medha Vati', image: '/images/ayurvedic/Patanjali Divya Medha Vati.webp' },
    { name: 'Patanjali Divya Madhunashini Vati', image: '/images/ayurvedic/Patanjali Divya Madhunashini Vati.webp' },
    { name: 'Patanjali Divya Churna', image: '/images/ayurvedic/Patanjali Divya Churna.webp' },
    { name: 'Patanjali Gashar Churna', image: '/images/ayurvedic/Patanjali Gashar Churna.webp' },
    { name: 'Patanjali Pachak Hing Goli', image: '/images/ayurvedic/Patanjali Pachak Hing Goli.webp' },
    { name: 'Patanjali Divya Mukta Vati', image: '/images/ayurvedic/Patanjali Divya Mukta Vati.webp' },
    { name: 'Patanjali Divya Sanjivani Vati', image: '/images/ayurvedic/Patanjali Divya Sanjivani Vati.webp' },
    { name: 'Patanjali Giloy Ghanvati', image: '/images/ayurvedic/Patanjali Giloy Ghanvati.webp' },
    { name: 'Patanjali Nutrela Soya Chunks', image: '/images/ayurvedic/Patanjali Nutrela Soya Chunks.webp' },
    { name: 'Patanjali Pain Relief Balm', image: '/images/ayurvedic/Patanjali Pain Relief Balm.webp' },
    { name: 'Patanjali Peedantak Oil', image: '/images/ayurvedic/Patanjali Peedantak Oil.webp' },
    { name: 'Patanjali Peedantak Vati', image: '/images/ayurvedic/Patanjali Peedantak Vati.webp' },
    { name: 'Patanjali Protein Powder', image: '/images/ayurvedic/Patanjali Protein Powder.webp' },
    { name: 'Patanjali Pure Honey', image: '/images/ayurvedic/Patanjali Pure Honey.webp' },
    { name: 'Patanjali Sat Isabgol', image: '/images/ayurvedic/Patanjali Sat Isabgol.webp' },
    { name: 'Patanjali Saundarya Face Wash', image: '/images/ayurvedic/Patanjali Saundarya Face Wash.webp' },
    { name: 'Patanjali Shatavar Churna', image: '/images/ayurvedic/Patanjali Shatavar Churna.webp' },
    { name: 'Patanjali Shilajit Capsules', image: '/images/ayurvedic/Patanjali Shilajit Capsules.webp' },
    { name: 'Patanjali Triphala Churna', image: '/images/ayurvedic/Patanjali Triphala Churna.webp' },
    { name: 'Patanjali Tulsi Ghanvati', image: '/images/ayurvedic/Patanjali Tulsi Ghanvati.webp' },
    { name: 'Patanjali Aloe Vera Gel', image: '/images/ayurvedic/Patanjali Aloe Vera Gel.webp' },
    { name: 'Patanjali Amla Juice', image: '/images/ayurvedic/Patanjali Amla Juice.webp' },
    { name: 'Patanjali Anti-Wrinkle Cream', image: '/images/ayurvedic/Patanjali Anti-Wrinkle Cream.webp' },
    { name: 'Patanjali Ashwagandha Capsules', image: '/images/ayurvedic/Patanjali Ashwagandha Capsules.webp' },
    { name: 'Patanjali Badam Pak', image: '/images/ayurvedic/Patanjali Badam Pak.webp' },
    { name: 'Patanjali Cow Ghee', image: '/images/ayurvedic/Patanjali Cow Ghee.webp' },
    { name: 'Patanjali Dant Kanti Toothpaste', image: '/images/ayurvedic/Patanjali Dant Kanti Toothpaste.webp' },
    { name: 'Patanjali Divya Coronil Kit', image: '/images/ayurvedic/Patanjali Divya Coronil Kit.webp' }
];

const updatePromises = updates.map(item => {
    return new Promise((resolve, reject) => {
        const query = 'UPDATE ayurvedic_medicines SET image = ? WHERE name LIKE ?';
        connection.query(query, [item.image, `%${item.name}%`], (err, result) => {
            if (err) return reject(err);
            console.log(`Updated ${item.name}: ${result.affectedRows} rows affected`);
            resolve();
        });
    });
});

Promise.all(updatePromises)
    .then(() => {
        console.log('All updates complete');
        connection.end();
    })
    .catch(err => {
        console.error('Error updating:', err);
        connection.end();
    });
