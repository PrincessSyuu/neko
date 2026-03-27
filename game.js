document.addEventListener('DOMContentLoaded', () => {
    const gacha = new GachaSystem();

    // --- State ---
    const state = loadState() || {
        cats: [],
        achievements: [],
        lastGacha: 0,
        feeds: 0,
    };

    // --- DOM refs ---
    const $catGrid    = document.getElementById('cat-grid');
    const $emptyState = document.getElementById('empty-state');
    const $gachaDisp  = document.getElementById('gacha-display');
    const $adoptBtn   = document.getElementById('adopt-btn');
    const $modalOver  = document.getElementById('modal-overlay');
    const $modalCont  = document.getElementById('modal-content');
    const $modalClose = document.getElementById('modal-close');
    const $toastCont  = document.getElementById('toast-container');

    const $homeCats     = document.getElementById('home-cats');
    const $homeRarest   = document.getElementById('home-rarest');
const $homeMaxLevel = document.getElementById('home-maxlevel');
    const $achUnlocked = document.getElementById('ach-unlocked');
    const $achievementsList = document.getElementById('achievements-list');

    // --- Nav ---
    document.querySelectorAll('.nav-item').forEach(btn => {
        btn.addEventListener('click', () => {
            const page = btn.dataset.page;
            document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
            document.getElementById('page-' + page).classList.add('active');
        });
    });

    // --- Filter ---
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderCollection(btn.dataset.filter);
        });
    });

    // --- Home stats ---
function updateHomeStats() {
        $homeCats.textContent = state.cats.length;
        const rarityOrder = ['normal', 'uncommon', 'legendary', 'mythical', 'sadystics'];
        let rarest = 'None';
        let maxRarity = -1;
        state.cats.forEach(c => {
            const idx = rarityOrder.indexOf(c.rarity);
            if (idx > maxRarity) {
                maxRarity = idx;
                rarest = c.name;
            }
        });
        $homeRarest.textContent = rarest;
        const maxLv = state.cats.reduce((m, c) => Math.max(m, c.level), 0);
        $homeMaxLevel.textContent = maxLv;
        $achUnlocked.textContent = state.achievements.length;
    }

    // --- Render collection grid ---
    function renderCollection(filter = 'all') {
        const cats = filter === 'all'
            ? state.cats
            : state.cats.filter(c => c.rarity === filter);

        $catGrid.innerHTML = '';

        if (cats.length === 0) {
            $emptyState.classList.add('visible');
            return;
        }
        $emptyState.classList.remove('visible');

        cats.forEach(cat => {
            const card = document.createElement('div');
            card.className = `cat-card ${cat.rarity}`;
            card.innerHTML = `
                <span class="cat-emoji">${cat.emoji}</span>
                <span class="cat-name">${cat.name}</span>
                <span class="cat-rarity">${gacha.getRarityInfo(cat.rarity).label}</span>
                <span class="cat-level">Lv ${cat.level}</span>
            `;
            card.addEventListener('click', () => openModal(cat));
            $catGrid.appendChild(card);
        });
    }

    // --- Modal ---
    function openModal(cat) {
        const info = gacha.getRarityInfo(cat.rarity);
        $modalCont.innerHTML = `
            <div class="modal-emoji">${cat.emoji}</div>
            <div class="modal-name">${cat.name}</div>
            <div class="modal-rarity" style="color:${info.color}">${info.label}</div>
            <div class="modal-description">"${cat.desc}"</div>
            <div class="modal-stats">
                <div class="modal-stat">
                    <div class="modal-stat-label">Level</div>
                    <div class="modal-stat-value">${cat.level}</div>
                </div>
                <div class="modal-stat">
                    <div class="modal-stat-label">HP</div>
                    <div class="modal-stat-value">${cat.hp}</div>
                </div>
                <div class="modal-stat">
                    <div class="modal-stat-label">ATK</div>
                    <div class="modal-stat-value">${cat.atk}</div>
                </div>
                <div class="modal-stat">
                    <div class="modal-stat-label">DEF</div>
                    <div class="modal-stat-value">${cat.def}</div>
                </div>
            </div>
            <div style="margin-bottom:16px;">
                <div style="font-size:11px;color:var(--text-muted);text-transform:uppercase;margin-bottom:4px;font-weight:600;">XP</div>
                <div style="background:var(--pink-light);border-radius:6px;height:8px;overflow:hidden;">
                    <div style="height:100%;width:${(cat.xp / cat.xpToNext) * 100}%;background:linear-gradient(90deg,var(--pink),var(--yellow));border-radius:6px;transition:width 0.3s;"></div>
                </div>
                <div style="font-size:11px;color:var(--text-muted);margin-top:2px;">${cat.xp} / ${cat.xpToNext}</div>
            </div>
            <div class="modal-actions">
                <button class="modal-btn modal-btn-primary" onclick="gameFeedCat('${cat.id}')">🍖 Feed</button>
            </div>
        `;
        $modalOver.classList.add('visible');
    }

