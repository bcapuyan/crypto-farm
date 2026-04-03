// =============================================
// CRYPTO FARM - IDLE CLICKER GAME
// =============================================

const MINERS = [
  { id: 'cpu',       name: 'CPU Miner',       icon: '💻', baseCost: 10,       baseCps: 0.1,  desc: 'Your old laptop fan screaming' },
  { id: 'gpu',       name: 'GPU Rig',          icon: '🖥️', baseCost: 100,      baseCps: 0.8,  desc: '6x GPU setup in your garage' },
  { id: 'asic',      name: 'ASIC Miner',       icon: '⚙️', baseCost: 1100,     baseCps: 6,    desc: 'Purpose-built mining beast' },
  { id: 'rack',      name: 'Server Rack',      icon: '🗄️', baseCost: 12000,    baseCps: 48,   desc: 'A whole rack in the basement' },
  { id: 'container', name: 'Mining Container', icon: '📦', baseCost: 130000,   baseCps: 260,  desc: 'Shipping container full of rigs' },
  { id: 'farm',      name: 'Mining Farm',      icon: '🏭', baseCost: 1400000,  baseCps: 1400, desc: 'Industrial scale operation' },
  { id: 'datacenter',name: 'Data Center',      icon: '🌐', baseCost: 20000000, baseCps: 7800, desc: 'Enterprise-grade facility' },
  { id: 'quantum',   name: 'Quantum Node',     icon: '⚛️', baseCost: 300000000,baseCps: 44000,desc: 'Cutting-edge quantum mining' },
];

const UPGRADES = [
  { id: 'cpu1',    name: 'Overclocked CPU',     icon: '🔥', cost: 50,        desc: 'Double CPU miner output',         target: 'cpu',        mult: 2 },
  { id: 'cpu2',    name: 'Liquid Cooled',        icon: '💧', cost: 500,       desc: 'Triple CPU miner output',         target: 'cpu',        mult: 3 },
  { id: 'tap1',    name: 'Mining Script',        icon: '📝', cost: 200,       desc: 'Double tap value',                target: 'tap',        mult: 2 },
  { id: 'gpu1',    name: 'Driver Optimized',     icon: '⚡', cost: 1000,      desc: 'Double GPU rig output',           target: 'gpu',        mult: 2 },
  { id: 'gpu2',    name: '12-GPU Array',         icon: '🎮', cost: 8000,      desc: 'Triple GPU rig output',           target: 'gpu',        mult: 3 },
  { id: 'tap2',    name: 'Auto Clicker',         icon: '🖱️', cost: 5000,      desc: 'Triple tap value',                target: 'tap',        mult: 3 },
  { id: 'asic1',   name: 'ASIC Firmware 2.0',   icon: '🛠️', cost: 10000,     desc: 'Double ASIC output',             target: 'asic',       mult: 2 },
  { id: 'rack1',   name: 'Redundant PSU',        icon: '🔋', cost: 100000,    desc: 'Double server rack output',       target: 'rack',       mult: 2 },
  { id: 'tap3',    name: 'Quantum Tap',          icon: '✨', cost: 50000,     desc: '5x tap value',                   target: 'tap',        mult: 5 },
  { id: 'cont1',   name: 'Solar Powered',        icon: '☀️', cost: 500000,    desc: 'Double container output',         target: 'container',  mult: 2 },
  { id: 'farm1',   name: 'Hydro Power',          icon: '💦', cost: 5000000,   desc: 'Double mining farm output',       target: 'farm',       mult: 2 },
  { id: 'global1', name: 'DeFi Protocol',        icon: '💎', cost: 10000000,  desc: 'All miners 2x',                  target: 'all',        mult: 2 },
  { id: 'dc1',     name: 'Fiber Network',        icon: '🌍', cost: 100000000, desc: 'Double data center output',       target: 'datacenter', mult: 2 },
  { id: 'global2', name: 'Web3 Integration',     icon: '🔗', cost: 500000000, desc: 'All miners 3x',                  target: 'all',        mult: 3 },
];

