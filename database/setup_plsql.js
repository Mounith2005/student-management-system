const mysql = require('mysql2');
const fs = require('fs');
const path = require('path');

// Create connection
const connection = mysql.createConnection({
    host: 'localhost',
    user: 'student',
    password: '123456789',
    database: 'student_management',
    multipleStatements: true
});

// Read SQL file
const sqlFile = path.join(__dirname, 'setup_plsql.sql');
const sql = fs.readFileSync(sqlFile, 'utf8');

// Split SQL into individual statements
const statements = sql
    .split(';')
    .map(statement => statement.trim())
    .filter(statement => statement.length > 0);

// Execute statements one by one
async function executeStatements() {
    try {
        await connection.connect();
        console.log('Successfully connected to the database.');

        for (const statement of statements) {
            try {
                await connection.query(statement);
                console.log('Executed:', statement.substring(0, 50) + '...');
            } catch (error) {
                console.error('Error executing statement:', error.message);
                console.error('Statement:', statement);
            }
        }

        console.log('\nPL/SQL setup completed.');
        console.log('Created:');
        console.log('- Stored Procedures: AddStudent, UpdateStudent');
        console.log('- Functions: GetStudentAge, GetStudentCountByCourse');
        console.log('- Triggers: after_student_insert, after_student_update, before_student_delete');
        console.log('- View: student_statistics');
        console.log('- Table: student_audit_log');
    } catch (error) {
        console.error('Error:', error.message);
    } finally {
        connection.end();
    }
}

executeStatements(); 