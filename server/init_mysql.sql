-- Create Database
CREATE DATABASE IF NOT EXISTS aura_health;
USE aura_health;

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255),
    email VARCHAR(255) UNIQUE,
    password VARCHAR(255),
    phone VARCHAR(20),
    role VARCHAR(50) DEFAULT 'patient',
    language VARCHAR(10) DEFAULT 'en'
);

-- Doctors Table
CREATE TABLE IF NOT EXISTS doctors (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255),
    specialist VARCHAR(255),
    image TEXT,
    contact VARCHAR(20),
    experience VARCHAR(50),
    available_days VARCHAR(255),
    start_time VARCHAR(10),
    end_time VARCHAR(10)
);

-- Appointments Table
CREATE TABLE IF NOT EXISTS appointments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    doctor_id INT,
    doctor_name VARCHAR(255),
    date DATE,
    time VARCHAR(20),
    status VARCHAR(50) DEFAULT 'pending',
    type VARCHAR(50),
    FOREIGN KEY(user_id) REFERENCES users(id),
    FOREIGN KEY(doctor_id) REFERENCES doctors(id)
);

-- Medicines Table
CREATE TABLE IF NOT EXISTS medicines (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255),
    description TEXT,
    price DECIMAL(10, 2),
    stock INT,
    image TEXT,
    symptoms TEXT
);

-- Orders Table
CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    total_amount DECIMAL(10, 2),
    status VARCHAR(50) DEFAULT 'pending',
    items JSON,
    date DATE,
    delivery_date DATE,
    delivery_time VARCHAR(20),
    address TEXT,
    delivery_person_lat DECIMAL(10, 8),
    delivery_person_lng DECIMAL(11, 8),
    FOREIGN KEY(user_id) REFERENCES users(id)
);

-- Notifications/Messages Table
CREATE TABLE IF NOT EXISTS messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    content TEXT,
    type VARCHAR(50),
    `read` TINYINT(1) DEFAULT 0,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
);

-- Chat Logs Table (New)
CREATE TABLE IF NOT EXISTS chat_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL,
    user_message TEXT,
    bot_response TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
);
