const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const db = require('./config/db.config');

const app = express();

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

// Enable CORS
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    
    // Handle preflight requests
    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }
    next();
});

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// View table structure
app.get('/api/table-structure', (req, res) => {
    db.query('DESCRIBE students', (error, results) => {
        if (error) {
            console.error('Error getting table structure:', error);
            res.status(500).json({ error: 'Error getting table structure' });
            return;
        }
        res.json(results);
    });
});

// Get single student
app.get('/api/students/:id', (req, res) => {
    const query = 'SELECT * FROM students WHERE id = ?';
    db.query(query, [req.params.id], (error, results) => {
        if (error) {
            console.error('Error fetching student:', error);
            res.status(500).json({ error: 'Error fetching student details' });
            return;
        }
        if (results.length === 0) {
            res.status(404).json({ error: 'Student not found' });
            return;
        }
        res.json(results[0]);
    });
});

// Check if student exists
app.get('/api/students/check/:roll_number', (req, res) => {
    const query = 'SELECT * FROM students WHERE roll_number = ?';
    db.query(query, [req.params.roll_number], (error, results) => {
        if (error) {
            console.error('Error checking student:', error);
            res.status(500).json({ error: 'Error checking student' });
            return;
        }
        res.json({ exists: results.length > 0 });
    });
});

// API Routes
app.get('/api/students', (req, res) => {
    db.query('SELECT * FROM students', (error, results) => {
        if (error) {
            console.error('Error fetching students:', error);
            res.status(500).json({ error: 'Error fetching students' });
            return;
        }
        res.json(results);
    });
});

// Get statistics
app.get('/api/statistics', (req, res) => {
    const query = `
        SELECT 
            course,
            COUNT(*) as total_students,
            COUNT(CASE WHEN gender = 'Male' THEN 1 END) as male_count,
            COUNT(CASE WHEN gender = 'Female' THEN 1 END) as female_count,
            AVG(TIMESTAMPDIFF(YEAR, date_of_birth, CURDATE())) as average_age
        FROM students
        GROUP BY course
    `;
    
    db.query(query, (error, results) => {
        if (error) {
            console.error('Error fetching statistics:', error);
            res.status(500).json({ error: 'Error fetching statistics' });
            return;
        }
        res.json(results);
    });
});

// Get student age
app.get('/api/students/:id/age', (req, res) => {
    db.query('SELECT GetStudentAge(?) as age', [req.params.id], (error, results) => {
        if (error) {
            console.error('Error getting student age:', error);
            res.status(500).json({ error: 'Error getting student age' });
            return;
        }
        res.json(results[0]);
    });
});

// Get student count by course
app.get('/api/students/count/:course', (req, res) => {
    db.query('SELECT GetStudentCountByCourse(?) as count', [req.params.course], (error, results) => {
        if (error) {
            console.error('Error getting student count:', error);
            res.status(500).json({ error: 'Error getting student count' });
            return;
        }
        res.json(results[0]);
    });
});

// Get audit log
app.get('/api/audit-log', (req, res) => {
    db.query('SELECT * FROM student_audit_log ORDER BY changed_at DESC', (error, results) => {
        if (error) {
            console.error('Error fetching audit log:', error);
            res.status(500).json({ error: 'Error fetching audit log' });
            return;
        }
        res.json(results);
    });
});

// Get recent attendance records
app.get('/api/attendance/recent', (req, res) => {
    const query = `
        SELECT a.*, s.name as student_name, c.name as course_name
        FROM attendance a
        JOIN students s ON a.student_id = s.id
        JOIN courses c ON a.course_id = c.id
        ORDER BY a.date DESC, a.created_at DESC
        LIMIT 10
    `;
    
    db.query(query, (error, results) => {
        if (error) {
            console.error('Error fetching recent attendance:', error);
            res.status(500).json({ error: 'Error fetching recent attendance records' });
            return;
        }
        res.json(results);
    });
});

// Get dashboard statistics
app.get('/api/dashboard', (req, res) => {
    const query = `
        SELECT 
            (SELECT COUNT(*) FROM students) as total_students,
            (SELECT COUNT(*) FROM courses) as total_courses,
            (SELECT COUNT(*) FROM enrollments WHERE status = 'Active') as active_enrollments,
            (
                SELECT ROUND(
                    (COUNT(CASE WHEN status = 'Present' THEN 1 END) * 100.0 / COUNT(*)), 
                    1
                )
                FROM attendance 
                WHERE date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
            ) as avg_attendance
    `;
    
    db.query(query, (error, results) => {
        if (error) {
            console.error('Error fetching dashboard data:', error);
            res.status(500).json({ error: 'Error fetching dashboard statistics' });
            return;
        }
        res.json(results[0]);
    });
});

