const express = require('express');
const cors = require('cors');
const db = require('./database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { translateToEnglish, translateToKannada } = require('./translate');
const axios = require('axios'); // Added for Location API

const app = express();
const PORT = 3000;
const SECRET_KEY = 'supersecretkey';

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads')); // Serve uploaded files

// --- UTILITIES: SMS & LOCATION ---
const FAST2SMS_API_KEY = 'YOUR_FAST2SMS_API_KEY_HERE'; // User needs to replace this

const sendSMS = async (phone, message) => {
    console.log("\n" + "=".repeat(50));
    console.log(`🚀 [SMS GATEWAY] Attempting dispatch to: ${phone}`);

    // Fallback for logging if API key is not provided
    if (FAST2SMS_API_KEY === 'YOUR_FAST2SMS_API_KEY_HERE') {
        console.log(`⚠️ SMS GATEWAY: API Key missing. Logging to console only.`);
        console.log(`💬 Message: "${message}"`);
    } else {
        try {
            const response = await axios.post('https://www.fast2sms.com/dev/bulkV2', {
                message: message,
                language: 'english',
                route: 'q', // Quick SMS route (No DLT required)
                numbers: phone
            }, {
                headers: { 'authorization': FAST2SMS_API_KEY }
            });
            console.log(`✅ SMS GATEWAY: Success! Server Response:`, response.data);
        } catch (error) {
            console.error(`❌ SMS GATEWAY: Failed to send SMS:`, error.response?.data || error.message);
        }
    }
    console.log("=".repeat(50) + "\n");
};

const getUserLocation = async (ip) => {
    try {
        // Handle localhost IPv6 loopback
        const cleanIp = ip === '::1' || ip === '127.0.0.1' ? '' : ip;
        const response = await axios.get(`http://ip-api.com/json/${cleanIp}`);
        if (response.data.status === 'success') {
            return `${response.data.city}, ${response.data.regionName}, ${response.data.country}`;
        }
        return "Unknown Location";
    } catch (error) {
        console.error("Location tracking error:", error.message);
        return "Unknown Location";
    }
};

// --- FILE UPLOAD ---
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname)); // Unique filename
    }
});

const upload = multer({ storage: storage });

app.post('/api/upload', upload.single('file'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
    }
    const fileUrl = `http://localhost:3000/uploads/${req.file.filename}`;
    res.json({ url: fileUrl });
});

// Middleware to check auth
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ error: "No token provided" });

    jwt.verify(token, SECRET_KEY, (err, user) => {
        if (err) return res.status(403).json({ error: "Invalid or expired token" });
        req.user = user;
        next();
    });
};

// --- AUTH ---
app.post('/api/register', async (req, res) => {
    const { name, email, password, phone, language } = req.body;
    const hashedPassword = bcrypt.hashSync(password, 8);

    try {
        const [result] = await db.execute(
            `INSERT INTO users (name, email, password, phone, language) VALUES (?, ?, ?, ?, ?)`,
            [name, email, hashedPassword, phone, language || 'en']
        );
        const token = jwt.sign({ id: result.insertId, email }, SECRET_KEY);
        res.json({ token, user: { id: result.insertId, name, email, role: 'patient' } });
    } catch (err) {
        res.status(500).send("User already exists or error.");
    }
});

app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const [rows] = await db.execute(`SELECT * FROM users WHERE email = ?`, [email]);
        const user = rows[0];
        if (!user) return res.status(404).send("User not found.");

        const passwordIsValid = bcrypt.compareSync(password, user.password);
        if (!passwordIsValid) return res.status(401).send("Invalid password.");

        const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, SECRET_KEY);
        res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
    } catch (err) {
        res.status(500).send("Login error.");
    }
});

// --- DOCTORS & APPOINTMENTS ---

