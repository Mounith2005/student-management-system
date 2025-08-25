const mysql = require('mysql2');

const connection = mysql.createConnection({
    host: 'localhost',
    user: 'student',
    password: '123456789', // Update this with your actual MySQL password
    database: 'student_management',
    port: 3306
});

connection.connect(error => {
    if (error) {
        console.error('Error connecting to the database:', error);
        return;
    }
    console.log("Successfully connected to the database.");
});

module.exports = connection; 