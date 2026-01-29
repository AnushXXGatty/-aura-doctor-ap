<?php
// migrate_data.php
// Migrates data from SQLite (healthcare.db) to MySQL (aura_health)

$sqliteFile = __DIR__ . '/healthcare.db';
$mysqlHost = 'localhost';
$mysqlDb = 'aura_health';
$mysqlUser = 'root';
$mysqlPass = '';

echo "🚀 Starting PHP Migration...\n";

try {
    // Connect to SQLite
    if (!file_exists($sqliteFile)) {
        die("❌ SQLite file not found: $sqliteFile\n");
    }
    $sqlite = new PDO("sqlite:$sqliteFile");
    $sqlite->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    echo "✅ Connected to SQLite\n";

    // Connect to MySQL
    $mysql = new PDO("mysql:host=$mysqlHost;dbname=$mysqlDb;charset=utf8mb4", $mysqlUser, $mysqlPass);
    $mysql->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    echo "✅ Connected to MySQL\n";

    // Disable FK Checks
    $mysql->exec("SET FOREIGN_KEY_CHECKS = 0");

    // Clear Tables
    $tables = ['users', 'doctors', 'medicines', 'appointments', 'orders', 'messages', 'feedback'];
    foreach ($tables as $table) {
        $mysql->exec("TRUNCATE TABLE $table");
        echo "🧹 Cleared table: $table\n";
    }

    // --- USERS ---
    echo "👤 Migrating Users...\n";
    $query = $sqlite->query("SELECT * FROM users");
    $users = $query->fetchAll(PDO::FETCH_ASSOC);
    $stmt = $mysql->prepare("INSERT INTO users (name, email, password, phone, role, language) VALUES (:name, :email, :password, :phone, :role, :language)");
    foreach ($users as $row) {
        $stmt->execute([
            ':name' => $row['name'],
            ':email' => $row['email'],
            ':password' => $row['password'],
            ':phone' => $row['phone'],
            ':role' => $row['role'] ?? 'patient',
            ':language' => $row['language'] ?? 'en'
        ]);
    }
    echo "   -> Imported " . count($users) . " users\n";

    // --- DOCTORS ---
    echo "👨‍⚕️ Migrating Doctors...\n";
    $query = $sqlite->query("SELECT * FROM doctors");
    $doctors = $query->fetchAll(PDO::FETCH_ASSOC);
    $stmt = $mysql->prepare("INSERT INTO doctors (name, specialist, image, contact, experience, available_days, start_time, end_time) VALUES (:name, :specialist, :image, :contact, :experience, :available_days, :start_time, :end_time)");
    foreach ($doctors as $row) {
        $stmt->execute([
            ':name' => $row['name'],
            ':specialist' => $row['specialist'],
            ':image' => $row['image'],
            ':contact' => $row['contact'],
            ':experience' => $row['experience'],
            ':available_days' => $row['available_days'],
            ':start_time' => $row['start_time'],
            ':end_time' => $row['end_time']
        ]);
    }
    echo "   -> Imported " . count($doctors) . " doctors\n";

    // --- MEDICINES ---
    echo "💊 Migrating Medicines...\n";
    $query = $sqlite->query("SELECT * FROM medicines");
    $medicines = $query->fetchAll(PDO::FETCH_ASSOC);
    $stmt = $mysql->prepare("INSERT INTO medicines (name, description, price, stock, image, symptoms, category, precautions) VALUES (:name, :description, :price, :stock, :image, :symptoms, :category, :precautions)");
    foreach ($medicines as $row) {
        $stmt->execute([
            ':name' => $row['name'],
            ':description' => $row['description'],
            ':price' => $row['price'],
            ':stock' => $row['stock'],
            ':image' => $row['image'],
            ':symptoms' => $row['symptoms'] ?? null,
            ':category' => $row['category'] ?? 'General',
            ':precautions' => $row['precautions'] ?? null
        ]);
    }
    echo "   -> Imported " . count($medicines) . " medicines\n";

    // --- APPOINTMENTS ---
    echo "📅 Migrating Appointments...\n";
    $query = $sqlite->query("SELECT * FROM appointments");
    $appts = $query->fetchAll(PDO::FETCH_ASSOC);
    $stmt = $mysql->prepare("INSERT INTO appointments (user_id, doctor_name, date, time, status, type) VALUES (:user_id, :doctor_name, :date, :time, :status, :type)");
    foreach ($appts as $row) {
        $stmt->execute([
            ':user_id' => $row['user_id'],
            ':doctor_name' => $row['doctor_name'],
            ':date' => $row['date'] ?? date('Y-m-d'),
            ':time' => $row['time'] ?? '09:00',
            ':status' => $row['status'] ?? 'pending',
            ':type' => $row['type'] ?? 'General'
        ]);
    }
    // Fix IDs
    $mysql->exec("UPDATE appointments a JOIN doctors d ON a.doctor_name = d.name SET a.doctor_id = d.id");
    echo "   -> Imported " . count($appts) . " appointments\n";

    // --- ORDERS ---
    echo "🛒 Migrating Orders...\n";
    $query = $sqlite->query("SELECT * FROM orders");
    $orders = $query->fetchAll(PDO::FETCH_ASSOC);
    $stmt = $mysql->prepare("INSERT INTO orders (user_id, total_amount, status, items, date) VALUES (:user_id, :total_amount, :status, :items, :date)");
    foreach ($orders as $row) {
        $stmt->execute([
            ':user_id' => $row['user_id'],
            ':total_amount' => $row['total_amount'],
            ':status' => $row['status'],
            ':items' => $row['items'],
            ':date' => $row['date']
        ]);
    }
    echo "   -> Imported " . count($orders) . " orders\n";

    // --- MESSAGES ---
    echo "🔔 Migrating Messages...\n";
    try {
        $query = $sqlite->query("SELECT * FROM messages");
        $msgs = $query->fetchAll(PDO::FETCH_ASSOC);
        $stmt = $mysql->prepare("INSERT INTO messages (user_id, content, type, `read`, timestamp) VALUES (:user_id, :content, :type, :read, :timestamp)");
        foreach ($msgs as $row) {
            $stmt->execute([
                ':user_id' => $row['user_id'],
                ':content' => $row['content'],
                ':type' => $row['type'],
                ':read' => $row['read'] ?? 0,
                ':timestamp' => $row['timestamp'] ?? date('Y-m-d H:i:s')
            ]);
        }
        echo "   -> Imported " . count($msgs) . " messages\n";
    } catch (PDOException $e) {
        echo "   ⚠️ Messages table not found in SQLite or error ignored.\n";
    }

    // --- FEEDBACK ---
    echo "⭐ Migrating Feedback...\n";
    try {
        $query = $sqlite->query("SELECT * FROM feedback");
        $fbs = $query->fetchAll(PDO::FETCH_ASSOC);
        $stmt = $mysql->prepare("INSERT INTO feedback (user_id, name, email, rating, message) VALUES (:user_id, :name, :email, :rating, :message)");
        foreach ($fbs as $row) {
            $stmt->execute([
                ':user_id' => $row['user_id'],
                ':name' => $row['name'],
                ':email' => $row['email'],
                ':rating' => $row['rating'],
                ':message' => $row['message']
            ]);
        }
        echo "   -> Imported " . count($fbs) . " feedback entries\n";
    } catch (PDOException $e) {
        echo "   ⚠️ Feedback table not found in SQLite or error ignored.\n";
    }

    $mysql->exec("SET FOREIGN_KEY_CHECKS = 1");
    echo "✨ Migration Complete!\n";

} catch (PDOException $e) {
    die("❌ Error: " . $e->getMessage() . "\n");
}
