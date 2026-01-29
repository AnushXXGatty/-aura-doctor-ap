const mysql = require('mysql2/promise');
const dbConfig = { host: 'localhost', user: 'root', password: '', database: 'aura_health' };

const products = [
    // Health & Immunity
    { name: "Patanjali Chyawanprash", desc: "Traditional immunity booster with 40+ herbs", price: 280.00, stock: 100, image: "/images/ayurvedic/patanjali chyawanprash.webp", category: "Immunity", benefits: "Boosts immunity, improves digestion, enhances strength and stamina" },
    { name: "Patanjali Giloy Ghanvati", desc: "Pure Giloy extract for immunity and fever", price: 90.00, stock: 150, image: "/images/ayurvedic/Patanjali Giloy Ghanvati.webp", category: "Immunity", benefits: "Fights fever, boosts immunity, purifies blood" },
    { name: "Patanjali Ashwagandha Capsules", desc: "Stress relief and vitality booster", price: 140.00, stock: 120, image: "/images/ayurvedic/Patanjali Ashwagandha Capsules.webp", category: "Wellness", benefits: "Reduces stress, improves strength, enhances vitality" },
    { name: "Patanjali Amla Juice", desc: "Rich in Vitamin C for immunity", price: 120.00, stock: 80, image: "/images/ayurvedic/Patanjali Amla Juice.webp", category: "Immunity", benefits: "Rich in Vitamin C, improves digestion, enhances skin health" },
    { name: "Patanjali Tulsi Ghanvati", desc: "Holy basil extract for respiratory health", price: 75.00, stock: 100, image: "/images/ayurvedic/Patanjali Tulsi Ghanvati.webp", category: "Respiratory", benefits: "Relieves cold and cough, boosts immunity" },

    // Digestive Care
    { name: "Patanjali Divya Churna", desc: "Herbal powder for constipation relief", price: 55.00, stock: 200, image: "/images/ayurvedic/Patanjali Divya Churna.webp", category: "Digestive", benefits: "Relieves constipation, improves digestion" },
    { name: "Patanjali Triphala Churna", desc: "Three-fruit powder for digestive health", price: 65.00, stock: 180, image: "/images/ayurvedic/Patanjali Triphala Churna.webp", category: "Digestive", benefits: "Detoxifies body, improves digestion, supports eye health" },
    { name: "Patanjali Pachak Hing Goli", desc: "Digestive tablets with asafoetida", price: 40.00, stock: 150, image: "/images/ayurvedic/Patanjali Pachak Hing Goli.webp", category: "Digestive", benefits: "Relieves gas and bloating, aids digestion" },
    { name: "Patanjali Gashar Churna", desc: "Gas relief herbal powder", price: 45.00, stock: 120, image: "/images/ayurvedic/Patanjali Gashar Churna.webp", category: "Digestive", benefits: "Relieves gas, acidity and indigestion" },
    { name: "Patanjali Sat Isabgol", desc: "Natural fiber for digestive health", price: 95.00, stock: 100, image: "/images/ayurvedic/Patanjali Sat Isabgol.webp", category: "Digestive", benefits: "Relieves constipation, maintains gut health" },

    // Pain Relief
    { name: "Patanjali Peedantak Vati", desc: "Joint pain and arthritis relief", price: 160.00, stock: 90, image: "/images/ayurvedic/Patanjali Peedantak Vati.webp", category: "Pain Relief", benefits: "Relieves joint pain, reduces inflammation" },
    { name: "Patanjali Pain Relief Balm", desc: "Topical pain relief ointment", price: 45.00, stock: 200, image: "/images/ayurvedic/Patanjali Pain Relief Balm.webp", category: "Pain Relief", benefits: "Quick relief from headache, body pain" },
    { name: "Patanjali Peedantak Oil", desc: "Ayurvedic massage oil for pain", price: 195.00, stock: 80, image: "/images/ayurvedic/Patanjali Peedantak Oil.webp", category: "Pain Relief", benefits: "Relieves muscle and joint pain, improves mobility" },
    { name: "Patanjali Shilajit Capsules", desc: "For strength and stamina", price: 250.00, stock: 70, image: "/images/ayurvedic/Patanjali Shilajit Capsules.webp", category: "Wellness", benefits: "Boosts energy, improves stamina and recovery" },

    // Personal Care
    { name: "Patanjali Dant Kanti Toothpaste", desc: "Herbal toothpaste for oral care", price: 55.00, stock: 300, image: "/images/ayurvedic/Patanjali Dant Kanti Toothpaste.webp", category: "Personal Care", benefits: "Prevents cavities, freshens breath, strengthens gums" },
    { name: "Patanjali Aloe Vera Gel", desc: "Pure aloe vera for skin care", price: 85.00, stock: 150, image: "/images/ayurvedic/Patanjali Aloe Vera Gel.webp", category: "Personal Care", benefits: "Moisturizes skin, heals burns, anti-aging benefits" },
    { name: "Patanjali Kesh Kanti Shampoo", desc: "Herbal shampoo for hair care", price: 110.00, stock: 120, image: "/images/ayurvedic/atanjali Kesh Kanti Shampoo.webp", category: "Personal Care", benefits: "Reduces hair fall, promotes hair growth" },
    { name: "Patanjali Saundarya Face Wash", desc: "Natural face wash for glowing skin", price: 65.00, stock: 140, image: "/images/ayurvedic/Patanjali Saundarya Face Wash.webp", category: "Personal Care", benefits: "Deep cleansing, prevents acne, brightens skin" },
    { name: "Patanjali Anti-Wrinkle Cream", desc: "Ayurvedic anti-aging cream", price: 175.00, stock: 80, image: "/images/ayurvedic/Patanjali Anti-Wrinkle Cream.webp", category: "Personal Care", benefits: "Reduces wrinkles, firms skin, natural glow" },

    // Nutrition & Honey
    { name: "Patanjali Pure Honey", desc: "100% pure natural honey", price: 225.00, stock: 100, image: "/images/ayurvedic/Patanjali Pure Honey.webp", category: "Nutrition", benefits: "Natural sweetener, boosts immunity, energy source" },
    { name: "Patanjali Cow Ghee", desc: "Pure desi cow ghee", price: 520.00, stock: 60, image: "/images/ayurvedic/Patanjali Cow Ghee.webp", category: "Nutrition", benefits: "Good for digestion, brain health, improves immunity" },
    { name: "Patanjali Nutrela Soya Chunks", desc: "High protein vegetarian food", price: 85.00, stock: 200, image: "/images/ayurvedic/Patanjali Nutrela Soya Chunks.webp", category: "Nutrition", benefits: "High protein, low fat, muscle building" },
    { name: "Patanjali Badam Pak", desc: "Almond-based energy supplement", price: 320.00, stock: 50, image: "/images/ayurvedic/Patanjali Badam Pak.webp", category: "Nutrition", benefits: "Brain tonic, improves memory, enhances strength" },
    { name: "Patanjali Protein Powder", desc: "Herbal protein supplement", price: 450.00, stock: 40, image: "/images/ayurvedic/Patanjali Protein Powder.webp", category: "Nutrition", benefits: "Builds muscle, improves recovery, natural ingredients" },
    { name: "Patanjali Shatavar Churna", desc: "Women's health supplement", price: 120.00, stock: 90, image: "/images/ayurvedic/Patanjali Shatavar Churna.webp", category: "Women's Health", benefits: "Hormonal balance, improves lactation, women's wellness" },

    // New Products from Patanjali Catalog
    { name: "Patanjali Divya Mukta Vati", desc: "Natural support for blood pressure and heart health", price: 210.00, stock: 150, image: "/images/ayurvedic/Patanjali Divya Mukta Vati.webp", category: "Heart Health", benefits: "Manages high blood pressure, calms the mind, supports cardiac wellness" },
    { name: "Patanjali Divya Madhunashini Vati", desc: "Herbal support for diabetes management", price: 210.00, stock: 120, image: "/images/ayurvedic/Patanjali Divya Madhunashini Vati.webp", category: "Diabetes", benefits: "Helps regulate blood sugar levels, improves insulin sensitivity" },
    { name: "Patanjali Divya Medha Vati", desc: "Brain tonic for memory and concentration", price: 225.00, stock: 100, image: "/images/ayurvedic/Patanjali Divya Medha Vati.webp", category: "Cognitive Health", benefits: "Enhances memory, reduces stress and anxiety, improves focus" },
    { name: "Patanjali Divya Coronil Kit", desc: "Immunity booster and respiratory support kit", price: 545.00, stock: 50, image: "/images/ayurvedic/Patanjali Divya Coronil Kit.webp", category: "Immunity", benefits: "Includes Coronil, Shwasari and Anu Tail for complete health protection" },
    { name: "Patanjali Divya Sanjivani Vati", desc: "Traditional relief for fever and cold", price: 45.00, stock: 200, image: "/images/ayurvedic/Patanjali Divya Sanjivani Vati.webp", category: "General Health", benefits: "Effective for fever, cold, cough and respiratory infections" },

    // Found Extra Images Mapping
    { name: "Ashwagandha Powder", desc: "Pure organic Ashwagandha root powder", price: 250.00, stock: 50, image: "/images/ayurvedic/ashwaganda powder.webp", category: "Immunity", benefits: "Reduces stress and improves energy" },
    { name: "Brahmi Tablets", desc: "Memory booster supplement", price: 180.00, stock: 40, image: "/images/ayurvedic/brahmi tablets.jpeg", category: "Brain Health", benefits: "Enhances memory and concentration" },
    { name: "Neem Capsules", desc: "Blood purifier and skin care", price: 150.00, stock: 80, image: "/images/ayurvedic/neem capsules.jpg", category: "Skin Care", benefits: "Clears skin and purifies blood" }
];

async function run() {
    console.log("🚀 Adding Patanjali Products...");
    const conn = await mysql.createConnection(dbConfig);
    try {
        const query = "INSERT INTO ayurvedic_medicines (name, category, price, stock, description, benefits, image) VALUES ?";
        const values = products.map(p => [p.name, p.category, p.price, p.stock, p.desc, p.benefits, p.image]);
        await conn.query(query, [values]);
        console.log(`✅ Added ${products.length} Patanjali products.`);

        // Verify
        const [count] = await conn.execute('SELECT COUNT(*) as count FROM ayurvedic_medicines');
        console.log(`Total products in database: ${count[0].count}`);

    } catch (e) {
        console.error("Error:", e.message);
    } finally {
        await conn.end();
    }
}
run();
