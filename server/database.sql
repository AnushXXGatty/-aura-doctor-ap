-- Database Schema for Aura Health Platform

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    email TEXT UNIQUE,
    password TEXT,
    phone TEXT,
    role TEXT DEFAULT 'patient', -- 'patient', 'admin', 'doctor'
    language TEXT DEFAULT 'en'
);

-- Appointments Table
CREATE TABLE IF NOT EXISTS appointments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    doctor_name TEXT,
    date TEXT,
    time TEXT,
    status TEXT DEFAULT 'pending', -- 'pending', 'confirmed', 'cancelled', 'completed'
    type TEXT, -- 'checkup', 'consultation'
    FOREIGN KEY(user_id) REFERENCES users(id)
);

-- Medicines Table
CREATE TABLE IF NOT EXISTS medicines (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    description TEXT,
    price REAL,
    stock INTEGER,
    image TEXT
);

-- Orders Table
CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    total_amount REAL,
    status TEXT DEFAULT 'pending', -- 'pending', 'confirmed', 'cancelled', 'out for delivery', 'delivered'
    items TEXT, -- JSON string of items
    date TEXT,
    FOREIGN KEY(user_id) REFERENCES users(id)
);

-- Messages/Notifications Table
CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    content TEXT,
    type TEXT, -- 'notification', 'inbox'
    read INTEGER DEFAULT 0,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
);

-- Initial Seed Data for Medicines
INSERT INTO medicines (name, price, stock, description) VALUES 
('Paracetamol', 5.00, 100, 'Fever reducer'),
('Vitamin C', 10.00, 50, 'Immunity booster'),
('Cough Syrup', 12.50, 30, 'For dry cough');
