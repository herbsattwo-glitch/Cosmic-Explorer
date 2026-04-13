const fetch = require('node-fetch');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET');
  res.setHeader('Content-Type', 'application/json');

  const { sport, regions, markets, oddsFormat } = req.query;

  const sportKey = sport || 'soccer_epl';
  const regionsKey = regions || 'eu,uk';
  const marketsKey = markets || 'h2h,totals,btts';
  const format = oddsFormat || 'decimal';

  try {
    const url = `https://api.the-odds-api.com/v4/sports/${sportKey}/odds/?apiKey=${process.env.ODDS_API_KEY}&regions=${regionsKey}&markets=${marketsKey}&oddsFormat=${format}`;

    const response = await fetch(url, { timeout: 15000 });

    if (!response.ok) {
      const errorText = await response.text();
      return res.status(response.status).json({
        error: `Odds API error: ${response.status}`,
        details: errorText
      });
    }

    const data = await response.json();

    const remaining = response.headers.get('x-requests-remaining');
    const used = response.headers.get('x-requests-used');

    res.status(200).json({
      data,
      quota: { remaining, used }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};