// Get recent grades
app.get('/api/grades/recent', (req, res) => {
    const query = `
        SELECT g.*, s.name as student_name, c.name as course_name
        FROM grades g
        JOIN students s ON g.student_id = s.id
        JOIN courses c ON g.course_id = c.id
        ORDER BY g.created_at DESC
        LIMIT 10
    `;
    
    db.query(query, (error, results) => {
        if (error) {
            console.error('Error fetching recent grades:', error);
            res.status(500).json({ error: 'Error fetching recent grade records' });
            return;
        }
        res.json(results);
    });
});

// Get all courses
app.get('/api/courses', (req, res) => {
    const query = 'SELECT * FROM courses ORDER BY name';
    
    db.query(query, (error, results) => {
        if (error) {
            console.error('Error fetching courses:', error);
            res.status(500).json({ error: 'Error fetching courses' });
            return;
        }
        res.json(results);
    });
});

app.post('/api/students', (req, res) => {
    const { 
        name, 
        roll_number, 
        grade, 
        email,
        date_of_birth,
        gender,
        phone_number,
        address,
        parent_name,
        parent_contact,
        course,
        enrollment_date
    } = req.body;
    
    db.query('CALL AddStudent(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, @student_id, @status)',
        [name, roll_number, grade, email, date_of_birth, gender,
         phone_number, address, parent_name, parent_contact,
         course, enrollment_date],
        (error, results) => {
            if (error) {
                console.error('Error adding student:', error);
                res.status(500).json({ error: 'Error adding student' });
                return;
            }

            db.query('SELECT @student_id as id, @status as status', (error, results) => {
                if (error) {
                    console.error('Error getting procedure result:', error);
                    res.status(500).json({ error: 'Error getting procedure result' });
                    return;
                }

                const { id, status } = results[0];
                if (status === 'Success') {
                    res.json({ message: 'Student added successfully', id });
                } else {
                    res.status(400).json({ error: status });
                }
            });
        });
});

app.put('/api/students/:id', (req, res) => {
    const { 
        name, 
        roll_number, 
        grade, 
        email,
        date_of_birth,
        gender,
        phone_number,
        address,
        parent_name,
        parent_contact,
        course,
        enrollment_date
    } = req.body;
    
    // Convert empty date strings to null
    const processedDateOfBirth = date_of_birth === '' ? null : date_of_birth;
    const processedEnrollmentDate = enrollment_date === '' ? null : enrollment_date;
    
    db.query('CALL UpdateStudent(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, @status)',
        [req.params.id, name, roll_number, grade, email, processedDateOfBirth, gender,
         phone_number, address, parent_name, parent_contact,
         course, processedEnrollmentDate],
        (error, results) => {
            if (error) {
                console.error('Error updating student:', error);
                res.status(500).json({ error: 'Error updating student' });
                return;
            }

            db.query('SELECT @status as status', (error, results) => {
                if (error) {
                    console.error('Error getting procedure result:', error);
                    res.status(500).json({ error: 'Error getting procedure result' });
                    return;
                }

                const { status } = results[0];
                if (status === 'Success') {
                    res.json({ message: 'Student updated successfully' });
                } else {
                    res.status(400).json({ error: status });
                }
            });
        });
});

app.delete('/api/students/:id', (req, res) => {
    const query = 'DELETE FROM students WHERE id = ?';
    
    db.query(query, [req.params.id], (error, results) => {
        if (error) {
            console.error('Error deleting student:', error);
            res.status(500).json({ error: 'Error deleting student' });
            return;
        }
        if (results.affectedRows === 0) {
            res.status(404).json({ error: 'Student not found' });
            return;
        }
        res.json({ message: 'Student deleted successfully' });
    });
});

// Add new course
app.post('/api/courses', (req, res) => {
    const { name, description, duration_months } = req.body;
    
    // Validate required fields
    if (!name) {
        return res.status(400).json({ message: 'Course name is required' });
    }
    
    const query = 'INSERT INTO courses (name, description, duration_months) VALUES (?, ?, ?)';
    
    db.query(query, [name, description, duration_months], (error, results) => {
        if (error) {
            console.error('Error adding course:', error);
            if (error.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ message: 'A course with this name already exists' });
            }
            return res.status(500).json({ message: 'Error adding course' });
        }
        res.status(201).json({ id: results.insertId, name, description, duration_months });
    });
});

// Get all attendance records
app.get('/api/attendance', (req, res) => {
    const query = `
        SELECT a.*, s.name as student_name, c.name as course_name
        FROM attendance a
        JOIN students s ON a.student_id = s.id
        JOIN courses c ON a.course_id = c.id
        ORDER BY a.date DESC, a.created_at DESC
    `;
    
    db.query(query, (error, results) => {
        if (error) {
            console.error('Error fetching attendance records:', error);
            res.status(500).json({ error: 'Error fetching attendance records' });
            return;
        }
        res.json(results);
    });
});

