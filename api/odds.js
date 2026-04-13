const fetch = require('node-fetch');

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Content-Type', 'application/json');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const {
    sport = 'soccer_epl',
    regions = 'eu,uk',
    markets = 'h2h,totals',
    oddsFormat = 'decimal'
  } = req.query;

  try {
    const url = `https://api.the-odds-api.com/v4/sports/${sport}/odds/?apiKey=${process.env.ODDS_API_KEY}&regions=${regions}&markets=${markets}&oddsFormat=${oddsFormat}`;

    console.log('[Odds API] Fetching:', sport);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    const response = await fetch(url, { signal: controller.signal });

    clearTimeout(timeout);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[Odds API] Error:', response.status, errorText);
      return res.status(response.status).json({
        error: `Odds API error: ${response.status}`,
        details: errorText
      });
    }

    const data = await response.json();

    const remaining = response.headers.get('x-requests-remaining');
    const used = response.headers.get('x-requests-used');

    return res.status(200).json({
      data,
      quota: { remaining, used }
    });
  } catch (error) {
    console.error('[Odds API] Exception:', error.message);
    return res.status(500).json({ error: error.message });
  }
}