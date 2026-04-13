const fetch = require('node-fetch');

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Content-Type', 'application/json');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const { endpoint, include, filters, page, per_page } = req.query;

  if (!endpoint) {
    return res.status(400).json({ error: 'Missing endpoint parameter' });
  }

  // Security: only allow football endpoints
  const allowedPrefixes = [
    'football/fixtures', 'football/leagues', 'football/teams',
    'football/standings', 'football/players', 'football/topscorers',
    'football/predictions', 'football/odds', 'football/venues',
    'football/rounds', 'football/stages', 'football/livescores'
  ];

  const isAllowed = allowedPrefixes.some(p => endpoint.startsWith(p));
  if (!isAllowed) {
    return res.status(403).json({ error: 'Endpoint not allowed' });
  }

  try {
    const params = new URLSearchParams();
    params.append('api_token', process.env.SPORTMONKS_KEY);
    if (include) params.append('include', include);
    if (filters) params.append('filters', filters);
    if (page) params.append('page', page);
    if (per_page) params.append('per_page', per_page);

    const url = `https://api.sportmonks.com/v3/${endpoint}?${params.toString()}`;

    console.log('[Sportmonks] Fetching:', endpoint);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    const response = await fetch(url, { signal: controller.signal });

    clearTimeout(timeout);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[Sportmonks] Error:', response.status, errorText);
      return res.status(response.status).json({
        error: `Sportmonks API error: ${response.status}`,
        details: errorText
      });
    }

    const data = await response.json();
    return res.status(200).json(data);
  } catch (error) {
    console.error('[Sportmonks] Exception:', error.message);
    return res.status(500).json({ error: error.message });
  }
}