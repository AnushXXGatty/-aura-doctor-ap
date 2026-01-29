-- Aura Health Comprehensive Schema
CREATE DATABASE IF NOT EXISTS aura_health;
USE aura_health;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS messages, chat_logs, orders, appointments, medicines, doctors, users;
SET FOREIGN_KEY_CHECKS = 1;

-- 1. Users Table (Patients & Admins)
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    role VARCHAR(50) DEFAULT 'patient',
    language VARCHAR(10) DEFAULT 'en',
    address TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Doctors Table
CREATE TABLE IF NOT EXISTS doctors (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    specialist VARCHAR(255) NOT NULL,
    image TEXT,
    contact VARCHAR(20),
    experience VARCHAR(50),
    available_days VARCHAR(255), -- e.g. "Mon,Tue,Wed"
    start_time VARCHAR(10),
    end_time VARCHAR(10),
    fee DECIMAL(10, 2) DEFAULT 500.00,
    rating DECIMAL(2, 1) DEFAULT 4.5
);

-- 3. Medicines Table (Pharmacy Store Products)
CREATE TABLE IF NOT EXISTS medicines (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    stock INT DEFAULT 0,
    image TEXT,
    symptoms TEXT, -- For chatbot search matching
    category VARCHAR(100) DEFAULT 'General'
);

-- 4. Appointments Table
CREATE TABLE IF NOT EXISTS appointments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    doctor_id INT,
    doctor_name VARCHAR(255),
    date DATE NOT NULL,
    time VARCHAR(20) NOT NULL,
    status VARCHAR(50) DEFAULT 'pending',
    type VARCHAR(50) DEFAULT 'General Consultation',
    notes TEXT,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY(doctor_id) REFERENCES doctors(id) ON DELETE SET NULL
);

-- 5. Orders Table (Pharmacy Purchases)
CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    total_amount DECIMAL(10, 2) NOT NULL,
    status VARCHAR(50) DEFAULT 'pending', -- pending, out_for_delivery, delivered, cancelled
    items JSON, -- Snapshot of items at time of purchase
    address TEXT,
    date DATE,
    delivery_date DATE,
    delivery_time VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 6. Chat Logs Table
CREATE TABLE IF NOT EXISTS chat_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL,
    user_message TEXT,
    bot_response TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- 7. Notifications/Messages
CREATE TABLE IF NOT EXISTS messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    content TEXT,
    type VARCHAR(50), -- info, alert, appointment
    `read` TINYINT(1) DEFAULT 0,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);