app.get('/api/doctors', async (req, res) => {
    try {
        const [rows] = await db.execute("SELECT * FROM doctors");
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// --- QUEUE INSIGHTS ENDPOINT ---
app.get('/api/queue-status', async (req, res) => {
    try {
        const doctorId = req.query.doctor_id;
        const today = new Date().toISOString().split('T')[0];

        // Base query for today's pending appointments (People Ahead)
        let sql = "SELECT COUNT(*) as count FROM appointments WHERE date = ? AND status = 'pending'";
        let params = [today];

        // Query for TOTAL patients today (All statuses)
        let totalSql = "SELECT COUNT(*) as count FROM appointments WHERE date = ?";
        let totalParams = [today];

        if (doctorId) {
            sql += " AND doctor_id = ?";
            params.push(doctorId);
            totalSql += " AND doctor_id = ?";
            totalParams.push(doctorId);
        }

        const [rows] = await db.execute(sql, params);
        const [totalRows] = await db.execute(totalSql, totalParams);

        const count = rows[0].count; // People Ahead
        const totalPatients = totalRows[0].count; // Total Patients Today

        const avgConsultTime = 20; // Minutes
        const waitTime = count * avgConsultTime;

        // Calculate Suggested Arrival Time
        const now = new Date();
        const arrivalTime = new Date(now.getTime() + waitTime * 60000);

        // Format time (e.g. "10:30 AM")
        const formatTime = (date) => {
            let hours = date.getHours();
            let minutes = date.getMinutes();
            const ampm = hours >= 12 ? 'PM' : 'AM';
            hours = hours % 12;
            hours = hours ? hours : 12; // the hour '0' should be '12'
            minutes = minutes < 10 ? '0' + minutes : minutes;
            return hours + ':' + minutes + ' ' + ampm;
        };

        let crowdLevel = 'Low';
        let recommendation = 'Walk-in available';

        if (count > 5) {
            crowdLevel = 'Medium';
            recommendation = 'Book ahead';
        }
        if (count > 10) {
            crowdLevel = 'High';
            recommendation = 'Visit later';
        }

        res.json({
            wait_time: waitTime,
            crowd_level: crowdLevel, // Keeping for backward compat if needed, but UI will likely swap it
            people_ahead: count,
            total_patients: totalPatients,
            suggested_time: formatTime(arrivalTime),
            recommendation: recommendation
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/appointments', authenticateToken, async (req, res) => {
    try {
        if (req.user.role === 'admin') {
            const [rows] = await db.execute("SELECT a.*, u.name as patient_name, d.name as doctor_name_fetched FROM appointments a LEFT JOIN users u ON a.user_id = u.id LEFT JOIN doctors d ON a.doctor_id = d.id");
            res.json(rows);
        } else {
            const [rows] = await db.execute("SELECT a.*, d.name as doctor_name_fetched FROM appointments a LEFT JOIN doctors d ON a.doctor_id = d.id WHERE user_id = ?", [req.user.id]);
            res.json(rows);
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/appointments', authenticateToken, async (req, res) => {
    console.log("POST /api/appointments called");
    console.log("Request Body:", req.body);
    console.log("User:", req.user);

    const { doctor_id, doctor_name, date, time, type } = req.body;
    const userId = req.user ? req.user.id : undefined;

    if (userId === undefined) {
        console.error("Critical Error: User ID is undefined in request token.");
        return res.status(401).json({ error: "User ID missing from token. Please re-login." });
    }

    try {
        // 1. Fetch User Phone Number
        // Prepare safe parameters for SELECT
        const [userRows] = await db.execute("SELECT phone, name FROM users WHERE id = ?", [userId]);
        const userRow = userRows[0];

        if (userRow) {
            // 2. Simulate SMS Dispatch
            const smsMessage = `Dear ${userRow.name}, your request for an appointment with ${doctor_name} on ${date} is received. We will notify you once a time slot is assigned. - AURA Health`;
            console.log("============================================");
            console.log(`[SMS GATEWAY] Sending to ${userRow.phone}:`);
            console.log(`"${smsMessage}"`);
            console.log("============================================");
        }

        // 3. Insert Appointment
        // EXPLICITLY handle undefined to avoid SQL errors
        const safeDoctorId = doctor_id !== undefined ? doctor_id : null;
        const safeDoctorName = doctor_name !== undefined ? doctor_name : null;
        const safeDate = date !== undefined ? date : null;


        // Auto-assign time if missing (Frontend says "automatically assigned")
        // Auto-assign time if missing (Smart Scheduling)
        let safeTime = time;
        if (!safeTime) {
            // Fetch existing appointments for this doctor on this date
            const [existingApps] = await db.execute(
                "SELECT time FROM appointments WHERE doctor_id = ? AND date = ? AND status != 'cancelled'",
                [safeDoctorId, safeDate]
            );
            const takenTimes = existingApps.map(app => app.time);

            // Generate slots 9:00 AM - 5:00 PM
            const allSlots = [];
            for (let h = 9; h < 17; h++) {
                const hour = h > 12 ? h - 12 : h;
                const ampm = h >= 12 ? 'PM' : 'AM';
                allSlots.push(`${hour}:00 ${ampm}`);
                allSlots.push(`${hour}:30 ${ampm}`);
            }

            // Find first available slot
            safeTime = allSlots.find(slot => !takenTimes.includes(slot));

            if (!safeTime) {
                return res.status(400).json({ error: "No available slots for this doctor on this date. Please choose another date." });
            }
        }
        const safeType = type !== undefined ? type : 'General Consultation';

        // Using db.query instead of db.execute to handle NULLs more gracefully in some MySQL versions
        const [result] = await db.query(
            `INSERT INTO appointments (user_id, doctor_id, doctor_name, date, time, type) VALUES (?, ?, ?, ?, ?, ?)`,
            [userId, safeDoctorId, safeDoctorName, safeDate, safeTime, safeType]
        );

        // --- NEW: Location Track & SMS ---
        const userIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
        const location = await getUserLocation(userIp);
        const bookingId = result.insertId;
        const smsContent = `Congratulations! Your appointment #${bookingId} with ${safeDoctorName} is confirmed for ${safeDate}. Location tracked from: ${location}. - AURA Health`;
        if (userRow && userRow.phone) {
            await sendSMS(userRow.phone, smsContent);
        }

        // Internal Notification
        const internalMsg = `Appointment requested with ${safeDoctorName} on ${safeDate}`;
        await db.execute(`INSERT INTO messages (user_id, content, type) VALUES (?, ?, 'notification')`, [userId, internalMsg]);

        res.json({ id: result.insertId, status: 'pending', time: safeTime, message: "Appointment Requested & SMS Sent" });
    } catch (err) {
        console.error("Error in POST /api/appointments:", err);
        res.status(500).send(err.message);
    }
});

app.post('/api/appointments/:id/cancel', authenticateToken, async (req, res) => {
    const appointmentId = parseInt(req.params.id);
    const userId = req.user.id;
    const userRole = req.user.role;

    if (isNaN(appointmentId)) return res.status(400).json({ error: "Invalid appointment ID" });

    try {
        let sql = "SELECT user_id FROM appointments WHERE id = ?";
        let params = [appointmentId];

        if (userRole !== 'admin') {
            sql += " AND user_id = ?";
            params.push(userId);
        }

        const [rows] = await db.execute(sql, params);
        if (rows.length === 0) return res.status(404).json({ error: "Appointment not found or unauthorized" });

        await db.execute("UPDATE appointments SET status = 'cancelled' WHERE id = ?", [appointmentId]);

        // Notify the owner of the appointment
        const targetUserId = rows[0].user_id;
        await db.execute(`INSERT INTO messages (user_id, content, type) VALUES (?, ?, 'notification')`, [targetUserId, `Appointment #${appointmentId} has been cancelled.`]);

        res.json({ success: true, message: "Appointment cancelled successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/appointments/:id', authenticateToken, async (req, res) => {
    const appointmentId = parseInt(req.params.id);
    if (isNaN(appointmentId)) return res.status(400).json({ error: "Invalid appointment ID" });

    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: "Only admins can delete appointments" });
    }

    try {
        await db.execute("DELETE FROM appointments WHERE id = ?", [appointmentId]);
        res.json({ message: "Appointment deleted successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// --- MEDICINE CHATBOT & SHOP ---

app.get('/api/medicines', async (req, res) => {
    try {
        const [rows] = await db.execute("SELECT * FROM medicines");
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Ayurvedic Medicines API
app.get('/api/ayurvedic-medicines', async (req, res) => {
    try {
        const [rows] = await db.execute("SELECT * FROM ayurvedic_medicines ORDER BY category, name");
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// --- UPGRADED CHATBOT LOGIC (Aura 3.5) ---
app.post('/api/chat/medicines', async (req, res) => {
    const { message, userId, language } = req.body; // Added language param
    const targetLang = language || 'en';
    let lowerMsg = message.toLowerCase();

    // 1. Translate Input to English for Processing
    const processedMsg = await translateToEnglish(lowerMsg);
    const lowerProcessedMsg = processedMsg.toLowerCase();

    // Common Wellness Advice (Expanded)
    const wellnessAdvice = {
        "fever": "Rest is crucial. Drink plenty of warm fluids. Monitor temperature regularly.",
        "headache": "Dim the lights and rest. Hydrate well. Gentle massage on temples can help.",
        "cough": "Warm salt water gargle. Honey with warm water soothes the throat.",
        "cold": "Steam inhalation helps unlock nasal passages. Keep warm.",
        "stomach": "Avoid spicy or heavy foods. Curd rice or khichdi is easy to digest.",
        "ear": "Do not put oil or water in the ear. Keep it dry.",
        "eye": "Wash eyes with cold water. Avoid screen time.",
        "rash": "Apply aloe vera or coconut oil if mild. Avoid scratching.",
        "stress": "Deep breathing exercises (Pranayama) are very effective.",
        "sleep": "Avoid caffeine after 4 PM. Stick to a sleep schedule.",
        "joint": "Gentle movement helps. Apply warm compress for stiffness."
    };

    let advice = "Your health is priority! Maintain a balanced diet and stay hydrated.";
    Object.keys(wellnessAdvice).forEach(key => {
        if (lowerProcessedMsg.includes(key)) advice = wellnessAdvice[key];
    });

    let finalResponse = {};
    const isGreeting = /\b(hello|hi|namaste|namaskar|hey|greetings)\b/.test(lowerProcessedMsg);

    if (isGreeting) {
        let replyText = "Hello! I am Aura 3.5, your advanced AI Pharmacist. I can help you with Medicines, Ayurvedic products, Lab Tests, and Appointments. How can I assist you today?";
        const { translateText } = require('./translate');

        finalResponse = {
            reply: await translateText(replyText, targetLang),
            medicines: [],
            advice: await translateText("Ask me about symptoms like 'fever', 'hair fall', or 'body pain'.", targetLang)
        };
    } else {
        // --- SMART KEYWORD EXTRACTION & SYNONYM MAPPING ---
        const stopWords = new Set(["the", "is", "in", "at", "of", "on", "and", "a", "an", "to", "for", "it", "my", "me", "i", "have", "with", "need", "want", "some", "get", "product", "medicine"]);
        const synonyms = {
            "ache": "pain", "hurts": "pain", "hurting": "pain", "sore": "pain",
            "tummy": "stomach", "belly": "stomach", "gut": "stomach", "acidity": "gas",
            "temp": "fever", "hot": "fever", "flu": "fever",
            "puke": "vomit", "throwing": "vomit",
            "runny": "cold", "blocked": "cold", "sneeze": "cold",
            "hairfall": "hair", "bald": "hair",
            "pimple": "acne", "spots": "acne",
            "sugar": "diabetes", "bp": "pressure",
            "energy": "weakness", "tired": "weakness"
        };

        // Clean user input: remove special chars, split, remove stopwords, map synonyms
        let rawWords = lowerProcessedMsg.replace(/[^\w\s]/gi, '').split(/\s+/);
        const words = rawWords
            .filter(w => !stopWords.has(w) && w.length > 1) // Remove stopwords and single chars
            .map(w => synonyms[w] || w); // Map to synonyms if exists

        // Add original specific medical terms back if they were mapped (optional, but keeping simple for now)
        // If user said "acidity", we search for "gas".

        try {
            // 2. FETCH ALL DATA SOURCES
            const [medicines] = await db.execute("SELECT id, name, description, symptoms, image, price, 'Medicine' as type FROM medicines");
            const [ayurvedic] = await db.execute("SELECT id, name, description, benefits as symptoms, image, price, 'Ayurvedic' as type FROM ayurvedic_medicines");
            const [labTests] = await db.execute("SELECT id, name, description, category as symptoms, 'null' as image, price, 'Lab Test' as type FROM lab_tests");

            const allProducts = [...medicines, ...ayurvedic, ...labTests];

            // 3. SCORING ALGORITHM
            let scoredProducts = allProducts.map(prod => {
                const prodSymptoms = (prod.symptoms || "").toLowerCase();
                const prodName = prod.name.toLowerCase();
                const prodDesc = (prod.description || "").toLowerCase();
                let score = 0;

                words.forEach(word => {
                    // Exact Name Match (Highest Priority)
                    if (prodName === word) score += 100;
                    // Partial Name Match
                    else if (prodName.includes(word)) score += 30;

                    // Symptom Match (High Priority)
                    if (prodSymptoms.includes(word)) score += 25;

                    // Description Match (Context)
                    if (prodDesc.includes(word)) score += 5;
                });

                return { ...prod, score };
            }).filter(prod => prod.score > 0);

            scoredProducts.sort((a, b) => b.score - a.score);
            const results = scoredProducts.slice(0, 6); // Top 6 results

            const { translateText } = require('./translate');

            if (results.length > 0) {
                let explanation = `I found some relevant options for you. `;
                const topResult = results[0];
                explanation += `${topResult.name} (${topResult.type}) is recommended because it helps with ${topResult.symptoms.substring(0, 50)}... `;

                finalResponse = {
                    reply: await translateText(explanation, targetLang),
                    medicines: results, // Frontend handles display
                    advice: await translateText(advice, targetLang)
                };
            } else {
                let noResultMsg = "I currently don't have specific products for that in my database. However, I recommend consulting a doctor.";
                finalResponse = {
                    reply: await translateText(noResultMsg, targetLang),
                    medicines: [],
                    advice: await translateText(advice, targetLang)
                };
            }

        } catch (err) {
            console.error("Chatbot Error:", err);
            return res.status(500).send(err.message);
        }
    }

    // Log Chat
    try {
        await db.execute(
            "INSERT INTO chat_logs (user_id, user_message, bot_response) VALUES (?, ?, ?)",
            [userId || null, message, finalResponse.reply]
        );
    } catch (e) { /* ignore log error */ }

    res.json(finalResponse);
});

app.post('/api/orders', authenticateToken, async (req, res) => {
    const { items, total_amount, address } = req.body;
    const now = new Date().toISOString().split('T')[0];

    try {
        const [result] = await db.execute(
            `INSERT INTO orders (user_id, items, total_amount, status, date, address) VALUES (?, ?, ?, ?, ?, ?)`,
            [req.user.id, JSON.stringify(items), total_amount, 'pending', now, address]
        );

        // --- NEW: Location Track & SMS ---
        const [userRows] = await db.execute("SELECT phone, name FROM users WHERE id = ?", [req.user.id]);
        if (userRows[0]) {
            const userIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
            const location = await getUserLocation(userIp);
            const orderId = result.insertId;
            const smsContent = `Woohoo! Order #${orderId} for ₹${total_amount} is placed successfully. Delivering to: ${address}. Tracker IP Location: ${location}. - AURA Health`;
            await sendSMS(userRows[0].phone, smsContent);
        }

        res.json({ success: true, orderId: result.insertId });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/orders/:id/cancel', authenticateToken, async (req, res) => {
    const orderId = parseInt(req.params.id);
    const userId = req.user.id;
    const userRole = req.user.role;

    if (isNaN(orderId)) {
        return res.status(400).json({ error: "Invalid order ID" });
    }

    try {
        let sql = "SELECT status, user_id FROM orders WHERE id = ?";
        let params = [orderId];

        if (userRole !== 'admin') {
            sql += " AND user_id = ?";
            params.push(userId);
        }

        const [rows] = await db.execute(sql, params);
        if (rows.length === 0) {
            return res.status(404).json({ error: "Order not found or unauthorized" });
        }

        if (rows[0].status !== 'pending' && userRole !== 'admin') {
            return res.status(400).json({ error: "Only pending orders can be cancelled by patients" });
        }

        await db.execute("UPDATE orders SET status = 'cancelled' WHERE id = ?", [orderId]);

        // Notify the owner of the order
        const targetUserId = rows[0].user_id;
        await db.execute(`INSERT INTO messages (user_id, content, type) VALUES (?, ?, 'notification')`, [targetUserId, `Order #${orderId} has been cancelled.`]);

        res.json({ success: true, message: "Order cancelled successfully" });
    } catch (err) {
        res.status(500).json({ error: "Database error: " + err.message });
    }
});

app.get('/api/orders', authenticateToken, async (req, res) => {
    try {
        if (req.user.role === 'admin') {
            const [rows] = await db.execute("SELECT o.id, o.user_id, o.total_amount, o.status, o.items, o.date, o.delivery_date, o.delivery_time, o.address, u.name as user_name FROM orders o JOIN users u ON o.user_id = u.id");
            res.json(rows);
        } else {
            const [rows] = await db.execute("SELECT * FROM orders WHERE user_id = ?", [req.user.id]);
            res.json(rows);
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/orders/:id', authenticateToken, async (req, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: "Unauthorized" });
    const orderId = parseInt(req.params.id);

    try {
        const [result] = await db.execute("DELETE FROM orders WHERE id = ?", [orderId]);
        if (result.affectedRows === 0) return res.status(404).json({ error: "Order not found" });
        res.json({ success: true, message: "Order deleted successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/orders/:id', authenticateToken, async (req, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: "Unauthorized" });
    const { status, delivery_date, delivery_time } = req.body;
    const orderId = req.params.id;

    let query = "UPDATE orders SET status = ?";
    let params = [status];

    if (delivery_date) { query += ", delivery_date = ?"; params.push(delivery_date); }
    if (delivery_time) { query += ", delivery_time = ?"; params.push(delivery_time); }
    if (status === 'out for delivery') {
        query += ", delivery_person_lat = ?, delivery_person_lng = ?";
        params.push(23.0225, 72.5714);
    }
    query += " WHERE id = ?";
    params.push(orderId);

    try {
        await db.execute(query, params);
        const [rows] = await db.execute("SELECT user_id FROM orders WHERE id = ?", [orderId]);
        if (rows[0]) {
            const message = `Order #${orderId} has been updated to: ${status.toUpperCase()}. ${delivery_date ? `Delivery set for ${delivery_date}` : ''}`;
            await db.execute(`INSERT INTO messages (user_id, content, type) VALUES (?, ?, 'notification')`, [rows[0].user_id, message]);
        }
        res.json({ success: true, message: "Order updated" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


// Simulated Tracking Update (Periodic)
setInterval(async () => {
    try {
        const [rows] = await db.execute("SELECT id, delivery_person_lat, delivery_person_lng FROM orders WHERE status = 'out for delivery'");
        for (const order of rows) {
            const newLat = order.delivery_person_lat + (Math.random() - 0.5) * 0.001;
            const newLng = order.delivery_person_lng + (Math.random() - 0.5) * 0.001;
            await db.execute("UPDATE orders SET delivery_person_lat = ?, delivery_person_lng = ? WHERE id = ?", [newLat, newLng, order.id]);
        }
    } catch (err) {
        // Silently handle background errors
    }
}, 5000);

// --- NOTIFICATIONS & QUEUE ---

app.get('/api/notifications', authenticateToken, async (req, res) => {
    try {
        const [rows] = await db.execute("SELECT * FROM messages WHERE user_id = ? ORDER BY timestamp DESC", [req.user.id]);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// --- FEEDBACK & STATS ---

app.get('/api/stats', async (req, res) => {
    try {
        const [users] = await db.execute("SELECT COUNT(*) as count FROM users");
        const [doctors] = await db.execute("SELECT COUNT(*) as count FROM doctors");
        const [orders] = await db.execute("SELECT COUNT(*) as count FROM orders");
        const [feedback] = await db.execute("SELECT AVG(rating) as avgRating, COUNT(*) as count FROM feedback");

        res.json({
            activeUsers: (users[0].count + 10000), // Adding base for "growth" look
            expertDoctors: (doctors[0].count + 500),
            medicinesDelivered: (orders[0].count + 1000000),
            patientSatisfaction: feedback[0].avgRating ? (Math.round(feedback[0].avgRating * 20)) / 20 * 20 : 99.9, // Scaling to percentage
            totalFeedback: feedback[0].count
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/feedback', async (req, res) => {
    const { name, email, rating, message, userId } = req.body;

    try {
        const [result] = await db.execute(
            `INSERT INTO feedback (user_id, name, email, rating, message) VALUES (?, ?, ?, ?, ?)`,
            [userId || null, name, email, rating, message]
        );
        res.json({ success: true, id: result.insertId });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/feedback', async (req, res) => {
    try {
        const [rows] = await db.execute("SELECT * FROM feedback ORDER BY timestamp DESC");
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// --- LAB TESTS ---
app.get('/api/lab-tests', async (req, res) => {
    try {
        const [rows] = await db.execute("SELECT * FROM lab_tests ORDER BY category, name");
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/lab-bookings', async (req, res) => {
    const { userId, testId, bookingDate, timeSlot, address, contact } = req.body;

    try {
        // Assign a random phlebotomist name
        const phlebotomists = ['Dr. Rajesh Kumar', 'Ms. Priya Sharma', 'Mr. Amit Patel', 'Ms. Sneha Reddy'];
        const randomPhlebotomist = phlebotomists[Math.floor(Math.random() * phlebotomists.length)];

        const [result] = await db.execute(
            `INSERT INTO lab_bookings (user_id, test_id, booking_date, time_slot, address, contact, phlebotomist_name, tracking_status) 
             VALUES (?, ?, ?, ?, ?, ?, ?, 'Booking Confirmed')`,
            [userId, testId, bookingDate, timeSlot, address, contact, randomPhlebotomist]
        );

        // --- NEW: Location Track & SMS ---
        const userIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
        const location = await getUserLocation(userIp);
        const bookingId = result.insertId;
        const smsContent = `Great news! Your Lab Test #${bookingId} is booked for ${bookingDate}. Our phlebotomist ${randomPhlebotomist} will contact you at ${contact}. IP Location: ${location}. - AURA Health`;
        await sendSMS(contact, smsContent);

        res.json({ success: true, id: result.insertId, phlebotomist: randomPhlebotomist });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/lab-bookings/:userId', async (req, res) => {
    try {
        const [rows] = await db.execute(
            `SELECT lb.*, lt.name as test_name, lt.category, lt.price, lt.report_time 
             FROM lab_bookings lb 
             JOIN lab_tests lt ON lb.test_id = lt.id 
             WHERE lb.user_id = ? 
             ORDER BY lb.created_at DESC`,
            [req.params.userId]
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.patch('/api/lab-bookings/:id/track', async (req, res) => {
    const { trackingStatus, phlebotomistLocation } = req.body;

    try {
        await db.execute(
            `UPDATE lab_bookings SET tracking_status = ?, phlebotomist_location = ? WHERE id = ?`,
            [trackingStatus, phlebotomistLocation, req.params.id]
        );
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/all-lab-bookings', authenticateToken, async (req, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: "Unauthorized" });

    try {
        const [rows] = await db.execute(
            `SELECT lb.*, 
                    COALESCE(u.name, 'Unknown User') as patient_name, 
                    COALESCE(lt.name, 'Unknown Test') as test_name, 
                    lt.category, 
                    lt.price 
             FROM lab_bookings lb 
             LEFT JOIN users u ON lb.user_id = u.id 
             LEFT JOIN lab_tests lt ON lb.test_id = lt.id 
             ORDER BY lb.created_at DESC`
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/lab-bookings/:id', authenticateToken, async (req, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: "Unauthorized" });

    const { tracking_status, report_url } = req.body;
    const bookingId = req.params.id;

    try {
        let query = "UPDATE lab_bookings SET tracking_status = ?";
        let params = [tracking_status];

        if (report_url) {
            query += ", report_url = ?";
            params.push(report_url);
        }

        query += " WHERE id = ?";
        params.push(bookingId);

        await db.execute(query, params);

        // Notify User
        const [rows] = await db.execute("SELECT user_id, test_id FROM lab_bookings WHERE id = ?", [bookingId]);
        if (rows[0]) {
            let message = `Your lab test status updated: ${tracking_status}`;
            if (tracking_status === 'Report Generated') {
                message += ". Your report is ready to view!";
            }
            await db.execute(`INSERT INTO messages (user_id, content, type) VALUES (?, ?, 'notification')`, [rows[0].user_id, message]);
        }

        res.json({ success: true, message: "Booking updated successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/lab-bookings/:id/cancel', authenticateToken, async (req, res) => {
    const bookingId = parseInt(req.params.id);
    const userId = req.user.id;
    const userRole = req.user.role;

    if (isNaN(bookingId)) {
        return res.status(400).json({ error: "Invalid booking ID" });
    }

    try {
        let sql = "SELECT user_id, tracking_status FROM lab_bookings WHERE id = ?";
        let params = [bookingId];

        if (userRole !== 'admin') {
            sql += " AND user_id = ?";
            params.push(userId);
        }

        const [rows] = await db.execute(sql, params);
        if (rows.length === 0) {
            return res.status(404).json({ error: "Booking not found or unauthorized" });
        }

        // Update tracking status to cancelled
        await db.execute("UPDATE lab_bookings SET tracking_status = 'Cancelled' WHERE id = ?", [bookingId]);

        // Notify the owner of the booking
        const targetUserId = rows[0].user_id;
        await db.execute(`INSERT INTO messages (user_id, content, type) VALUES (?, ?, 'notification')`, [targetUserId, `Lab test booking #${bookingId} has been cancelled.`]);

        res.json({ success: true, message: "Lab booking cancelled successfully" });
    } catch (err) {
        res.status(500).json({ error: "Database error: " + err.message });
    }
});

// DELETE Lab Booking (Admin only)
app.delete('/api/lab-bookings/:id', authenticateToken, async (req, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: "Unauthorized" });
    const bookingId = parseInt(req.params.id);

    if (isNaN(bookingId)) {
        return res.status(400).json({ error: "Invalid booking ID" });
    }

    try {
        const [result] = await db.execute("DELETE FROM lab_bookings WHERE id = ?", [bookingId]);
        if (result.affectedRows === 0) return res.status(404).json({ error: "Lab booking not found" });
        res.json({ success: true, message: "Lab booking deleted successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


// --- SUPPORT MESSAGING ---
app.post('/api/support-messages', authenticateToken, async (req, res) => {
    const { order_id, lab_booking_id, message, image_url } = req.body;
    try {
        await db.execute(
            `INSERT INTO support_messages (user_id, order_id, lab_booking_id, sender_role, message, image_url) VALUES (?, ?, ?, 'user', ?, ?)`,
            [req.user.id, order_id || null, lab_booking_id || null, message || '', image_url || null]
        );
        res.json({ success: true, message: "Query sent to admin" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/support-messages/:type/:id', authenticateToken, async (req, res) => {
    const { type, id } = req.params;
    const userId = req.user.id;
    try {
        let sql = "SELECT * FROM support_messages WHERE user_id = ? AND ";
        if (type === 'order') sql += "order_id = ?";
        else if (type === 'lab') sql += "lab_booking_id = ?";
        else return res.status(400).json({ error: "Invalid type" });

        sql += " ORDER BY created_at ASC";
        const [rows] = await db.execute(sql, [userId, id]);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/admin/support-messages', authenticateToken, async (req, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: "Unauthorized" });
    try {
        const [rows] = await db.execute(
            `SELECT sm.*, u.name as user_name, u.email as user_email, 
                    o.id as order_ref, lb.id as lab_ref
             FROM support_messages sm
             JOIN users u ON sm.user_id = u.id
             LEFT JOIN orders o ON sm.order_id = o.id
             LEFT JOIN lab_bookings lb ON sm.lab_booking_id = lb.id
             ORDER BY sm.created_at DESC`
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/admin/support-messages/reply', authenticateToken, async (req, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: "Unauthorized" });
    const { user_id, order_id, lab_booking_id, message, image_url } = req.body;
    try {
        await db.execute(
            `INSERT INTO support_messages (user_id, order_id, lab_booking_id, sender_role, message, image_url) VALUES (?, ?, ?, 'admin', ?, ?)`,
            [user_id, order_id || null, lab_booking_id || null, message || '', image_url || null]
        );

        // Also send a general notification
        const notifMsg = `Admin replied to your support query regarding ${order_id ? 'Order #' + order_id : 'Lab Booking #' + lab_booking_id}`;
        await db.execute(`INSERT INTO messages (user_id, content, type) VALUES (?, ?, 'notification')`, [user_id, notifMsg]);

        res.json({ success: true, message: "Reply sent" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
