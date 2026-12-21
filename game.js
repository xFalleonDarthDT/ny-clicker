let settings = { fpsLimit: '120', showFpsHud: true, showPops: true, soundOn: true, snowOn: true };
const SETTINGS_KEY = 'devClicker_settings_v2_0';

function saveSettings() { try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch (e) {} }
function loadSettings() { try { const raw = localStorage.getItem(SETTINGS_KEY); if (raw) settings = { ...settings, ...JSON.parse(raw) }; } catch (e) {} }

function applySettingsUI() {
    document.querySelectorAll('.fps-opt-btn').forEach(btn => btn.classList.toggle('active', btn.dataset.fps === String(settings.fpsLimit)));
    document.getElementById('currentFpsModeBadge').textContent = settings.fpsLimit === 'max' ? 'МАКС' : `${settings.fpsLimit} FPS`;

    const hudBtn = document.getElementById('toggleFpsHud');
    hudBtn.textContent = settings.showFpsHud ? 'ВКЛ' : 'ВЫКЛ';
    hudBtn.classList.toggle('on', settings.showFpsHud);
    document.getElementById('fpsHud').style.display = settings.showFpsHud ? 'inline-flex' : 'none';

    const popBtn = document.getElementById('togglePopsSetting');
    popBtn.textContent = settings.showPops ? 'ВКЛ' : 'ВЫКЛ';
    popBtn.classList.toggle('on', settings.showPops);

    const sndBtn = document.getElementById('toggleSoundSetting');
    sndBtn.textContent = settings.soundOn ? 'ВКЛ' : 'ВЫКЛ';
    sndBtn.classList.toggle('on', settings.soundOn);

    const snwBtn = document.getElementById('toggleSnowSetting');
    snwBtn.textContent = settings.snowOn ? 'ВКЛ' : 'ВЫКЛ';
    snwBtn.classList.toggle('on', settings.snowOn);
}

const settingsModal = document.getElementById('settingsModal');
document.getElementById('openSettingsBtn').addEventListener('click', () => { applySettingsUI(); settingsModal.style.display = 'flex'; });
document.getElementById('closeSettingsModal').addEventListener('click', () => { settingsModal.style.display = 'none'; });

document.querySelectorAll('.fps-opt-btn').forEach(btn => {
    btn.addEventListener('click', () => { settings.fpsLimit = btn.dataset.fps; saveSettings(); applySettingsUI(); playSound(520, 'sine', 0.08); });
});
document.getElementById('toggleFpsHud').addEventListener('click', () => { settings.showFpsHud = !settings.showFpsHud; saveSettings(); applySettingsUI(); });
document.getElementById('togglePopsSetting').addEventListener('click', () => { settings.showPops = !settings.showPops; saveSettings(); applySettingsUI(); });
document.getElementById('toggleSoundSetting').addEventListener('click', () => { settings.soundOn = !settings.soundOn; saveSettings(); applySettingsUI(); });
document.getElementById('toggleSnowSetting').addEventListener('click', () => { settings.snowOn = !settings.snowOn; saveSettings(); applySettingsUI(); });

const maintOverlay = document.getElementById('maintOverlay');
const maintLog = document.getElementById('maintLog');
const maintEnterBtn = document.getElementById('maintEnterBtn');

function runMaintenanceScreen() {
    maintOverlay.style.display = 'flex';
    maintEnterBtn.style.display = 'none';
    maintLog.innerHTML = 'Запускаем Сезон 1 Боевого Пропуска...<br>';
    ['✓ Загружаем 50 уровней зимних наград...', '✓ Добавляем эксклюзивный стиль клика x75...', '✓ Готово! Приятной игры!'].forEach((line, idx) => {
        setTimeout(() => {
            maintLog.innerHTML += line + '<br>';
            if (idx === 2) maintEnterBtn.style.display = 'block';
        }, (idx + 1) * 550);
    });
}
maintEnterBtn.addEventListener('click', () => { maintOverlay.style.display = 'none'; playSound(520, 'sine', 0.12); });

const fxCanvas = document.getElementById('fxCanvas');
const fCtx = fxCanvas.getContext('2d', { alpha: true });
const fpsCounterText = document.getElementById('fpsCounterText');
const fpsDot = document.getElementById('fpsDot');

let flakes = [];
let popParticles = [];

function resizeCanvas() { fxCanvas.width = window.innerWidth; fxCanvas.height = window.innerHeight; }
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

for (let i = 0; i < 65; i++) {
    flakes.push({ x: Math.random() * window.innerWidth, y: Math.random() * window.innerHeight, r: Math.random() * 2.8 + 1.4, d: Math.random() * 1.1 + 0.5, sway: Math.random() * Math.PI * 2 });
}

function spawnCanvasPop(x, y, text, color, isBig = false) {
    if (!settings.showPops) return;
    if (popParticles.length > 32) popParticles.shift();
    popParticles.push({ x: x + (Math.random() * 26 - 13), y: y - 16, vy: isBig ? -1.6 : -1.3, alpha: 1, text, color, isBig });
}

let lastFrameTime = performance.now(), fpsFrames = 0, fpsLastUpdate = performance.now(), uiNeedsRender = false;

