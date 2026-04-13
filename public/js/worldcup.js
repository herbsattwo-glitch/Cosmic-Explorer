// World Cup Module
const WorldCup = {
  currentStage: 'GROUP_STAGE',

  async loadData(stage = 'GROUP_STAGE') {
    this.currentStage = stage;

    UI.showToast('Loading World Cup data...', 'info');

    try {
      const [matchesResult, standingsResult] = await Promise.allSettled([
        API.getWorldCupMatches(stage),
        API.getWorldCupStandings()
      ]);

      if (matchesResult.status === 'fulfilled') {
        this.renderMatches(matchesResult.value);
      } else {
        this.renderDemoMatches(stage);
      }

      if (standingsResult.status === 'fulfilled') {
        this.renderStandings(standingsResult.value);
      } else {
        this.renderDemoStandings();
      }

      UI.showToast('World Cup data loaded!', 'success');
    } catch (err) {
      console.error('World Cup data error:', err);
      this.renderDemoMatches(stage);
      this.renderDemoStandings();
      UI.showToast('Using demo World Cup data', 'warning');
    }
  },

  renderMatches(data) {
    const container = document.getElementById('wc-matches-container');
    if (!container) return;

    const matches = data.matches || [];
    if (matches.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <span class="empty-icon">🏆</span>
          <p>No matches found for this stage</p>
        </div>
      `;
      return;
    }

    container.innerHTML = matches.map(m => {
      const date = new Date(m.utcDate);
      const dateStr = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
      const timeStr = date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

      const homeScore = m.score?.fullTime?.home ?? '-';
      const awayScore = m.score?.fullTime?.away ?? '-';
      const isFinished = m.status === 'FINISHED';

      return `
        <div class="match-card wc-match-card">
          <div class="match-league">🏆 FIFA World Cup · ${m.stage?.replace(/_/g, ' ') || 'Group Stage'}</div>
          <div class="match-teams">
            <span class="team-name">${m.homeTeam?.name || 'TBD'}</span>
            <span class="vs-badge">${isFinished ? `${homeScore} - ${awayScore}` : 'VS'}</span>
            <span class="team-name">${m.awayTeam?.name || 'TBD'}</span>
          </div>
          <div class="match-info">
            <span class="match-date">📅 ${dateStr} · ${timeStr}</span>
            <span class="match-status">${m.status || 'SCHEDULED'}</span>
          </div>
        </div>
      `;
    }).join('');
  },

  renderDemoMatches(stage) {
    const container = document.getElementById('wc-matches-container');
    if (!container) return;

    const demoMatches = {
      'GROUP_STAGE': [
        { home: '🇧🇷 Brazil', away: '🇨🇲 Cameroon', group: 'Group G' },
        { home: '🇩🇪 Germany', away: '🇪🇸 Spain', group: 'Group E' },
        { home: '🇦🇷 Argentina', away: '🇳🇱 Netherlands', group: 'Group C' },
        { home: '🇫🇷 France', away: '🇬🇧 England', group: 'Group D' },
        { home: '🇵🇹 Portugal', away: '🇺🇾 Uruguay', group: 'Group H' },
        { home: '🇧🇪 Belgium', away: '🇭🇷 Croatia', group: 'Group F' }
      ],
      'LAST_16': [
        { home: '🇧🇷 Brazil', away: '🇰🇷 South Korea', group: 'R16 Match 1' },
        { home: '🇫🇷 France', away: '🇵🇱 Poland', group: 'R16 Match 2' },
        { home: '🇬🇧 England', away: '🇸🇳 Senegal', group: 'R16 Match 3' },
        { home: '🇦🇷 Argentina', away: '🇦🇺 Australia', group: 'R16 Match 4' }
      ],
      'QUARTER_FINALS': [
        { home: '🇧🇷 Brazil', away: '🇭🇷 Croatia', group: 'QF 1' },
        { home: '🇦🇷 Argentina', away: '🇳🇱 Netherlands', group: 'QF 2' },
        { home: '🇫🇷 France', away: '🇬🇧 England', group: 'QF 3' },
        { home: '🇲🇦 Morocco', away: '🇵🇹 Portugal', group: 'QF 4' }
      ],
      'SEMI_FINALS': [
        { home: '🇦🇷 Argentina', away: '🇭🇷 Croatia', group: 'SF 1' },
        { home: '🇫🇷 France', away: '🇲🇦 Morocco', group: 'SF 2' }
      ],
      'FINAL': [
        { home: '🇦🇷 Argentina', away: '🇫🇷 France', group: 'Final' }
      ]
    };

    const matches = demoMatches[stage] || demoMatches['GROUP_STAGE'];

    container.innerHTML = matches.map((m, i) => {
      const confidence = ConfidenceEngine.calculateConfidence({
        id: i,
        homeTeam: { name: m.home },
        awayTeam: { name: m.away },
        odds: TicketEngine.generateRandomOdds()
      }, 'safe-win');

      return `
        <div class="match-card wc-match-card">
          <div class="match-league">🏆 FIFA World Cup · ${m.group}</div>
          <div class="match-teams">
            <span class="team-name">${m.home}</span>
            <span class="vs-badge">VS</span>
            <span class="team-name">${m.away}</span>
          </div>
          <div class="match-info">
            <span class="match-date">📅 ${new Date(Date.now() + (i+1) * 86400000).toLocaleDateString('en-GB', {day:'numeric',month:'short'})}</span>
            <span class="odd-chip">Conf: ${confidence.confidence}%</span>
          </div>
        </div>
      `;
    }).join('');
  },

  renderStandings(data) {
    const container = document.getElementById('standings-content');
    if (!container) return;

    const standings = data.standings || [];
    if (standings.length === 0) {
      this.renderDemoStandings();
      return;
    }

    container.innerHTML = standings.map(group => `
      <div class="standings-group">
        <h4>${group.group || 'Group'}</h4>
        <table class="standings-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Team</th>
              <th>P</th>
              <th>W</th>
              <th>D</th>
              <th>L</th>
              <th>GD</th>
              <th>Pts</th>
            </tr>
          </thead>
          <tbody>
            ${(group.table || []).map(team => `
              <tr>
                <td>${team.position}</td>
                <td>
                  <div class="standings-team">
                    ${team.team.crest ? `<img class="team-crest" src="${team.team.crest}" alt="">` : ''}
                    <span>${team.team.name}</span>
                  </div>
                </td>
                <td>${team.playedGames}</td>
                <td>${team.won}</td>
                <td>${team.draw}</td>
                <td>${team.lost}</td>
                <td>${team.goalDifference > 0 ? '+' : ''}${team.goalDifference}</td>
                <td><strong>${team.points}</strong></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `).join('');
  },

  renderDemoStandings() {
    const container = document.getElementById('standings-content');
    if (!container) return;

    const groups = [
      { name: 'Group A', teams: [
        { name: '🇳🇱 Netherlands', p: 3, w: 2, d: 1, l: 0, gd: '+4', pts: 7 },
        { name: '🇸🇳 Senegal', p: 3, w: 2, d: 0, l: 1, gd: '+1', pts: 6 },
        { name: '🇪🇨 Ecuador', p: 3, w: 1, d: 1, l: 1, gd: '+1', pts: 4 },
        { name: '🇶🇦 Qatar', p: 3, w: 0, d: 0, l: 3, gd: '-6', pts: 0 }
      ]},
      { name: 'Group C', teams: [
        { name: '🇦🇷 Argentina', p: 3, w: 2, d: 0, l: 1, gd: '+3', pts: 6 },
        { name: '🇵🇱 Poland', p: 3, w: 1, d: 1, l: 1, gd: '0', pts: 4 },
        { name: '🇲🇽 Mexico', p: 3, w: 1, d: 1, l: 1, gd: '-1', pts: 4 },
        { name: '🇸🇦 Saudi Arabia', p: 3, w: 1, d: 0, l: 2, gd: '-2', pts: 3 }
      ]}
    ];

    container.innerHTML = groups.map(g => `
      <div class="standings-group">
        <h4>${g.name}</h4>
        <table class="standings-table">
          <thead>
            <tr><th>#</th><th>Team</th><th>P</th><th>W</th><th>D</th><th>L</th><th>GD</th><th>Pts</th></tr>
          </thead>
          <tbody>
            ${g.teams.map((t, i) => `
              <tr>
                <td>${i + 1}</td>
                <td>${t.name}</td>
                <td>${t.p}</td>
                <td>${t.w}</td>
                <td>${t.d}</td>
                <td>${t.l}</td>
                <td>${t.gd}</td>
                <td><strong>${t.pts}</strong></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `).join('');
  }
};

window.WorldCup = WorldCup;