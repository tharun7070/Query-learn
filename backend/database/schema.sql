-- QueryLearn Database Schema
-- Sample University Management System for SQL Learning

-- Drop existing tables if they exist
DROP TABLE IF EXISTS course_assignments CASCADE;
DROP TABLE IF EXISTS enrollments CASCADE;
DROP TABLE IF EXISTS professors CASCADE;
DROP TABLE IF EXISTS courses CASCADE;
DROP TABLE IF EXISTS students CASCADE;

-- Create Students table
CREATE TABLE students (
    student_id SERIAL PRIMARY KEY,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    enrollment_date DATE,
    major VARCHAR(100),
    gpa DECIMAL(3,2),
    year_level VARCHAR(20)
);

-- Create Courses table
CREATE TABLE courses (
    course_id SERIAL PRIMARY KEY,
    course_code VARCHAR(10) UNIQUE NOT NULL,
    course_name VARCHAR(100) NOT NULL,
    credits INTEGER,
    department VARCHAR(50)
);

-- Create Professors table
CREATE TABLE professors (
    professor_id SERIAL PRIMARY KEY,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    department VARCHAR(50),
    email VARCHAR(100) UNIQUE NOT NULL,
    office_location VARCHAR(100)
);

-- Create Enrollments table (many-to-many relationship)
CREATE TABLE enrollments (
    enrollment_id SERIAL PRIMARY KEY,
    student_id INTEGER REFERENCES students(student_id) ON DELETE CASCADE,
    course_id INTEGER REFERENCES courses(course_id) ON DELETE CASCADE,
    semester VARCHAR(20),
    grade VARCHAR(2),
    enrollment_date DATE DEFAULT CURRENT_DATE
);

-- Create Course Assignments table (which professor teaches which course)
CREATE TABLE course_assignments (
    assignment_id SERIAL PRIMARY KEY,
    course_id INTEGER REFERENCES courses(course_id) ON DELETE CASCADE,
    professor_id INTEGER REFERENCES professors(professor_id) ON DELETE CASCADE,
    semester VARCHAR(20),
    max_students INTEGER DEFAULT 30
);

-- Insert sample students
INSERT INTO students (first_name, last_name, email, enrollment_date, major, gpa, year_level) VALUES
('John', 'Doe', 'john.doe@university.edu', '2022-09-01', 'Computer Science', 3.75, 'Junior'),
('Jane', 'Smith', 'jane.smith@university.edu', '2022-09-01', 'Mathematics', 3.90, 'Junior'),
('Alice', 'Johnson', 'alice.j@university.edu', '2023-01-15', 'Computer Science', 3.60, 'Sophomore'),
('Bob', 'Williams', 'bob.w@university.edu', '2021-09-01', 'Physics', 3.45, 'Senior'),
('Charlie', 'Brown', 'charlie.b@university.edu', '2023-09-01', 'Computer Science', 3.85, 'Freshman'),
('Diana', 'Davis', 'diana.d@university.edu', '2022-09-01', 'Mathematics', 3.95, 'Junior'),
('Eve', 'Miller', 'eve.m@university.edu', '2023-01-15', 'Engineering', 3.70, 'Sophomore'),
('Frank', 'Wilson', 'frank.w@university.edu', '2021-09-01', 'Computer Science', 3.55, 'Senior'),
('Grace', 'Taylor', 'grace.t@university.edu', '2023-09-01', 'Mathematics', 3.80, 'Freshman'),
('Henry', 'Anderson', 'henry.a@university.edu', '2022-09-01', 'Physics', 3.65, 'Junior');