function mainRenderLoop(now) {
    requestAnimationFrame(mainRenderLoop);
    if (settings.fpsLimit !== 'max') {
        const minFrameTime = 1000 / (Number(settings.fpsLimit) || 120);
        if (now - lastFrameTime < minFrameTime - 1) return;
    }
    const deltaScale = Math.min(2.5, (now - lastFrameTime) / 16.67);
    lastFrameTime = now;

    fpsFrames++;
    if (now - fpsLastUpdate >= 500) {
        const currentFps = Math.round((fpsFrames * 1000) / (now - fpsLastUpdate));
        fpsFrames = 0; fpsLastUpdate = now;
        if (settings.showFpsHud) {
            fpsCounterText.textContent = `${currentFps} FPS`;
            fpsCounterText.style.color = currentFps >= 55 ? '#86efac' : (currentFps >= 35 ? '#fde047' : '#fda4af');
            fpsDot.style.background = currentFps >= 55 ? '#4ade80' : (currentFps >= 35 ? '#eab308' : '#f43f5e');
        }
    }

    if (uiNeedsRender) { uiNeedsRender = false; refreshUI(); }

    if (settings.snowOn || popParticles.length > 0) {
        fCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
        if (settings.snowOn) {
            fCtx.fillStyle = 'rgba(255, 255, 255, 0.78)';
            fCtx.beginPath();
            for (let i = 0; i < flakes.length; i++) {
                const f = flakes[i];
                f.sway += 0.025 * deltaScale;
                f.x += Math.sin(f.sway) * 0.35 * deltaScale;
                f.y += f.d * deltaScale;
                fCtx.moveTo(f.x, f.y);
                fCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
                if (f.y > fxCanvas.height + 5) { f.y = -5; f.x = Math.random() * fxCanvas.width; }
            }
            fCtx.fill();
        }
        if (popParticles.length > 0) {
            fCtx.textAlign = 'center';
            for (let i = popParticles.length - 1; i >= 0; i--) {
                const p = popParticles[i];
                p.y += p.vy * deltaScale;
                p.alpha -= 0.025 * deltaScale;
                if (p.alpha <= 0) { popParticles.splice(i, 1); continue; }
                fCtx.globalAlpha = Math.max(0, p.alpha);
                fCtx.font = p.isBig ? 'bold 17px sans-serif' : 'bold 15px sans-serif';
                fCtx.fillStyle = p.color;
                fCtx.fillText(p.text, p.x, p.y);
            }
            fCtx.globalAlpha = 1;
        }
    } else {
        fCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
    }
}
requestAnimationFrame(mainRenderLoop);

const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;
function playSound(freq = 320, type = 'triangle', dur = 0.045) {
    if (!settings.soundOn) return;
    try {
        if (!audioCtx) audioCtx = new AudioCtx();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq + Math.random() * 25, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
        osc.connect(gain); gain.connect(audioCtx.destination);
        osc.start(); osc.stop(audioCtx.currentTime + dur);
    } catch (e) {}
}

const defaultItems = () => [
    { id: 'coffee', name: '🍊 Мандарины и кофе 3в1', desc: '+50 ₽ за каждое нажатие', type: 'click', val: 50, cost: 10, lvl: 0, growth: 1.30 },
    { id: 'so', name: '📚 Полезные шпаргалки', desc: '+150 ₽ за каждое нажатие', type: 'click', val: 150, cost: 180, lvl: 0, growth: 1.38 },
    { id: 'intern', name: '🧑‍💻 Помощник за оливье', desc: '+80 ₽ каждую секунду', type: 'sec', val: 80, cost: 300, lvl: 0, growth: 1.40 },
    { id: 'mech', name: '⌨️ Новогодняя клавиатура', desc: '+450 ₽ за каждое нажатие', type: 'click', val: 450, cost: 1200, lvl: 0, growth: 1.40 },
    { id: 'bot', name: '🤖 Умный помощник-бот', desc: '+400 ₽ каждую секунду', type: 'sec', val: 400, cost: 2500, lvl: 0, growth: 1.42 },
    { id: 'studio', name: '🏠 Уютная студия у камина', desc: '+1 800 ₽ каждую секунду', type: 'sec', val: 1800, cost: 11000, lvl: 0, growth: 1.44 }
];

const clickColorsConfig = [
    { id: 'default', name: 'Терракотовый Классик', color: '#fb923c', border: '#5c1d09', mult: 1.0, cost: 0 },
    { id: 'yellow', name: 'Янтарный Огонёк', color: '#facc15', border: '#854d0e', mult: 1.5, cost: 15000 },
    { id: 'cyan', name: 'Голубой Ледяной', color: '#38bdf8', border: '#075985', mult: 2.2, cost: 65000 },
    { id: 'pink', name: 'Розовый Сакура', color: '#f472b6', border: '#9d174d', mult: 3.2, cost: 250000 },
    { id: 'purple', name: 'Фиолетовый Салют', color: '#c084fc', border: '#6b21a8', mult: 5.0, cost: 900000 },
    { id: 'orange', name: 'Огненный Мандарин', color: '#fb7185', border: '#881337', mult: 8.5, cost: 3500000 },
    { id: 'crimson', name: 'Алый Рубин', color: '#f87171', border: '#7f1d1d', mult: 14.0, cost: 15000000 },
    { id: 'emerald', name: 'Изумрудная Ёлка', color: '#34d399', border: '#065f46', mult: 22.0, cost: 65000000 },
    { id: 'gold', name: 'Золотой Дед Мороз', color: '#fde047', border: '#78350f', mult: 35.0, cost: 250000000 },
    { id: 'void', name: 'Праздничный Салют x50', color: '#e879f9', border: '#701a75', mult: 50.0, cost: 1000000000 },
    { id: 'bp50', name: '👑 Легенда Сезона 1 (x75)', color: '#fef08a', border: '#b45309', mult: 75.0, cost: 0, bpOnly: true }
];
function generateDailyQuests() {
    return [
        { id: 'q_taps_1', title: 'Разминка пальцев', desc: 'Нажми 150 раз', type: 'taps', target: 150, progress: 0, claimed: false, rewardType: 'cash', rewardVal: 500, rewardText: '+500 ₽' },
        { id: 'q_upg_1', title: 'Первые покупки', desc: 'Купи 5 улучшений в магазине', type: 'upgrades', target: 5, progress: 0, claimed: false, rewardType: 'clickBoost', rewardVal: 45, rewardText: 'x2 к кликам на 45с' },
        { id: 'q_taps_2', title: 'Марафон кодинга', desc: 'Нажми 600 раз', type: 'taps', target: 600, progress: 0, claimed: false, rewardType: 'speedBoost', rewardVal: 60, rewardText: 'Ускорение x2 на 60с' },
        { id: 'q_gifts', title: 'Подарки у камина', desc: 'Открой 2 подарка', type: 'gifts', target: 2, progress: 0, claimed: false, rewardType: 'cashScale', rewardVal: 0.35, rewardText: '+35% к копилке' },
        { id: 'q_taps_3', title: 'Новогодний рекорд', desc: 'Нажми 1 500 раз', type: 'taps', target: 1500, progress: 0, claimed: false, rewardType: 'speedBoost', rewardVal: 120, rewardText: 'Ускорение x2 на 120с' }
    ];
}