// =============================================
// STATE
// =============================================
let state = {
  coins: 0,
  totalCoins: 0,
  prestigeLevel: 0,
  miners: {},       // { id: count }
  upgrades: {},     // { id: true }
  lastSave: Date.now(),
};

// =============================================
// COMPUTED VALUES
// =============================================
function getPrestigeMult() {
  return Math.pow(2, state.prestigeLevel);
}

function getTapValue() {
  let base = 1;
  UPGRADES.forEach(u => {
    if (u.target === 'tap' && state.upgrades[u.id]) base *= u.mult;
  });
  return base * getPrestigeMult();
}

function getMinerCps(miner) {
  let mult = 1;
  UPGRADES.forEach(u => {
    if ((u.target === miner.id || u.target === 'all') && state.upgrades[u.id]) {
      mult *= u.mult;
    }
  });
  return miner.baseCps * mult * getPrestigeMult();
}

function getTotalCps() {
  let total = 0;
  MINERS.forEach(m => {
    total += getMinerCps(m) * (state.miners[m.id] || 0);
  });
  return total;
}

function getMinerCost(miner) {
  const owned = state.miners[miner.id] || 0;
  return Math.floor(miner.baseCost * Math.pow(1.15, owned));
}

// =============================================
// ACTIONS
// =============================================
function tap() {
  const val = getTapValue();
  state.coins += val;
  state.totalCoins += val;
  showFloatCoin(val);
  updateUI();
}

function buyMiner(id) {
  const miner = MINERS.find(m => m.id === id);
  if (!miner) return;
  const cost = getMinerCost(miner);
  if (state.coins < cost) return;
  state.coins -= cost;
  state.miners[id] = (state.miners[id] || 0) + 1;
  updateUI();
  saveGame();
}

function buyUpgrade(id) {
  const upgrade = UPGRADES.find(u => u.id === id);
  if (!upgrade || state.upgrades[id]) return;
  if (state.coins < upgrade.cost) return;
  state.coins -= upgrade.cost;
  state.upgrades[id] = true;
  updateUI();
  saveGame();
}

function prestige() {
  if (state.totalCoins < 1_000_000) return;
  if (!confirm('Reset everything for a permanent 2x boost. Continue?')) return;
  state.prestigeLevel += 1;
  state.coins = 0;
  state.totalCoins = 0;
  state.miners = {};
  state.upgrades = {};
  updateUI();
  saveGame();
}

// =============================================
// OFFLINE INCOME
// =============================================
function applyOfflineIncome() {
  const now = Date.now();
  const elapsed = Math.min((now - state.lastSave) / 1000, 3600); // max 1 hour offline
  if (elapsed > 10) {
    const earned = getTotalCps() * elapsed;
    if (earned > 0) {
      state.coins += earned;
      state.totalCoins += earned;
      alert(`Welcome back! You earned ${formatNum(earned)} coins while away.`);
    }
  }
  state.lastSave = now;
}

// =============================================
// UI
// =============================================
function formatNum(n) {
  if (n >= 1e12) return (n / 1e12).toFixed(2) + 'T';
  if (n >= 1e9)  return (n / 1e9).toFixed(2) + 'B';
  if (n >= 1e6)  return (n / 1e6).toFixed(2) + 'M';
  if (n >= 1e3)  return (n / 1e3).toFixed(2) + 'K';
  return Math.floor(n).toString();
}

function updateUI() {
  document.getElementById('coin-count').textContent = formatNum(state.coins);
  document.getElementById('cps-display').textContent = formatNum(getTotalCps()) + ' coins/sec';
  document.getElementById('total-earned').textContent = 'Total: ' + formatNum(state.totalCoins);
  document.getElementById('tap-amount').textContent = formatNum(getTapValue());
  document.getElementById('prestige-level').textContent = state.prestigeLevel;
  document.getElementById('prestige-mult').textContent = getPrestigeMult() + 'x';

  const prestigeBtn = document.getElementById('prestige-btn');
  const canPrestige = state.totalCoins >= 1_000_000;
  prestigeBtn.disabled = !canPrestige;
  document.getElementById('prestige-req').textContent = canPrestige
    ? 'Reset for 2x permanent boost!'
    : `Need ${formatNum(1_000_000 - state.totalCoins)} more`;

  renderMiners();
  renderUpgrades();
}

