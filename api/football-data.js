export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Content-Type', 'application/json');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const {
    endpoint,
    dateFrom,
    dateTo,
    status,
    matchday,
    stage
  } = req.query;

  if (!endpoint) {
    return res.status(400).json({ error: 'Missing endpoint parameter' });
  }

  // Security whitelist
  const allowedPrefixes = [
    'competitions',
    'matches',
    'teams',
    'standings',
    'persons'
  ];

  const isAllowed = allowedPrefixes.some(p => endpoint.startsWith(p));
  if (!isAllowed) {
    return res.status(403).json({ error: 'Endpoint not allowed' });
  }

  try {
    const params = new URLSearchParams();
    if (dateFrom)  params.append('dateFrom',  dateFrom);
    if (dateTo)    params.append('dateTo',    dateTo);
    if (status)    params.append('status',    status);
    if (matchday)  params.append('matchday',  matchday);
    if (stage)     params.append('stage',     stage);

    const qs  = params.toString();
    const url = `https://api.football-data.org/v4/${endpoint}${qs ? '?' + qs : ''}`;

    console.log('[FootballData] GET', url);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);

    const response = await fetch(url, {
      headers: { 'X-Auth-Token': process.env.FOOTBALL_DATA_KEY },
      signal: controller.signal
    });
    clearTimeout(timer);

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error:   `Football Data API error ${response.status}`,
        details: data
      });
    }

    return res.status(200).json(data);
  } catch (err) {
    console.error('[FootballData] Error:', err.message);
    return res.status(500).json({ error: err.message });
  }
}