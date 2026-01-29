const mysql = require('mysql2');

const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'aura_health',
    multipleStatements: true
});

const query = `
    DELETE t1 FROM ayurvedic_medicines t1
    INNER JOIN ayurvedic_medicines t2 
    WHERE 
        t1.id > t2.id AND 
        t1.name = t2.name;
`;

connection.query(query, (err, result) => {
    if (err) {
        console.error('Error deleting duplicates:', err);
    } else {
        console.log(`Deleted ${result.affectedRows} duplicate records.`);
    }
    connection.end();
});
