// API Module - Communicates with Vercel serverless functions
const API = {
  // Cache for API responses
  cache: new Map(),
  cacheTimeout: 5 * 60 * 1000, // 5 minutes

  // Check if running on Vercel
  isVercel() {
    const hostname = window.location.hostname;
    return hostname.includes('vercel.app') ||
           hostname.includes('.vercel.') ||
           hostname !== 'localhost' && hostname !== '127.0.0.1' && hostname !== '';
  },

  // Get from cache
  getFromCache(key) {
    const cached = this.cache.get(key);
    if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
      return cached.data;
    }
    this.cache.delete(key);
    return null;
  },

  // Set cache
  setCache(key, data) {
    this.cache.set(key, { data, timestamp: Date.now() });
  },

  // Generic fetch with retry
  async fetchWithRetry(url, retries = 2) {
    for (let i = 0; i <= retries; i++) {
      try {
        const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.error || `HTTP ${response.status}`);
        }
        return await response.json();
      } catch (err) {
        if (i === retries) throw err;
        await new Promise(r => setTimeout(r, 1000 * (i + 1)));
      }
    }
  },

  // Health check
  async checkHealth() {
    return this.fetchWithRetry('/api/health');
  },

  // Football Data API
  async getMatches(options = {}) {
    const { league = 'PL', dateFrom, dateTo, status } = options;
    const endpoint = league === 'all' ? 'matches' : `competitions/${league}/matches`;

    let url = `/api/football-data?endpoint=${endpoint}`;
    if (dateFrom) url += `&dateFrom=${dateFrom}`;
    if (dateTo) url += `&dateTo=${dateTo}`;
    if (status) url += `&status=${status}`;

    const cacheKey = url;
    const cached = this.getFromCache(cacheKey);
    if (cached) return cached;

    const data = await this.fetchWithRetry(url);
    this.setCache(cacheKey, data);
    return data;
  },

  async getStandings(league = 'PL') {
    const url = `/api/football-data?endpoint=competitions/${league}/standings`;
    const cacheKey = url;
    const cached = this.getFromCache(cacheKey);
    if (cached) return cached;

    const data = await this.fetchWithRetry(url);
    this.setCache(cacheKey, data);
    return data;
  },

  async getCompetitions() {
    const url = '/api/football-data?endpoint=competitions';
    const cached = this.getFromCache(url);
    if (cached) return cached;

    const data = await this.fetchWithRetry(url);
    this.setCache(url, data);
    return data;
  },

  // Odds API
  async getOdds(options = {}) {
    const { sport = 'soccer_epl', regions = 'eu,uk', markets = 'h2h,totals' } = options;
    const url = `/api/odds?sport=${sport}&regions=${regions}&markets=${markets}`;

    const cacheKey = url;
    const cached = this.getFromCache(cacheKey);
    if (cached) return cached;

    const data = await this.fetchWithRetry(url);
    this.setCache(cacheKey, data);
    return data;
  },

  // Sportmonks API
  async getSportmonksFixtures(options = {}) {
    const { include = 'participants;scores;statistics', filters = '' } = options;
    let url = `/api/sportmonks?endpoint=football/fixtures/date/${new Date().toISOString().split('T')[0]}`;
    if (include) url += `&include=${include}`;
    if (filters) url += `&filters=${filters}`;

    const cacheKey = url;
    const cached = this.getFromCache(cacheKey);
    if (cached) return cached;

    const data = await this.fetchWithRetry(url);
    this.setCache(cacheKey, data);
    return data;
  },

  async getSportmonksPredictions() {
    const url = `/api/sportmonks?endpoint=football/predictions/probabilities&include=fixture`;
    const cached = this.getFromCache(url);
    if (cached) return cached;

    const data = await this.fetchWithRetry(url);
    this.setCache(url, data);
    return data;
  },

  // World Cup specific
  async getWorldCupMatches(stage = '') {
    let url = `/api/football-data?endpoint=competitions/WC/matches`;
    if (stage) url += `&stage=${stage}`;

    const cacheKey = url;
    const cached = this.getFromCache(cacheKey);
    if (cached) return cached;

    const data = await this.fetchWithRetry(url);
    this.setCache(cacheKey, data);
    return data;
  },

  async getWorldCupStandings() {
    const url = `/api/football-data?endpoint=competitions/WC/standings`;
    const cached = this.getFromCache(url);
    if (cached) return cached;

    const data = await this.fetchWithRetry(url);
    this.setCache(url, data);
    return data;
  },

  // Clear all cache
  clearCache() {
    this.cache.clear();
  }
};

window.API = API;