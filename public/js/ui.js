// UI Module - Rendering and interactions
const UI = {
  currentTab: 'dashboard',
  currentTicketType: 'safe-win',
  currentRisk: 'balanced',

  init() {
    this.bindNavigation();
    this.bindTicketControls();
    this.bindExportControls();
    this.bindWorldCupControls();
    this.bindAnalytics();
    this.bindThemeToggle();
    this.bindMisc();
  },

  // Navigation
  bindNavigation() {
    document.querySelectorAll('.nav-btn[data-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.tab;
        this.switchTab(tab);
      });
    });
  },

  switchTab(tab) {
    this.currentTab = tab;

    // Update nav buttons
    document.querySelectorAll('.nav-btn[data-tab]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tab);
    });

    // Update panels
    document.querySelectorAll('.tab-panel').forEach(panel => {
      panel.classList.toggle('active', panel.id === `tab-${tab}`);
    });

    // Trigger animations for analytics
    if (tab === 'analytics') {
      this.animateCharts();
      this.updatePerformanceDisplay();
      this.updateHistoryTable();
    }

    // Auto-check health
    if (tab === 'api-health') {
      this.checkAPIHealth();
    }
  },

  // Ticket Controls
  bindTicketControls() {
    document.querySelectorAll('.ticket-type-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.ticket-type-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.currentTicketType = btn.dataset.type;
      });
    });

    document.querySelectorAll('.risk-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.risk-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.currentRisk = btn.dataset.risk;
      });
    });

    document.getElementById('generate-tickets')?.addEventListener('click', () => {
      this.generateAndDisplayTickets();
    });

    // Stake input
    document.getElementById('stake-input')?.addEventListener('input', () => {
      this.updateSlipSummary();
    });
  },

  async generateAndDisplayTickets() {
    const container = document.getElementById('tickets-container');
    if (!container) return;

    container.innerHTML = `
      <div class="empty-state">
        <div class="football-spinner"><div class="ball">⚽</div></div>
        <p>Generating tickets...</p>
      </div>
    `;

    try {
      const tickets = await TicketEngine.generateTickets(this.currentTicketType, this.currentRisk);

      if (tickets.length === 0) {
        container.innerHTML = `
          <div class="empty-state">
            <span class="empty-icon">🎫</span>
            <p>No tickets found for this combination. Try a different type or risk profile.</p>
          </div>
        `;
        return;
      }

      container.innerHTML = tickets.map((ticket, index) => this.renderTicketCard(ticket, index)).join('');

      // Bind add-to-slip buttons
      container.querySelectorAll('.add-to-slip').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const ticketId = e.target.closest('.ticket-card').dataset.ticketId;
          const ticket = tickets.find(t => t.id === ticketId);
          if (ticket) {
            const added = TicketEngine.addToSlip(ticket);
            if (added) {
              e.target.textContent = '✓ Added';
              e.target.classList.add('added');
              this.updateSlipBuilder();
              this.showToast(`Added to slip: ${ticket.match.home} vs ${ticket.match.away}`, 'success');

              // Add to history
              TicketEngine.addToHistory(ticket);
            } else {
              this.showToast('Already in slip', 'warning');
            }
          }
        });
      });

      // Update stats
      document.getElementById('stat-tickets').textContent = tickets.length;
      const avgConf = Math.round(tickets.reduce((s, t) => s + t.confidence.confidence, 0) / tickets.length);
      document.getElementById('stat-accuracy').textContent = avgConf + '%';
      const valueBets = tickets.filter(t => t.confidence.isValueBet).length;
      document.getElementById('stat-value').textContent = valueBets;

      this.showToast(`Generated ${tickets.length} ${this.currentTicketType.replace('-', ' ')} tickets`, 'success');

    } catch (err) {
      console.error('Error generating tickets:', err);
      container.innerHTML = `
        <div class="empty-state">
          <span class="empty-icon">⚠️</span>
          <p>Error generating tickets: ${err.message}</p>
        </div>
      `;
      this.showToast('Error generating tickets', 'error');
    }
  },

  renderTicketCard(ticket, index) {
    const conf = ticket.confidence;
    const circumference = 2 * Math.PI * 18;
    const offset = circumference - (conf.confidence / 100) * circumference;

    const breakdownHtml = Object.entries(conf.breakdown).map(([key, val]) =>
      `<span class="breakdown-chip">${key}: ${val.weight}%</span>`
    ).join('');

    return `
      <div class="ticket-card ${ticket.type.replace('_', '-')}" data-ticket-id="${ticket.id}" style="animation-delay: ${index * 0.1}s">
        <div class="ticket-header">
          <span class="ticket-type-label">${ticket.type.replace('-', ' ').toUpperCase()}</span>
          <div class="ticket-confidence">
            <div class="confidence-ring">
              <svg viewBox="0 0 40 40">
                <circle class="ring-bg" cx="20" cy="20" r="18"/>
                <circle class="ring-fill" cx="20" cy="20" r="18"
                  stroke="${conf.tier.color}"
                  stroke-dasharray="${circumference}"
                  stroke-dashoffset="${offset}"/>
              </svg>
              <span class="confidence-value" style="color: ${conf.tier.color}">${conf.confidence}%</span>
            </div>
          </div>
        </div>
        <div class="ticket-body">
          <div class="ticket-match">
            <div class="ticket-match-teams">${ticket.match.home} vs ${ticket.match.away}</div>
            <div class="ticket-prediction">${conf.tier.emoji} ${ticket.prediction.label}</div>
          </div>
          <div class="ticket-breakdown">${breakdownHtml}</div>
        </div>
        <div class="ticket-footer">
          <span class="ticket-odds">Odds: ${ticket.odds.toFixed(2)}</span>
          ${conf.isValueBet ? '<span class="ticket-value-tag">💎 VALUE BET</span>' : ''}
          <button class="add-to-slip">+ Add to Slip</button>
        </div>
      </div>
    `;
  },

  // Slip Builder
  updateSlipBuilder() {
    const slipEl = document.getElementById('slip-builder');
    const contentEl = document.getElementById('slip-content');
    if (!slipEl || !contentEl) return;

    if (TicketEngine.slip.length === 0) {
      slipEl.classList.add('hidden');
      return;
    }

    slipEl.classList.remove('hidden');

    contentEl.innerHTML = TicketEngine.slip.map(ticket => `
      <div class="slip-item" data-slip-id="${ticket.id}">
        <div class="slip-item-info">
          <div class="slip-item-match">${ticket.match.home} vs ${ticket.match.away}</div>
          <div class="slip-item-prediction">${ticket.prediction.label} (${ticket.confidence.confidence}%)</div>
        </div>
        <span class="slip-item-odds">${ticket.odds.toFixed(2)}</span>
        <button class="slip-item-remove" data-remove-id="${ticket.id}">✕</button>
      </div>
    `).join('');

    // Bind remove buttons
    contentEl.querySelectorAll('.slip-item-remove').forEach(btn => {
      btn.addEventListener('click', () => {
        TicketEngine.removeFromSlip(btn.dataset.removeId);
        this.updateSlipBuilder();
      });
    });

    this.updateSlipSummary();
  },

  updateSlipSummary() {
    const totalOdds = TicketEngine.getSlipTotalOdds();
    const stake = parseFloat(document.getElementById('stake-input')?.value || 10);
    const potentialWin = totalOdds * stake;

    const totalOddsEl = document.getElementById('total-odds');
    const potentialWinEl = document.getElementById('potential-win');

    if (totalOddsEl) totalOddsEl.textContent = totalOdds.toFixed(2);
    if (potentialWinEl) potentialWinEl.textContent = `€${potentialWin.toFixed(2)}`;
  },

  // Export Controls
  bindExportControls() {
    document.getElementById('export-clipboard')?.addEventListener('click', () => {
      ExportEngine.copyToClipboard();
    });

    document.getElementById('export-whatsapp')?.addEventListener('click', () => {
      ExportEngine.shareWhatsApp();
    });

    document.getElementById('export-qr')?.addEventListener('click', () => {
      ExportEngine.generateQR();
    });

    document.getElementById('qr-close')?.addEventListener('click', () => {
      document.getElementById('qr-modal')?.classList.add('hidden');
    });

    document.getElementById('qr-modal')?.addEventListener('click', (e) => {
      if (e.target.id === 'qr-modal') {
        e.target.classList.add('hidden');
      }
    });
  },

  // World Cup Controls
  bindWorldCupControls() {
    document.querySelectorAll('.stage-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.stage-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });

    document.getElementById('fetch-wc-data')?.addEventListener('click', () => {
      const activeStage = document.querySelector('.stage-btn.active')?.dataset.stage || 'GROUP_STAGE';
      WorldCup.loadData(activeStage);
    });
  },

  // Analytics
  bindAnalytics() {
    document.getElementById('clear-history')?.addEventListener('click', () => {
      TicketEngine.clearHistory();
      this.updateHistoryTable();
      this.updatePerformanceDisplay();
      this.showToast('History cleared', 'info');
    });
  },

  animateCharts() {
    setTimeout(() => {
      document.querySelectorAll('.animate-bar').forEach(bar => {
        const value = bar.dataset.value || 0;
        bar.style.setProperty('--value', value);
        bar.classList.add('animated');
      });
    }, 200);
  },

  updatePerformanceDisplay() {
    const perf = TicketEngine.getPerformance();
    const el = (id) => document.getElementById(id);
    if (el('perf-total')) el('perf-total').textContent = perf.total;
    if (el('perf-correct')) el('perf-correct').textContent = perf.correct;
    if (el('perf-incorrect')) el('perf-incorrect').textContent = perf.incorrect;
    if (el('perf-rate')) el('perf-rate').textContent = perf.rate + '%';
    if (el('perf-roi')) el('perf-roi').textContent = perf.roi + '%';
  },

  updateHistoryTable() {
    const tbody = document.getElementById('history-tbody');
    if (!tbody) return;

    const history = TicketEngine.history;
    if (history.length === 0) {
      tbody.innerHTML = '<tr class="empty-row"><td colspan="6">No prediction history yet</td></tr>';
      return;
    }

    tbody.innerHTML = history.slice(0, 20).map(entry => {
      const date = new Date(entry.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
      const resultClass = entry.result === 'win' ? 'result-win' : entry.result === 'loss' ? 'result-loss' : 'result-pending';
      const resultIcon = entry.result === 'win' ? '✅' : entry.result === 'loss' ? '❌' : '⏳';

      return `
        <tr>
          <td>${date}</td>
          <td>${entry.match}</td>
          <td>${entry.type}</td>
          <td>${entry.prediction}</td>
          <td>${entry.confidence}%</td>
          <td class="${resultClass}">${resultIcon} ${entry.result}</td>
        </tr>
      `;
    }).join('');
  },

  // Theme Toggle
  bindThemeToggle() {
    const toggle = document.getElementById('theme-toggle');
    const stored = localStorage.getItem('betgenius_theme');
    if (stored === 'light') {
      document.documentElement.dataset.theme = 'light';
      toggle.querySelector('.theme-icon').textContent = '☀️';
    }

    toggle?.addEventListener('click', () => {
      const current = document.documentElement.dataset.theme;
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      localStorage.setItem('betgenius_theme', next);
      toggle.querySelector('.theme-icon').textContent = next === 'dark' ? '🌙' : '☀️';
    });
  },

  // Misc bindings
  bindMisc() {
    document.getElementById('fetch-matches')?.addEventListener('click', () => {
      this.fetchAndDisplayMatches();
    });

    document.getElementById('refresh-all')?.addEventListener('click', () => {
      API.clearCache();
      this.showToast('Cache cleared. Refreshing...', 'info');
      if (this.currentTab === 'dashboard') this.fetchAndDisplayMatches();
      if (this.currentTab === 'api-health') this.checkAPIHealth();
    });

    document.getElementById('recheck-health')?.addEventListener('click', () => {
      this.checkAPIHealth();
    });
  },

  // Fetch and display matches
  async fetchAndDisplayMatches() {
    const container = document.getElementById('matches-container');
    const leagueFilter = document.getElementById('league-filter')?.value || 'PL';
    if (!container) return;

    container.innerHTML = Array(4).fill('').map(() =>
      '<div class="skeleton skeleton-card"></div>'
    ).join('');

    try {
      const today = new Date().toISOString().split('T')[0];
      const weekLater = new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0];

      const data = await API.getMatches({
        league: leagueFilter === 'all' ? 'PL' : leagueFilter,
        dateFrom: today,
        dateTo: weekLater
      });

      const matches = data.matches || [];
      document.getElementById('stat-matches').textContent = matches.length;

      if (matches.length === 0) {
        container.innerHTML = `
          <div class="empty-state">
            <span class="empty-icon">📅</span>
            <p>No upcoming matches found for this league</p>
          </div>
        `;
        return;
      }

      container.innerHTML = matches.slice(0, 12).map(m => {
        const date = new Date(m.utcDate);
        const dateStr = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
        const timeStr = date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

        return `
          <div class="match-card">
            <div class="match-league">${m.competition?.name || 'League'}</div>
            <div class="match-teams">
              <span class="team-name">${m.homeTeam?.shortName || m.homeTeam?.name || 'Home'}</span>
              <span class="vs-badge">VS</span>
              <span class="team-name">${m.awayTeam?.shortName || m.awayTeam?.name || 'Away'}</span>
            </div>
            <div class="match-info">
              <span class="match-date">📅 ${dateStr} · ${timeStr}</span>
              <div class="match-odds">
                <span class="odd-chip">${m.status || 'SCHED'}</span>
              </div>
            </div>
          </div>
        `;
      }).join('');

      this.showToast(`Loaded ${matches.length} matches`, 'success');
    } catch (err) {
      console.error('Error fetching matches:', err);
      container.innerHTML = `
        <div class="empty-state">
          <span class="empty-icon">⚠️</span>
          <p>Error loading matches: ${err.message}</p>
          <p style="font-size:0.75rem;margin-top:0.5rem;color:var(--text-muted)">Make sure the app is deployed on Vercel</p>
        </div>
      `;
      this.showToast('Error loading matches', 'error');
    }
  },

  // API Health Check
  async checkAPIHealth() {
    const setStatus = (service, status, text) => {
      const dot = document.getElementById(`dot-${service}`);
      const statusEl = document.getElementById(`status-${service}`);

      if (dot) {
        dot.className = `neon-dot ${status}`;
      }
      if (statusEl) {
        statusEl.textContent = text;
        statusEl.className = `status-text ${status}`;
      }
    };

    // Set all to checking
    ['football-data', 'odds-api', 'sportmonks'].forEach(s => {
      setStatus(s, 'checking', 'Checking...');
    });

    try {
      const health = await API.checkHealth();

      // Football Data
      const fd = health.services?.footballData;
      setStatus('football-data',
        fd?.status === 'online' ? 'online' : fd?.status === 'error' ? 'error' : 'offline',
        fd?.status === 'online' ? `Online (${fd.statusCode})` : fd?.error || 'Offline'
      );

      // Odds API
      const odds = health.services?.oddsApi;
      setStatus('odds-api',
        odds?.status === 'online' ? 'online' : odds?.status === 'error' ? 'error' : 'offline',
        odds?.status === 'online' ? `Online (${odds.statusCode})` : odds?.error || 'Offline'
      );

      // Sportmonks
      const sm = health.services?.sportmonks;
      setStatus('sportmonks',
        sm?.status === 'online' ? 'online' : sm?.status === 'error' ? 'error' : 'offline',
        sm?.status === 'online' ? `Online (${sm.statusCode})` : sm?.error || 'Offline'
      );

      document.getElementById('last-health-check').textContent =
        `Last checked: ${new Date().toLocaleTimeString()}`;

    } catch (err) {
      console.error('Health check failed:', err);
      ['football-data', 'odds-api', 'sportmonks'].forEach(s => {
        setStatus(s, 'offline', 'Check failed');
      });
      this.showToast('API health check failed', 'error');
    }
  },

  // Toast notifications
  showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
      <span class="toast-icon">${icons[type] || 'ℹ️'}</span>
      <span class="toast-message">${message}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('removing');
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  }
};

window.UI = UI;