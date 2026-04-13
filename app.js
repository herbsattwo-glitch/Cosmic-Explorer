async function fetchMockData(type) {
        try {
            // Check if the World Cup toggle button has the 'active' class
            const isWorldCupMode = document.getElementById('wc-toggle').classList.contains('active');
            
            // Build the URL. If WC mode is on, tell the backend!
            let apiUrl = `/api/get-matches?type=${type}`;
            if (isWorldCupMode) {
                apiUrl += `&tournament=worldcup`;
            }

            // Call the secure serverless function
            const response = await fetch(apiUrl);
            
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            
            const liveMatches = await response.json();
            return liveMatches;

        } catch (error) {
            console.error("Failed to load live data:", error);
            alert("Error loading live matches. Ensure you are running on Vercel with API keys set.");
            return []; // Return empty array so the app doesn't crash
        }
    }