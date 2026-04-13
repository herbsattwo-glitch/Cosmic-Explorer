// Ticket Generation Engine
const TicketEngine = {
  slip: [],
  history: JSON.parse(localStorage.getItem('betgenius_history') || '[]'),
  performanceData: JSON.parse(localStorage.getItem('betgenius_performance') || '{"total":0,"correct":0,"incorrect":0}'),

  // Generate tickets based on type and matches
  async generateTickets(type, riskProfile = 'balanced') {
    const matches = await this.fetchMatchData();
    if (!matches || matches.length === 0) {
      return this.generateDemoTickets(type, riskProfile);
    }
    return this.processMatchesIntoTickets(matches, type, riskProfile);
  },

  async fetchMatchData() {
    try {
      const today = new Date().toISOString().split('T')[0];
      const weekLater = new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0];

      const [matchesData, oddsData] = await Promise.allSettled([
        API.getMatches({ league: 'PL', dateFrom: today, dateTo: weekLater, status: 'SCHEDULED' }),
        API.getOdds({ sport: 'soccer_epl' })
      ]);

      let matches = [];

      if (matchesData.status === 'fulfilled' && matchesData.value.matches) {
        matches = matchesData.value.matches.map(m => ({
          id: m.id,
          homeTeam: { name: m.homeTeam.name, crest: m.homeTeam.crest, shortName: m.homeTeam.shortName },
          awayTeam: { name: m.awayTeam.name, crest: m.awayTeam.crest, shortName: m.awayTeam.shortName },
          date: m.utcDate,
          competition: m.competition?.name || 'Unknown',
          status: m.status,
          odds: this.findOddsForMatch(m, oddsData.status === 'fulfilled' ? oddsData.value.data : [])
        }));
      }

      return matches;
    } catch (err) {
      console.error('Error fetching match data:', err);
      return [];
    }
  },

  findOddsForMatch(match, oddsData) {
    if (!oddsData || !Array.isArray(oddsData)) return this.generateRandomOdds();

    // Try to find matching odds
    const homeTeam = match.homeTeam.name.toLowerCase();
    const awayTeam = match.awayTeam.name.toLowerCase();

    for (const event of oddsData) {
      const eventHome = (event.home_team || '').toLowerCase();
      const eventAway = (event.away_team || '').toLowerCase();

      if ((eventHome.includes(homeTeam.split(' ')[0]) || homeTeam.includes(eventHome.split(' ')[0])) &&
          (eventAway.includes(awayTeam.split(' ')[0]) || awayTeam.includes(eventAway.split(' ')[0]))) {
        return this.extractOdds(event);
      }
    }

    return this.generateRandomOdds();
  },

  extractOdds(event) {
    const bookmakers = event.bookmakers || [];
    if (bookmakers.length === 0) return this.generateRandomOdds();

    const bm = bookmakers[0];
    const odds = { homeWin: 2.0, draw: 3.3, awayWin: 3.5, bttsYes: 1.8, over25: 1.85 };

    (bm.markets || []).forEach(market => {
      if (market.key === 'h2h') {
        (market.outcomes || []).forEach(o => {
          if (o.name === event.home_team) odds.homeWin = o.price;
          else if (o.name === event.away_team) odds.awayWin = o.price;
          else if (o.name === 'Draw') odds.draw = o.price;
        });
      }
      if (market.key === 'totals') {
        (market.outcomes || []).forEach(o => {
          if (o.name === 'Over' && o.point === 2.5) odds.over25 = o.price;
        });
      }
    });

    return odds;
  },

  generateRandomOdds() {
    return {
      homeWin: +(1.3 + Math.random() * 2.5).toFixed(2),
      draw: +(2.8 + Math.random() * 1.5).toFixed(2),
      awayWin: +(2.0 + Math.random() * 3.0).toFixed(2),
      bttsYes: +(1.5 + Math.random() * 0.8).toFixed(2),
      over25: +(1.6 + Math.random() * 0.7).toFixed(2)
    };
  },

  processMatchesIntoTickets(matches, type, riskProfile) {
    const tickets = [];
    const filteredMatches = this.filterByRisk(matches, riskProfile);

    for (const match of filteredMatches) {
      const confidenceResult = ConfidenceEngine.calculateConfidence(match, type);
      const ticket = this.createTicket(match, type, confidenceResult);
      if (ticket) tickets.push(ticket);
    }

    // Sort by confidence descending
    tickets.sort((a, b) => b.confidence.confidence - a.confidence.confidence);
    return tickets.slice(0, 10);
  },

  filterByRisk(matches, riskProfile) {
    switch (riskProfile) {
      case 'conservative':
        return matches.filter(m => {
          const minOdd = Math.min(m.odds?.homeWin || 5, m.odds?.awayWin || 5);
          return minOdd < 2.0;
        });
      case 'aggressive':
        return matches;
      default: // balanced
        return matches.filter(m => {
          const minOdd = Math.min(m.odds?.homeWin || 5, m.odds?.awayWin || 5);
          return minOdd < 3.0;
        });
    }
  },

  createTicket(match, type, confidenceResult) {
    const prediction = this.getPrediction(match, type);
    const relevantOdd = this.getRelevantOdd(match.odds, type, prediction);

    return {
      id: `ticket-${match.id}-${type}-${Date.now()}`,
      type,
      match: {
        home: match.homeTeam.shortName || match.homeTeam.name,
        away: match.awayTeam.shortName || match.awayTeam.name,
        homeFull: match.homeTeam.name,
        awayFull: match.awayTeam.name,
        date: match.date,
        competition: match.competition
      },
      prediction,
      odds: relevantOdd,
      confidence: confidenceResult,
      stake: ConfidenceEngine.getStakeSuggestion(confidenceResult.confidence)
    };
  },

  getPrediction(match, type) {
    const odds = match.odds || {};
    switch (type) {
      case 'safe-win': {
        if ((odds.homeWin || 5) < (odds.awayWin || 5)) {
          return { label: `${match.homeTeam.shortName || match.homeTeam.name} Win`, type: 'home_win' };
        }
        return { label: `${match.awayTeam.shortName || match.awayTeam.name} Win`, type: 'away_win' };
      }
      case 'btts':
        return { label: 'Both Teams to Score', type: 'btts_yes' };
      case 'draws':
        return { label: 'Draw', type: 'draw' };
      case 'mixed': {
        const options = ['home_win', 'btts_yes', 'draw', 'over_25'];
        const selected = options[Math.floor(Math.random() * options.length)];
        const labels = { home_win: 'Home Win', btts_yes: 'BTTS', draw: 'Draw', over_25: 'Over 2.5' };
        return { label: labels[selected], type: selected };
      }
      default:
        return { label: 'Home Win', type: 'home_win' };
    }
  },

  getRelevantOdd(odds, type, prediction) {
    if (!odds) return 1.50;
    switch (prediction.type) {
      case 'home_win': return odds.homeWin || 1.50;
      case 'away_win': return odds.awayWin || 2.50;
      case 'draw': return odds.draw || 3.30;
      case 'btts_yes': return odds.bttsYes || 1.80;
      case 'over_25': return odds.over25 || 1.85;
      default: return 1.50;
    }
  },

  // Generate demo tickets when no live data
  generateDemoTickets(type, riskProfile) {
    const demoMatches = [
      { home: 'Arsenal', away: 'Chelsea', comp: 'Premier League' },
      { home: 'Barcelona', away: 'Real Madrid', comp: 'La Liga' },
      { home: 'Bayern Munich', away: 'Dortmund', comp: 'Bundesliga' },
      { home: 'Juventus', away: 'AC Milan', comp: 'Serie A' },
      { home: 'PSG', away: 'Marseille', comp: 'Ligue 1' },
      { home: 'Liverpool', away: 'Man City', comp: 'Premier League' },
      { home: 'Inter Milan', away: 'Napoli', comp: 'Serie A' },
      { home: 'Atletico Madrid', away: 'Sevilla', comp: 'La Liga' },
      { home: 'Man United', away: 'Tottenham', comp: 'Premier League' },
      { home: 'RB Leipzig', away: 'Leverkusen', comp: 'Bundesliga' }
    ];

    const tickets = [];

    for (let i = 0; i < Math.min(demoMatches.length, 8); i++) {
      const dm = demoMatches[i];
      const match = {
        id: 1000 + i,
        homeTeam: { name: dm.home, shortName: dm.home },
        awayTeam: { name: dm.away, shortName: dm.away },
        date: new Date(Date.now() + (i + 1) * 86400000).toISOString(),
        competition: dm.comp,
        odds: this.generateRandomOdds()
      };

      const confidenceResult = ConfidenceEngine.calculateConfidence(match, type);
      const ticket = this.createTicket(match, type, confidenceResult);
      if (ticket) tickets.push(ticket);
    }

    tickets.sort((a, b) => b.confidence.confidence - a.confidence.confidence);

    // Filter by risk
    if (riskProfile === 'conservative') {
      return tickets.filter(t => t.confidence.confidence >= 70).slice(0, 6);
    } else if (riskProfile === 'aggressive') {
      return tickets.slice(0, 8);
    }
    return tickets.filter(t => t.confidence.confidence >= 55).slice(0, 7);
  },

  // Slip management
  addToSlip(ticket) {
    if (this.slip.find(t => t.id === ticket.id)) return false;
    this.slip.push(ticket);
    return true;
  },

  removeFromSlip(ticketId) {
    this.slip = this.slip.filter(t => t.id !== ticketId);
  },

  clearSlip() {
    this.slip = [];
  },

  getSlipTotalOdds() {
    if (this.slip.length === 0) return 0;
    return this.slip.reduce((total, t) => total * t.odds, 1);
  },

  // History management
  addToHistory(ticket, result = 'pending') {
    const entry = {
      id: ticket.id,
      date: new Date().toISOString(),
      match: `${ticket.match.home} vs ${ticket.match.away}`,
      type: ticket.type,
      prediction: ticket.prediction.label,
      confidence: ticket.confidence.confidence,
      odds: ticket.odds,
      result
    };
    this.history.unshift(entry);
    if (this.history.length > 100) this.history = this.history.slice(0, 100);
    localStorage.setItem('betgenius_history', JSON.stringify(this.history));
  },

  updatePerformance(isCorrect) {
    this.performanceData.total++;
    if (isCorrect) {
      this.performanceData.correct++;
    } else {
      this.performanceData.incorrect++;
    }
    localStorage.setItem('betgenius_performance', JSON.stringify(this.performanceData));
  },

  getPerformance() {
    const p = this.performanceData;
    return {
      ...p,
      rate: p.total > 0 ? ((p.correct / p.total) * 100).toFixed(1) : '0',
      roi: p.total > 0 ? ((p.correct / p.total * 1.8 - 1) * 100).toFixed(1) : '0'
    };
  },

  clearHistory() {
    this.history = [];
    this.performanceData = { total: 0, correct: 0, incorrect: 0 };
    localStorage.removeItem('betgenius_history');
    localStorage.removeItem('betgenius_performance');
  }
};

window.TicketEngine = TicketEngine;