$modalClose.addEventListener('click', () => {
        $modalOver.style.animation = 'slideLeftRight 0.4s ease';
        setTimeout(() => $modalOver.classList.remove('visible'), 400);
    });
    $modalOver.addEventListener('click', e => {
        if (e.target === $modalOver) {
            $modalOver.style.animation = 'slideLeftRight 0.4s ease';
            setTimeout(() => $modalOver.classList.remove('visible'), 400);
        }
    });

    // --- Feed cat (free) ---
    window.gameFeedCat = function(catId) {
        const cat = state.cats.find(c => c.id === catId);
        if (!cat) return;

        const result = gacha.feedCat(cat);

        if (result.leveledUp) {
            toast(`${cat.name} leveled up to Lv ${cat.level}!`, 'success');
        } else {
            toast(`${cat.name} gained +${result.xpGain} XP!`, 'info');
        }

        saveState();
        renderCollection(getCurrentFilter());
        updateHomeStats();
        openModal(cat);
    };

    // --- Adopt (free) ---
    function doAdopt() {
        const now = Date.now();
        if (now - state.lastGacha < 3000) {
            const remaining = Math.ceil((3000 - (now - state.lastGacha)) / 1000);
            toast(`Cooldown: Wait ${remaining}s`, 'error');
            return;
        }

        $adoptBtn.disabled = true;
        $adoptBtn.innerHTML = '<span>⏳ Rolling...</span>';

        const machine = document.querySelector('.machine-body');
        machine.classList.add('shaking');
        $gachaDisp.innerHTML = '<div class="display-question">?</div>';

        setTimeout(() => {
            machine.classList.remove('shaking');

            const cat = gacha.roll();
            state.cats.push(cat);
            state.lastGacha = Date.now();

            $gachaDisp.innerHTML = `<span class="result-emoji">${cat.emoji}</span>`;

            const info = gacha.getRarityInfo(cat.rarity);
            if (cat.rarity === 'sadystics') {
                toast(`SADYSTICS: ${cat.name}! 💀`, 'sadystics-toast', 5000);
            } else if (cat.rarity === 'mythical') {
                toast(`Mythical: ${cat.name}! ✨`, 'mythical-toast', 5000);
            } else if (cat.rarity === 'legendary') {
                toast(`Legendary: ${cat.name}! ⭐`, 'legendary-toast', 5000);
            } else {
                toast(`${cat.name}! (${info.label})`, 'success');
            }

            checkAchievements();
            saveState();
            renderCollection(getCurrentFilter());
            updateHomeStats();
            renderAchievements();
            startCooldown();
        }, 500);
    }

    function startCooldown() {
        let timeLeft = 3;
        const timer = setInterval(() => {
            timeLeft--;
            $adoptBtn.innerHTML = `<span>Cooldown: ${timeLeft}s</span>`;
            if (timeLeft <= 0) {
                clearInterval(timer);
                $adoptBtn.disabled = false;
                $adoptBtn.innerHTML = '<span class="adopt-icon">🐱</span><span class="adopt-text">Adopt a Cat!</span>';
            }
        }, 1000);
    }

    $adoptBtn.addEventListener('click', doAdopt);

    // --- Toast ---
    function toast(message, type = 'info', duration = 3000) {
        const el = document.createElement('div');
        el.className = `toast ${type}`;

        const icons = {
            success: '✅',
            error: '❌',
            info: 'ℹ️',
            'legendary-toast': '⭐',
            'mythical-toast': '✨',
            'sadystics-toast': '💀',
        };

        el.innerHTML = `
            <span class="toast-icon">${icons[type] || 'ℹ️'}</span>
            <span>${message}</span>
        `;
        $toastCont.appendChild(el);

        setTimeout(() => {
            if (el.parentNode) el.remove();
        }, duration);
    }

    // --- Save / Load ---
    function saveState() {
        localStorage.setItem('miawGame', JSON.stringify(state));
    }

    function loadState() {
        try {
            const raw = localStorage.getItem('miawGame');
            return raw ? JSON.parse(raw) : null;
        } catch {
            return null;
        }
    }

    document.getElementById('btn-save')?.addEventListener('click', () => {
        saveState();
        toast('Game saved!', 'success');
    });

    document.getElementById('btn-reset')?.addEventListener('click', () => {
        if (confirm('Reset all game data?')) {
            localStorage.removeItem('miawGame');
            location.reload();
        }
    });