const battlePassTiers = Array.from({ length: 50 }, (_, i) => {
    const lvl = i + 1;
    if (lvl === 50) return { lvl, title: '👑 Легенда Сезона 1 (x75)', desc: 'Эксклюзивный стиль клика x75!', type: 'bpColor', val: 'bp50', milestone: true };
    if (lvl % 10 === 0) return { lvl, title: '⭐ +1 Перерождение', desc: 'Постоянный множитель +50% ко всем доходам', type: 'prestige', val: 1, milestone: true };
    if (lvl % 5 === 0) return { lvl, title: '🔥 Супер-клик x4 (45 сек)', desc: 'Мощное усиление каждого нажатия', type: 'click4', val: 45, milestone: true };
    if (lvl % 3 === 0) return { lvl, title: '⚡ Ускорение x2 (90 сек)', desc: 'Удваивает автодоход в секунду', type: 'speed2', val: 90, milestone: false };
    const cashReward = Math.round(600 * Math.pow(1.16, lvl));
    return { lvl, title: `💰 ${cashReward.toLocaleString('ru-RU')} ₽`, desc: 'Праздничная выплата в копилку', type: 'cash', val: cashReward, milestone: false };
});

let state = {
    nick: 'Аноним_Кодер',
    email: '',
    avatar: '',
    cash: 0,
    baseClick: 1,
    baseSec: 0,
    totalEarned: 0,
    prestigeLevel: 0,
    giftCooldownEnd: 0,
    clicksToGift: 0,
    ownedColors: ['default'],
    equippedColor: 'default',
    usedPromos: [],
    bpLevel: 1,
    bpXp: 0,
    bpClaimed: [],
    questsResetTime: Date.now() + 24 * 60 * 60 * 1000,
    quests: generateDailyQuests(),
    items: defaultItems(),
    goddessBoostEnd: 0,
    giftBoostMult: 1,
    giftBoostEnd: 0,
    speedBoostEnd: 0
};

const STORAGE_KEY = 'devClicker_ny_v2_0';
let saveDirty = false;

function save() {
    saveDirty = false;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, avatar: '' })); } catch (err) {}
    }
}

window.addEventListener('beforeunload', save);
window.addEventListener('pagehide', save);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') save(); });

function applyLoadedData(data) {
    if (!data || typeof data !== 'object') return false;
    state.nick = data.nick || 'Аноним_Кодер';
    state.email = data.email || '';
    state.avatar = data.avatar || '';
    state.cash = Number(data.cash) || 0;
    state.totalEarned = Number(data.totalEarned) || 0;
    state.prestigeLevel = Number(data.prestigeLevel) || 0;
    state.giftCooldownEnd = Number(data.giftCooldownEnd) || 0;
    state.clicksToGift = Number(data.clicksToGift) || 0;
    state.ownedColors = Array.isArray(data.ownedColors) && data.ownedColors.length ? data.ownedColors : ['default'];
    state.equippedColor = data.equippedColor || 'default';
    state.usedPromos = Array.isArray(data.usedPromos) ? data.usedPromos : [];
    state.bpLevel = Math.min(50, Math.max(1, Number(data.bpLevel) || 1));
    state.bpXp = Number(data.bpXp) || 0;
    state.bpClaimed = Array.isArray(data.bpClaimed) ? data.bpClaimed : [];
    state.goddessBoostEnd = Number(data.goddessBoostEnd) || 0;
    state.giftBoostMult = Number(data.giftBoostMult) || 1;
    state.giftBoostEnd = Number(data.giftBoostEnd) || 0;
    state.speedBoostEnd = Number(data.speedBoostEnd) || 0;

    if (Array.isArray(data.items)) {
        const fresh = defaultItems();
        data.items.forEach((it, i) => {
            if (state.items[i] && fresh[i]) {
                const lvl = Number(it.lvl) || 0;
                state.items[i].lvl = lvl;
                state.items[i].cost = Math.round(fresh[i].cost * Math.pow(fresh[i].growth, lvl));
            }
        });
        let calcClick = 1, calcSec = 0;
        state.items.forEach(it => { if (it.type === 'click') calcClick += it.lvl * it.val; else calcSec += it.lvl * it.val; });
        state.baseClick = calcClick;
        state.baseSec = calcSec;
    }
    if (data.questsResetTime && Array.isArray(data.quests) && data.quests.length === 5) {
        state.questsResetTime = Number(data.questsResetTime);
        state.quests = data.quests;
    }
    return true;
}

function load() {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('devClicker_ny_v1_9');
    if (raw) { try { applyLoadedData(JSON.parse(raw)); } catch (e) {} }
}

const getBpXpReq = (lvl) => 80 + (lvl - 1) * 35;

function addBpXp(amount) {
    if (state.bpLevel >= 50) return;
    state.bpXp += amount;
    let leveled = false;
    while (state.bpLevel < 50 && state.bpXp >= getBpXpReq(state.bpLevel)) {
        state.bpXp -= getBpXpReq(state.bpLevel);
        state.bpLevel++;
        leveled = true;
    }
    if (state.bpLevel >= 50) state.bpXp = 0;
    if (leveled) {
        updateBpDot();
        if (document.getElementById('bpPanel').style.display !== 'none') buildBattlePass();
    }
}

function updateBpDot() {
    const hasUnclaimed = battlePassTiers.some(t => t.lvl <= state.bpLevel && !state.bpClaimed.includes(t.lvl));
    document.getElementById('bpDot').style.display = hasUnclaimed ? 'block' : 'none';
    const claimAllBtn = document.getElementById('bpClaimAllBtn');
    if (claimAllBtn) claimAllBtn.disabled = !hasUnclaimed;
}

function grantBpReward(tier) {
    if (state.bpClaimed.includes(tier.lvl)) return;
    state.bpClaimed.push(tier.lvl);
    const now = Date.now();
    if (tier.type === 'cash') { state.cash += tier.val; state.totalEarned += tier.val; }
    else if (tier.type === 'speed2') { state.speedBoostEnd = Math.max(now, state.speedBoostEnd) + tier.val * 1000; }
    else if (tier.type === 'click4') { state.giftBoostMult = 4; state.giftBoostEnd = Math.max(now, state.giftBoostEnd) + tier.val * 1000; }
    else if (tier.type === 'prestige') { state.prestigeLevel += tier.val; }
    else if (tier.type === 'bpColor') {
        if (!state.ownedColors.includes('bp50')) state.ownedColors.push('bp50');
        state.equippedColor = 'bp50';
        applyClickTheme();
    }
}

