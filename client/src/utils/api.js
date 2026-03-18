const API_URL = 'http://localhost:3000';

class ApiService {
  constructor() {
    this.token = localStorage.getItem('token') || null;
  }

  setToken(token) {
    this.token = token;
    localStorage.setItem('token', token);
  }

  logout() {
    this.token = null;
    localStorage.removeItem('token');
  }

  async request(endpoint, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...(this.token && { Authorization: `Bearer ${this.token}` }),
      ...options.headers,
    };

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || data.error || 'API Error');
    }

    return data;
  }

  // --- Auth API ---
  async login(email, password) {
    const res = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    // Assuming backend returns { accessToken: "..." }
    if (res.token || res.accessToken) {
      this.setToken(res.token || res.accessToken);
    }
    return res;
  }

  async signup(data) {
    return this.request('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async verifyOTP(email, otp) {
    return this.request('/auth/confirm-otp', {
      method: 'POST',
      body: JSON.stringify({ email, OTP: otp }),
    });
  }

  // --- Jobs API ---
  async getJobs(query = '') {
    return this.request(`/job${query ? `?${query}` : ''}`);
  }

  async applyToJob(data) {
    return this.request('/job/apply', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // --- Admin API ---
  async getAdminData() {
    return this.request('/admin');
  }

  async adminAction(type, entityId, action) {
    // type: 'user' | 'company'
    // action: 'ban' | 'unban' | 'approve'
    return this.request(`/admin/${type}/${entityId}/${action}`, {
      method: 'PATCH',
    });
  }
}

export const api = new ApiService();