-- Insert sample courses
INSERT INTO courses (course_code, course_name, credits, department) VALUES
('CS101', 'Introduction to Programming', 4, 'Computer Science'),
('CS201', 'Data Structures', 4, 'Computer Science'),
('CS301', 'Algorithms', 4, 'Computer Science'),
('CS401', 'Database Systems', 4, 'Computer Science'),
('MATH101', 'Calculus I', 3, 'Mathematics'),
('MATH201', 'Calculus II', 3, 'Mathematics'),
('MATH301', 'Linear Algebra', 3, 'Mathematics'),
('PHYS101', 'General Physics I', 4, 'Physics'),
('PHYS201', 'General Physics II', 4, 'Physics'),
('ENG101', 'Engineering Design', 3, 'Engineering');

-- Insert sample professors
INSERT INTO professors (first_name, last_name, department, email, office_location) VALUES
('Robert', 'Garcia', 'Computer Science', 'r.garcia@university.edu', 'CS Building 301'),
('Sarah', 'Martinez', 'Computer Science', 's.martinez@university.edu', 'CS Building 305'),
('Michael', 'Lee', 'Mathematics', 'm.lee@university.edu', 'Math Building 201'),
('Emily', 'White', 'Mathematics', 'e.white@university.edu', 'Math Building 203'),
('David', 'Clark', 'Physics', 'd.clark@university.edu', 'Physics Building 101'),
('Lisa', 'Rodriguez', 'Engineering', 'l.rodriguez@university.edu', 'Engineering Hall 401');

-- Insert sample enrollments
INSERT INTO enrollments (student_id, course_id, semester, grade) VALUES
-- John Doe's enrollments
(1, 1, 'Fall 2022', 'A'),
(1, 2, 'Spring 2023', 'A-'),
(1, 5, 'Fall 2022', 'B+'),
(1, 3, 'Fall 2023', 'A'),
-- Jane Smith's enrollments
(2, 5, 'Fall 2022', 'A'),
(2, 6, 'Spring 2023', 'A'),
(2, 7, 'Fall 2023', 'A-'),
(2, 1, 'Fall 2022', 'A'),
-- Alice Johnson's enrollments
(3, 1, 'Spring 2023', 'B+'),
(3, 2, 'Fall 2023', 'A-'),
(3, 5, 'Spring 2023', 'B'),
-- Bob Williams's enrollments
(4, 8, 'Fall 2021', 'B'),
(4, 9, 'Spring 2022', 'B+'),
(4, 4, 'Fall 2023', 'A-'),
-- Charlie Brown's enrollments
(5, 1, 'Fall 2023', 'A'),
(5, 5, 'Fall 2023', 'A-'),
-- More enrollments for variety
(6, 5, 'Fall 2022', 'A'),
(6, 6, 'Spring 2023', 'A'),
(7, 10, 'Spring 2023', 'B+'),
(7, 5, 'Spring 2023', 'A-'),
(8, 3, 'Fall 2023', 'B+'),
(8, 4, 'Fall 2023', 'A'),
(9, 5, 'Fall 2023', 'A'),
(10, 8, 'Fall 2022', 'B+'),
(10, 9, 'Spring 2023', 'A-');

-- Insert course assignments
INSERT INTO course_assignments (course_id, professor_id, semester, max_students) VALUES
(1, 1, 'Fall 2023', 40),
(2, 1, 'Spring 2024', 35),
(3, 2, 'Fall 2023', 30),
(4, 2, 'Spring 2024', 25),
(5, 3, 'Fall 2023', 50),
(6, 3, 'Spring 2024', 45),
(7, 4, 'Fall 2023', 30),
(8, 5, 'Fall 2023', 40),
(9, 5, 'Spring 2024', 35),
(10, 6, 'Spring 2024', 30);

-- Create indexes for better query performance
CREATE INDEX idx_students_major ON students(major);
CREATE INDEX idx_students_gpa ON students(gpa);
CREATE INDEX idx_courses_department ON courses(department);
CREATE INDEX idx_enrollments_student ON enrollments(student_id);
CREATE INDEX idx_enrollments_course ON enrollments(course_id);
CREATE INDEX idx_enrollments_grade ON enrollments(grade);

-- Grant permissions
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO querylearn_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO querylearn_user;
