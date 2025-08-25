USE student_management;

-- Drop existing objects if they exist
DROP PROCEDURE IF EXISTS AddStudent;
DROP PROCEDURE IF EXISTS UpdateStudent;
DROP PROCEDURE IF EXISTS DeleteStudent;
DROP PROCEDURE IF EXISTS AddCourse;
DROP PROCEDURE IF EXISTS UpdateCourse;
DROP PROCEDURE IF EXISTS DeleteCourse;
DROP PROCEDURE IF EXISTS AddEnrollment;
DROP PROCEDURE IF EXISTS UpdateEnrollment;
DROP PROCEDURE IF EXISTS DeleteEnrollment;
DROP PROCEDURE IF EXISTS AddGrade;
DROP PROCEDURE IF EXISTS UpdateGrade;
DROP PROCEDURE IF EXISTS DeleteGrade;
DROP PROCEDURE IF EXISTS AddAttendance;
DROP PROCEDURE IF EXISTS UpdateAttendance;
DROP PROCEDURE IF EXISTS DeleteAttendance;
DROP PROCEDURE IF EXISTS AddUser;
DROP PROCEDURE IF EXISTS UpdateUser;
DROP PROCEDURE IF EXISTS DeleteUser;
DROP PROCEDURE IF EXISTS AddNotification;
DROP PROCEDURE IF EXISTS UpdateNotification;
DROP PROCEDURE IF EXISTS DeleteNotification;

-- Student Procedures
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
    
    IF EXISTS (SELECT 1 FROM students WHERE roll_number = p_roll_number) THEN
        SET p_status = 'Roll number already exists';
        ROLLBACK;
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
    IN p_grade VARCHAR(2),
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
    
    IF EXISTS (SELECT 1 FROM students WHERE roll_number = p_roll_number AND id != p_id) THEN
        SET p_status = 'Roll number already exists';
        ROLLBACK;
    ELSEIF EXISTS (SELECT 1 FROM students WHERE email = p_email AND id != p_id) THEN
        SET p_status = 'Email already exists';
        ROLLBACK;
    ELSE
        UPDATE students SET
            name = p_name,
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

