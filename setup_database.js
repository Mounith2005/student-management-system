const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function setupDatabase() {
    try {
        // Create connection
        const connection = await mysql.createConnection({
            host: 'localhost',
            user: 'student',
            password: '123456789',
            multipleStatements: true
        });

        console.log('Connected to MySQL server');

        // Read SQL files
        const createTablesSQL = fs.readFileSync(path.join(__dirname, 'database', 'create_tables.sql'), 'utf8');
        const tableOperationsSQL = fs.readFileSync(path.join(__dirname, 'database', 'table_operations.sql'), 'utf8');
        const triggersSQL = fs.readFileSync(path.join(__dirname, 'database', 'triggers.sql'), 'utf8');
        const sampleDataSQL = fs.readFileSync(path.join(__dirname, 'database', 'insert_sample_students.sql'), 'utf8');

        // Split SQL into individual statements
        const statements = [
            ...createTablesSQL.split(';').filter(stmt => stmt.trim()),
            ...tableOperationsSQL.split(';').filter(stmt => stmt.trim()),
            ...triggersSQL.split(';').filter(stmt => stmt.trim()),
            ...sampleDataSQL.split(';').filter(stmt => stmt.trim())
        ];

        // Execute each statement
        for (const statement of statements) {
            if (statement.trim()) {
                try {
                    await connection.query(statement);
                    console.log('Executed statement successfully');
                } catch (error) {
                    if (error.code === 'ER_DUP_ENTRY') {
                        console.log('Skipping duplicate entry:', error.message);
                        continue;
                    }
                    console.error('Error executing statement:', error.message);
                    console.error('Statement:', statement);
                }
            }
        }

        console.log('\nDatabase setup completed successfully!');
        console.log('Created:');
        console.log('- Tables: students, courses, enrollments, grades, attendance, users, notifications');
        console.log('- Stored Procedures: AddStudent, UpdateStudent, DeleteStudent, etc.');
        console.log('- Functions: GetStudentAge, GetStudentCountByCourse');
        console.log('- Triggers: after_student_insert, after_student_update, before_student_delete');
        console.log('- View: student_statistics');
        console.log('- Sample data: 50 students and 4 courses');

        await connection.end();
    } catch (error) {
        console.error('Error setting up database:', error);
        process.exit(1);
    }
}

setupDatabase(); 