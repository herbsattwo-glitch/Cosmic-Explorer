// File: api/get-matches.js

export default async function handler(req, res) {
    // 1. Grab the scenario type AND the tournament mode requested by your frontend
    const { type, tournament } = req.query;

    // 2. Access your secure API key from Vercel's environment variables
    const ODDS_API_KEY = process.env.ODDS_API_KEY;

    if (!ODDS_API_KEY) {
        return res.status(500).json({ error: "API key is missing on the server." });
    }

    try {
        // 3. Determine the correct Odds API sport key based on the tournament toggle
        let sportKey = 'soccer_epl'; // Default to English Premier League
        
        if (tournament === 'worldcup') {
            sportKey = 'soccer_fifa_world_cup'; // Switch to World Cup if the toggle is active
        }

        // 4. Fetch live upcoming soccer odds from The Odds API
        const response = await fetch(`https://api.the-odds-api.com/v4/sports/${sportKey}/odds/?apiKey=${ODDS_API_KEY}&regions=eu&markets=h2h`);
        
        if (!response.ok) {
            throw new Error(`Odds API responded with status: ${response.status}`);
        }
        
        const liveData = await response.json();

        // 5. Format the raw API data to match what your frontend expects
        // We grab the first 15 games to fill the ticket.
        const formattedMatches = liveData.slice(0, 15).map((match, index) => {
            
            // Navigate the nested JSON from The Odds API to find the Home Team's odds
            // If the data structure is missing, fallback to 1.50 so the app doesn't crash
            const bookmaker = match.bookmakers[0];
            const marketData = bookmaker?.markets[0];
            const homeOdds = marketData?.outcomes[0]?.price || 1.50;
            
            // Simulate the "Algorithmic Edge" calculation. 
            const isRisky = index % 4 === 0;
            let edge;
            let marketText;

            // Tailor the mock edge and market text based on what the user clicked
            if (type === 'safe') {
                edge = isRisky ? Math.floor(Math.random() * (70 - 55) + 55) : Math.floor(Math.random() * (95 - 80) + 80);
                marketText = "Team to Win";
            } else if (type === 'draws') {
                edge = isRisky ? Math.floor(Math.random() * (55 - 40) + 40) : Math.floor(Math.random() * (75 - 60) + 60);
                marketText = "Match Result: Draw";
            } else if (type === 'btts') {
                edge = isRisky ? Math.floor(Math.random() * (65 - 50) + 50) : Math.floor(Math.random() * (85 - 70) + 70);
                marketText = "BTTS - Yes";
            } else {
                // Mixed ticket fallback
                const markets = ["Team to Win", "BTTS - Yes", "Match Result: Draw", "Over 2.5 Goals"];
                marketText = markets[Math.floor(Math.random() * markets.length)];
                edge = isRisky ? Math.floor(Math.random() * (65 - 45) + 45) : Math.floor(Math.random() * (90 - 70) + 70);
            }

            return {
                id: match.id,
                fixture: `${match.home_team} vs ${match.away_team}`,
                odds: homeOdds.toFixed(2),
                edge: edge,
                market: marketText
            };
        });

        // 6. Send the clean, formatted array back to your frontend
        res.status(200).json(formattedMatches);

    } catch (error) {
        console.error("Backend Error:", error);
        res.status(500).json({ error: "Failed to fetch live matches from the API" });
    }
}