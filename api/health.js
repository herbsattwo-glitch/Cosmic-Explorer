const fetch = require('node-fetch');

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

  // Check Football Data API
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    const fdResponse = await fetch('https://api.football-data.org/v4/competitions', {
      headers: { 'X-Auth-Token': process.env.FOOTBALL_DATA_KEY },
      signal: controller.signal
    });

    clearTimeout(timeout);

    results.services.footballData = {
      status: fdResponse.ok ? 'online' : 'error',
      statusCode: fdResponse.status,
      name: 'Football Data API'
    };
  } catch (e) {
    results.services.footballData = {
      status: 'offline',
      error: e.message,
      name: 'Football Data API'
    };
  }

  // Check Odds API
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    const oddsResponse = await fetch(
      `https://api.the-odds-api.com/v4/sports?apiKey=${process.env.ODDS_API_KEY}`,
      { signal: controller.signal }
    );

    clearTimeout(timeout);

    results.services.oddsApi = {
      status: oddsResponse.ok ? 'online' : 'error',
      statusCode: oddsResponse.status,
      name: 'The Odds API'
    };
  } catch (e) {
    results.services.oddsApi = {
      status: 'offline',
      error: e.message,
      name: 'The Odds API'
    };
  }

  // Check Sportmonks API
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    const smResponse = await fetch(
      `https://api.sportmonks.com/v3/football/leagues?api_token=${process.env.SPORTMONKS_KEY}`,
      { signal: controller.signal }
    );

    clearTimeout(timeout);

    results.services.sportmonks = {
      status: smResponse.ok ? 'online' : 'error',
      statusCode: smResponse.status,
      name: 'Sportmonks API'
    };
  } catch (e) {
    results.services.sportmonks = {
      status: 'offline',
      error: e.message,
      name: 'Sportmonks API'
    };
  }

  return res.status(200).json(results);
}