// Mark attendance
app.post('/api/attendance', (req, res) => {
    const { student_id, course_id, date, status, remarks } = req.body;
    
    db.query('CALL AddAttendance(?, ?, ?, ?, ?, @attendance_id, @result_status)',
        [student_id, course_id, date, status, remarks],
        (error, results) => {
            if (error) {
                console.error('Error marking attendance:', error);
                res.status(500).json({ error: 'Error marking attendance' });
                return;
            }

            db.query('SELECT @attendance_id as id, @result_status as status', (error, results) => {
                if (error) {
                    console.error('Error getting procedure result:', error);
                    res.status(500).json({ error: 'Error getting procedure result' });
                    return;
                }

                const { id, status } = results[0];
                if (status === 'Success') {
                    res.json({ success: true, message: 'Attendance marked successfully', id });
                } else {
                    res.status(400).json({ success: false, message: status });
                }
            });
        });
});

// Get all grades
app.get('/api/grades', (req, res) => {
    const query = `
        SELECT g.*, s.name as student_name, c.name as course_name
        FROM grades g
        JOIN students s ON g.student_id = s.id
        JOIN courses c ON g.course_id = c.id
        ORDER BY g.created_at DESC
    `;
    
    db.query(query, (error, results) => {
        if (error) {
            console.error('Error fetching grades:', error);
            res.status(500).json({ error: 'Error fetching grades' });
            return;
        }
        res.json(results);
    });
});

// Get single grade
app.get('/api/grades/:id', (req, res) => {
    const query = `
        SELECT g.*, s.name as student_name, c.name as course_name
        FROM grades g
        JOIN students s ON g.student_id = s.id
        JOIN courses c ON g.course_id = c.id
        WHERE g.id = ?
    `;
    
    db.query(query, [req.params.id], (error, results) => {
        if (error) {
            console.error('Error fetching grade:', error);
            res.status(500).json({ error: 'Error fetching grade' });
            return;
        }
        if (results.length === 0) {
            res.status(404).json({ error: 'Grade not found' });
            return;
        }
        res.json(results[0]);
    });
});

// Add grade
app.post('/api/grades', (req, res) => {
    const { student_id, course_id, grade_value, semester, academic_year, remarks } = req.body;
    
    db.query('CALL AddGrade(?, ?, ?, ?, ?, ?, @grade_id, @result_status)',
        [student_id, course_id, grade_value, semester, academic_year, remarks],
        (error, results) => {
            if (error) {
                console.error('Error adding grade:', error);
                res.status(500).json({ error: 'Error adding grade' });
                return;
            }

            db.query('SELECT @grade_id as id, @result_status as status', (error, results) => {
                if (error) {
                    console.error('Error getting procedure result:', error);
                    res.status(500).json({ error: 'Error getting procedure result' });
                    return;
                }

                const { id, status } = results[0];
                if (status === 'Success') {
                    res.json({ success: true, message: 'Grade added successfully', id });
                } else {
                    res.status(400).json({ success: false, message: status });
                }
            });
        });
});

// Update grade
app.put('/api/grades/:id', (req, res) => {
    const { grade_value, remarks } = req.body;
    
    db.query('CALL UpdateGrade(?, ?, ?, @result_status)',
        [req.params.id, grade_value, remarks],
        (error, results) => {
            if (error) {
                console.error('Error updating grade:', error);
                res.status(500).json({ error: 'Error updating grade' });
                return;
            }

            db.query('SELECT @result_status as status', (error, results) => {
                if (error) {
                    console.error('Error getting procedure result:', error);
                    res.status(500).json({ error: 'Error getting procedure result' });
                    return;
                }

                const { status } = results[0];
                if (status === 'Success') {
                    res.json({ success: true, message: 'Grade updated successfully' });
                } else {
                    res.status(400).json({ success: false, message: status });
                }
            });
        });
});

// Delete grade
app.delete('/api/grades/:id', (req, res) => {
    db.query('CALL DeleteGrade(?, @result_status)',
        [req.params.id],
        (error, results) => {
            if (error) {
                console.error('Error deleting grade:', error);
                res.status(500).json({ error: 'Error deleting grade' });
                return;
            }

            db.query('SELECT @result_status as status', (error, results) => {
                if (error) {
                    console.error('Error getting procedure result:', error);
                    res.status(500).json({ error: 'Error getting procedure result' });
                    return;
                }

                const { status } = results[0];
                if (status === 'Success') {
                    res.json({ success: true, message: 'Grade deleted successfully' });
                } else {
                    res.status(400).json({ success: false, message: status });
                }
            });
        });
});

