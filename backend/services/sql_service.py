"""
SQL Service for database operations
Handles query execution, validation, and schema extraction
"""

import psycopg2
import sqlparse
from psycopg2 import sql


class SQLService:
    """Service for SQL operations and database interactions"""
    
    def __init__(self, db_url):
        """
        Initialize SQL Service with database URL
        
        Args:
            db_url (str): PostgreSQL connection string
        """
        self.db_url = db_url
    
    def get_schema_info(self):
        """
        Extract database schema information for LLM context
        
        Returns:
            str: Formatted schema information
        """
        try:
            conn = psycopg2.connect(self.db_url)
            cursor = conn.cursor()
            
            # Get all tables
            cursor.execute("""
                SELECT table_name 
                FROM information_schema.tables 
                WHERE table_schema = 'public'
                ORDER BY table_name
            """)
            tables = cursor.fetchall()
            
            schema_info = "DATABASE SCHEMA:\n\n"
            
            for (table_name,) in tables:
                schema_info += f"Table: {table_name}\n"
                
                # Get columns for each table
                cursor.execute("""
                    SELECT column_name, data_type, is_nullable
                    FROM information_schema.columns
                    WHERE table_name = %s
                    ORDER BY ordinal_position
                """, (table_name,))
                
                columns = cursor.fetchall()
                for col_name, data_type, nullable in columns:
                    null_str = 'NULL' if nullable == 'YES' else 'NOT NULL'
                    schema_info += f"  - {col_name} ({data_type}) {null_str}\n"
                
                # Get foreign keys
                cursor.execute("""
                    SELECT
                        kcu.column_name,
                        ccu.table_name AS foreign_table_name,
                        ccu.column_name AS foreign_column_name
                    FROM information_schema.table_constraints AS tc
                    JOIN information_schema.key_column_usage AS kcu
                        ON tc.constraint_name = kcu.constraint_name
                    JOIN information_schema.constraint_column_usage AS ccu
                        ON ccu.constraint_name = tc.constraint_name
                    WHERE tc.constraint_type = 'FOREIGN KEY'
                        AND tc.table_name = %s
                """, (table_name,))
                
                fks = cursor.fetchall()
                if fks:
                    schema_info += "  Foreign Keys:\n"
                    for col, ref_table, ref_col in fks:
                        schema_info += f"    - {col} -> {ref_table}({ref_col})\n"
                
                schema_info += "\n"
            
            cursor.close()
            conn.close()
            
            return schema_info
            
        except Exception as e:
            return f"Error retrieving schema: {str(e)}"
    
    def validate_sql(self, query):
        """
        Validate SQL query for safety (prevent DELETE, DROP, etc.)
        
        Args:
            query (str): SQL query to validate
            
        Returns:
            tuple: (bool, str) - (is_valid, message)
        """
        # Parse and format SQL
        parsed = sqlparse.parse(query)
        
        if not parsed:
            return False, "Invalid SQL syntax"
        
        # Convert to uppercase for checking
        query_upper = query.upper()
        
        # Block dangerous operations
        dangerous_keywords = [
            'DELETE', 'DROP', 'TRUNCATE', 'ALTER', 
            'INSERT', 'UPDATE', 'CREATE', 'GRANT', 
            'REVOKE', 'EXECUTE'
        ]
        
        for keyword in dangerous_keywords:
            if keyword in query_upper:
                return False, f"Dangerous operation '{keyword}' not allowed. Only SELECT queries are permitted."
        
        return True, "Query is safe"
    
    def execute_query(self, query):
        """
        Execute SQL query and return results
        
        Args:
            query (str): SQL query to execute
            
        Returns:
            dict: Query results with success status, columns, and data
        """
        # Validate first
        is_valid, message = self.validate_sql(query)
        
        if not is_valid:
            return {
                "success": False,
                "error": message,
                "results": []
            }
        
        try:
            conn = psycopg2.connect(self.db_url)
            cursor = conn.cursor()
            
            cursor.execute(query)
            
            # Get column names
            columns = [desc[0] for desc in cursor.description] if cursor.description else []
            
            # Fetch results
            results = cursor.fetchall()
            
            # Convert to list of dicts
            results_list = []
            for row in results:
                row_dict = {}
                for i, col in enumerate(columns):
                    # Handle None values and convert to string
                    value = row[i]
                    if value is not None:
                        row_dict[col] = str(value) if not isinstance(value, (str, int, float, bool)) else value
                    else:
                        row_dict[col] = None
                results_list.append(row_dict)
            
            cursor.close()
            conn.close()
            
            return {
                "success": True,
                "columns": columns,
                "results": results_list,
                "row_count": len(results_list)
            }
            
        except Exception as e:
            return {
                "success": False,
                "error": str(e),
                "results": []
            }
    
    def get_sample_queries(self):
        """
        Return practice scenarios with increasing difficulty
        
        Returns:
            list: List of practice scenarios
        """
        return [
            {
                "id": 1,
                "difficulty": "Beginner",
                "question": "Show me all students",
                "hint": "Use SELECT with FROM clause",
                "expected_sql": "SELECT * FROM students;",
                "concepts": ["SELECT", "FROM"]
            },
            {
                "id": 2,
                "difficulty": "Beginner",
                "question": "Find students with GPA higher than 3.5",
                "hint": "Use WHERE clause to filter",
                "expected_sql": "SELECT * FROM students WHERE gpa > 3.5;",
                "concepts": ["WHERE", "Comparison operators"]
            },
            {
                "id": 3,
                "difficulty": "Beginner",
                "question": "Show all Computer Science students",
                "hint": "Filter by major using WHERE",
                "expected_sql": "SELECT * FROM students WHERE major = 'Computer Science';",
                "concepts": ["WHERE", "String comparison"]
            },
            {
                "id": 4,
                "difficulty": "Intermediate",
                "question": "List all courses with their department, ordered by course code",
                "hint": "Use ORDER BY clause",
                "expected_sql": "SELECT course_name, department, course_code FROM courses ORDER BY course_code;",
                "concepts": ["SELECT", "ORDER BY"]
            },
            {
                "id": 5,
                "difficulty": "Intermediate",
                "question": "Show student names and their enrolled courses",
                "hint": "You need to JOIN students, enrollments, and courses tables",
                "expected_sql": "SELECT s.first_name, s.last_name, c.course_name FROM students s JOIN enrollments e ON s.student_id = e.student_id JOIN courses c ON e.course_id = c.course_id;",
                "concepts": ["JOIN", "Multiple tables", "Aliases"]
            },
            {
                "id": 6,
                "difficulty": "Intermediate",
                "question": "Count how many students are in each major",
                "hint": "Use GROUP BY with COUNT",
                "expected_sql": "SELECT major, COUNT(*) as student_count FROM students GROUP BY major;",
                "concepts": ["GROUP BY", "COUNT", "Aggregate functions"]
            },
            {
                "id": 7,
                "difficulty": "Intermediate",
                "question": "Find the average GPA of all students",
                "hint": "Use AVG aggregate function",
                "expected_sql": "SELECT AVG(gpa) as average_gpa FROM students;",
                "concepts": ["AVG", "Aggregate functions"]
            },
            {
                "id": 8,
                "difficulty": "Advanced",
                "question": "Find students who scored an 'A' in any Computer Science course",
                "hint": "Multiple JOINs with WHERE conditions",
                "expected_sql": "SELECT DISTINCT s.first_name, s.last_name FROM students s JOIN enrollments e ON s.student_id = e.student_id JOIN courses c ON e.course_id = c.course_id WHERE e.grade = 'A' AND c.department = 'Computer Science';",
                "concepts": ["DISTINCT", "Multiple JOINs", "Complex WHERE"]
            },
            {
                "id": 9,
                "difficulty": "Advanced",
                "question": "Show courses with more than 2 enrolled students",
                "hint": "Use GROUP BY and HAVING",
                "expected_sql": "SELECT c.course_name, COUNT(e.student_id) as enrollment_count FROM courses c JOIN enrollments e ON c.course_id = e.course_id GROUP BY c.course_id, c.course_name HAVING COUNT(e.student_id) > 2;",
                "concepts": ["GROUP BY", "HAVING", "JOIN", "COUNT"]
            },
            {
                "id": 10,
                "difficulty": "Advanced",
                "question": "List professors and the number of courses they teach",
                "hint": "JOIN professors with course_assignments and use COUNT",
                "expected_sql": "SELECT p.first_name, p.last_name, COUNT(ca.course_id) as courses_taught FROM professors p LEFT JOIN course_assignments ca ON p.professor_id = ca.professor_id GROUP BY p.professor_id, p.first_name, p.last_name;",
                "concepts": ["LEFT JOIN", "GROUP BY", "COUNT", "Multiple tables"]
            }
        ]
