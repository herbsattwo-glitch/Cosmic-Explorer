// Confidence Scoring Engine
const ConfidenceEngine = {
  // Weight configuration
  weights: {
    'safe-win': { form: 0.40, goals: 0.25, odds: 0.20, xg: 0.10, injuries: 0.05 },
    'btts': { goals: 0.35, h2h: 0.25, odds: 0.18, form: 0.12, xg: 0.10 },
    'draws': { form: 0.30, h2h: 0.22, odds: 0.20, goals: 0.18, xg: 0.10 },
    'mixed': { form: 0.25, odds: 0.25, goals: 0.20, h2h: 0.15, xg: 0.15 }
  },

  // Calculate confidence for a match
  calculateConfidence(matchData, ticketType = 'safe-win') {
    const w = this.weights[ticketType] || this.weights['safe-win'];
    const scores = {};

    // Form score (based on recent results)
    scores.form = this.calculateFormScore(matchData);

    // Goals score (based on scoring patterns)
    scores.goals = this.calculateGoalsScore(matchData);

    // Odds score (implied probability from odds)
    scores.odds = this.calculateOddsScore(matchData, ticketType);

    // xG score (expected goals)
    scores.xg = this.calculateXGScore(matchData);

    // H2H score
    scores.h2h = this.calculateH2HScore(matchData);

    // Injuries impact
    scores.injuries = this.calculateInjuriesScore(matchData);

    // Calculate weighted confidence
    let totalConfidence = 0;
    const breakdown = {};

    for (const [factor, weight] of Object.entries(w)) {
      const score = scores[factor] || 50;
      const contribution = score * weight;
      totalConfidence += contribution;
      breakdown[factor] = {
        score: Math.round(score),
        weight: Math.round(weight * 100),
        contribution: Math.round(contribution)
      };
    }

    // Clamp between 30 and 95
    totalConfidence = Math.max(30, Math.min(95, Math.round(totalConfidence)));

    return {
      confidence: totalConfidence,
      breakdown,
      tier: this.getConfidenceTier(totalConfidence),
      isValueBet: this.isValueBet(totalConfidence, matchData)
    };
  },

  calculateFormScore(match) {
    // Simulate form score from available data
    if (match.homeTeam?.form || match.awayTeam?.form) {
      const homeForm = this.parseForm(match.homeTeam?.form || '');
      const awayForm = this.parseForm(match.awayTeam?.form || '');
      return Math.round(((homeForm + (100 - awayForm)) / 2));
    }
    // Fallback: use position/points if available
    if (match.homeTeam?.position && match.awayTeam?.position) {
      const diff = match.awayTeam.position - match.homeTeam.position;
      return Math.min(90, Math.max(30, 50 + diff * 2));
    }
    return 50 + Math.round(Math.random() * 20 - 10);
  },

  parseForm(formStr) {
    if (!formStr) return 50;
    const results = formStr.split(',').slice(-5);
    let points = 0;
    results.forEach(r => {
      if (r === 'W') points += 3;
      else if (r === 'D') points += 1;
    });
    return Math.round((points / (results.length * 3)) * 100);
  },

  calculateGoalsScore(match) {
    if (match.scoring) {
      const avgGoals = match.scoring.avgGoals || 2.5;
      return Math.min(90, Math.max(30, Math.round(avgGoals * 25)));
    }
    return 50 + Math.round(Math.random() * 20 - 10);
  },

  calculateOddsScore(match, ticketType) {
    if (match.odds) {
      let relevantOdd;
      switch (ticketType) {
        case 'safe-win':
          relevantOdd = Math.min(match.odds.homeWin || 2.0, match.odds.awayWin || 2.0);
          return Math.min(90, Math.max(30, Math.round((1 / relevantOdd) * 100)));
        case 'btts':
          relevantOdd = match.odds.bttsYes || 1.8;
          return Math.min(90, Math.max(30, Math.round((1 / relevantOdd) * 100)));
        case 'draws':
          relevantOdd = match.odds.draw || 3.3;
          return Math.min(85, Math.max(25, Math.round((1 / relevantOdd) * 100)));
        default:
          return 50;
      }
    }
    return 50 + Math.round(Math.random() * 15 - 7);
  },

  calculateXGScore(match) {
    if (match.xg) {
      const totalXG = (match.xg.home || 0) + (match.xg.away || 0);
      return Math.min(85, Math.max(30, Math.round(totalXG * 20 + 30)));
    }
    return 50 + Math.round(Math.random() * 10 - 5);
  },

  calculateH2HScore(match) {
    if (match.h2h && match.h2h.length > 0) {
      const recentH2H = match.h2h.slice(0, 5);
      let score = 50;
      recentH2H.forEach(m => {
        if (m.winner === 'home') score += 5;
        else if (m.winner === 'draw') score += 2;
      });
      return Math.min(85, Math.max(30, score));
    }
    return 50 + Math.round(Math.random() * 10 - 5);
  },

  calculateInjuriesScore(match) {
    if (match.injuries) {
      const homeInjuries = match.injuries.home || 0;
      const awayInjuries = match.injuries.away || 0;
      // More away injuries = better for home team
      const diff = awayInjuries - homeInjuries;
      return Math.min(80, Math.max(30, 50 + diff * 5));
    }
    return 60 + Math.round(Math.random() * 15);
  },

  getConfidenceTier(confidence) {
    if (confidence >= 80) return { label: 'Very High', color: '#00ff88', emoji: '🟢' };
    if (confidence >= 70) return { label: 'High', color: '#00f5ff', emoji: '🔵' };
    if (confidence >= 60) return { label: 'Medium', color: '#ffd000', emoji: '🟡' };
    if (confidence >= 50) return { label: 'Low', color: '#ff8c00', emoji: '🟠' };
    return { label: 'Very Low', color: '#ff3355', emoji: '🔴' };
  },

  isValueBet(confidence, match) {
    if (!match.odds) return false;
    const impliedProb = match.odds.homeWin ? (1 / match.odds.homeWin) * 100 : 50;
    return confidence > impliedProb + 5;
  },

  // Get stake suggestion based on confidence
  getStakeSuggestion(confidence) {
    if (confidence >= 80) return { units: '2-3', label: 'Strong Bet', color: '#00ff88' };
    if (confidence >= 70) return { units: '1-2', label: 'Good Bet', color: '#00f5ff' };
    if (confidence >= 60) return { units: '0.5-1', label: 'Moderate', color: '#ffd000' };
    return { units: '0.25-0.5', label: 'Caution', color: '#ff8c00' };
  }
};

window.ConfidenceEngine = ConfidenceEngine;