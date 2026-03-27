# MiawGame 🐱 - Cat Gacha Collection

## 🎮 Overview
Collect, level up, and compete in this cute cat gacha game! Adopt rare cats, feed them to level up, unlock achievements, climb leaderboards.

**Features:**
- Gacha rolls with rarities (Normal → Sadystics)
- Cat collection & stats (HP/ATK/DEF/Lv)
- Achievements (10/50/100 cats, mythical etc.)
- Global leaderboard (server-based)
- 3s gacha cooldown
- Slide animations + 5s toasts

## 🚀 Quick Start

### 1. Frontend (Client)
```
Open index.html in browser
```
- LocalStorage saves progress.
- Works offline.

### 2. Backend (Leaderboard/Gacha Server)
```
.\run_server.bat
```
- Starts Flask on http://localhost:5000
- SQLite DB `python/miawgame.db`
- `pip install -r python/requirements.txt` if needed

### 3. Full Experience
1. Run server.
2. Refresh index.html - JS auto-uses backend.
3. Adopt cats → see leaderboard/achievements update.

## 📱 UI Tabs
- **Home**: Gacha machine, stats.
- **Collection**: Filter/view cats.
- **Leaderboard**: Top players.
- **Achievements**: Progress/milestones.
- **Settings**: Save/reset.

## 🛠 Tech
- Frontend: Vanilla JS/CSS/HTML (localStorage)
- Backend: Flask + SQLite (cats/users)
- Animations: CSS keyframes (slide/fade)

## 🎯 Achievements Examples
- Cat Collector: 10 cats
- Mythical Hunter: 1 mythical
- Cat Master: 100 cats

## 🔧 Customization
- Edit `gacha_system/gacha.js` cat pool/rarities.
- Add server endpoints in `python/server.py`.
- Styles in `style.css`.
