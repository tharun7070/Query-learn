"""
QueryLearn - AI-Powered SQL Learning Assistant
Main Flask Application
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
from services.llm_service import LLMService
from services.sql_service import SQLService
import os
import json
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Initialize Flask app
app = Flask(__name__)
CORS(app)  # Enable CORS for React frontend

# Initialize services
db_url = os.getenv('DATABASE_URL')
sql_service = SQLService(db_url)

# Health check endpoint
@app.route('/api/health', methods=['GET'])
def health_check():
    """Check if API is running"""
    return jsonify({
        "status": "healthy",
        "message": "QueryLearn API is running!",
        "gemini_configured": bool(os.getenv('GEMINI_API_KEY'))
    })


@app.route('/api/query', methods=['POST'])
def process_query():
    """
    Main endpoint: Convert natural language to SQL with explanation
    
    Request body:
        {
            "query": "Show me all students with GPA above 3.5"
        }
    
    Response:
        {
            "success": true,
            "natural_query": "...",
            "sql_query": "SELECT ...",
            "explanation": {...},
            "execution": {...}
        }
    """
    data = request.json
    natural_query = data.get('query', '')
    
    if not natural_query:
        return jsonify({"error": "No query provided"}), 400
    
    try:
        # Get database schema
        schema_info = sql_service.get_schema_info()
        
        # Generate SQL and explanation using Gemini
        llm_response = LLMService.generate_sql_with_explanation(natural_query, schema_info)
        
        # Parse JSON response from LLM
        result = json.loads(llm_response)
        
        # Check for errors from LLM
        if 'error' in result:
            return jsonify({
                "success": False,
                "error": result['error']
            }), 500
        
        sql_query = result.get('sql_query', '')
        explanation = result.get('explanation', {})
        
        # Execute the generated SQL
        execution_result = sql_service.execute_query(sql_query)
        
        return jsonify({
            "success": True,
            "natural_query": natural_query,
            "sql_query": sql_query,
            "explanation": explanation,
            "execution": execution_result
        })
        
    except json.JSONDecodeError as e:
        return jsonify({
            "success": False,
            "error": f"Failed to parse LLM response: {str(e)}",
            "raw_response": llm_response
        }), 500
    except Exception as e:
        return jsonify({
            "success": False,
            "error": f"Server error: {str(e)}"
        }), 500


@app.route('/api/explain-sql', methods=['POST'])
def explain_sql():
    """
    Endpoint: Explain an existing SQL query
    
    Request body:
        {
            "sql_query": "SELECT * FROM students WHERE gpa > 3.5;"
        }
    
    Response:
        {
            "success": true,
            "explanation": {...}
        }
    """
    data = request.json
    sql_query = data.get('sql_query', '')
    
    if not sql_query:
        return jsonify({"error": "No SQL query provided"}), 400
    
    try:
        schema_info = sql_service.get_schema_info()
        explanation_response = LLMService.explain_existing_sql(sql_query, schema_info)
        
        explanation = json.loads(explanation_response)
        
        return jsonify({
            "success": True,
            "explanation": explanation
        })
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500


@app.route('/api/practice-scenarios', methods=['GET'])
def get_practice_scenarios():
    """
    Endpoint: Get practice scenarios
    
    Response:
        {
            "success": true,
            "scenarios": [...]
        }
    """
    try:
        scenarios = sql_service.get_sample_queries()
        return jsonify({
            "success": True,
            "scenarios": scenarios
        })
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500


@app.route('/api/validate-sql', methods=['POST'])
def validate_sql():
    """
    Endpoint: Check if SQL is safe and valid
    
    Request body:
        {
            "sql_query": "SELECT * FROM students;"
        }
    
    Response:
        {
            "valid": true,
            "message": "Query is safe"
        }
    """
    data = request.json
    sql_query = data.get('sql_query', '')
    
    if not sql_query:
        return jsonify({"error": "No SQL query provided"}), 400
    
    try:
        is_valid, message = sql_service.validate_sql(sql_query)
        
        return jsonify({
            "valid": is_valid,
            "message": message
        })
    except Exception as e:
        return jsonify({
            "valid": False,
            "message": f"Error: {str(e)}"
        }), 500


@app.route('/api/schema', methods=['GET'])
def get_schema():
    """
    Endpoint: Get database schema information
    
    Response:
        {
            "success": true,
            "schema": "..."
        }
    """
    try:
        schema = sql_service.get_schema_info()
        return jsonify({
            "success": True,
            "schema": schema
        })
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500


@app.route('/api/execute-sql', methods=['POST'])
def execute_sql():
    """
    Endpoint: Execute a SQL query directly
    
    Request body:
        {
            "sql_query": "SELECT * FROM students LIMIT 5;"
        }
    
    Response:
        {
            "success": true,
            "columns": [...],
            "results": [...],
            "row_count": 5
        }
    """
    data = request.json
    sql_query = data.get('sql_query', '')
    
    if not sql_query:
        return jsonify({"error": "No SQL query provided"}), 400
    
    try:
        result = sql_service.execute_query(sql_query)
        return jsonify(result)
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500


# Error handlers
@app.errorhandler(404)
def not_found(error):
    return jsonify({"error": "Endpoint not found"}), 404


@app.errorhandler(500)
def internal_error(error):
    return jsonify({"error": "Internal server error"}), 500


if __name__ == '__main__':
    # Check if required environment variables are set
    if not os.getenv('GEMINI_API_KEY'):
        print("WARNING: GEMINI_API_KEY not set in .env file!")
        print("Get your free API key from: https://aistudio.google.com/app/apikey")
    
    if not os.getenv('DATABASE_URL'):
        print("WARNING: DATABASE_URL not set in .env file!")
    
    # Run the Flask app
    print("🎓 QueryLearn API Server Starting...")
    print("📡 Server running on http://localhost:5000")
    print("📚 API Documentation: http://localhost:5000/api/health")
    
    app.run(
        debug=os.getenv('FLASK_DEBUG', 'True') == 'True',
        host='0.0.0.0',
        port=5000
    )
