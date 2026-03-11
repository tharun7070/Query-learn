/**
 * API Service for QueryLearn
 * Handles all communication with the Flask backend
 */

import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export const queryAPI = {
  /**
   * Convert natural language to SQL
   * @param {string} naturalQuery - Natural language question
   * @returns {Promise} API response
   */
  processQuery: async (naturalQuery) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/query`, {
        query: naturalQuery
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: error.message };
    }
  },

  /**
   * Get practice scenarios
   * @returns {Promise} API response with scenarios
   */
  getPracticeScenarios: async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/practice-scenarios`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: error.message };
    }
  },

  /**
   * Explain existing SQL query
   * @param {string} sqlQuery - SQL query to explain
   * @returns {Promise} API response with explanation
   */
  explainSQL: async (sqlQuery) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/explain-sql`, {
        sql_query: sqlQuery
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: error.message };
    }
  },

  /**
   * Get database schema
   * @returns {Promise} API response with schema info
   */
  getSchema: async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/schema`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: error.message };
    }
  },

  /**
   * Validate SQL query
   * @param {string} sqlQuery - SQL query to validate
   * @returns {Promise} API response with validation result
   */
  validateSQL: async (sqlQuery) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/validate-sql`, {
        sql_query: sqlQuery
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: error.message };
    }
  },

  /**
   * Execute SQL query directly
   * @param {string} sqlQuery - SQL query to execute
   * @returns {Promise} API response with results
   */
  executeSQL: async (sqlQuery) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/execute-sql`, {
        sql_query: sqlQuery
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: error.message };
    }
  },

  /**
   * Health check
   * @returns {Promise} API health status
   */
  healthCheck: async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/health`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: error.message };
    }
  }
};
