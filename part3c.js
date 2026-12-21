function updateQuestDot() { document.getElementById('questDot').style.display = state.quests.some(q => q.progress >= q.target && !q.claimed) ? 'block' : 'none'; }
function formatTimeLeft(ms) { if (ms <= 0) return '00:00:00'; const totalSec = Math.floor(ms / 1000); return `${String(Math.floor(totalSec / 3600)).padStart(2, '0')}:${String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0')}:${String(totalSec % 60).padStart(2, '0')}`; }

const avatarTrigger = document.getElementById('avatarTrigger'), avatarFileInput = document.getElementById('avatarFileInput'), avatarImg = document.getElementById('avatarImg'), avatarDefault = document.getElementById('avatarDefault');
function applyAvatar() { if (state.avatar) { avatarImg.src = state.avatar; avatarImg.style.display = 'block'; avatarDefault.style.display = 'none'; } else { avatarImg.style.display = 'none'; avatarDefault.style.display = 'block'; } }
avatarTrigger.addEventListener('click', () => avatarFileInput.click());
avatarFileInput.addEventListener('change', (e) => {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => { const img = new Image(); img.onload = () => { const c = document.createElement('canvas'); c.width = 100; c.height = 100; c.getContext('2d').drawImage(img, 0, 0, 100, 100); state.avatar = c.toDataURL('image/jpeg', 0.7); applyAvatar(); save(); }; img.src = ev.target.result; };
    reader.readAsDataURL(file);
});

const nickDisplay = document.getElementById('nickDisplay'), nickInput = document.getElementById('nickInput'), editNickBtn = document.getElementById('editNickBtn');
function startNickEdit() { nickDisplay.style.display = 'none'; editNickBtn.style.display = 'none'; nickInput.style.display = 'inline-block'; nickInput.value = state.nick; nickInput.focus(); }
function finishNickEdit() { const val = nickInput.value.trim(); if (val.length > 0) { state.nick = val; save(); } nickDisplay.textContent = state.nick; nickInput.style.display = 'none'; nickDisplay.style.display = 'inline-block'; editNickBtn.style.display = 'inline-block'; }
nickDisplay.addEventListener('click', startNickEdit); editNickBtn.addEventListener('click', startNickEdit); nickInput.addEventListener('blur', finishNickEdit); nickInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') finishNickEdit(); });

const cashEl = document.getElementById('cash'), perClickEl = document.getElementById('perClick'), perSecEl = document.getElementById('perSec'), rankEl = document.getElementById('rankText');
const shopContainer = document.getElementById('shopContainer'), colorsContainer = document.getElementById('colorsContainer'), questsContainer = document.getElementById('questsContainer');
const tapBtn = document.getElementById('tapBtn'), tapBtnHint = document.getElementById('tapBtnHint');

function applyClickTheme() { const cObj = getEquippedColorObj(); tapBtn.style.borderColor = cObj.color; tapBtn.style.borderBottomColor = cObj.border; tapBtnHint.textContent = `Стиль: ${cObj.name} (x${cObj.mult.toFixed(1)})`; document.getElementById('colorMultBadge').textContent = `x${cObj.mult.toFixed(1)}`; }

function buildShop() {
    shopContainer.innerHTML = '';
    state.items.forEach((item, idx) => {
        const row = document.createElement('div'); row.className = 'item-brick';
        row.innerHTML = `<div class="item-info"><div class="item-name">${item.name} <span class="lvl-pill">Ур. ${item.lvl}</span></div><div class="item-desc">${item.desc}</div></div><button class="brick-btn" id="btn_${idx}" ${state.cash < item.cost ? 'disabled' : ''}>❄️ ${fmt(item.cost)} ₽</button>`;
        shopContainer.appendChild(row);
        document.getElementById(`btn_${idx}`).addEventListener('click', () => {
            if (state.cash >= item.cost) { state.cash -= item.cost; item.lvl++; item.cost = Math.round(item.cost * (item.growth || 1.42)); if (item.type === 'click') state.baseClick += item.val; else state.baseSec += item.val; advanceQuest('upgrades', 1); addBpXp(15); playSound(540, 'sine', 0.08); save(); buildShop(); refreshUI(); }
        });
    });
}