function buildBattlePass() {
    const container = document.getElementById('bpListContainer');
    container.innerHTML = '';
    battlePassTiers.forEach(t => {
        const unlocked = state.bpLevel >= t.lvl;
        const claimed = state.bpClaimed.includes(t.lvl);
        let btnText = '🔒 Закрыто', btnClass = 'brick-btn', disabled = true;
        if (claimed) { btnText = 'Получено ✓'; btnClass = 'brick-btn select-mode'; disabled = true; }
        else if (unlocked) { btnText = 'Забрать!'; btnClass = 'brick-btn'; disabled = false; }

        const row = document.createElement('div');
        row.className = 'bp-tier' + (unlocked ? ' unlocked' : '') + (t.milestone ? ' milestone' : '');
        row.innerHTML = `
            <div class="bp-tier-num"><span style="font-size:9px; opacity:0.8;">УР.</span><span>${t.lvl}</span></div>
            <div class="item-info"><div class="item-name">${t.title}</div><div class="item-desc">${t.desc}</div></div>
            <button class="${btnClass}" id="bpBtn_${t.lvl}" style="min-width:96px; padding:8px;" ${disabled ? 'disabled' : ''}>${btnText}</button>
        `;
        container.appendChild(row);
        if (unlocked && !claimed) {
            document.getElementById(`bpBtn_${t.lvl}`).addEventListener('click', () => {
                grantBpReward(t); playSound(660, 'triangle', 0.15); save(); updateBpDot(); buildBattlePass(); refreshUI();
            });
        }
    });
    updateBpDot();
}

document.getElementById('bpClaimAllBtn').addEventListener('click', () => {
    let count = 0;
    battlePassTiers.forEach(t => { if (t.lvl <= state.bpLevel && !state.bpClaimed.includes(t.lvl)) { grantBpReward(t); count++; } });
    if (count > 0) { playSound(720, 'triangle', 0.22); save(); updateBpDot(); buildBattlePass(); refreshUI(); }
});

function encodeSaveToken() {
    const cMask = clickColorsConfig.reduce((acc, c, idx) => acc | (state.ownedColors.includes(c.id) ? (1 << idx) : 0), 0);
    const eqIdx = Math.max(0, clickColorsConfig.findIndex(c => c.id === state.equippedColor));
    const lvls = state.items.map(it => it.lvl.toString(36)).join('.');
    return 'DC1-' + [
        Math.floor(state.cash).toString(36), Math.floor(state.baseClick).toString(36), Math.floor(state.baseSec).toString(36),
        Math.floor(state.totalEarned).toString(36), state.prestigeLevel.toString(36), cMask.toString(36), eqIdx.toString(36),
        lvls, encodeURIComponent(state.nick), encodeURIComponent(state.email || '')
    ].join('|');
}

function decodeSaveToken(rawToken) {
    const clean = rawToken.trim();
    if (!clean.startsWith('DC1-')) throw new Error('Bad prefix');
    const parts = clean.slice(4).split('|');
    if (parts.length < 9) throw new Error('Bad format');

    const cash = parseInt(parts[0], 36) || 0;
    const totalEarned = parseInt(parts[3], 36) || 0;
    const prestigeLevel = parseInt(parts[4], 36) || 0;
    const cMask = parseInt(parts[5], 36) || 1;
    const eqIdx = parseInt(parts[6], 36) || 0;
    const lvls = (parts[7] || '').split('.');
    const nick = decodeURIComponent(parts[8] || 'Аноним_Кодер');
    const email = parts[9] ? decodeURIComponent(parts[9]) : '';

    const ownedColors = [];
    clickColorsConfig.forEach((c, idx) => { if ((cMask & (1 << idx)) || idx === 0) ownedColors.push(c.id); });
    const equippedColor = (clickColorsConfig[eqIdx] && ownedColors.includes(clickColorsConfig[eqIdx].id)) ? clickColorsConfig[eqIdx].id : 'default';

    const freshItems = defaultItems();
    freshItems.forEach((it, idx) => {
        const lvl = parseInt(lvls[idx] || '0', 36) || 0;
        it.lvl = lvl;
        it.cost = Math.round(it.cost * Math.pow(it.growth, lvl));
    });

    let calcClick = 1, calcSec = 0;
    freshItems.forEach(it => { if (it.type === 'click') calcClick += it.lvl * it.val; else calcSec += it.lvl * it.val; });
    return { nick, email, cash, baseClick: calcClick, baseSec: calcSec, totalEarned, prestigeLevel, ownedColors, equippedColor, items: freshItems };
}

function updateEmailUI() {
    const statusBox = document.getElementById('accEmailStatus');
    const emailInput = document.getElementById('emailInput');
    if (state.email) { statusBox.textContent = '✅ Привязана почта: ' + state.email; emailInput.value = state.email; }
    else { statusBox.textContent = 'Почта пока не привязана.'; }
}

const accModal = document.getElementById('accModal');
const exportTokenBox = document.getElementById('exportTokenBox');
const accRestoreMsg = document.getElementById('accRestoreMsg');

document.getElementById('openAccModalBtn').addEventListener('click', () => { updateEmailUI(); exportTokenBox.value = encodeSaveToken(); accRestoreMsg.textContent = ''; accModal.style.display = 'flex'; });
document.getElementById('closeAccModal').addEventListener('click', () => { accModal.style.display = 'none'; });

document.getElementById('bindEmailBtn').addEventListener('click', () => {
    const val = document.getElementById('emailInput').value.trim();
    const statusBox = document.getElementById('accEmailStatus');
    if (!val || !val.includes('@') || !val.includes('.')) { statusBox.style.color = '#fda4af'; statusBox.textContent = 'Введи правильный адрес почты!'; return; }
    state.email = val; save(); updateEmailUI(); exportTokenBox.value = encodeSaveToken();
    statusBox.style.color = '#fde68a'; statusBox.textContent = '✅ Почта ' + val + ' привязана!';
    playSound(600, 'sine', 0.14);
});