function getCurrentFilter() {
        return document.querySelector('.filter-btn.active')?.dataset.filter || 'all';
    }

    // Achievements system
    const ACHIEVEMENTS = [
        { id: 'cat10', name: 'Cat Collector', desc: 'Own 10 cats', type: 'cats', target: 10 },
        { id: 'cat50', name: 'Cat Hoarder', desc: 'Own 50 cats', type: 'cats', target: 50 },
        { id: 'cat100', name: 'Cat Master', desc: 'Own 100 cats', type: 'cats', target: 100 },
        { id: 'myth1', name: 'Mythical Hunter', desc: 'Own 1 mythical cat', type: 'rarity', rarity: 'mythical', target: 1 },
        { id: 'sady1', name: 'Sadystics Survivor', desc: 'Own 1 sadystics cat', type: 'rarity', rarity: 'sadystics', target: 1 },
        { id: 'lv10', name: 'Level Master', desc: 'Level 1 cat to Lv 10', type: 'level', target: 10 },
        { id: 'feed100', name: 'Cat Feeder', desc: 'Feed cats 100 times', type: 'feeds', target: 100 },
        { id: 'leg5', name: 'Legendary Fan', desc: 'Own 5 legendary cats', type: 'rarity', rarity: 'legendary', target: 5 },
    ];

    function checkAchievements() {
        let unlockedNew = 0;
        ACHIEVEMENTS.forEach(ach => {
            if (!state.achievements.includes(ach.id)) {
                let progress = 0;
                if (ach.type === 'cats') {
                    progress = state.cats.length;
                } else if (ach.type === 'rarity') {
                    progress = state.cats.filter(c => c.rarity === ach.rarity).length;
                } else if (ach.type === 'level') {
                    progress = Math.max(...state.cats.map(c => c.level));
                }
                // feeds example would need counter state.feeds +=1 on feed
                if (progress >= ach.target) {
                    state.achievements.push(ach.id);
                    unlockedNew++;
                    toast(`Achievement Unlocked: ${ach.name}! 🎉`, 'success', 5000);
                }
            }
        });
        if (unlockedNew > 0) saveState();
        return unlockedNew;
    }

    function renderAchievements() {
        $achievementsList.innerHTML = '';
        const empty = document.createElement('div');
        empty.className = 'ach-empty';
        empty.innerHTML = `
            <span>🎯</span>
            <p>No achievements yet. Collect cats to unlock!</p>
        `;
        if (ACHIEVEMENTS.every(ach => !state.achievements.includes(ach.id))) {
            $achievementsList.appendChild(empty);
            return;
        }

        ACHIEVEMENTS.forEach(ach => {
            let progress = 0;
            let label = '';
            if (ach.type === 'cats') {
                progress = state.cats.length;
                label = `${progress}/${ach.target} cats`;
            } else if (ach.type === 'rarity') {
                progress = state.cats.filter(c => c.rarity === ach.rarity).length;
                label = `${progress}/${ach.target} ${ach.rarity}`;
            } else if (ach.type === 'level') {
                progress = Math.max(...state.cats.map(c => c.level));
                label = `Max Lv ${progress}/${ach.target}`;
            }
            const item = document.createElement('div');
            item.className = `ach-item ${state.achievements.includes(ach.id) ? 'unlocked' : ''}`;
            item.innerHTML = `
                <span class="ach-icon">🏆</span>
                <div class="ach-info">
                    <h4>${ach.name}</h4>
                    <p>${ach.desc}</p>
                </div>
                <div class="ach-progress">${label}</div>
            `;
            $achievementsList.appendChild(item);
        });
    }

    // --- Init ---
    renderCollection();
    updateHomeStats();
    checkAchievements();
    renderAchievements();
});
