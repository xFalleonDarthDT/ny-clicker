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
