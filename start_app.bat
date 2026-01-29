@echo off
echo Starting Aura Health Platform...

:: Check and Install Server Dependencies
if not exist "server\node_modules" (
    echo Installing server dependencies...
    cd server
    call npm install
    cd ..
)

:: Check and Install Client Dependencies
if not exist "client\node_modules" (
    echo Installing client dependencies...
    cd client
    call npm install
    cd ..
)

:: Start Server
start "Aura Server" cmd /k "cd server && echo Starting Server... && node server.js"

:: Start Client
start "Aura Client" cmd /k "cd client && echo Starting Client... && npm run dev"

echo.
echo Both Server and Client are launching in new windows.
echo Please wait for the browser to open or go to http://localhost:5173
echo.
pause
