const mysql = require('mysql2/promise');

const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'aura_health'
};

const imageMap = {
    "Benadryl Syrup": "https://5.imimg.com/data5/SELLER/Default/2022/9/VK/FQ/OZ/35658602/benadryl-dr-syrup-100ml.jpg",
    "Ascoril LS": "https://www.netmeds.com/images/product-v1/600x600/356262/ascoril_ls_syrup_100ml_0_0.jpg",
    "Grilinctus-L": "https://www.netmeds.com/images/product-v1/600x600/341640/grilinctus_l_oral_suspension_100ml_0_1.jpg",
    "Vicks Vaporub": "/images/vicks.webp",
    "Ventolin Inhaler": "/images/ventolin.webp",
    "Alex Syrup": "/images/alex syrup.webp",
    "Pantocid 40": "/images/pantocid.webp",
    "Gelusil Liquid": "/images/gelusil.webp",
    "Brufen 400": "/images/brufen.webp",
    "Myospaz": "/images/myospaz.webp",
    "Otogesic": "/images/otogesic.webp",
    "Clearear": "/images/clearear.webp",
    "Itone": "/images/itone.webp",
    "Refresh Tears": "/images/refresh tears.webp",
    "Dolo 650": "/images/dolo650.jpg",
    "Calpol 500": "/images/calpol500.jpg",
    "Crocin Advance": "/images/crocin 650.webp",
    "Krack Cream": "/images/krackgel.jpg",
    "Moov Gel": "/images/moov gel.jpg",
    "Volini Spray": "/images/volini spray.jpg",
    "ORS (Sachet)": "/images/ors sachet.webp",
    "Electral Powder": "/images/electral.webp",
    "Betadine Ointment": "/images/betadine.webp",
    "Vicco Turmeric": "/images/vicco.webp",
    "Saridon": "/images/saridon.webp",
    "Eno (Lemon)": "/images/eno.webp",
    "Digene Tablet": "/images/digene.webp",
    "Pudin Hara": "/images/pudinhara.webp",
    "Itch Guard": "/images/itch.webp",
    "Burnol": "/images/burnol.webp"
};

async function fixImages() {
    console.log("🚀 Starting Image Fixer...");
    const connection = await mysql.createConnection(dbConfig);

    try {
        // 1. Get all medicines
        const [medicines] = await connection.query("SELECT id, name, image FROM medicines");
        console.log(`Found ${medicines.length} medicines.`);

        for (const med of medicines) {
            let newImage = med.image;
            let needsUpdate = false;

            // Check if exact match exists in our map
            if (imageMap[med.name]) {
                newImage = imageMap[med.name];
                needsUpdate = true;
            }
            // If currently empty/null/broken, try to guess
            else if (!med.image || med.image === 'null' || med.image === '') {
                if (med.name.toLowerCase().includes('syrup')) {
                    newImage = "https://cdn-icons-png.flaticon.com/512/1500/1500397.png";
                } else if (med.name.toLowerCase().includes('tablet') || med.name.toLowerCase().includes('capsule')) {
                    newImage = "https://cdn-icons-png.flaticon.com/512/883/883356.png";
                } else if (med.name.toLowerCase().includes('cream') || med.name.toLowerCase().includes('gel') || med.name.toLowerCase().includes('ointment')) {
                    newImage = "https://cdn-icons-png.flaticon.com/512/3252/3252684.png";
                } else {
                    newImage = "https://cdn-icons-png.flaticon.com/512/883/883356.png"; // Default
                }
                needsUpdate = true;
            }

            if (needsUpdate && newImage !== med.image) {
                await connection.query("UPDATE medicines SET image = ? WHERE id = ?", [newImage, med.id]);
                console.log(`✅ Updated ${med.name} -> ${newImage}`);
            }
        }

        console.log("🎉 All images updated successfully!");

    } catch (err) {
        console.error("❌ Error:", err);
    } finally {
        await connection.end();
    }
}

fixImages();
