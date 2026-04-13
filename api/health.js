export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Content-Type', 'application/json');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const results = {
    timestamp: new Date().toISOString(),
    services: {}
  };

  // ── Football Data API ──
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);

    const response = await fetch(
      'https://api.football-data.org/v4/competitions',
      {
        headers: { 'X-Auth-Token': process.env.FOOTBALL_DATA_KEY },
        signal: controller.signal
      }
    );
    clearTimeout(timer);

    results.services.footballData = {
      name:       'Football Data API',
      status:     response.ok ? 'online' : 'error',
      statusCode: response.status
    };
  } catch (e) {
    results.services.footballData = {
      name:   'Football Data API',
      status: 'offline',
      error:  e.message
    };
  }

  // ── Odds API ──
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);

    const response = await fetch(
      `https://api.the-odds-api.com/v4/sports?apiKey=${process.env.ODDS_API_KEY}`,
      { signal: controller.signal }
    );
    clearTimeout(timer);

    results.services.oddsApi = {
      name:       'The Odds API',
      status:     response.ok ? 'online' : 'error',
      statusCode: response.status
    };
  } catch (e) {
    results.services.oddsApi = {
      name:   'The Odds API',
      status: 'offline',
      error:  e.message
    };
  }

  // ── Sportmonks API ──
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);

    const response = await fetch(
      `https://api.sportmonks.com/v3/football/leagues?api_token=${process.env.SPORTMONKS_KEY}`,
      { signal: controller.signal }
    );
    clearTimeout(timer);

    results.services.sportmonks = {
      name:       'Sportmonks API',
      status:     response.ok ? 'online' : 'error',
      statusCode: response.status
    };
  } catch (e) {
    results.services.sportmonks = {
      name:   'Sportmonks API',
      status: 'offline',
      error:  e.message
    };
  }

  return res.status(200).json(results);
}