document.getElementById('genTokenBtn').addEventListener('click', () => { exportTokenBox.value = encodeSaveToken(); });
document.getElementById('copyTokenBtn').addEventListener('click', () => {
    exportTokenBox.value = encodeSaveToken(); exportTokenBox.focus(); exportTokenBox.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
    accRestoreMsg.style.color = ok ? '#fde68a' : '#fcd34d';
    accRestoreMsg.textContent = ok ? '📋 Ключ скопирован!' : 'Ключ выделен — нажми «Копировать»!';
});

document.getElementById('restoreAccBtn').addEventListener('click', () => {
    try {
        const parsed = decodeSaveToken(document.getElementById('importTokenBox').value.trim());
        Object.assign(state, parsed, { email: parsed.email || state.email });
        save(); nickDisplay.textContent = state.nick; applyClickTheme(); updateEmailUI(); buildShop(); buildColors(); refreshUI();
        exportTokenBox.value = encodeSaveToken();
        accRestoreMsg.style.color = '#fde68a'; accRestoreMsg.textContent = '✅ Прогресс восстановлен!';
        playSound(720, 'triangle', 0.2);
    } catch (e) { accRestoreMsg.style.color = '#fda4af'; accRestoreMsg.textContent = '❌ Неверный формат ключа!'; }
});

const getPrestigeMult = () => 1 + state.prestigeLevel * 0.5;
const getPrestigeReq = () => Math.floor(25000 * Math.pow(2.2, state.prestigeLevel));
const getEquippedColorObj = () => clickColorsConfig.find(c => c.id === state.equippedColor) || clickColorsConfig[0];

function getEffectiveClick() {
    const now = Date.now();
    return Math.max(1, Math.floor(state.baseClick * getPrestigeMult() * getEquippedColorObj().mult * (now < state.goddessBoostEnd ? 2 : 1) * (now < state.giftBoostEnd ? state.giftBoostMult : 1)));
}
function getEffectiveSec() { return Math.floor(state.baseSec * getPrestigeMult() * (Date.now() < state.speedBoostEnd ? 2 : 1)); }
const fmt = (n) => Math.floor(n).toLocaleString('ru-RU');

function getRank(total) {
    if (total < 1000) return 'Стажёр за мандарины';
    if (total < 8000) return 'Джуниор у камина';
    if (total < 35000) return 'Мидл-разработчик';
    if (total < 150000) return 'Сеньор-мандарин';
    return 'Тимлид Дед Мороз';
}

const ADMIN_SECRET = 'darth2027';
let secretTapCount = 0, secretTapTimer = null;

document.getElementById('secretVersionTrigger').addEventListener('click', () => {
    secretTapCount++;
    clearTimeout(secretTapTimer);
    secretTapTimer = setTimeout(() => { secretTapCount = 0; }, 2000);
    if (secretTapCount >= 5) {
        secretTapCount = 0;
        document.getElementById('adminPassInput').value = '';
        document.getElementById('adminAuthErr').textContent = '';
        document.getElementById('adminAuthModal').style.display = 'flex';
    }
});

document.getElementById('closeAdminAuth').addEventListener('click', () => { document.getElementById('adminAuthModal').style.display = 'none'; });
document.getElementById('submitAdminPass').addEventListener('click', () => {
    if (document.getElementById('adminPassInput').value.trim() === ADMIN_SECRET) {
        document.getElementById('adminAuthModal').style.display = 'none';
        document.getElementById('adminPanelModal').style.display = 'flex';
    } else { document.getElementById('adminAuthErr').textContent = 'Неверный пароль!'; }
});
document.getElementById('closeAdminPanel').addEventListener('click', () => { document.getElementById('adminPanelModal').style.display = 'none'; });

document.getElementById('admAddCash').addEventListener('click', () => { state.cash += 100000; state.totalEarned += 100000; save(); refreshUI(); });
document.getElementById('admAddMegaCash').addEventListener('click', () => { state.cash += 5000000; state.totalEarned += 5000000; save(); refreshUI(); });
document.getElementById('admAddPrestige').addEventListener('click', () => { state.prestigeLevel += 1; save(); refreshUI(); });
document.getElementById('admUnlockColors').addEventListener('click', () => { state.ownedColors = clickColorsConfig.map(c => c.id); save(); buildColors(); refreshUI(); });
document.getElementById('admAllBoosts').addEventListener('click', () => {
    const end = Date.now() + 300000;
    state.goddessBoostEnd = end; state.giftBoostMult = 4; state.giftBoostEnd = end; state.speedBoostEnd = end;
    save(); refreshUI();
});
document.getElementById('admResetGift').addEventListener('click', () => { state.giftCooldownEnd = 0; save(); refreshUI(); });
document.getElementById('admBpMax').addEventListener('click', () => { state.bpLevel = 50; state.bpXp = 0; save(); updateBpDot(); buildBattlePass(); refreshUI(); });
document.getElementById('admTestMaint').addEventListener('click', () => { document.getElementById('adminPanelModal').style.display = 'none'; runMaintenanceScreen(); });

const promoCodesDB = {
    'NEWYEAR2027': { desc: '+15 000 ₽ в новогоднюю копилку!', apply: () => { state.cash += 15000; state.totalEarned += 15000; } },
    'FALLEON': { desc: 'Бонус от автора: x3 к кликам на 60 сек!', apply: () => { state.giftBoostMult = 3; state.giftBoostEnd = Date.now() + 60000; } },
    'OLIVIE': { desc: 'Ускорение времени x2 на 2 минуты!', apply: () => { state.speedBoostEnd = Date.now() + 120000; } },
    'SEASON50': { desc: '+500 XP к Боевому Пропуску!', apply: () => { addBpXp(500); } }
};

document.getElementById('activatePromoBtn').addEventListener('click', () => {
    const input = document.getElementById('promoInput'), msg = document.getElementById('promoMsg'), code = input.value.trim().toUpperCase();
    if (!code) return;
    if (state.usedPromos.includes(code)) { msg.style.color = '#fda4af'; msg.textContent = 'Этот код уже использован!'; return; }
    const promo = promoCodesDB[code];
    if (!promo) { msg.style.color = '#fda4af'; msg.textContent = 'Такого промокода нет.'; return; }
    promo.apply(); state.usedPromos.push(code); input.value = '';
    msg.style.color = '#fde68a'; msg.textContent = `Готово! ${promo.desc}`;
    save(); refreshUI();
});

