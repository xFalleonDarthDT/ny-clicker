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