// Get all enrollments
app.get('/api/enrollments', (req, res) => {
    const query = `
        SELECT e.*, s.name as student_name, c.name as course_name
        FROM enrollments e
        JOIN students s ON e.student_id = s.id
        JOIN courses c ON e.course_id = c.id
        ORDER BY e.enrollment_date DESC
    `;
    
    db.query(query, (error, results) => {
        if (error) {
            console.error('Error fetching enrollments:', error);
            res.status(500).json({ error: 'Error fetching enrollments' });
            return;
        }
        res.json(results);
    });
});

// Get single enrollment
app.get('/api/enrollments/:id', (req, res) => {
    const query = `
        SELECT e.*, s.name as student_name, c.name as course_name
        FROM enrollments e
        JOIN students s ON e.student_id = s.id
        JOIN courses c ON e.course_id = c.id
        WHERE e.id = ?
    `;
    
    db.query(query, [req.params.id], (error, results) => {
        if (error) {
            console.error('Error fetching enrollment:', error);
            res.status(500).json({ error: 'Error fetching enrollment' });
            return;
        }
        if (results.length === 0) {
            res.status(404).json({ error: 'Enrollment not found' });
            return;
        }
        res.json(results[0]);
    });
});

// Add enrollment
app.post('/api/enrollments', (req, res) => {
    const { student_id, course_id, enrollment_date, status } = req.body;
    
    db.query('CALL AddEnrollment(?, ?, ?, ?, @enrollment_id, @result_status)',
        [student_id, course_id, enrollment_date, status],
        (error, results) => {
            if (error) {
                console.error('Error adding enrollment:', error);
                res.status(500).json({ error: 'Error adding enrollment' });
                return;
            }

            db.query('SELECT @enrollment_id as id, @result_status as status', (error, results) => {
                if (error) {
                    console.error('Error getting procedure result:', error);
                    res.status(500).json({ error: 'Error getting procedure result' });
                    return;
                }

                const { id, status } = results[0];
                if (status === 'Success') {
                    res.json({ success: true, message: 'Enrollment added successfully', id });
                } else {
                    res.status(400).json({ success: false, message: status });
                }
            });
        });
});

// Update enrollment
app.put('/api/enrollments/:id', (req, res) => {
    const { status } = req.body;
    
    db.query('CALL UpdateEnrollment(?, ?, @result_status)',
        [req.params.id, status],
        (error, results) => {
            if (error) {
                console.error('Error updating enrollment:', error);
                res.status(500).json({ error: 'Error updating enrollment' });
                return;
            }

            db.query('SELECT @result_status as status', (error, results) => {
                if (error) {
                    console.error('Error getting procedure result:', error);
                    res.status(500).json({ error: 'Error getting procedure result' });
                    return;
                }

                const { status } = results[0];
                if (status === 'Success') {
                    res.json({ success: true, message: 'Enrollment updated successfully' });
                } else {
                    res.status(400).json({ success: false, message: status });
                }
            });
        });
});

// Delete enrollment
app.delete('/api/enrollments/:id', (req, res) => {
    db.query('CALL DeleteEnrollment(?, @result_status)',
        [req.params.id],
        (error, results) => {
            if (error) {
                console.error('Error deleting enrollment:', error);
                res.status(500).json({ error: 'Error deleting enrollment' });
                return;
            }

            db.query('SELECT @result_status as status', (error, results) => {
                if (error) {
                    console.error('Error getting procedure result:', error);
                    res.status(500).json({ error: 'Error getting procedure result' });
                    return;
                }

                const { status } = results[0];
                if (status === 'Success') {
                    res.json({ success: true, message: 'Enrollment deleted successfully' });
                } else {
                    res.status(400).json({ success: false, message: status });
                }
            });
        });
});

// Delete course
app.delete('/api/courses/:id', (req, res) => {
    db.query('CALL DeleteCourse(?, @result_status)',
        [req.params.id],
        (error, results) => {
            if (error) {
                console.error('Error deleting course:', error);
                res.status(500).json({ error: 'Error deleting course' });
                return;
            }

            db.query('SELECT @result_status as status', (error, results) => {
                if (error) {
                    console.error('Error getting procedure result:', error);
                    res.status(500).json({ error: 'Error getting procedure result' });
                    return;
                }

                const { status } = results[0];
                if (status === 'Success') {
                    res.json({ success: true, message: 'Course deleted successfully' });
                } else {
                    res.status(400).json({ success: false, message: status });
                }
            });
        });
});

// Try different ports if the default one is in use
const startServer = (port) => {
    const server = app.listen(port, () => {
        console.log(`Server is running on port ${port}`);
        console.log(`Open http://localhost:${port} in your browser`);
    }).on('error', (err) => {
        if (err.code === 'EADDRINUSE') {
            console.log(`Port ${port} is in use, trying port ${port + 1}`);
            startServer(port + 1);
        } else {
            console.error('Server error:', err);
        }
    });
};

// Start with port 4000
startServer(4000);