DELIMITER //
CREATE PROCEDURE DeleteStudent(
    IN p_id INT,
    OUT p_status VARCHAR(50)
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        SET p_status = 'Error occurred';
        ROLLBACK;
    END;

    START TRANSACTION;
    
    DELETE FROM students WHERE id = p_id;
    
    IF ROW_COUNT() = 0 THEN
        SET p_status = 'Student not found';
        ROLLBACK;
    ELSE
        SET p_status = 'Success';
        COMMIT;
    END IF;
END //
DELIMITER ;

-- Course Procedures
DELIMITER //
CREATE PROCEDURE AddCourse(
    IN p_name VARCHAR(50),
    IN p_description TEXT,
    IN p_duration_months INT,
    OUT p_course_id INT,
    OUT p_status VARCHAR(50)
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        SET p_status = 'Error occurred';
        ROLLBACK;
    END;

    START TRANSACTION;
    
    IF EXISTS (SELECT 1 FROM courses WHERE name = p_name) THEN
        SET p_status = 'Course name already exists';
        ROLLBACK;
    ELSE
        INSERT INTO courses (name, description, duration_months)
        VALUES (p_name, p_description, p_duration_months);
        
        SET p_course_id = LAST_INSERT_ID();
        SET p_status = 'Success';
        COMMIT;
    END IF;
END //
DELIMITER ;

DELIMITER //
CREATE PROCEDURE UpdateCourse(
    IN p_id INT,
    IN p_name VARCHAR(50),
    IN p_description TEXT,
    IN p_duration_months INT,
    OUT p_status VARCHAR(50)
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        SET p_status = 'Error occurred';
        ROLLBACK;
    END;

    START TRANSACTION;
    
    IF EXISTS (SELECT 1 FROM courses WHERE name = p_name AND id != p_id) THEN
        SET p_status = 'Course name already exists';
        ROLLBACK;
    ELSE
        UPDATE courses SET
            name = p_name,
            description = p_description,
            duration_months = p_duration_months
        WHERE id = p_id;
        
        IF ROW_COUNT() = 0 THEN
            SET p_status = 'Course not found';
            ROLLBACK;
        ELSE
            SET p_status = 'Success';
            COMMIT;
        END IF;
    END IF;
END //
DELIMITER ;

DELIMITER //
CREATE PROCEDURE DeleteCourse(
    IN p_id INT,
    OUT p_status VARCHAR(50)
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        SET p_status = 'Error occurred';
        ROLLBACK;
    END;

    START TRANSACTION;
    
    -- Check if course exists
    IF NOT EXISTS (SELECT 1 FROM courses WHERE id = p_id) THEN
        SET p_status = 'Course not found';
        ROLLBACK;
    ELSE
        -- Delete related records first
        DELETE FROM grades WHERE course_id = p_id;
        DELETE FROM attendance WHERE course_id = p_id;
        DELETE FROM enrollments WHERE course_id = p_id;
        
        -- Finally delete the course
        DELETE FROM courses WHERE id = p_id;
        
        SET p_status = 'Success';
        COMMIT;
    END IF;
END //
DELIMITER ;

-- Enrollment Procedures
DELIMITER //
CREATE PROCEDURE AddEnrollment(
    IN p_student_id INT,
    IN p_course_id INT,
    IN p_enrollment_date DATE,
    IN p_status ENUM('Active', 'Completed', 'Dropped'),
    OUT p_enrollment_id INT,
    OUT p_result_status VARCHAR(50)
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        SET p_result_status = 'Error occurred';
        ROLLBACK;
    END;

    START TRANSACTION;
    
    IF NOT EXISTS (SELECT 1 FROM students WHERE id = p_student_id) THEN
        SET p_result_status = 'Student not found';
        ROLLBACK;
    ELSEIF NOT EXISTS (SELECT 1 FROM courses WHERE id = p_course_id) THEN
        SET p_result_status = 'Course not found';
        ROLLBACK;
    ELSEIF EXISTS (SELECT 1 FROM enrollments WHERE student_id = p_student_id AND course_id = p_course_id) THEN
        SET p_result_status = 'Student already enrolled in this course';
        ROLLBACK;
    ELSE
        INSERT INTO enrollments (student_id, course_id, enrollment_date, status)
        VALUES (p_student_id, p_course_id, p_enrollment_date, p_status);
        
        SET p_enrollment_id = LAST_INSERT_ID();
        SET p_result_status = 'Success';
        COMMIT;
    END IF;
END //
DELIMITER ;

DELIMITER //
CREATE PROCEDURE UpdateEnrollment(
    IN p_id INT,
    IN p_status ENUM('Active', 'Completed', 'Dropped'),
    OUT p_result_status VARCHAR(50)
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        SET p_result_status = 'Error occurred';
        ROLLBACK;
    END;

    START TRANSACTION;
    
    UPDATE enrollments SET status = p_status WHERE id = p_id;
    
    IF ROW_COUNT() = 0 THEN
        SET p_result_status = 'Enrollment not found';
        ROLLBACK;
    ELSE
        SET p_result_status = 'Success';
        COMMIT;
    END IF;
END //
DELIMITER ;

DELIMITER //
CREATE PROCEDURE DeleteEnrollment(
    IN p_id INT,
    OUT p_result_status VARCHAR(50)
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        SET p_result_status = 'Error occurred';
        ROLLBACK;
    END;

    START TRANSACTION;
    
    DELETE FROM enrollments WHERE id = p_id;
    
    IF ROW_COUNT() = 0 THEN
        SET p_result_status = 'Enrollment not found';
        ROLLBACK;
    ELSE
        SET p_result_status = 'Success';
        COMMIT;
    END IF;
END //
DELIMITER ;

-- Grade Procedures
DELIMITER //
CREATE PROCEDURE AddGrade(
    IN p_student_id INT,
    IN p_course_id INT,
    IN p_grade_value VARCHAR(2),
    IN p_semester VARCHAR(20),
    IN p_academic_year VARCHAR(9),
    IN p_remarks TEXT,
    OUT p_grade_id INT,
    OUT p_result_status VARCHAR(50)
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        SET p_result_status = 'Error occurred';
        ROLLBACK;
    END;

    START TRANSACTION;
    
    IF NOT EXISTS (SELECT 1 FROM students WHERE id = p_student_id) THEN
        SET p_result_status = 'Student not found';
        ROLLBACK;
    ELSEIF NOT EXISTS (SELECT 1 FROM courses WHERE id = p_course_id) THEN
        SET p_result_status = 'Course not found';
        ROLLBACK;
    ELSEIF EXISTS (SELECT 1 FROM grades WHERE student_id = p_student_id AND course_id = p_course_id AND semester = p_semester AND academic_year = p_academic_year) THEN
        SET p_result_status = 'Grade already exists for this student in this course, semester, and academic year';
        ROLLBACK;
    ELSE
        INSERT INTO grades (student_id, course_id, grade_value, semester, academic_year, remarks)
        VALUES (p_student_id, p_course_id, p_grade_value, p_semester, p_academic_year, p_remarks);
        
        SET p_grade_id = LAST_INSERT_ID();
        SET p_result_status = 'Success';
        COMMIT;
    END IF;
END //
DELIMITER ;

DELIMITER //
CREATE PROCEDURE UpdateGrade(
    IN p_id INT,
    IN p_grade_value VARCHAR(2),
    IN p_remarks TEXT,
    OUT p_result_status VARCHAR(50)
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        SET p_result_status = 'Error occurred';
        ROLLBACK;
    END;

    START TRANSACTION;
    
    UPDATE grades SET
        grade_value = p_grade_value,
        remarks = p_remarks
    WHERE id = p_id;
    
    IF ROW_COUNT() = 0 THEN
        SET p_result_status = 'Grade not found';
        ROLLBACK;
    ELSE
        SET p_result_status = 'Success';
        COMMIT;
    END IF;
END //
DELIMITER ;

DELIMITER //
CREATE PROCEDURE DeleteGrade(
    IN p_id INT,
    OUT p_result_status VARCHAR(50)
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        SET p_result_status = 'Error occurred';
        ROLLBACK;
    END;

    START TRANSACTION;
    
    DELETE FROM grades WHERE id = p_id;
    
    IF ROW_COUNT() = 0 THEN
        SET p_result_status = 'Grade not found';
        ROLLBACK;
    ELSE
        SET p_result_status = 'Success';
        COMMIT;
    END IF;
END //
DELIMITER ;

-- Attendance Procedures
DELIMITER //
CREATE PROCEDURE AddAttendance(
    IN p_student_id INT,
    IN p_course_id INT,
    IN p_date DATE,
    IN p_status ENUM('Present', 'Absent', 'Late'),
    IN p_remarks TEXT,
    OUT p_attendance_id INT,
    OUT p_result_status VARCHAR(50)
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        SET p_result_status = 'Error occurred';
        ROLLBACK;
    END;

    START TRANSACTION;
    
    IF NOT EXISTS (SELECT 1 FROM students WHERE id = p_student_id) THEN
        SET p_result_status = 'Student not found';
        ROLLBACK;
    ELSEIF NOT EXISTS (SELECT 1 FROM courses WHERE id = p_course_id) THEN
        SET p_result_status = 'Course not found';
        ROLLBACK;
    ELSEIF EXISTS (SELECT 1 FROM attendance WHERE student_id = p_student_id AND course_id = p_course_id AND date = p_date) THEN
        SET p_result_status = 'Attendance already recorded for this student on this date';
        ROLLBACK;
    ELSE
        INSERT INTO attendance (student_id, course_id, date, status, remarks)
        VALUES (p_student_id, p_course_id, p_date, p_status, p_remarks);
        
        SET p_attendance_id = LAST_INSERT_ID();
        SET p_result_status = 'Success';
        COMMIT;
    END IF;
END //
DELIMITER ;

DELIMITER //
CREATE PROCEDURE UpdateAttendance(
    IN p_id INT,
    IN p_status ENUM('Present', 'Absent', 'Late'),
    IN p_remarks TEXT,
    OUT p_result_status VARCHAR(50)
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        SET p_result_status = 'Error occurred';
        ROLLBACK;
    END;

    START TRANSACTION;
    
    UPDATE attendance SET
        status = p_status,
        remarks = p_remarks
    WHERE id = p_id;
    
    IF ROW_COUNT() = 0 THEN
        SET p_result_status = 'Attendance record not found';
        ROLLBACK;
    ELSE
        SET p_result_status = 'Success';
        COMMIT;
    END IF;
END //
DELIMITER ;

DELIMITER //
CREATE PROCEDURE DeleteAttendance(
    IN p_id INT,
    OUT p_result_status VARCHAR(50)
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        SET p_result_status = 'Error occurred';
        ROLLBACK;
    END;

    START TRANSACTION;
    
    DELETE FROM attendance WHERE id = p_id;
    
    IF ROW_COUNT() = 0 THEN
        SET p_result_status = 'Attendance record not found';
        ROLLBACK;
    ELSE
        SET p_result_status = 'Success';
        COMMIT;
    END IF;
END //
DELIMITER ;

-- User Procedures
DELIMITER //
CREATE PROCEDURE AddUser(
    IN p_username VARCHAR(50),
    IN p_password VARCHAR(255),
    IN p_role ENUM('Admin', 'Teacher', 'Staff'),
    IN p_email VARCHAR(100),
    OUT p_user_id INT,
    OUT p_result_status VARCHAR(50)
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        SET p_result_status = 'Error occurred';
        ROLLBACK;
    END;

    START TRANSACTION;
    
    IF EXISTS (SELECT 1 FROM users WHERE username = p_username) THEN
        SET p_result_status = 'Username already exists';
        ROLLBACK;
    ELSEIF EXISTS (SELECT 1 FROM users WHERE email = p_email) THEN
        SET p_result_status = 'Email already exists';
        ROLLBACK;
    ELSE
        INSERT INTO users (username, password, role, email)
        VALUES (p_username, p_password, p_role, p_email);
        
        SET p_user_id = LAST_INSERT_ID();
        SET p_result_status = 'Success';
        COMMIT;
    END IF;
END //
DELIMITER ;

DELIMITER //
CREATE PROCEDURE UpdateUser(
    IN p_id INT,
    IN p_password VARCHAR(255),
    IN p_role ENUM('Admin', 'Teacher', 'Staff'),
    IN p_email VARCHAR(100),
    OUT p_result_status VARCHAR(50)
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        SET p_result_status = 'Error occurred';
        ROLLBACK;
    END;

    START TRANSACTION;
    
    IF EXISTS (SELECT 1 FROM users WHERE email = p_email AND id != p_id) THEN
        SET p_result_status = 'Email already exists';
        ROLLBACK;
    ELSE
        UPDATE users SET
            password = p_password,
            role = p_role,
            email = p_email
        WHERE id = p_id;
        
        IF ROW_COUNT() = 0 THEN
            SET p_result_status = 'User not found';
            ROLLBACK;
        ELSE
            SET p_result_status = 'Success';
            COMMIT;
        END IF;
    END IF;
END //
DELIMITER ;

DELIMITER //
CREATE PROCEDURE DeleteUser(
    IN p_id INT,
    OUT p_result_status VARCHAR(50)
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        SET p_result_status = 'Error occurred';
        ROLLBACK;
    END;

    START TRANSACTION;
    
    DELETE FROM users WHERE id = p_id;
    
    IF ROW_COUNT() = 0 THEN
        SET p_result_status = 'User not found';
        ROLLBACK;
    ELSE
        SET p_result_status = 'Success';
        COMMIT;
    END IF;
END //
DELIMITER ;

-- Notification Procedures
DELIMITER //
CREATE PROCEDURE AddNotification(
    IN p_title VARCHAR(100),
    IN p_message TEXT,
    IN p_type ENUM('Announcement', 'Alert', 'Reminder'),
    IN p_target_role ENUM('All', 'Admin', 'Teacher', 'Staff', 'Student'),
    IN p_is_active BOOLEAN,
    OUT p_notification_id INT,
    OUT p_result_status VARCHAR(50)
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        SET p_result_status = 'Error occurred';
        ROLLBACK;
    END;

    START TRANSACTION;
    
    INSERT INTO notifications (title, message, type, target_role, is_active)
    VALUES (p_title, p_message, p_type, p_target_role, p_is_active);
    
    SET p_notification_id = LAST_INSERT_ID();
    SET p_result_status = 'Success';
    COMMIT;
END //
DELIMITER ;

DELIMITER //
CREATE PROCEDURE UpdateNotification(
    IN p_id INT,
    IN p_title VARCHAR(100),
    IN p_message TEXT,
    IN p_type ENUM('Announcement', 'Alert', 'Reminder'),
    IN p_target_role ENUM('All', 'Admin', 'Teacher', 'Staff', 'Student'),
    IN p_is_active BOOLEAN,
    OUT p_result_status VARCHAR(50)
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        SET p_result_status = 'Error occurred';
        ROLLBACK;
    END;

    START TRANSACTION;
    
    UPDATE notifications SET
        title = p_title,
        message = p_message,
        type = p_type,
        target_role = p_target_role,
        is_active = p_is_active
    WHERE id = p_id;
    
    IF ROW_COUNT() = 0 THEN
        SET p_result_status = 'Notification not found';
        ROLLBACK;
    ELSE
        SET p_result_status = 'Success';
        COMMIT;
    END IF;
END //
DELIMITER ;

DELIMITER //
CREATE PROCEDURE DeleteNotification(
    IN p_id INT,
    OUT p_result_status VARCHAR(50)
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        SET p_result_status = 'Error occurred';
        ROLLBACK;
    END;

    START TRANSACTION;
    
    DELETE FROM notifications WHERE id = p_id;
    
    IF ROW_COUNT() = 0 THEN
        SET p_result_status = 'Notification not found';
        ROLLBACK;
    ELSE
        SET p_result_status = 'Success';
        COMMIT;
    END IF;
END //
DELIMITER ; 