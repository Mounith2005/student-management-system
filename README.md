# Student Management System

A web-based Student Management System built with Node.js, Express, and MySQL.

## Features

- Add new students
- View all students
- Edit student information
- Delete students
- Responsive design
- Real-time updates

## Prerequisites

- Node.js (v14 or higher)
- MySQL Server
- MySQL Workbench

## Setup Instructions

1. Clone the repository:
```bash
git clone <repository-url>
cd student-management-system
```

2. Install dependencies:
```bash
npm install
```

3. Create MySQL Database:
   - Open MySQL Workbench
   - Create a new database named `student_management`
   - Run the following SQL query to create the students table:

```sql
CREATE DATABASE student_management;
USE student_management;

CREATE TABLE students (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    roll_number VARCHAR(20) NOT NULL UNIQUE,
    grade VARCHAR(10) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    date_of_birth DATE,
    gender ENUM('Male', 'Female', 'Other'),
    phone_number VARCHAR(15),
    address TEXT,
    parent_name VARCHAR(100),
    parent_contact VARCHAR(15),
    course VARCHAR(50),
    enrollment_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

4. Run the stored procedures:
```sql
source F:/DBMS project/database/plsql_operations.sql;
```

5. Exit MySQL and restart the Node.js server:
```sh
exit;
node server.js
```