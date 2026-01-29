const http = require('http');

const data = JSON.stringify({ message: 'fever', userId: 1 });

const options = {
    hostname: 'localhost',
    port: 3000,
    path: '/api/chat/medicines',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': data.length
    }
};

const req = http.request(options, (res) => {
    let body = '';
    res.on('data', (chunk) => body += chunk);
    res.on('end', () => {
        console.log('--- Testing Chatbot for "fever" ---');
        console.log('Status:', res.statusCode);
        const parsed = JSON.parse(body);
        console.log('Reply:', parsed.reply);
    });
});

req.on('error', (e) => {
    console.error(`❌ Test failed (Is the server running?): ${e.message}`);
});

req.write(data);
req.end();
