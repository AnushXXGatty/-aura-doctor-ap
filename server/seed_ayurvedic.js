const mysql = require('mysql2/promise');

async function seedAyurvedicMedicines() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'aura_health'
    });

    try {
        console.log('--- Creating Ayurvedic Medicines Table ---');
        await connection.execute(`
            CREATE TABLE IF NOT EXISTS ayurvedic_medicines (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                description TEXT,
                price DECIMAL(10, 2) NOT NULL,
                stock INT DEFAULT 100,
                image TEXT,
                category VARCHAR(100) DEFAULT 'General',
                benefits TEXT
            )
        `);

        // Clear existing data and reseed
        console.log('Clearing existing data...');
        await connection.execute('DELETE FROM ayurvedic_medicines');
        await connection.execute('ALTER TABLE ayurvedic_medicines AUTO_INCREMENT = 1');

        console.log('--- Seeding 25 Patanjali Ayurvedic Products with Real Images ---');

        const products = [
            // Health & Immunity
            ["Patanjali Chyawanprash", "Traditional immunity booster with 40+ herbs", 280.00, 100, "/images/ayurvedic/chyawanprash.png", "Immunity", "Boosts immunity, improves digestion, enhances strength and stamina"],
            ["Patanjali Giloy Ghanvati", "Pure Giloy extract for immunity and fever", 90.00, 150, "/images/ayurvedic/giloy_ghanvati.png", "Immunity", "Fights fever, boosts immunity, purifies blood"],
            ["Patanjali Ashwagandha Capsules", "Stress relief and vitality booster", 140.00, 120, "/images/ayurvedic/ashwagandha.png", "Wellness", "Reduces stress, improves strength, enhances vitality"],
            ["Patanjali Chyawanprash", "Traditional immunity booster with 40+ herbs", 280.00, 100, "https://www.netmeds.com/images/product-v1/600x600/15913/patanjali_divya_chyawanprash_1_kg_0.jpg", "Immunity", "Boosts immunity, improves digestion, enhances strength and stamina"],
            ["Patanjali Giloy Ghanvati", "Pure Giloy extract for immunity and fever", 90.00, 150, "https://www.netmeds.com/images/product-v1/600x600/15916/patanjali_divya_giloy_ghanvati_40_gm_0.jpg", "Immunity", "Fights fever, boosts immunity, purifies blood"],
            ["Patanjali Ashwagandha Capsules", "Stress relief and vitality booster", 140.00, 120, "https://www.netmeds.com/images/product-v1/600x600/15912/patanjali_divya_ashwagandha_churna_100_gm_0.jpg", "Wellness", "Reduces stress, improves strength, enhances vitality"],
            ["Patanjali Amla Juice", "Rich in Vitamin C for immunity", 120.00, 80, "https://www.netmeds.com/images/product-v1/600x600/15911/patanjali_amla_juice_1_ltr_0.jpg", "Immunity", "Rich in Vitamin C, improves digestion, enhances skin health"],
            ["Patanjali Tulsi Ghanvati", "Holy basil extract for respiratory health", 75.00, 100, "https://www.netmeds.com/images/product-v1/600x600/15922/patanjali_divya_tulsi_ghanvati_40_gm_0.jpg", "Respiratory", "Relieves cold and cough, boosts immunity"],

            // Digestive Care
            ["Patanjali Divya Churna", "Herbal powder for constipation relief", 55.00, 200, "https://www.netmeds.com/images/product-v1/600x600/15919/patanjali_divya_udaramrit_vati_40_gm_0.jpg", "Digestive", "Relieves constipation, improves digestion"],
            ["Patanjali Triphala Churna", "Three-fruit powder for digestive health", 65.00, 180, "https://www.netmeds.com/images/product-v1/600x600/15923/patanjali_divya_triphala_churna_100_gm_0.jpg", "Digestive", "Detoxifies body, improves digestion, supports eye health"],
            ["Patanjali Pachak Hing Goli", "Digestive tablets with asafoetida", 40.00, 150, "https://www.netmeds.com/images/product-v1/600x600/409605/patanjali_pachak_hing_goli_100_gm_0.jpg", "Digestive", "Relieves gas and bloating, aids digestion"],
            ["Patanjali Gashar Churna", "Gas relief herbal powder", 45.00, 120, "https://www.netmeds.com/images/product-v1/600x600/825867/patanjali_divya_gashar_churna_100_gm_0.jpg", "Digestive", "Relieves gas, acidity and indigestion"],
            ["Patanjali Sat Isabgol", "Natural fiber for digestive health", 95.00, 100, "https://www.netmeds.com/images/product-v1/600x600/356231/patanjali_sat_isabgol_100_gm_0.jpg", "Digestive", "Relieves constipation, maintains gut health"],

            // Pain Relief
            ["Patanjali Peedantak Vati", "Joint pain and arthritis relief", 160.00, 90, "https://www.netmeds.com/images/product-v1/600x600/821292/patanjali_divya_peedantak_vati_extra_power_80_tabs_40_gm_0.jpg", "Pain Relief", "Relieves joint pain, reduces inflammation"],
            ["Patanjali Pain Relief Balm", "Topical pain relief ointment", 45.00, 200, "https://www.netmeds.com/images/product-v1/600x600/409176/patanjali_balm_25_gm_0.jpg", "Pain Relief", "Quick relief from headache, body pain"],
            ["Patanjali Peedantak Oil", "Ayurvedic massage oil for pain", 195.00, 80, "https://www.netmeds.com/images/product-v1/600x600/896324/patanjali_divya_peedantak_oil_100_ml_0.jpg", "Pain Relief", "Relieves muscle and joint pain, improves mobility"],
            ["Patanjali Shilajit Capsules", "For strength and stamina", 250.00, 70, "https://www.netmeds.com/images/product-v1/600x600/886361/patanjali_divya_shilajeet_capsule_20s_0.jpg", "Wellness", "Boosts energy, improves stamina and recovery"],

            // Personal Care
            ["Patanjali Dant Kanti Toothpaste", "Herbal toothpaste for oral care", 55.00, 300, "https://www.netmeds.com/images/product-v1/600x600/15914/patanjali_dant_kanti_dental_cream_200_gm_0.jpg", "Personal Care", "Prevents cavities, freshens breath, strengthens gums"],
            ["Patanjali Aloe Vera Gel", "Pure aloe vera for skin care", 85.00, 150, "https://www.netmeds.com/images/product-v1/600x600/15917/patanjali_saundarya_aloe_vera_gel_150_ml_0.jpg", "Personal Care", "Moisturizes skin, heals burns, anti-aging benefits"],
            ["Patanjali Kesh Kanti Shampoo", "Herbal shampoo for hair care", 110.00, 120, "https://www.netmeds.com/images/product-v1/600x600/15920/patanjali_kesh_kanti_natural_hair_cleanser_200_ml_0.jpg", "Personal Care", "Reduces hair fall, promotes hair growth"],
            ["Patanjali Saundarya Face Wash", "Natural face wash for glowing skin", 65.00, 140, "https://www.netmeds.com/images/product-v1/600x600/407981/patanjali_saundarya_face_wash_60_gm_0.jpg", "Personal Care", "Deep cleansing, prevents acne, brightens skin"],
            ["Patanjali Anti-Wrinkle Cream", "Ayurvedic anti-aging cream", 175.00, 80, "https://www.netmeds.com/images/product-v1/600x600/356247/patanjali_anti_wrinkle_cream_50_gm_0.jpg", "Personal Care", "Reduces wrinkles, firms skin, natural glow"],

            // Nutrition & Honey
            ["Patanjali Pure Honey", "100% pure natural honey", 225.00, 100, "https://www.netmeds.com/images/product-v1/600x600/15918/patanjali_pure_honey_500_gm_0.jpg", "Nutrition", "Natural sweetener, boosts immunity, energy source"],
            ["Patanjali Cow Ghee", "Pure desi cow ghee", 520.00, 60, "https://www.netmeds.com/images/product-v1/600x600/362649/patanjali_cow_ghee_1_ltr_packet_0.jpg", "Nutrition", "Good for digestion, brain health, improves immunity"],
            ["Patanjali Nutrela Soya Chunks", "High protein vegetarian food", 85.00, 200, "https://www.netmeds.com/images/product-v1/600x600/408846/nutrela_soya_chunks_200_gm_0.jpg", "Nutrition", "High protein, low fat, muscle building"],
            ["Patanjali Badam Pak", "Almond-based energy supplement", 320.00, 50, "https://www.netmeds.com/images/product-v1/600x600/15915/patanjali_badam_pak_500_gm_0.jpg", "Nutrition", "Brain tonic, improves memory, enhances strength"],
            ["Patanjali Protein Powder", "Herbal protein supplement", 450.00, 40, "https://www.netmeds.com/images/product-v1/600x600/858602/patanjali_nutrela_iso_low_carb_protein_powder_1_kg_0.jpg", "Nutrition", "Builds muscle, improves recovery, natural ingredients"],
            ["Patanjali Shatavar Churna", "Women's health supplement", 120.00, 90, "https://www.netmeds.com/images/product-v1/600x600/356229/patanjali_divya_shatavar_churna_100_gm_0.jpg", "Women's Health", "Hormonal balance, improves lactation, women's wellness"],

            // New Products from Patanjali Catalog
            ["Patanjali Divya Mukta Vati", "Natural support for blood pressure and heart health", 210.00, 150, "https://www.netmeds.com/images/product-v1/600x600/15921/patanjali_divya_mukta_vati_extra_power_120_s_0.jpg", "Heart Health", "Manages high blood pressure, calms the mind, supports cardiac wellness"],
            ["Patanjali Divya Madhunashini Vati", "Herbal support for diabetes management", 210.00, 120, "https://www.netmeds.com/images/product-v1/600x600/15919/patanjali_divya_madhunashini_vati_extra_power_120_s_0.jpg", "Diabetes", "Helps regulate blood sugar levels, improves insulin sensitivity"],
            ["Patanjali Divya Medha Vati", "Brain tonic for memory and concentration", 225.00, 100, "https://www.netmeds.com/images/product-v1/600x600/409163/patanjali_divya_medha_vati_extra_power_120_s_0.jpg", "Cognitive Health", "Enhances memory, reduces stress and anxiety, improves focus"],
            ["Patanjali Divya Coronil Kit", "Immunity booster and respiratory support kit", 545.00, 50, "https://www.netmeds.com/images/product-v1/600x600/912117/patanjali_coronil_kit_1_s_0.jpg", "Immunity", "Includes Coronil, Shwasari and Anu Tail for complete health protection"],
            ["Patanjali Divya Sanjivani Vati", "Traditional relief for fever and cold", 45.00, 200, "https://www.netmeds.com/images/product-v1/600x600/15922/patanjali_divya_sanjivani_vati_40_gm_0.jpg", "General Health", "Effective for fever, cold, cough and respiratory infections"]
        ];

        const query = `INSERT INTO ayurvedic_medicines (name, description, price, stock, image, category, benefits) VALUES ?`;
        await connection.query(query, [products]);

        console.log('✅ Successfully seeded 25 Patanjali Ayurvedic Products with Real Images!');

        // Verify
        const [count] = await connection.execute('SELECT COUNT(*) as count FROM ayurvedic_medicines');
        console.log(`Total products in database: ${count[0].count}`);

    } catch (err) {
        console.error('❌ Seeding Failed:', err);
    } finally {
        await connection.end();
        process.exit(0);
    }
}

seedAyurvedicMedicines();
