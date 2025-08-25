-- Create database
CREATE DATABASE IF NOT EXISTS student_management;
USE student_management;

-- Create students table
CREATE TABLE IF NOT EXISTS students (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    roll_number VARCHAR(20) UNIQUE NOT NULL,
    grade VARCHAR(2) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    date_of_birth DATE,
    gender ENUM('Male', 'Female', 'Other') NOT NULL,
    phone_number VARCHAR(15),
    address TEXT,
    parent_name VARCHAR(100),
    parent_contact VARCHAR(15),
    course VARCHAR(50),
    enrollment_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Create stored procedure for adding a new student
DELIMITER //
CREATE PROCEDURE AddStudent(
    IN p_name VARCHAR(100),
    IN p_roll_number VARCHAR(20),
    IN p_grade VARCHAR(2),
    IN p_email VARCHAR(100),
    IN p_date_of_birth DATE,
    IN p_gender ENUM('Male', 'Female', 'Other'),
    IN p_phone_number VARCHAR(15),
    IN p_address TEXT,
    IN p_parent_name VARCHAR(100),
    IN p_parent_contact VARCHAR(15),
    IN p_course VARCHAR(50),
    IN p_enrollment_date DATE
)
BEGIN
    INSERT INTO students (
        name, roll_number, grade, email, date_of_birth, gender,
        phone_number, address, parent_name, parent_contact,
        course, enrollment_date
    ) VALUES (
        p_name, p_roll_number, p_grade, p_email, p_date_of_birth, p_gender,
        p_phone_number, p_address, p_parent_name, p_parent_contact,
        p_course, p_enrollment_date
    );
END //
DELIMITER ;

-- Create stored procedure for updating a student
DELIMITER //
CREATE PROCEDURE UpdateStudent(
    IN p_id INT,
    IN p_name VARCHAR(100),
    IN p_roll_number VARCHAR(20),
    IN p_grade VARCHAR(2),
    IN p_email VARCHAR(100),
    IN p_date_of_birth DATE,
    IN p_gender ENUM('Male', 'Female', 'Other'),
    IN p_phone_number VARCHAR(15),
    IN p_address TEXT,
    IN p_parent_name VARCHAR(100),
    IN p_parent_contact VARCHAR(15),
    IN p_course VARCHAR(50),
    IN p_enrollment_date DATE
)
BEGIN
    UPDATE students
    SET name = p_name,
        roll_number = p_roll_number,
        grade = p_grade,
        email = p_email,
        date_of_birth = NULLIF(p_date_of_birth, ''),
        gender = p_gender,
        phone_number = p_phone_number,
        address = p_address,
        parent_name = p_parent_name,
        parent_contact = p_parent_contact,
        course = p_course,
        enrollment_date = NULLIF(p_enrollment_date, '')
    WHERE id = p_id;
END //
DELIMITER ;

-- Create function to get student age
DELIMITER //
CREATE FUNCTION GetStudentAge(date_of_birth DATE) 
RETURNS INT
DETERMINISTIC
BEGIN
    RETURN TIMESTAMPDIFF(YEAR, date_of_birth, CURDATE());
END //
DELIMITER ;

-- Create function to get student count by course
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