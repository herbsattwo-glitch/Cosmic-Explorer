// Main App Initialization
(async function() {
  const loadingScreen = document.getElementById('loading-screen');
  const securityBlock = document.getElementById('security-block');
  const app = document.getElementById('app');
  const progressBar = document.getElementById('load-progress');
  const progressLabel = document.getElementById('progress-label');

  function setProgress(percent, label) {
    if (progressBar) progressBar.style.width = percent + '%';
    if (progressLabel) progressLabel.textContent = label;
  }

  // Step 1: Check deployment environment
  setProgress(10, 'Checking deployment environment...');
  await sleep(500);

  const isVercel = API.isVercel();

  if (!isVercel) {
    // For development, allow local but show warning
    // In production, you'd block with:
    // loadingScreen.classList.add('hidden');
    // securityBlock.classList.remove('hidden');
    // return;

    console.warn('⚠️ Running locally - API calls will fail without Vercel serverless functions');
    setProgress(15, 'Local mode detected - limited functionality');
    await sleep(500);
  }

  // Step 2: Initialize particle system
  setProgress(25, 'Initializing visual effects...');
  await sleep(300);
  new ParticleSystem('particles-canvas');

  // Step 3: Initialize UI
  setProgress(40, 'Setting up user interface...');
  await sleep(300);
  UI.init();

  // Step 4: Check API connectivity
  setProgress(55, 'Checking API connectivity...');
  await sleep(300);

  if (isVercel) {
    try {
      const health = await API.checkHealth();
      const allOnline = Object.values(health.services || {}).every(s => s.status === 'online');
      setProgress(75, allOnline ? 'All APIs connected!' : 'Some APIs unavailable');
    } catch {
      setProgress(75, 'API check skipped');
    }
  } else {
    setProgress(75, 'APIs require Vercel deployment');
  }

  await sleep(400);

  // Step 5: Load initial data
  setProgress(85, 'Preparing dashboard...');
  await sleep(300);

  // Set initial stats
  document.getElementById('stat-matches').textContent = '--';
  document.getElementById('stat-tickets').textContent = '0';
  document.getElementById('stat-accuracy').textContent = '--';
  document.getElementById('stat-value').textContent = '--';

  // Step 6: Ready
  setProgress(100, 'Ready!');
  await sleep(500);

  // Show app
  loadingScreen.classList.add('hidden');
  app.classList.remove('hidden');

  // Auto-animate charts if on analytics tab
  if (UI.currentTab === 'analytics') {
    UI.animateCharts();
  }

  // Welcome toast
  UI.showToast('Welcome to BetGenius AI! 🎯', 'success');

  // If on Vercel, try to load initial data
  if (isVercel) {
    setTimeout(() => {
      UI.fetchAndDisplayMatches();
    }, 1000);
  }

  console.log('⚽ BetGenius AI v2.0 initialized');
  console.log('🔒 Secure mode:', isVercel ? 'VERCEL' : 'LOCAL');
})();

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}