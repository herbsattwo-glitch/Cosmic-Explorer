const fetch = require('node-fetch');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET');
  res.setHeader('Content-Type', 'application/json');

  const { endpoint } = req.query;

  if (!endpoint) {
    return res.status(400).json({ error: 'Missing endpoint parameter' });
  }

  const allowedEndpoints = [
    'competitions',
    'matches',
    'teams',
    'standings',
    'competitions/WC/matches',
    'competitions/WC/standings',
    'competitions/WC/teams',
    'competitions/PL/matches',
    'competitions/PL/standings',
    'competitions/CL/matches',
    'competitions/CL/standings',
    'competitions/BL1/matches',
    'competitions/BL1/standings',
    'competitions/SA/matches',
    'competitions/SA/standings',
    'competitions/PD/matches',
    'competitions/PD/standings',
    'competitions/FL1/matches',
    'competitions/FL1/standings',
    'competitions/EC/matches',
    'competitions/EC/standings'
  ];

  const isAllowed = allowedEndpoints.some(e => endpoint.startsWith(e));
  if (!isAllowed) {
    return res.status(403).json({ error: 'Endpoint not allowed' });
  }

  try {
    const dateFrom = req.query.dateFrom || '';
    const dateTo = req.query.dateTo || '';
    const status = req.query.status || '';
    const matchday = req.query.matchday || '';
    const stage = req.query.stage || '';

    let url = `https://api.football-data.org/v4/${endpoint}?`;
    if (dateFrom) url += `dateFrom=${dateFrom}&`;
    if (dateTo) url += `dateTo=${dateTo}&`;
    if (status) url += `status=${status}&`;
    if (matchday) url += `matchday=${matchday}&`;
    if (stage) url += `stage=${stage}&`;

    const response = await fetch(url, {
      headers: {
        'X-Auth-Token': process.env.FOOTBALL_DATA_KEY
      },
      timeout: 15000
    });

    if (!response.ok) {
      const errorText = await response.text();
      return res.status(response.status).json({
        error: `Football Data API error: ${response.status}`,
        details: errorText
      });
    }

    const data = await response.json();
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};