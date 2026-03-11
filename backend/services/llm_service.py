"""
LLM Service using Google Gemini API
Handles all AI-powered SQL generation and explanations
"""

import google.generativeai as genai
import os
import json
from dotenv import load_dotenv

load_dotenv()

# Configure Gemini with API key
genai.configure(api_key=os.getenv('GEMINI_API_KEY'))


class LLMService:
    """Service for interacting with Google Gemini API"""
    
    # Use Gemini 1.5 Flash (FREE and fast!)
    model = genai.GenerativeModel('gemini-1.5-flash')
    
    @staticmethod
    def generate_sql_with_explanation(natural_query, schema_info):
        """
        Generate SQL query and step-by-step explanation using Gemini
        
        Args:
            natural_query (str): Natural language question from user
            schema_info (str): Database schema information
            
        Returns:
            str: JSON string containing SQL and explanation
        """
        
        prompt = f"""You are a SQL teaching assistant. Your goal is to help students learn SQL.

DATABASE SCHEMA:
{schema_info}

STUDENT QUESTION:
"{natural_query}"

Please provide:
1. The correct SQL query
2. A step-by-step explanation breaking down each part of the query
3. Educational notes about the SQL concepts used

Format your response as JSON:
{{
    "sql_query": "SELECT ...",
    "explanation": {{
        "overview": "Brief overview of what this query does",
        "step_by_step": [
            {{"step": 1, "component": "SELECT clause", "explanation": "...", "code": "SELECT ..."}},
            {{"step": 2, "component": "FROM clause", "explanation": "...", "code": "FROM ..."}}
        ],
        "concepts_used": ["JOINs", "WHERE clause", "Aggregate functions"],
        "difficulty_level": "Beginner/Intermediate/Advanced",
        "learning_tips": "Additional tips for understanding this query"
    }},
    "query_accuracy_confidence": 0.95
}}

Important:
- Generate syntactically correct PostgreSQL
- Explain WHY each part is needed, not just WHAT it does
- Use beginner-friendly language
- Highlight common mistakes students make
- Return ONLY valid JSON, no markdown formatting
"""

        try:
            # Generate content with Gemini
            response = LLMService.model.generate_content(
                prompt,
                generation_config=genai.types.GenerationConfig(
                    temperature=0.3,  # Lower temperature for more consistent SQL
                    max_output_tokens=2048,
                )
            )
            
            # Extract text from response
            response_text = response.text
            
            # Clean up markdown code blocks if present
            if '```json' in response_text:
                response_text = response_text.split('```json')[1].split('```')[0].strip()
            elif '```' in response_text:
                response_text = response_text.split('```')[1].split('```')[0].strip()
            
            return response_text
            
        except Exception as e:
            return json.dumps({"error": f"Gemini API Error: {str(e)}"})
    
    @staticmethod
    def explain_existing_sql(sql_query, schema_info):
        """
        Take an existing SQL query and explain it educationally
        Useful for the practice mode
        
        Args:
            sql_query (str): SQL query to explain
            schema_info (str): Database schema information
            
        Returns:
            str: JSON string containing explanation
        """
        prompt = f"""You are a SQL teaching assistant. Explain this SQL query in detail:

DATABASE SCHEMA:
{schema_info}

SQL QUERY:
{sql_query}

Provide a detailed educational breakdown explaining:
1. What this query does overall
2. Each clause step-by-step
3. Why each part is necessary
4. Common variations or alternatives
5. Typical mistakes to avoid

Format as valid JSON with step-by-step explanations.
Return ONLY the JSON, no markdown formatting.

{{
    "overview": "...",
    "step_by_step": [...],
    "concepts": [...],
    "tips": "..."
}}
"""
        
        try:
            response = LLMService.model.generate_content(
                prompt,
                generation_config=genai.types.GenerationConfig(
                    temperature=0.4,
                    max_output_tokens=1500,
                )
            )
            
            response_text = response.text
            
            # Clean markdown if present
            if '```json' in response_text:
                response_text = response_text.split('```json')[1].split('```')[0].strip()
            elif '```' in response_text:
                response_text = response_text.split('```')[1].split('```')[0].strip()
            
            return response_text
            
        except Exception as e:
            return json.dumps({"error": str(e)})
    
    @staticmethod
    def generate_practice_explanation(scenario_question, expected_sql, schema_info):
        """
        Generate detailed explanation for practice scenarios
        
        Args:
            scenario_question (str): The practice question
            expected_sql (str): The correct SQL answer
            schema_info (str): Database schema information
            
        Returns:
            str: JSON string containing teaching explanation
        """
        prompt = f"""Create a teaching explanation for this SQL practice question:

DATABASE SCHEMA:
{schema_info}

QUESTION: {scenario_question}
CORRECT SQL: {expected_sql}

Provide a step-by-step teaching explanation that helps students understand:
1. How to approach this problem
2. What SQL concepts are needed
3. Common mistakes to avoid
4. Alternative approaches

Return as JSON only, no markdown.
"""
        
        try:
            response = LLMService.model.generate_content(prompt)
            response_text = response.text
            
            if '```json' in response_text:
                response_text = response_text.split('```json')[1].split('```')[0].strip()
            elif '```' in response_text:
                response_text = response_text.split('```')[1].split('```')[0].strip()
            
            return response_text
        except Exception as e:
            return json.dumps({"error": str(e)})
