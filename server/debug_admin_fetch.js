const http = require('http');

function postRequest(path, data) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 3000,
            path: path,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': data.length
            }
        };

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', chunk => body += chunk);
            res.on('end', () => resolve({ status: res.statusCode, body: JSON.parse(body) }));
        });

        req.on('error', reject);
        req.write(data);
        req.end();
    });
}

function getRequest(path, token) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 3000,
            path: path,
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        };

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', chunk => body += chunk);
            res.on('end', () => {
                try {
                    resolve({ status: res.statusCode, body: JSON.parse(body) });
                } catch (e) {
                    resolve({ status: res.statusCode, body: body }); // Return text if not JSON
                }
            });
        });

        req.on('error', reject);
        req.end();
    });
}

async function debug() {
    try {
        console.log("1. Logging in...");
        const loginData = JSON.stringify({ email: 'admin@aura.com', password: 'admin123' });
        const loginRes = await postRequest('/api/login', loginData);

        console.log("Login Status:", loginRes.status);
        if (loginRes.status !== 200) {
            console.error("Login failed:", loginRes.body);
            return;
        }

        const token = loginRes.body.token;
        console.log("Token obtained.");

        console.log("\n2. Fetching Lab Bookings...");
        const fetchRes = await getRequest('/api/all-lab-bookings', token);
        console.log("Fetch Status:", fetchRes.status);

        if (fetchRes.status === 200) {
            console.log("Data count:", Array.isArray(fetchRes.body) ? fetchRes.body.length : "Not array");
            if (Array.isArray(fetchRes.body) && fetchRes.body.length > 0) {
                console.log("First item:", JSON.stringify(fetchRes.body[0], null, 2));
            } else {
                console.log("Body:", JSON.stringify(fetchRes.body, null, 2));
            }
        } else {
            console.error("Fetch failed:", fetchRes.body);
        }

    } catch (err) {
        console.error("Error:", err);
    }
}

debug();
