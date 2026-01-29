/* Database Schema for Aura Health Platform (MySQL/MariaDB Compatible) */

/* Create Database and Use It */
CREATE DATABASE IF NOT EXISTS healthcare_db;
USE healthcare_db;

/* Users Table */
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255),
    email VARCHAR(255) UNIQUE,
    password VARCHAR(255),
    phone VARCHAR(50),
    role VARCHAR(20) DEFAULT 'patient', /* values: patient, admin, doctor */
    language VARCHAR(10) DEFAULT 'en'
);

/* Appointments Table */
CREATE TABLE IF NOT EXISTS appointments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    doctor_name VARCHAR(255),
    date VARCHAR(50),
    time VARCHAR(50),
    status VARCHAR(50) DEFAULT 'pending', /* values: pending, confirmed, cancelled, completed */
    type VARCHAR(50), /* values: checkup, consultation */
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);

/* Medicines Table */
CREATE TABLE IF NOT EXISTS medicines (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255),
    description TEXT,
    price DECIMAL(10, 2),
    stock INT,
    image TEXT
);

/* Orders Table */
CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    total_amount DECIMAL(10, 2),
    status VARCHAR(50) DEFAULT 'pending',
    items TEXT, /* JSON string of items */
    date VARCHAR(50),
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);

/* Messages/Notifications Table */
CREATE TABLE IF NOT EXISTS messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    content TEXT,
    type VARCHAR(50), /* notification, inbox */
    `read` TINYINT(1) DEFAULT 0,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);

/* Initial Seed Data for Medicines */
INSERT INTO medicines (name, price, stock, description) VALUES 
('Paracetamol', 5.00, 100, 'Fever reducer'),
('Vitamin C', 10.00, 50, 'Immunity booster'),
('Cough Syrup', 12.50, 30, 'For dry cough');

/* Feedback Table */
CREATE TABLE IF NOT EXISTS feedback (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    name VARCHAR(255),
    email VARCHAR(255),
    rating INT,
    message TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE SET NULL
);
