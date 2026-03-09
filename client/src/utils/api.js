/**
 * API utility for making authenticated requests
 * Automatically attaches JWT token from localStorage
 */

const API_BASE = 'http://localhost:5000/api';

export const api = {
  /**
   * Make an authenticated API request
   * @param {string} endpoint - API endpoint (e.g., '/members')
   * @param {object} options - Fetch options (method, body, etc.)
   */
  async request(endpoint, options = {}) {
    const token = localStorage.getItem('token');
    
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers
    });

    const data = await response.json();
    
    // If unauthorized, clear token and redirect
    if (response.status === 401 && token) {
      localStorage.removeItem('token');
      localStorage.removeItem('email');
      window.location.href = '/login';
    }

    return { response, data };
  },

  // Convenience methods
  get(endpoint) {
    return this.request(endpoint, { method: 'GET' });
  },

  post(endpoint, body) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(body)
    });
  },

  put(endpoint, body) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(body)
    });
  },

  delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  }
};








