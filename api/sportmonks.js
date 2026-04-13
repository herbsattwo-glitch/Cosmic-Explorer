const fetch = require('node-fetch');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET');
  res.setHeader('Content-Type', 'application/json');

  const { endpoint, include, filters, page, per_page } = req.query;

  if (!endpoint) {
    return res.status(400).json({ error: 'Missing endpoint parameter' });
  }

  const allowedPrefixes = [
    'football/fixtures',
    'football/leagues',
    'football/teams',
    'football/standings',
    'football/players',
    'football/topscorers',
    'football/predictions',
    'football/odds',
    'football/venues',
    'football/rounds',
    'football/stages',
    'football/livescores',
    'football/news'
  ];

  const isAllowed = allowedPrefixes.some(p => endpoint.startsWith(p));
  if (!isAllowed) {
    return res.status(403).json({ error: 'Endpoint not allowed' });
  }

  try {
    let url = `https://api.sportmonks.com/v3/${endpoint}?api_token=${process.env.SPORTMONKS_KEY}`;
    if (include) url += `&include=${include}`;
    if (filters) url += `&filters=${filters}`;
    if (page) url += `&page=${page}`;
    if (per_page) url += `&per_page=${per_page}`;

    const response = await fetch(url, { timeout: 15000 });

    if (!response.ok) {
      const errorText = await response.text();
      return res.status(response.status).json({
        error: `Sportmonks API error: ${response.status}`,
        details: errorText
      });
    }

    const data = await response.json();
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};