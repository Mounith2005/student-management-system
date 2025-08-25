USE student_management;

-- Drop existing objects if they exist
DROP TRIGGER IF EXISTS after_student_insert;
DROP TRIGGER IF EXISTS after_student_update;
DROP TRIGGER IF EXISTS before_student_delete;
DROP FUNCTION IF EXISTS GetStudentAge;
DROP FUNCTION IF EXISTS GetStudentCountByCourse;
DROP PROCEDURE IF EXISTS AddStudent;
DROP PROCEDURE IF EXISTS UpdateStudent;
DROP VIEW IF EXISTS student_statistics;
DROP TABLE IF EXISTS student_audit_log;

-- Create audit log table
CREATE TABLE student_audit_log (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT,
    action_type ENUM('INSERT', 'UPDATE', 'DELETE'),
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    old_data JSON,
    new_data JSON
);

-- Create stored procedures
DELIMITER //
CREATE PROCEDURE AddStudent(
    IN p_name VARCHAR(100),
    IN p_roll_number VARCHAR(20),
    IN p_grade VARCHAR(10),
    IN p_email VARCHAR(100),
    IN p_date_of_birth DATE,
    IN p_gender ENUM('Male', 'Female', 'Other'),
    IN p_phone_number VARCHAR(15),
    IN p_address TEXT,
    IN p_parent_name VARCHAR(100),
    IN p_parent_contact VARCHAR(15),
    IN p_course VARCHAR(50),
    IN p_enrollment_date DATE,
    OUT p_student_id INT,
    OUT p_status VARCHAR(50)
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        SET p_status = 'Error occurred';
        ROLLBACK;
    END;

    START TRANSACTION;
    
    -- Check if roll number exists
    IF EXISTS (SELECT 1 FROM students WHERE roll_number = p_roll_number) THEN
        SET p_status = 'Roll number already exists';
        ROLLBACK;
    -- Check if email exists
    ELSEIF EXISTS (SELECT 1 FROM students WHERE email = p_email) THEN
        SET p_status = 'Email already exists';
        ROLLBACK;
    ELSE
        INSERT INTO students (
            name, roll_number, grade, email, date_of_birth, gender,
            phone_number, address, parent_name, parent_contact,
            course, enrollment_date
        ) VALUES (
            p_name, p_roll_number, p_grade, p_email, p_date_of_birth, p_gender,
            p_phone_number, p_address, p_parent_name, p_parent_contact,
            p_course, p_enrollment_date
        );
        
        SET p_student_id = LAST_INSERT_ID();
        SET p_status = 'Success';
        COMMIT;
    END IF;
END //
DELIMITER ;

DELIMITER //
CREATE PROCEDURE UpdateStudent(
    IN p_id INT,
    IN p_name VARCHAR(100),
    IN p_roll_number VARCHAR(20),
    IN p_grade VARCHAR(10),
    IN p_email VARCHAR(100),
    IN p_date_of_birth DATE,
    IN p_gender ENUM('Male', 'Female', 'Other'),
    IN p_phone_number VARCHAR(15),
    IN p_address TEXT,
    IN p_parent_name VARCHAR(100),
    IN p_parent_contact VARCHAR(15),
    IN p_course VARCHAR(50),
    IN p_enrollment_date DATE,
    OUT p_status VARCHAR(50)
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        SET p_status = 'Error occurred';
        ROLLBACK;
    END;

    START TRANSACTION;
    
    -- Check if roll number exists for other students
    IF EXISTS (SELECT 1 FROM students WHERE roll_number = p_roll_number AND id != p_id) THEN
        SET p_status = 'Roll number already exists';
        ROLLBACK;
    -- Check if email exists for other students
    ELSEIF EXISTS (SELECT 1 FROM students WHERE email = p_email AND id != p_id) THEN
        SET p_status = 'Email already exists';
        ROLLBACK;
    ELSE
        UPDATE students SET
            name = p_name,
            roll_number = p_roll_number,
            grade = p_grade,
            email = p_email,
            date_of_birth = p_date_of_birth,
            gender = p_gender,
            phone_number = p_phone_number,
            address = p_address,
            parent_name = p_parent_name,
            parent_contact = p_parent_contact,
            course = p_course,
            enrollment_date = p_enrollment_date
        WHERE id = p_id;
        
        IF ROW_COUNT() = 0 THEN
            SET p_status = 'Student not found';
            ROLLBACK;
        ELSE
            SET p_status = 'Success';
            COMMIT;
        END IF;
    END IF;
END //
DELIMITER ;

-- Create functions
DELIMITER //
CREATE FUNCTION GetStudentAge(student_id INT) 
RETURNS INT
DETERMINISTIC
BEGIN
    DECLARE age INT;
    SELECT TIMESTAMPDIFF(YEAR, date_of_birth, CURDATE()) INTO age
    FROM students
    WHERE id = student_id;
    RETURN age;
END //
DELIMITER ;

DELIMITER //
CREATE FUNCTION GetStudentCountByCourse(p_course VARCHAR(50))
RETURNS INT
DETERMINISTIC
BEGIN
    DECLARE student_count INT;
    SELECT COUNT(*) INTO student_count
    FROM students
    WHERE course = p_course;
    RETURN student_count;
END //
DELIMITER ;

-- Create triggers
DELIMITER //
CREATE TRIGGER after_student_insert
AFTER INSERT ON students
FOR EACH ROW
BEGIN
    INSERT INTO student_audit_log (student_id, action_type, new_data)
    VALUES (NEW.id, 'INSERT', JSON_OBJECT(
        'name', NEW.name,
        'roll_number', NEW.roll_number,
        'grade', NEW.grade,
        'email', NEW.email
    ));
END //
DELIMITER ;

DELIMITER //
CREATE TRIGGER after_student_update
AFTER UPDATE ON students
FOR EACH ROW
BEGIN
    INSERT INTO student_audit_log (student_id, action_type, old_data, new_data)
    VALUES (NEW.id, 'UPDATE', 
        JSON_OBJECT(
            'name', OLD.name,
            'roll_number', OLD.roll_number,
            'grade', OLD.grade,
            'email', OLD.email
        ),
        JSON_OBJECT(
            'name', NEW.name,
            'roll_number', NEW.roll_number,
            'grade', NEW.grade,
            'email', NEW.email
        )
    );
END //
DELIMITER ;

DELIMITER //
CREATE TRIGGER before_student_delete
BEFORE DELETE ON students
FOR EACH ROW
BEGIN
    INSERT INTO student_audit_log (student_id, action_type, old_data)
    VALUES (OLD.id, 'DELETE', JSON_OBJECT(
        'name', OLD.name,
        'roll_number', OLD.roll_number,
        'grade', OLD.grade,
        'email', OLD.email
    ));
END //
DELIMITER ;

-- Create view
CREATE VIEW student_statistics AS
SELECT 
    course,
    COUNT(*) as total_students,
    COUNT(CASE WHEN gender = 'Male' THEN 1 END) as male_count,
    COUNT(CASE WHEN gender = 'Female' THEN 1 END) as female_count,
    AVG(TIMESTAMPDIFF(YEAR, date_of_birth, CURDATE())) as average_age
FROM students
GROUP BY course; 