function checkQuestsReset() {
    const now = Date.now();
    if (now >= state.questsResetTime) { state.questsResetTime = now + 86400000; state.quests = generateDailyQuests(); save(); buildQuests(); }
}
function advanceQuest(type, amount = 1) {
    let changed = false;
    state.quests.forEach(q => { if (q.type === type && !q.claimed && q.progress < q.target) { q.progress = Math.min(q.target, q.progress + amount); changed = true; } });
    if (changed) updateQuestDot();
}
function updateQuestDot() { document.getElementById('questDot').style.display = state.quests.some(q => q.progress >= q.target && !q.claimed) ? 'block' : 'none'; }
function formatTimeLeft(ms) {
    if (ms <= 0) return '00:00:00';
    const totalSec = Math.floor(ms / 1000);
    return `${String(Math.floor(totalSec / 3600)).padStart(2, '0')}:${String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0')}:${String(totalSec % 60).padStart(2, '0')}`;
}
const avatarTrigger = document.getElementById('avatarTrigger'), avatarFileInput = document.getElementById('avatarFileInput');
const avatarImg = document.getElementById('avatarImg'), avatarDefault = document.getElementById('avatarDefault');

function applyAvatar() {
    if (state.avatar) { avatarImg.src = state.avatar; avatarImg.style.display = 'block'; avatarDefault.style.display = 'none'; }
    else { avatarImg.style.display = 'none'; avatarDefault.style.display = 'block'; }
}
avatarTrigger.addEventListener('click', () => avatarFileInput.click());
avatarFileInput.addEventListener('change', (e) => {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
            const c = document.createElement('canvas'); c.width = 100; c.height = 100;
            c.getContext('2d').drawImage(img, 0, 0, 100, 100);
            state.avatar = c.toDataURL('image/jpeg', 0.7); applyAvatar(); save();
        };
        img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
});

const nickDisplay = document.getElementById('nickDisplay'), nickInput = document.getElementById('nickInput'), editNickBtn = document.getElementById('editNickBtn');
function startNickEdit() { nickDisplay.style.display = 'none'; editNickBtn.style.display = 'none'; nickInput.style.display = 'inline-block'; nickInput.value = state.nick; nickInput.focus(); }
function finishNickEdit() {
    const val = nickInput.value.trim();
    if (val.length > 0) { state.nick = val; save(); }
    nickDisplay.textContent = state.nick; nickInput.style.display = 'none'; nickDisplay.style.display = 'inline-block'; editNickBtn.style.display = 'inline-block';
}
nickDisplay.addEventListener('click', startNickEdit);
editNickBtn.addEventListener('click', startNickEdit);
nickInput.addEventListener('blur', finishNickEdit);
nickInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') finishNickEdit(); });

const cashEl = document.getElementById('cash'), perClickEl = document.getElementById('perClick'), perSecEl = document.getElementById('perSec'), rankEl = document.getElementById('rankText');
const shopContainer = document.getElementById('shopContainer'), colorsContainer = document.getElementById('colorsContainer'), questsContainer = document.getElementById('questsContainer');
const tapBtn = document.getElementById('tapBtn'), tapBtnHint = document.getElementById('tapBtnHint');

function applyClickTheme() {
    const cObj = getEquippedColorObj();
    tapBtn.style.borderColor = cObj.color; tapBtn.style.borderBottomColor = cObj.border;
    tapBtnHint.textContent = `Стиль: ${cObj.name} (x${cObj.mult.toFixed(1)})`;
    document.getElementById('colorMultBadge').textContent = `x${cObj.mult.toFixed(1)}`;
}

function buildShop() {
    shopContainer.innerHTML = '';
    state.items.forEach((item, idx) => {
        const row = document.createElement('div');
        row.className = 'item-brick';
        row.innerHTML = `
            <div class="item-info">
                <div class="item-name">${item.name} <span class="lvl-pill">Ур. ${item.lvl}</span></div>
                <div class="item-desc">${item.desc}</div>
            </div>
            <button class="brick-btn" id="btn_${idx}" ${state.cash < item.cost ? 'disabled' : ''}>❄️ ${fmt(item.cost)} ₽</button>
        `;
        shopContainer.appendChild(row);
        document.getElementById(`btn_${idx}`).addEventListener('click', () => {
            if (state.cash >= item.cost) {
                state.cash -= item.cost; item.lvl++; item.cost = Math.round(item.cost * (item.growth || 1.42));
                if (item.type === 'click') state.baseClick += item.val; else state.baseSec += item.val;
                advanceQuest('upgrades', 1); addBpXp(15); playSound(540, 'sine', 0.08); save(); buildShop(); refreshUI();
            }
        });
    });
}

function buildColors() {
    colorsContainer.innerHTML = '';
    clickColorsConfig.forEach(cObj => {
        const owned = state.ownedColors.includes(cObj.id), equipped = state.equippedColor === cObj.id;
        if (cObj.bpOnly && !owned) return;
        let btnText = `❄️ ${fmt(cObj.cost)} ₽`, btnClass = 'brick-btn', disabled = state.cash < cObj.cost;
        if (equipped) { btnText = 'Выбрано ✓'; btnClass = 'brick-btn equipped'; disabled = false; }
        else if (owned) { btnText = 'Выбрать'; btnClass = 'brick-btn select-mode'; disabled = false; }

        const row = document.createElement('div');
        row.className = 'item-brick';
        row.innerHTML = `
            <div class="item-info">
                <div class="item-name"><span class="color-dot" style="background:${cObj.color};"></span>${cObj.name}</div>
                <div class="item-desc">Усиливает клик в <b style="color:${cObj.color};">${cObj.mult.toFixed(1)} раза</b></div>
            </div>
            <button class="${btnClass}" id="colBtn_${cObj.id}" ${disabled ? 'disabled' : ''}>${btnText}</button>
        `;
        colorsContainer.appendChild(row);
        document.getElementById(`colBtn_${cObj.id}`).addEventListener('click', () => {
            if (equipped) return;
            if (owned) state.equippedColor = cObj.id;
            else if (state.cash >= cObj.cost) { state.cash -= cObj.cost; state.ownedColors.push(cObj.id); state.equippedColor = cObj.id; }
            save(); applyClickTheme(); buildColors(); refreshUI();
        });
    });
}

