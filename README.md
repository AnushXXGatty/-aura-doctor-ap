# Aura Health - Premium Healthcare Platform

This is a high-end healthcare appointment and medicine ordering system with AI-driven features.

## Prerequisites
- **Node.js**: Installed on your machine.
- **XAMPP**: Required for MySQL database.
  - Ensure **Apache** and **MySQL** services are running in XAMPP Control Panel.

## Quick Start (Recommended)
Double-click the `start_app.bat` file in this directory. 
- It will automatically install dependencies (if missing).
- It opens the Node.js API server and the React Client in separate windows.
- It launches the application in your default browser at `http://localhost:5173`.

## Manual Setup Instructions

### 1. Database Setup
- Start **Apache** and **MySQL** in XAMPP.
- The server will automatically create the database `aura_health` and necessary tables on the first run.

### 2. Backend Setup
1.  Open a terminal.
2.  Navigate to the server folder: `cd server`
3.  Install dependencies:
    ```bash
    npm install
    ```
4.  Start the server:
    ```bash
    node server.js
    ```
    The server runs on `http://localhost:3000`.

### 3. Frontend Setup
1.  Open a **new** terminal window.
2.  Navigate to the client folder: `cd client`
3.  Install dependencies:
    ```bash
    npm install
    ```
4.  Start the development server:
    ```bash
    npm run dev
    ```
5.  Open `http://localhost:5173` in your browser.

## Features Guide

-   **Attractive Splash Screen**: Premium animated intro on load.
-   **AI Queue Predictor**: Login -> Go to Dashboard -> See "AI Queue Insights" (Mocked logic based on time of day).
-   **Voice Assistant**: Click the floating microphone icon -> Select Language (Tulu, Kannada, etc.) to see simulated responses.
-   **Medicine Shop**: Navigate to "Medicines" to browse and add items to cart.
-   **Admin Panel**: Login with `admin@aura.com` / `admin123`.

