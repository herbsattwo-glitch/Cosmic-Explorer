class BettingAssistant {
    constructor() {
        this.currentMatches = [];
        this.currentScenario = '';
        // Thresholds adjust slightly based on the scenario difficulty
        this.safeZoneThresholds = {
            'safe': 85,
            'btts': 80,
            'draws': 70,
            'mixed': 78
        };
    }

    // Upgraded Mock Data Generator to handle all 4 scenarios distinctly
    async fetchMockData(type) {
        const fixtures = [
            "Arsenal vs Aston Villa", "Man City vs Chelsea", "Liverpool vs Newcastle",
            "Real Madrid vs Valencia", "Barcelona vs Sevilla", "Atletico Madrid vs Betis",
            "Bayern Munich vs Dortmund", "Bayer Leverkusen vs Leipzig",
            "Inter Milan vs Juventus", "AC Milan vs Roma", "Napoli vs Lazio",
            "PSG vs Marseille", "Monaco vs Lyon", 
            "Benfica vs Sporting CP", "Porto vs Braga"
        ];

        return fixtures.map((fixture, index) => {
            const isRisky = index % 4 === 0; // Inject some risky games to test the UI
            let odds, edge, market;

            // Scenario-specific logic
            switch(type) {
                case 'safe':
                    market = "Team to Win";
                    odds = (Math.random() * (1.50 - 1.15) + 1.15).toFixed(2);
                    edge = isRisky ? Math.floor(Math.random() * (70 - 55) + 55) : Math.floor(Math.random() * (95 - 80) + 80);
                    break;
                case 'btts':
                    market = "BTTS - Yes";
                    odds = (Math.random() * (2.20 - 1.60) + 1.60).toFixed(2);
                    edge = isRisky ? Math.floor(Math.random() * (65 - 50) + 50) : Math.floor(Math.random() * (85 - 70) + 70);
                    break;
                case 'draws':
                    market = "Match Result: Draw";
                    odds = (Math.random() * (3.80 - 3.10) + 3.10).toFixed(2);
                    edge = isRisky ? Math.floor(Math.random() * (55 - 40) + 40) : Math.floor(Math.random() * (75 - 60) + 60);
                    break;
                case 'mixed':
                    const markets = ["Team to Win", "BTTS - Yes", "Match Result: Draw", "Over 2.5 Goals"];
                    market = markets[Math.floor(Math.random() * markets.length)];
                    odds = (Math.random() * (3.50 - 1.30) + 1.30).toFixed(2);
                    edge = isRisky ? Math.floor(Math.random() * (65 - 45) + 45) : Math.floor(Math.random() * (90 - 70) + 70);
                    break;
            }

            return {
                id: Math.random().toString(36).substr(2, 9),
                fixture: fixture,
                odds: odds,
                edge: edge,
                market: market
            };
        });
    }

    async generateTicket(type) {
        const list = document.getElementById('ticket-list');
        list.innerHTML = `
            <div class="empty-state">
                <div class="pulse-loader"></div>
                <p>Running xG models and fetching Odds APIs...</p>
            </div>
        `;

        this.currentScenario = type;
        
        // Simulate API network delay
        setTimeout(async () => {
            this.currentMatches = await this.fetchMockData(type);
            
            const titles = {
                'safe': 'Safe Wins Ticket',
                'btts': 'Both Teams To Score',
                'draws': 'High Probability Draws',
                'mixed': 'Algorithmic Mixed Ticket'
            };
            document.getElementById('ticket-title').innerText = titles[type];
            
            this.updateUI();
        }, 800);
    }

    calculateConfidence() {
        if (this.currentMatches.length === 0) return 0;
        
        const sum = this.currentMatches.reduce((acc, match) => acc + match.edge, 0);
        let average = sum / this.currentMatches.length;
        
        // Volatility Penalty: 15 games is riskier than 5 games
        const penalty = this.currentMatches.length * 1.2; 
        let finalConfidence = average - penalty;
        
        return Math.max(0, Math.min(100, finalConfidence));
    }

    removeGame(id) {
        this.currentMatches = this.currentMatches.filter(m => m.id !== id);
        this.updateUI();
    }

    updateUI() {
        const list = document.getElementById('ticket-list');
        list.innerHTML = '';

        this.currentMatches.forEach(match => {
            const card = document.createElement('div');
            card.className = 'match-card';
            
            let edgeColor = match.edge > 75 ? 'var(--neon-green)' : (match.edge > 60 ? 'var(--neon-orange)' : 'var(--neon-red)');

            card.innerHTML = `
                <div class="match-info">
                    <h4>${match.fixture}</h4>
                    <div class="match-stats">
                        <span>Odds: ${match.odds}</span>
                        <span>|</span>
                        <span>Market: ${match.market}</span>
                        <span>|</span>
                        <span class="edge" style="color: ${edgeColor}">Algorithmic Edge: ${match.edge}%</span>
                    </div>
                </div>
                <div class="action-btns">
                    <button class="btn-remove" onclick="app.removeGame('${match.id}')">Remove</button>
                </div>
            `;
            list.appendChild(card);
        });

        document.getElementById('game-count').innerText = `${this.currentMatches.length} / 15 Games`;

        const confidence = this.calculateConfidence();
        const ring = document.getElementById('confidence-ring');
        const text = document.getElementById('confidence-text');
        const statusBox = document.getElementById('safe-zone-alert');
        
        ring.setAttribute('stroke-dasharray', `${confidence}, 100`);
        text.textContent = `${confidence.toFixed(0)}%`;

        // Check against the specific threshold for the active scenario
        const targetThreshold = this.safeZoneThresholds[this.currentScenario] || 85;

        if (confidence >= targetThreshold) {
            ring.style.stroke = 'var(--neon-green)';
            text.style.fill = 'var(--neon-green)';
            statusBox.innerHTML = `Status: <span class="status-text safe">✅ Safe Zone Reached (${targetThreshold}%+). Optimal risk-to-reward ratio.</span>`;
        } else {
            ring.style.stroke = 'var(--neon-orange)';
            text.style.fill = '#fff';
            statusBox.innerHTML = `Status: <span class="status-text warning">⚠️ Volatility High. Remove risky games to reach Safe Zone (${targetThreshold}%).</span>`;
        }
    }

    // Bulletproof Clipboard Function
    copySlip() {
        if (this.currentMatches.length === 0) {
            alert("Generate a ticket first!");
            return;
        }

        let slipText = `🏆 SafeZoneAI: ${this.currentScenario.toUpperCase()} Ticket\n`;
        slipText += `📊 Confidence: ${this.calculateConfidence().toFixed(0)}%\n`;
        slipText += `------------------------\n`;

        this.currentMatches.forEach((match, index) => {
            slipText += `${index + 1}. ${match.fixture}\n`;
            slipText += `   Market: ${match.market} | Odds: ${match.odds}\n`;
        });

        slipText += `------------------------\n`;
        slipText += `Good luck! 🚀`;

        const textArea = document.createElement("textarea");
        textArea.value = slipText;
        textArea.style.position = "absolute";
        textArea.style.left = "-9999px";
        document.body.appendChild(textArea);
        
        textArea.select();
        
        try {
            document.execCommand('copy');
            const copyBtn = document.getElementById('copy-btn');
            if(copyBtn) {
                const originalText = copyBtn.innerText;
                copyBtn.innerText = '✅ Copied!';
                copyBtn.style.color = 'var(--neon-green)';
                copyBtn.style.borderColor = 'var(--neon-green)';
                
                setTimeout(() => {
                    copyBtn.innerText = originalText;
                    copyBtn.style.color = '';
                    copyBtn.style.borderColor = '';
                }, 2000);
            } else {
                alert("Copied to clipboard!");
            }
        } catch (err) {
            console.error('Failed to copy text: ', err);
            alert("Clipboard access denied. Please copy manually.");
        } finally {
            document.body.removeChild(textArea);
        }
    }
}

// Initialize App
const app = new BettingAssistant();

// World Cup Mode Toggle Logic
document.getElementById('wc-toggle').addEventListener('click', function() {
    this.classList.toggle('active');
    if(this.classList.contains('active')) {
        this.innerText = '🌍 Back to Leagues';
        this.style.background = 'var(--neon-purple)';
        document.querySelector('.bg-orb.orb-1').style.background = 'rgba(255, 215, 0, 0.15)'; 
        document.body.style.backgroundImage = 'radial-gradient(circle at top, #1a0000, transparent)';
    } else {
        this.innerText = '🏆 World Cup Mode';
        this.style.background = 'rgba(255,255,255,0.05)';
        document.querySelector('.bg-orb.orb-1').style.background = 'rgba(0, 243, 255, 0.15)';
        document.body.style.backgroundImage = 'none';
    }
});