function renderMiners() {
  const list = document.getElementById('miner-list');
  list.innerHTML = '';
  MINERS.forEach((m, i) => {
    const owned = state.miners[m.id] || 0;
    const cost = getMinerCost(m);
    const cps = getMinerCps(m);
    const unlocked = i === 0 || (state.miners[MINERS[i-1].id] || 0) >= 1;
    const affordable = state.coins >= cost;

    const card = document.createElement('div');
    card.className = 'miner-card' + (!unlocked ? ' locked' : affordable ? ' affordable' : '');
    card.innerHTML = `
      <div class="miner-icon">${m.icon}</div>
      <div class="miner-info">
        <div class="miner-name">${m.name}</div>
        <div class="miner-stats">${m.desc}<br><span class="miner-cps">${formatNum(cps)} coins/sec each</span></div>
      </div>
      <div class="miner-right">
        <div class="miner-cost">₿ ${formatNum(cost)}</div>
        <span class="miner-owned">${owned}</span>
      </div>
    `;
    if (unlocked) card.onclick = () => buyMiner(m.id);
    list.appendChild(card);
  });
}

function renderUpgrades() {
  const list = document.getElementById('upgrade-list');
  list.innerHTML = '';
  UPGRADES.forEach(u => {
    const bought = !!state.upgrades[u.id];
    const affordable = state.coins >= u.cost;
    const card = document.createElement('div');
    card.className = 'upgrade-card' + (bought ? ' bought' : affordable ? ' affordable' : '');
    card.innerHTML = `
      <div class="upgrade-icon">${u.icon}</div>
      <div class="upgrade-info">
        <div class="upgrade-name">${u.name}</div>
        <div class="upgrade-desc">${u.desc}</div>
      </div>
      <div class="${bought ? 'upgrade-cost bought-label' : 'upgrade-cost'}">${bought ? '✓ Owned' : '₿ ' + formatNum(u.cost)}</div>
    `;
    if (!bought) card.onclick = () => buyUpgrade(u.id);
    list.appendChild(card);
  });
}

function showFloatCoin(val) {
  const btn = document.getElementById('tap-btn');
  const rect = btn.getBoundingClientRect();
  const el = document.createElement('div');
  el.className = 'float-coin';
  el.textContent = '+' + formatNum(val);
  el.style.left = (rect.left + rect.width / 2 - 20 + (Math.random() * 40 - 20)) + 'px';
  el.style.top = (rect.top + rect.height / 2 - 10) + 'px';
  document.getElementById('float-layer').appendChild(el);
  setTimeout(() => el.remove(), 1000);
}

// =============================================
// SAVE / LOAD
// =============================================
function saveGame() {
  state.lastSave = Date.now();
  localStorage.setItem('cryptofarm_save', JSON.stringify(state));
}

function loadGame() {
  const saved = localStorage.getItem('cryptofarm_save');
  if (saved) {
    try {
      const data = JSON.parse(saved);
      Object.assign(state, data);
    } catch(e) {}
  }
}

// =============================================
// GAME LOOP
// =============================================
let lastTick = Date.now();

function gameLoop() {
  const now = Date.now();
  const delta = (now - lastTick) / 1000;
  lastTick = now;

  const earned = getTotalCps() * delta;
  state.coins += earned;
  state.totalCoins += earned;

  updateUI();
}

// Auto-save every 30 seconds
setInterval(saveGame, 30_000);

// =============================================
// INIT
// =============================================
loadGame();
applyOfflineIncome();
updateUI();
setInterval(gameLoop, 100);