function buildQuests() {
    checkQuestsReset();
    questsContainer.innerHTML = '';
    state.quests.forEach((q, idx) => {
        const isDone = q.progress >= q.target, pct = Math.min(100, Math.floor((q.progress / q.target) * 100));
        let btnText = `${fmt(q.progress)} / ${fmt(q.target)}`, disabled = true, btnClass = 'brick-btn';
        if (q.claimed) { btnText = 'Получено ✓'; btnClass = 'brick-btn select-mode'; }
        else if (isDone) { btnText = 'Забрать!'; disabled = false; }

        const row = document.createElement('div');
        row.className = 'item-brick';
        row.innerHTML = `
            <div class="item-info">
                <div class="item-name">${q.title}</div>
                <div class="item-desc">${q.desc} • Награда: <b style="color:#fcd34d;">${q.rewardText} +100 XP</b></div>
                <div class="q-bar-bg"><div class="q-bar-fill ${isDone ? 'done' : ''}" style="width:${pct}%"></div></div>
            </div>
            <button class="${btnClass}" id="qBtn_${idx}" ${disabled ? 'disabled' : ''}>${btnText}</button>
        `;
        questsContainer.appendChild(row);
        if (isDone && !q.claimed) {
            document.getElementById(`qBtn_${idx}`).addEventListener('click', () => {
                q.claimed = true; const now = Date.now();
                if (q.rewardType === 'cash') { state.cash += q.rewardVal; state.totalEarned += q.rewardVal; }
                else if (q.rewardType === 'cashScale') { const bonus = Math.max(2500, Math.floor(state.cash * q.rewardVal)); state.cash += bonus; state.totalEarned += bonus; }
                else if (q.rewardType === 'clickBoost') { state.giftBoostMult = 2; state.giftBoostEnd = Math.max(now, state.giftBoostEnd) + q.rewardVal * 1000; }
                else if (q.rewardType === 'speedBoost') { state.speedBoostEnd = Math.max(now, state.speedBoostEnd) + q.rewardVal * 1000; }
                addBpXp(100); playSound(640, 'triangle', 0.16); save(); updateQuestDot(); buildQuests(); refreshUI();
            });
        }
    });
}

function refreshUI() {
    cashEl.textContent = fmt(state.cash);
    perClickEl.textContent = fmt(getEffectiveClick());
    perSecEl.textContent = fmt(getEffectiveSec());
    rankEl.textContent = getRank(state.totalEarned);

    document.getElementById('bpLevelBadge').textContent = `Уровень ${state.bpLevel} / 50`;
    if (state.bpLevel >= 50) {
        document.getElementById('bpXpText').textContent = 'МАКС. УРОВЕНЬ!';
        document.getElementById('bpXpBar').style.width = '100%';
    } else {
        const reqXp = getBpXpReq(state.bpLevel);
        document.getElementById('bpXpText').textContent = `${fmt(state.bpXp)} / ${fmt(reqXp)} XP`;
        document.getElementById('bpXpBar').style.width = Math.min(100, Math.floor((state.bpXp / reqXp) * 100)) + '%';
    }

    document.getElementById('prestigeCount').textContent = state.prestigeLevel;
    const req = getPrestigeReq();
    document.getElementById('pCurrentMult').textContent = 'x' + getPrestigeMult().toFixed(1);
    document.getElementById('pNextMult').textContent = 'x' + (getPrestigeMult() + 0.5).toFixed(1);
    document.getElementById('pReqCash').textContent = fmt(req) + ' ₽';

    const pBtn = document.getElementById('doPrestigeBtn');
    pBtn.disabled = state.cash < req;
    pBtn.textContent = state.cash >= req ? `⭐ Переродиться за ${fmt(req)} ₽` : `Нужно ${fmt(req)} ₽`;

    state.items.forEach((item, idx) => { const btn = document.getElementById(`btn_${idx}`); if (btn) btn.disabled = state.cash < item.cost; });
    clickColorsConfig.forEach(cObj => { const btn = document.getElementById(`colBtn_${cObj.id}`); if (btn && !state.ownedColors.includes(cObj.id)) btn.disabled = state.cash < cObj.cost; });

    const now = Date.now();
    const goddessBanner = document.getElementById('goddessBuffBanner');
    goddessBanner.style.display = now < state.goddessBoostEnd ? 'block' : 'none';
    if (now < state.goddessBoostEnd) goddessBanner.textContent = `💖 Снегурочка Юки дарит x2 к кликам: ${Math.ceil((state.goddessBoostEnd - now) / 1000)}с`;

    const giftBanner = document.getElementById('giftBuffBanner');
    giftBanner.style.display = now < state.giftBoostEnd ? 'block' : 'none';
    if (now < state.giftBoostEnd) giftBanner.textContent = `🔥 Бонус x${state.giftBoostMult} к кликам: ${Math.ceil((state.giftBoostEnd - now) / 1000)}с`;
  
  const speedBanner = document.getElementById('speedBuffBanner');
    speedBanner.style.display = now < state.speedBoostEnd ? 'block' : 'none';
    if (now < state.speedBoostEnd) speedBanner.textContent = `⚡ Ускорение времени x2: ${Math.ceil((state.speedBoostEnd - now) / 1000)}с`;

    checkQuestsReset();
    document.getElementById('questResetTimer').textContent = 'Обновление: ' + formatTimeLeft(state.questsResetTime - now);
    updateGiftStatus();
}

const tabs = [
    { btn: document.getElementById('tabShop'), panel: document.getElementById('shopPanel'), onOpen: buildShop },
    { btn: document.getElementById('tabColors'), panel: document.getElementById('colorsPanel'), onOpen: buildColors },
    { btn: document.getElementById('tabQuests'), panel: document.getElementById('questsPanel'), onOpen: buildQuests },
    { btn: document.getElementById('tabBp'), panel: document.getElementById('bpPanel'), onOpen: buildBattlePass },
    { btn: document.getElementById('tabBonus'), panel: document.getElementById('bonusPanel'), onOpen: null }
];

