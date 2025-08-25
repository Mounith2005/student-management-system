-- Drop existing triggers if they exist
DROP TRIGGER IF EXISTS before_student_insert;
DROP TRIGGER IF EXISTS before_student_update;
DROP TRIGGER IF EXISTS after_student_insert;
DROP TRIGGER IF EXISTS after_student_update;
DROP TRIGGER IF EXISTS before_student_delete;

-- Trigger to validate student age before insertion
DELIMITER //
CREATE TRIGGER before_student_insert
BEFORE INSERT ON students
FOR EACH ROW
BEGIN
    DECLARE age INT;
    SET age = TIMESTAMPDIFF(YEAR, NEW.date_of_birth, CURDATE());
    
    IF age < 15 OR age > 30 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Student age must be between 15 and 30 years';
    END IF;
END //
DELIMITER ;

-- Trigger to validate student age before update
DELIMITER //
CREATE TRIGGER before_student_update
BEFORE UPDATE ON students
FOR EACH ROW
BEGIN
    DECLARE age INT;
    SET age = TIMESTAMPDIFF(YEAR, NEW.date_of_birth, CURDATE());
    
    IF age < 15 OR age > 30 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Student age must be between 15 and 30 years';
    END IF;
END //
DELIMITER ;

-- Trigger to log student insertions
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
        'email', NEW.email,
        'date_of_birth', NEW.date_of_birth,
        'gender', NEW.gender,
        'phone_number', NEW.phone_number,
        'address', NEW.address,
        'parent_name', NEW.parent_name,
        'parent_contact', NEW.parent_contact,
        'course', NEW.course,
        'enrollment_date', NEW.enrollment_date
    ));
END //
DELIMITER ;

-- Trigger to log student updates
DELIMITER //
CREATE TRIGGER after_student_update
AFTER UPDATE ON students
FOR EACH ROW
BEGIN
    -- Only log if there are actual changes
    IF OLD.name != NEW.name OR 
       OLD.roll_number != NEW.roll_number OR 
       OLD.grade != NEW.grade OR 
       OLD.email != NEW.email OR 
       OLD.date_of_birth != NEW.date_of_birth OR 
       OLD.gender != NEW.gender OR 
       OLD.phone_number != NEW.phone_number OR 
       OLD.address != NEW.address OR 
       OLD.parent_name != NEW.parent_name OR 
       OLD.parent_contact != NEW.parent_contact OR 
       OLD.course != NEW.course OR 
       OLD.enrollment_date != NEW.enrollment_date THEN
        
        INSERT INTO student_audit_log (student_id, action_type, old_data, new_data)
        VALUES (NEW.id, 'UPDATE', 
            JSON_OBJECT(
                'name', OLD.name,
                'roll_number', OLD.roll_number,
                'grade', OLD.grade,
                'email', OLD.email,
                'date_of_birth', OLD.date_of_birth,
                'gender', OLD.gender,
                'phone_number', OLD.phone_number,
                'address', OLD.address,
                'parent_name', OLD.parent_name,
                'parent_contact', OLD.parent_contact,
                'course', OLD.course,
                'enrollment_date', OLD.enrollment_date
            ),
            JSON_OBJECT(
                'name', NEW.name,
                'roll_number', NEW.roll_number,
                'grade', NEW.grade,
                'email', NEW.email,
                'date_of_birth', NEW.date_of_birth,
                'gender', NEW.gender,
                'phone_number', NEW.phone_number,
                'address', NEW.address,
                'parent_name', NEW.parent_name,
                'parent_contact', NEW.parent_contact,
                'course', NEW.course,
                'enrollment_date', NEW.enrollment_date
            )
        );
    END IF;
END //
DELIMITER ;

-- Trigger to log student deletions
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
        'email', OLD.email,
        'date_of_birth', OLD.date_of_birth,
        'gender', OLD.gender,
        'phone_number', OLD.phone_number,
        'address', OLD.address,
        'parent_name', OLD.parent_name,
        'parent_contact', OLD.parent_contact,
        'course', OLD.course,
        'enrollment_date', OLD.enrollment_date
    ));
END //
DELIMITER ; 