function buildColors() {
    colorsContainer.innerHTML = '';
    clickColorsConfig.forEach(cObj => {
        const owned = state.ownedColors.includes(cObj.id), equipped = state.equippedColor === cObj.id;
        if (cObj.bpOnly && !owned) return;
        let btnText = `❄️ ${fmt(cObj.cost)} ₽`, btnClass = 'brick-btn', disabled = state.cash < cObj.cost;
        if (equipped) { btnText = 'Выбрано ✓'; btnClass = 'brick-btn equipped'; disabled = false; } else if (owned) { btnText = 'Выбрать'; btnClass = 'brick-btn select-mode'; disabled = false; }
        const row = document.createElement('div'); row.className = 'item-brick';
        row.innerHTML = `<div class="item-info"><div class="item-name"><span class="color-dot" style="background:${cObj.color};"></span>${cObj.name}</div><div class="item-desc">Усиливает клик в <b style="color:${cObj.color};">${cObj.mult.toFixed(1)} раза</b></div></div><button class="${btnClass}" id="colBtn_${cObj.id}" ${disabled ? 'disabled' : ''}>${btnText}</button>`;
        colorsContainer.appendChild(row);
        document.getElementById(`colBtn_${cObj.id}`).addEventListener('click', () => {
            if (equipped) return;
            if (owned) state.equippedColor = cObj.id; else if (state.cash >= cObj.cost) { state.cash -= cObj.cost; state.ownedColors.push(cObj.id); state.equippedColor = cObj.id; }
            save(); applyClickTheme(); buildColors(); refreshUI();
        });
    });
}

function buildQuests() {
    checkQuestsReset(); questsContainer.innerHTML = '';
    state.quests.forEach((q, idx) => {
        const isDone = q.progress >= q.target, pct = Math.min(100, Math.floor((q.progress / q.target) * 100));
        let btnText = `${fmt(q.progress)} / ${fmt(q.target)}`, disabled = true, btnClass = 'brick-btn';
        if (q.claimed) { btnText = 'Получено ✓'; btnClass = 'brick-btn select-mode'; } else if (isDone) { btnText = 'Забрать!'; disabled = false; }
        const row = document.createElement('div'); row.className = 'item-brick';
        row.innerHTML = `<div class="item-info"><div class="item-name">${q.title}</div><div class="item-desc">${q.desc} • Награда: <b style="color:#fcd34d;">${q.rewardText} +100 XP</b></div><div class="q-bar-bg"><div class="q-bar-fill ${isDone ? 'done' : ''}" style="width:${pct}%"></div></div></div><button class="${btnClass}" id="qBtn_${idx}" ${disabled ? 'disabled' : ''}>${btnText}</button>`;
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
    cashEl.textContent = fmt(state.cash); perClickEl.textContent = fmt(getEffectiveClick()); perSecEl.textContent = fmt(getEffectiveSec()); rankEl.textContent = getRank(state.totalEarned);
    document.getElementById('bpLevelBadge').textContent = `Уровень ${state.bpLevel} / 50`;
    if (state.bpLevel >= 50) { document.getElementById('bpXpText').textContent = 'МАКС. УРОВЕНЬ!'; document.getElementById('bpXpBar').style.width = '100%'; }
    else { const reqXp = getBpXpReq(state.bpLevel); document.getElementById('bpXpText').textContent = `${fmt(state.bpXp)} / ${fmt(reqXp)} XP`; document.getElementById('bpXpBar').style.width = Math.min(100, Math.floor((state.bpXp / reqXp) * 100)) + '%'; }
    document.getElementById('prestigeCount').textContent = state.prestigeLevel;
    const req = getPrestigeReq();
    document.getElementById('pCurrentMult').textContent = 'x' + getPrestigeMult().toFixed(1);
    document.getElementById('pNextMult').textContent = 'x' + (getPrestigeMult() + 0.5).toFixed(1);
    document.getElementById('pReqCash').textContent = fmt(req) + ' ₽';
    const pBtn = document.getElementById('doPrestigeBtn'); pBtn.disabled = state.cash < req; pBtn.textContent = state.cash >= req ? `⭐ Переродиться за ${fmt(req)} ₽` : `Нужно ${fmt(req)} ₽`;
    state.items.forEach((item, idx) => { const btn = document.getElementById(`btn_${idx}`); if (btn) btn.disabled = state.cash < item.cost; });
    clickColorsConfig.forEach(cObj => { const btn = document.getElementById(`colBtn_${cObj.id}`); if (btn && !state.ownedColors.includes(cObj.id)) btn.disabled = state.cash < cObj.cost; });
    const now = Date.now();
    const goddessBanner = document.getElementById('goddessBuffBanner'); goddessBanner.style.display = now < state.goddessBoostEnd ? 'block' : 'none';
    if (now < state.goddessBoostEnd) goddessBanner.textContent = `💖 Снегурочка Юки дарит x2 к кликам: ${Math.ceil((state.goddessBoostEnd - now) / 1000)}с`;
    const giftBanner = document.getElementById('giftBuffBanner'); giftBanner.style.display = now < state.giftBoostEnd ? 'block' : 'none';
    if (now < state.giftBoostEnd) giftBanner.textContent = `🔥 Бонус x${state.giftBoostMult} к кликам: ${Math.ceil((state.giftBoostEnd - now) / 1000)}с`;
    const speedBanner = document.getElementById('speedBuffBanner'); speedBanner.style.display = now < state.speedBoostEnd ? 'block' : 'none';
