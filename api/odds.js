export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Content-Type', 'application/json');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const {
    sport      = 'soccer_epl',
    regions    = 'eu,uk',
    markets    = 'h2h,totals',
    oddsFormat = 'decimal'
  } = req.query;

  try {
    const url =
      `https://api.the-odds-api.com/v4/sports/${sport}/odds/` +
      `?apiKey=${process.env.ODDS_API_KEY}` +
      `&regions=${regions}` +
      `&markets=${markets}` +
      `&oddsFormat=${oddsFormat}`;

    console.log('[OddsAPI] GET sport:', sport);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);

    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);

    if (!response.ok) {
      const text = await response.text();
      return res.status(response.status).json({
        error:   `Odds API error ${response.status}`,
        details: text
      });
    }

    const data = await response.json();

    return res.status(200).json({
      data,
      quota: {
        remaining: response.headers.get('x-requests-remaining'),
        used:      response.headers.get('x-requests-used')
      }
    });
  } catch (err) {
    console.error('[OddsAPI] Error:', err.message);
    return res.status(500).json({ error: err.message });
  }
}