tabs.forEach(t => {
    t.btn.addEventListener('click', () => {
        tabs.forEach(o => { o.btn.classList.remove('active'); o.panel.style.display = 'none'; });
        t.btn.classList.add('active'); t.panel.style.display = 'flex';
        if (t.onOpen) t.onOpen();
    });
});

document.getElementById('doPrestigeBtn').addEventListener('click', () => {
    const req = getPrestigeReq(); if (state.cash < req) return;
    state.prestigeLevel += 1; state.cash = 0; state.baseClick = 1; state.baseSec = 0;
    state.items = defaultItems(); state.goddessBoostEnd = 0; state.giftBoostEnd = 0;
    playSound(680, 'triangle', 0.25); save(); buildShop(); refreshUI(); tabs[0].btn.click();
});

const nyModal = document.getElementById('nyModal'), openGiftBtn = document.getElementById('openGiftBtn'), lootResult = document.getElementById('lootResult'), giftBadge = document.getElementById('giftBadge');
document.getElementById('openNyModal').addEventListener('click', () => { nyModal.style.display = 'flex'; updateGiftStatus(); });
document.getElementById('closeNyModal').addEventListener('click', () => { nyModal.style.display = 'none'; });

const isGiftReady = () => Date.now() >= state.giftCooldownEnd || state.clicksToGift >= 100;
function updateGiftStatus() {
    if (isGiftReady()) { giftBadge.style.display = 'block'; openGiftBtn.disabled = false; openGiftBtn.textContent = '🎁 Открыть подарок сейчас!'; }
    else {
        giftBadge.style.display = 'none'; openGiftBtn.disabled = true;
        openGiftBtn.textContent = `Подожди ${Math.max(0, Math.ceil((state.giftCooldownEnd - Date.now()) / 1000))}с или ещё ${Math.max(0, 100 - state.clicksToGift)} нажатий`;
    }
}

openGiftBtn.addEventListener('click', () => {
    if (!isGiftReady()) return;
    state.giftCooldownEnd = Date.now() + 45000; state.clicksToGift = 0; advanceQuest('gifts', 1); addBpXp(50);
    const roll = Math.random() * 100, now = Date.now();
    if (roll < 50) {
        const reward = Math.max(150, Math.floor(state.cash * 0.25)); state.cash += reward; state.totalEarned += reward;
        lootResult.style.color = '#fde68a'; lootResult.textContent = `💰 Мешок рублей: +${fmt(reward)} ₽ (+50 XP)!`;
    } else if (roll < 80) {
        state.giftBoostMult = 2; state.giftBoostEnd = now + 30000;
        lootResult.style.color = '#fcd34d'; lootResult.textContent = `⚡ Энергетик «Оливье»: x2 к кликам на 30 сек (+50 XP)!`;
    } else if (roll < 95) {
        state.giftBoostMult = 4; state.giftBoostEnd = now + 20000;
        lootResult.style.color = '#fb923c'; lootResult.textContent = `🔥 Супер-бонус: x4 к кликам на 20 сек (+50 XP)!`;
    } else {
        state.prestigeLevel += 1;
        lootResult.style.color = '#fda4af'; lootResult.textContent = `👑 Джекпот! +1 перерождение (теперь x${getPrestigeMult().toFixed(1)})!`;
    }
    save(); refreshUI();
});

const mascotQuotes = ['«Лови x2 к кликам на 15 секунд! 💖»', '«Отлично идёшь! Включаю x2 бонус на 15 сек! ✨»', '«Новогоднее чудо у камина: двойные монетки на 15 сек! ❄️»', '«Жми смелее, пока действует бонус! 🎁»'];
const mascotCard = document.getElementById('mascotCard'), mascotQuote = document.getElementById('mascotQuote');
let critFlashTimer = null, lastPopTime = 0, lastSoundTime = 0;

tapBtn.addEventListener('pointerdown', (e) => {
    const now = Date.now();
    let triggeredBoost = false;
    if (Math.random() < 0.15) {
        triggeredBoost = true; state.goddessBoostEnd = now + 15000;
        if (now - lastSoundTime > 90) { playSound(540, 'sine', 0.08); lastSoundTime = now; }
        mascotCard.classList.add('crit-flash');
        mascotQuote.textContent = mascotQuotes[Math.floor(Math.random() * mascotQuotes.length)];
        clearTimeout(critFlashTimer); critFlashTimer = setTimeout(() => mascotCard.classList.remove('crit-flash'), 350);
    } else if (now - lastSoundTime > 55) { playSound(260, 'square', 0.03); lastSoundTime = now; }

    const gain = getEffectiveClick();
    state.cash += gain; state.totalEarned += gain; state.clicksToGift += 1;
    advanceQuest('taps', 1); addBpXp(1); saveDirty = true;

    if (triggeredBoost || now - lastPopTime > 45) {
        const cObj = getEquippedColorObj();
        spawnCanvasPop(e.clientX, e.clientY, triggeredBoost ? `💖 x2 (15с)! +${fmt(gain)} ₽` : `+${fmt(gain)} ₽`, triggeredBoost ? '#fda4af' : cObj.color, triggeredBoost);
        lastPopTime = now;
    }
    uiNeedsRender = true;
});

setInterval(() => {
    const secIncome = getEffectiveSec();
    if (secIncome > 0) { const gain = secIncome / 5; state.cash += gain; state.totalEarned += gain; saveDirty = true; }
    refreshUI();
    if (document.getElementById('questsPanel').style.display !== 'none') buildQuests();
}, 200);

setInterval(() => { if (saveDirty) save(); }, 1000);

const wipeModal = document.getElementById('wipeModal');
document.getElementById('wipeBtn').addEventListener('click', () => wipeModal.style.display = 'flex');
document.getElementById('noWipe').addEventListener('click', () => wipeModal.style.display = 'none');
document.getElementById('yesWipe').addEventListener('click', () => { localStorage.removeItem(STORAGE_KEY); location.reload(); });

loadSettings(); applySettingsUI(); load();
nickDisplay.textContent = state.nick;
updateEmailUI(); applyAvatar(); applyClickTheme();
buildShop(); updateQuestDot(); updateBpDot(); refreshUI();
