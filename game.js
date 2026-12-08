/**
 * BRAWL-STICKS: 1v1 & 2v2 Stickman Fighting Game Engine
 * Story Arcade & Arena Brawler (v3.6.0)
 */

// ==========================================
// 1. KEY BINDINGS, CLASSES & COSMETICS
// ==========================================
const defaultKeyBindings = {
    p1: { left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS', dash: 'ShiftLeft', punch: 'KeyF', kick: 'KeyG', ult: 'KeyH' },
    p2: { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown', dash: 'Numpad0', punch: 'KeyJ', kick: 'KeyK', ult: 'KeyL' }
};

const CLASS_CONFIG = {
    NINJA: { hp: 100, speedMult: 1.08, jumpMult: 1.08, heavyStyle: 'melee', heavyDmg: 16, ultName: 'SHADOW HURRICANE SLASH', summary: 'Fastest mobility & double jump • ULT: Teleport Slash' },
    BRAWLER: { hp: 130, speedMult: 0.92, jumpMult: 1.0, heavyStyle: 'melee', heavyDmg: 20, ultName: 'EARTHBREAKER FOOT SLAM', summary: '130 HP Tank & heavy hits • ULT: Ground Slam' },
    WEAVER: { hp: 100, speedMult: 1.0, jumpMult: 1.0, heavyStyle: 'orb', heavyDmg: 14, ultName: 'SUPERNOVA PLASMA SPHERE', summary: 'Heavy fires mini plasma orb • ULT: Supernova' },
    KNIGHT: { hp: 115, speedMult: 0.98, jumpMult: 1.0, heavyStyle: 'melee', heavyDmg: 18, ultName: 'PHANTOM BLADE EXECUTION', summary: '115 HP Armored Duelist • ULT: Phantom Beam' },
    STORM: { hp: 100, speedMult: 1.02, jumpMult: 1.02, heavyStyle: 'bolt', heavyDmg: 14, ultName: 'LIGHTNING THUNDER STORM', summary: 'Heavy fires lightning bolt • ULT: Thunder Spear' },
    HUNTER: { hp: 100, speedMult: 1.03, jumpMult: 1.04, heavyStyle: 'arrow', heavyDmg: 14, ultName: 'CELESTIAL ARROW VOLLEY', summary: 'Heavy shoots fast arrow • ULT: 3-Arrow Volley' },
    INFERNO: { hp: 110, speedMult: 0.97, jumpMult: 1.0, heavyStyle: 'melee', heavyDmg: 19, ultName: 'VOLCANIC FLAME PILLAR', summary: '110 HP Fire Bruiser • ULT: Erupting Flame Pillar' },
    MONK: { hp: 105, speedMult: 1.04, jumpMult: 1.03, heavyStyle: 'ki', heavyDmg: 15, ultName: 'DRAGON PALM KI BLAST', summary: 'Agile Ki Striker • ULT: Dragon Ki Wave' }
};

function getAllyColor(baseColor, team) {
    const c = (baseColor || '').toLowerCase();
    if (team === 1) return c === '#00aaff' ? '#00f5c4' : '#00aaff';
    return c === '#ff6600' ? '#ff00aa' : '#ff6600';
}

let keyBindings = JSON.parse(JSON.stringify(defaultKeyBindings));

// ==========================================
// 🏆 CAREER MANAGER & TROPHIES ENGINE
// ==========================================
const CareerManager = {
    stats: {
        matchesWon: 0,
        matchesPlayed: 0,
        bossClears: 0,
        highestCombo: 0,
        perfectRounds: 0,
        bestSurvivalWave: 0
    },
    unlockedHats: ['NONE', 'CROWN', 'SHADES', 'BANDANA', 'COWBOY', 'VISOR', 'TOPHAT'],

    load() {
        try {
            const saved = localStorage.getItem('brawl_sticks_career');
            if (saved) {
                const parsed = JSON.parse(saved);
                if (parsed.stats) Object.assign(this.stats, parsed.stats);
                if (Array.isArray(parsed.unlockedHats)) {
                    this.unlockedHats = Array.from(new Set([...this.unlockedHats, ...parsed.unlockedHats]));
                }
            }
        } catch (e) {}
        this.updateUI();
    },

    save() {
        try {
            localStorage.setItem('brawl_sticks_career', JSON.stringify({
                stats: this.stats,
                unlockedHats: this.unlockedHats
            }));
        } catch (e) {}
        this.updateUI();
    },

    unlockHat(hatName) {
        if (!this.unlockedHats.includes(hatName)) {
            this.unlockedHats.push(hatName);
            this.save();
            if (typeof particleSystem !== 'undefined' && particleSystem.addDamageText) {
                particleSystem.addDamageText(512, 100, `🏆 UNLOCKED HAT: ${hatName}!`, '#ffd700');
            }
        }
    },

    recordMatchResult(isP1Win, isArcadeOverlordBeaten, p1TookDamageInRound) {
        this.stats.matchesPlayed++;
        if (isP1Win) this.stats.matchesWon++;

        if (isArcadeOverlordBeaten) {
            this.stats.bossClears++;
            this.unlockHat('DEMON');
        }

        if (isP1Win && !p1TookDamageInRound) {
            this.stats.perfectRounds++;
            this.unlockHat('VALKYRIE');
        }

        this.save();
    },

    recordPerfect() {
        this.stats.perfectRounds++;
        this.unlockHat('VALKYRIE');
        this.save();
    },

    recordCombo(hits) {
        if (hits > this.stats.highestCombo) {
            this.stats.highestCombo = hits;
        }
        if (hits >= 10) {
            this.unlockHat('HALO');
        }
        this.save();
    },

    recordSurvivalWave(wave) {
        if (wave > (this.stats.bestSurvivalWave || 0)) {
            this.stats.bestSurvivalWave = wave;
        }
        if (wave >= 5) {
            this.unlockHat('PHANTOM');
        }
        this.save();
    },

    updateUI() {
        const mWon = document.getElementById('stat-matches-won');
        const hCombo = document.getElementById('stat-highest-combo');
        const bKills = document.getElementById('stat-boss-kills');
        const pRounds = document.getElementById('stat-perfect-rounds');
        const sWave = document.getElementById('stat-survival-wave');

        if (mWon) mWon.textContent = this.stats.matchesWon;
        if (hCombo) hCombo.textContent = this.stats.highestCombo;
        if (bKills) bKills.textContent = this.stats.bossClears;
        if (pRounds) pRounds.textContent = this.stats.perfectRounds;
        if (sWave) sWave.textContent = this.stats.bestSurvivalWave || 0;

        const tBoss = document.getElementById('trophy-boss');
        const sBoss = document.getElementById('status-trophy-boss');
        if (tBoss && sBoss) {
            const hasBoss = this.unlockedHats.includes('DEMON');
            tBoss.classList.toggle('unlocked', hasBoss);
            tBoss.classList.toggle('locked', !hasBoss);
            sBoss.textContent = hasBoss ? 'UNLOCKED' : 'LOCKED';
        }

        const tCombo = document.getElementById('trophy-combo');
        const sCombo = document.getElementById('status-trophy-combo');
        if (tCombo && sCombo) {
            const hasCombo = this.unlockedHats.includes('HALO');
            tCombo.classList.toggle('unlocked', hasCombo);
            tCombo.classList.toggle('locked', !hasCombo);
            sCombo.textContent = hasCombo ? 'UNLOCKED' : 'LOCKED';
        }

        const tPerf = document.getElementById('trophy-perfect');
        const sPerf = document.getElementById('status-trophy-perfect');
        if (tPerf && sPerf) {
            const hasPerf = this.unlockedHats.includes('VALKYRIE');
            tPerf.classList.toggle('unlocked', hasPerf);
            tPerf.classList.toggle('locked', !hasPerf);
            sPerf.textContent = hasPerf ? 'UNLOCKED' : 'LOCKED';
        }

        const tSurv = document.getElementById('trophy-survival');
        const sSurv = document.getElementById('status-trophy-survival');
        if (tSurv && sSurv) {
            const hasSurv = this.unlockedHats.includes('PHANTOM');
            tSurv.classList.toggle('unlocked', hasSurv);
            tSurv.classList.toggle('locked', !hasSurv);
            sSurv.textContent = hasSurv ? 'UNLOCKED' : 'LOCKED';
        }

        document.querySelectorAll('.hat-btn.secret-hat').forEach(btn => {
            const h = btn.getAttribute('data-hat');
            const isUnlocked = this.unlockedHats.includes(h);
            btn.classList.toggle('locked', !isUnlocked);
            btn.style.pointerEvents = isUnlocked ? 'auto' : 'none';
        });
    }
};

let p1Color = '#00f0ff';
let p2Color = '#ff0055';
let p1Class = 'NINJA';
let p2Class = 'BRAWLER';
let p3Class = 'STORM';
let p4Class = 'KNIGHT';
let p1Hat = 'NONE';
let p2Hat = 'NONE';
let selectedArena = 'VOLCANO';

function loadSavedPreferences() {
    try {
        const savedKeys = localStorage.getItem('brawl_sticks_keys');
        if (savedKeys) {
            try { keyBindings = JSON.parse(savedKeys); } catch (e) { keyBindings = JSON.parse(JSON.stringify(defaultKeyBindings)); }
        }

        const savedColors = localStorage.getItem('brawl_sticks_colors');
        if (savedColors) {
            try {
                const parsed = JSON.parse(savedColors);
                if (parsed && typeof parsed.p1 === 'string') p1Color = parsed.p1;
                if (parsed && typeof parsed.p2 === 'string') p2Color = parsed.p2;
            } catch (e) {}
        }

        const savedClasses = localStorage.getItem('brawl_sticks_classes');
        if (savedClasses) {
            try {
                const parsed = JSON.parse(savedClasses);
                if (parsed && typeof parsed.p1 === 'string') p1Class = parsed.p1;
                if (parsed && typeof parsed.p2 === 'string') p2Class = parsed.p2;
                if (parsed && typeof parsed.p3 === 'string') p3Class = parsed.p3;
                if (parsed && typeof parsed.p4 === 'string') p4Class = parsed.p4;
            } catch (e) {}
        }

        const savedHats = localStorage.getItem('brawl_sticks_hats');
        if (savedHats) {
            try {
                const parsed = JSON.parse(savedHats);
                if (parsed && typeof parsed.p1 === 'string') p1Hat = parsed.p1;
                if (parsed && typeof parsed.p2 === 'string') p2Hat = parsed.p2;
            } catch (e) {}
        }

        const savedArena = localStorage.getItem('brawl_sticks_arena');
        if (savedArena) selectedArena = savedArena;

        const savedTouch = localStorage.getItem('brawl_sticks_touch');
        if (savedTouch === 'AUTO' || savedTouch === 'ON' || savedTouch === 'OFF') {
            touchModeSetting = savedTouch;
        }

        const savedAudio = localStorage.getItem('brawl_sticks_audio');
        if (savedAudio) {
            try {
                const parsedAudio = JSON.parse(savedAudio);
                if (typeof parsedAudio.music === 'number') audio.setMusicVolume(parsedAudio.music);
                if (typeof parsedAudio.sfx === 'number') audio.setSfxVolume(parsedAudio.sfx);
            } catch (e) {}
        }
    } catch (err) {}

    if (!p1Color) p1Color = '#00f0ff';
    if (!p2Color) p2Color = '#ff0055';
    if (!p1Class) p1Class = 'NINJA';
    if (!p2Class) p2Class = 'BRAWLER';
    if (!p3Class) p3Class = 'STORM';
    if (!p4Class) p4Class = 'KNIGHT';
    if (!p1Hat) p1Hat = 'NONE';
    if (!p2Hat) p2Hat = 'NONE';
    if (!selectedArena) selectedArena = 'VOLCANO';

    const mSlider = document.getElementById('slider-music-vol');
    const sSlider = document.getElementById('slider-sfx-vol');
    if (mSlider) mSlider.value = Math.round(audio.musicVolume * 100);
    if (sSlider) sSlider.value = Math.round(audio.sfxVolume * 100);
    if (typeof updateTouchVisibility === 'function') updateTouchVisibility();

    CareerManager.load();
    updateRebindButtonText();
    syncUIElements();
    applyHUDColors();
}

function savePreferences() {
    try {
        localStorage.setItem('brawl_sticks_colors', JSON.stringify({ p1: p1Color, p2: p2Color }));
        localStorage.setItem('brawl_sticks_classes', JSON.stringify({ p1: p1Class, p2: p2Class, p3: p3Class, p4: p4Class }));
        localStorage.setItem('brawl_sticks_hats', JSON.stringify({ p1: p1Hat, p2: p2Hat }));
        localStorage.setItem('brawl_sticks_arena', selectedArena);
    } catch (e) {}
    applyHUDColors();
}

function saveKeys() {
    try {
        localStorage.setItem('brawl_sticks_keys', JSON.stringify(keyBindings));
    } catch (e) {}
    updateRebindButtonText();
}

function formatKeyCode(code) {
    if (!code) return '';
    if (code.startsWith('Key')) return code.slice(3);
    if (code.startsWith('Digit')) return code.slice(5);
    if (code.startsWith('Numpad')) return 'Num ' + code.slice(6);
    const map = {
        ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓',
        ShiftLeft: 'L-Shift', ShiftRight: 'R-Shift',
        ControlLeft: 'L-Ctrl', ControlRight: 'R-Ctrl',
        Space: 'Space'
    };
    return map[code] || code;
}

function updateRebindButtonText() {
    document.querySelectorAll('.rebind-btn').forEach(btn => {
        const p = btn.getAttribute('data-player');
        const act = btn.getAttribute('data-action');
        if (keyBindings[p] && keyBindings[p][act]) {
            btn.textContent = formatKeyCode(keyBindings[p][act]);
        }
    });
}

function syncUIElements() {
    document.querySelectorAll('#p1-color-swatches .swatch').forEach(sw => {
        sw.classList.toggle('active', sw.getAttribute('data-color') === p1Color);
    });
    document.querySelectorAll('#p2-color-swatches .swatch').forEach(sw => {
        sw.classList.toggle('active', sw.getAttribute('data-color') === p2Color);
    });

    document.querySelectorAll('#p1-class-list .class-card').forEach(c => {
        c.classList.toggle('active', c.getAttribute('data-class') === p1Class);
    });
    document.querySelectorAll('#p2-class-list .class-card').forEach(c => {
        c.classList.toggle('active', c.getAttribute('data-class') === p2Class);
    });
    document.querySelectorAll('#p3-class-list .class-card').forEach(c => {
        c.classList.toggle('active', c.getAttribute('data-class') === p3Class);
    });
    document.querySelectorAll('#p4-class-list .class-card').forEach(c => {
        c.classList.toggle('active', c.getAttribute('data-class') === p4Class);
    });

    document.querySelectorAll('#p1-hat-list .hat-btn').forEach(h => {
        h.classList.toggle('active', h.getAttribute('data-hat') === p1Hat);
    });
    document.querySelectorAll('#p2-hat-list .hat-btn').forEach(h => {
        h.classList.toggle('active', h.getAttribute('data-hat') === p2Hat);
    });

    document.querySelectorAll('#arena-list .arena-card').forEach(ac => {
        ac.classList.toggle('active', ac.getAttribute('data-arena') === selectedArena);
    });

    const p3Group = document.getElementById('p3-class-group');
    const p4Group = document.getElementById('p4-class-group');
    if (p3Group) p3Group.classList.toggle('hidden', selectedMode !== 'TEAM2V2');
    if (p4Group) p4Group.classList.toggle('hidden', selectedMode !== 'TEAM2V2');

    const b1 = document.getElementById('p1-class-badge');
    const b2 = document.getElementById('p2-class-badge');
    const b3 = document.getElementById('p3-class-badge');
    const b4 = document.getElementById('p4-class-badge');
    if (b1) b1.textContent = p1Class;
    if (b2) b2.textContent = p2Class;
    if (b3) b3.textContent = p3Class;
    if (b4) b4.textContent = p4Class;

    const info1 = document.getElementById('p1-class-info');
    const info2 = document.getElementById('p2-class-info');
    if (info1 && CLASS_CONFIG[p1Class]) info1.textContent = CLASS_CONFIG[p1Class].summary;
    if (info2 && CLASS_CONFIG[p2Class]) info2.textContent = CLASS_CONFIG[p2Class].summary;
}

function applyHUDColors() {
    const p1Health = document.getElementById('p1-health');
    const p1Special = document.getElementById('p1-special');
    const p1Label = document.getElementById('p1-label');
    if (p1Health) p1Health.style.background = p1Color;
    if (p1Special) p1Special.style.background = p1Color;
    if (p1Label) {
        p1Label.style.color = p1Color;
        p1Label.style.textShadow = `0 0 10px ${p1Color}`;
    }

    const p2Health = document.getElementById('p2-health');
    const p2Special = document.getElementById('p2-special');
    const p2Label = document.getElementById('p2-label');
    if (p2Health) p2Health.style.background = p2Color;
    if (p2Special) p2Special.style.background = p2Color;
    if (p2Label) {
        p2Label.style.color = p2Color;
        p2Label.style.textShadow = `0 0 10px ${p2Color}`;
    }

    const p3Color = getAllyColor(p1Color, 1);
    const p3Health = document.getElementById('p3-health');
    const p3Special = document.getElementById('p3-special');
    const p3Label = document.getElementById('p3-label');
    if (p3Health) p3Health.style.background = p3Color;
    if (p3Special) p3Special.style.background = p3Color;
    if (p3Label) p3Label.style.color = p3Color;

    const p4Color = getAllyColor(p2Color, 2);
    const p4Health = document.getElementById('p4-health');
    const p4Special = document.getElementById('p4-special');
    const p4Label = document.getElementById('p4-label');
    if (p4Health) p4Health.style.background = p4Color;
    if (p4Special) p4Special.style.background = p4Color;
    if (p4Label) p4Label.style.color = p4Color;
}

document.querySelectorAll('#p1-color-swatches .swatch').forEach(sw => {
    sw.addEventListener('click', () => { p1Color = sw.getAttribute('data-color') || '#00f0ff'; syncUIElements(); savePreferences(); });
});

document.querySelectorAll('#p2-color-swatches .swatch').forEach(sw => {
    sw.addEventListener('click', () => { p2Color = sw.getAttribute('data-color') || '#ff0055'; syncUIElements(); savePreferences(); });
});

document.querySelectorAll('#p1-class-list .class-card').forEach(c => {
    c.addEventListener('click', () => { p1Class = c.getAttribute('data-class') || 'NINJA'; syncUIElements(); savePreferences(); });
});

document.querySelectorAll('#p2-class-list .class-card').forEach(c => {
    c.addEventListener('click', () => { p2Class = c.getAttribute('data-class') || 'BRAWLER'; syncUIElements(); savePreferences(); });
});

document.querySelectorAll('#p3-class-list .class-card').forEach(c => {
    c.addEventListener('click', () => { p3Class = c.getAttribute('data-class') || 'STORM'; syncUIElements(); savePreferences(); });
});

document.querySelectorAll('#p4-class-list .class-card').forEach(c => {
    c.addEventListener('click', () => { p4Class = c.getAttribute('data-class') || 'KNIGHT'; syncUIElements(); savePreferences(); });
});

document.querySelectorAll('#p1-hat-list .hat-btn').forEach(h => {
    h.addEventListener('click', () => {
        const hat = h.getAttribute('data-hat') || 'NONE';
        if (CareerManager.unlockedHats.includes(hat)) {
            p1Hat = hat;
            syncUIElements();
            savePreferences();
        }
    });
});

document.querySelectorAll('#p2-hat-list .hat-btn').forEach(h => {
    h.addEventListener('click', () => {
        const hat = h.getAttribute('data-hat') || 'NONE';
        if (CareerManager.unlockedHats.includes(hat)) {
            p2Hat = hat;
            syncUIElements();
            savePreferences();
        }
    });
});

document.querySelectorAll('#arena-list .arena-card').forEach(ac => {
    ac.addEventListener('click', () => { selectedArena = ac.getAttribute('data-arena') || 'VOLCANO'; syncUIElements(); savePreferences(); });
});

let waitingForRebind = null;

document.querySelectorAll('.rebind-btn').forEach(btn => {
    const handleRebindStart = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (waitingForRebind) {
            waitingForRebind.element.classList.remove('waiting');
            updateRebindButtonText();
        }
        const player = btn.getAttribute('data-player');
        const action = btn.getAttribute('data-action');
        waitingForRebind = { player, action, element: btn };
        btn.classList.add('waiting');
        btn.textContent = 'PRESS KEY...';
    };

    btn.addEventListener('click', handleRebindStart);
});

const resetKeysBtn = document.getElementById('btn-reset-keys');
if (resetKeysBtn) {
    resetKeysBtn.addEventListener('click', () => {
        keyBindings = JSON.parse(JSON.stringify(defaultKeyBindings));
        try { localStorage.removeItem('brawl_sticks_keys'); } catch (e) {}
        updateRebindButtonText();
    });
}

// ==========================================
// 2. SOUND SYNTHESIZER (Web Audio API)
// ==========================================
class SoundFX {
    constructor() {
        this.ctx = null;
        this.enabled = true;
        this.isMusicOn = true;
        this.musicTimer = null;
        this.stepIndex = 0;
        this.musicVolume = 0.6;
        this.sfxVolume = 0.8;
        this.musicGain = null;
        this.sfxGain = null;
        this.bassNotes = [110, 110, 130.81, 146.83, 110, 110, 164.81, 146.83];
    }

    init() {
        if (!this.ctx) {
            try {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (AudioCtx) {
                    this.ctx = new AudioCtx();
                    this.musicGain = this.ctx.createGain();
                    this.musicGain.gain.value = this.musicVolume;
                    this.musicGain.connect(this.ctx.destination);
                    this.sfxGain = this.ctx.createGain();
                    this.sfxGain.gain.value = this.sfxVolume;
                    this.sfxGain.connect(this.ctx.destination);
                }
            } catch (e) {}
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => {});
        }
        return this.ctx;
    }

    setMusicVolume(val) {
        this.musicVolume = Math.max(0, Math.min(1, val));
        if (this.musicGain && this.ctx) {
            this.musicGain.gain.setValueAtTime(this.musicVolume, this.ctx.currentTime);
        }
    }

    setSfxVolume(val) {
        this.sfxVolume = Math.max(0, Math.min(1, val));
        if (this.sfxGain && this.ctx) {
            this.sfxGain.gain.setValueAtTime(this.sfxVolume, this.ctx.currentTime);
        }
    }

    _sfxDest() {
        return this.sfxGain || (this.ctx ? this.ctx.destination : null);
    }

    _musicDest() {
        return this.musicGain || (this.ctx ? this.ctx.destination : null);
    }

    _getReadyContext() {
        if (!this.enabled) return null;
        if (!this.ctx) this.init();
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => {});
        }
        return this.ctx;
    }

    toggleMusic() {
        this.isMusicOn = !this.isMusicOn;
        if (!this.isMusicOn) {
            this.stopMusic();
        } else {
            this.startMusic();
        }
        return this.isMusicOn;
    }

    startMusic(isLowHp = false) {
        if (!this.isMusicOn || !this.enabled) return;
        this.stopMusic();
        const ctx = this._getReadyContext();
        if (!ctx) return;

        const arenaThemes = {
            VOLCANO: {
                bass: [98, 98, 103.83, 123.47, 98, 98, 130.81, 103.83],
                lead: [392, 415.3, 493.88, 523.25, 493.88, 415.3, 587.33, 493.88]
            },
            TEMPLE: {
                bass: [130.81, 130.81, 146.83, 164.81, 196, 164.81, 146.83, 130.81],
                lead: [523.25, 587.33, 659.25, 783.99, 880, 783.99, 659.25, 587.33]
            },
            VOID: {
                bass: [82.41, 82.41, 92.5, 110, 82.41, 116.54, 110, 98],
                lead: [329.63, 392, 466.16, 440, 392, 466.16, 523.25, 440]
            },
            CYBER: {
                bass: [110, 110, 130.81, 146.83, 110, 110, 164.81, 146.83],
                lead: [440, 523.25, 659.25, 523.25, 587.33, 659.25, 783.99, 659.25]
            }
        };
        const theme = arenaThemes[typeof selectedArena !== 'undefined' ? selectedArena : 'CYBER'] || arenaThemes.CYBER;

        const tempo = isLowHp ? 140 : 200;
        this.musicTimer = setInterval(() => {
            if (!this.isMusicOn || !this.enabled || (gameState !== 'FIGHT' && gameState !== 'COUNTDOWN')) {
                this.stopMusic();
                return;
            }
            try {
                if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
                const now = this.ctx.currentTime;
                const mDest = this._musicDest();

                // 1. Per-Arena Synth Bassline
                const bassFreq = theme.bass[this.stepIndex % 8];
                const bassOsc = this.ctx.createOscillator();
                const bassGain = this.ctx.createGain();
                bassOsc.type = 'sawtooth';
                bassOsc.frequency.setValueAtTime(bassFreq, now);
                bassGain.gain.setValueAtTime(0.14, now);
                bassGain.gain.exponentialRampToValueAtTime(0.005, now + 0.18);
                bassOsc.connect(bassGain);
                bassGain.connect(mDest);
                bassOsc.start(now);
                bassOsc.stop(now + 0.18);

                // 2. Synth Arpeggio Lead
                const leadFreq = theme.lead[this.stepIndex % 8];
                const leadOsc = this.ctx.createOscillator();
                const leadGain = this.ctx.createGain();
                leadOsc.type = 'square';
                leadOsc.frequency.setValueAtTime(leadFreq, now);
                leadGain.gain.setValueAtTime(0.07, now);
                leadGain.gain.exponentialRampToValueAtTime(0.002, now + 0.14);
                leadOsc.connect(leadGain);
                leadGain.connect(mDest);
                leadOsc.start(now);
                leadOsc.stop(now + 0.14);

                // 3. Synth Percussive Hi-Hat
                if (this.stepIndex % 2 === 1) {
                    const bufSize = Math.floor(this.ctx.sampleRate * 0.03);
                    const buffer = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
                    const d = buffer.getChannelData(0);
                    for (let i = 0; i < bufSize; i++) d[i] = Math.random() * 2 - 1;
                    const hatNoise = this.ctx.createBufferSource();
                    hatNoise.buffer = buffer;
                    const hatFilter = this.ctx.createBiquadFilter();
                    hatFilter.type = 'highpass';
                    hatFilter.frequency.setValueAtTime(5000, now);
                    const hatGain = this.ctx.createGain();
                    hatGain.gain.setValueAtTime(0.06, now);
                    hatGain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
                    hatNoise.connect(hatFilter);
                    hatFilter.connect(hatGain);
                    hatGain.connect(mDest);
                    hatNoise.start(now);
                }

                this.stepIndex++;
            } catch (e) {}
        }, tempo);
    }

    stopMusic() {
        if (this.musicTimer) {
            clearInterval(this.musicTimer);
            this.musicTimer = null;
        }
    }

    playParry() {
        const ctx = this._getReadyContext();
        if (!ctx) return;
        try {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(880, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(1760, ctx.currentTime + 0.12);
            gain.gain.setValueAtTime(0.25, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.18);
            osc.connect(gain);
            gain.connect(this._sfxDest());
            osc.start();
            osc.stop(ctx.currentTime + 0.18);
        } catch (e) {}
    }

    playPunch() {
        const ctx = this._getReadyContext();
        if (!ctx) return;
        try {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(180, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.1);
            gain.gain.setValueAtTime(0.3, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
            osc.connect(gain);
            gain.connect(this._sfxDest());
            osc.start();
            osc.stop(ctx.currentTime + 0.1);
        } catch (e) {}
    }

    playHeavyHit() {
        const ctx = this._getReadyContext();
        if (!ctx) return;
        try {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(120, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(20, ctx.currentTime + 0.25);
            gain.gain.setValueAtTime(0.5, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);
            osc.connect(gain);
            gain.connect(this._sfxDest());
            osc.start();
            osc.stop(ctx.currentTime + 0.25);
        } catch (e) {}
    }

    playBlock() {
        const ctx = this._getReadyContext();
        if (!ctx) return;
        try {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(400, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.08);
            gain.gain.setValueAtTime(0.25, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.08);
            osc.connect(gain);
            gain.connect(this._sfxDest());
            osc.start();
            osc.stop(ctx.currentTime + 0.08);
        } catch (e) {}
    }

    playSlide() {
        const ctx = this._getReadyContext();
        if (!ctx) return;
        try {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(110, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 0.18);
            gain.gain.setValueAtTime(0.2, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.18);
            osc.connect(gain);
            gain.connect(this._sfxDest());
            osc.start();
            osc.stop(ctx.currentTime + 0.18);
        } catch (e) {}
    }

    playJump() {
        const ctx = this._getReadyContext();
        if (!ctx) return;
        try {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(150, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(350, ctx.currentTime + 0.12);
            gain.gain.setValueAtTime(0.2, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.12);
            osc.connect(gain);
            gain.connect(this._sfxDest());
            osc.start();
            osc.stop(ctx.currentTime + 0.12);
        } catch (e) {}
    }

    playSlash() {
        const ctx = this._getReadyContext();
        if (!ctx) return;
        try {
            const bufferSize = ctx.sampleRate * 0.1;
            const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

            const noise = ctx.createBufferSource();
            noise.buffer = buffer;
            const filter = ctx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.setValueAtTime(1000, ctx.currentTime);
            filter.frequency.exponentialRampToValueAtTime(3000, ctx.currentTime + 0.1);

            const gain = ctx.createGain();
            gain.gain.setValueAtTime(0.35, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);

            noise.connect(filter);
            filter.connect(gain);
            gain.connect(this._sfxDest());
            noise.start();
        } catch (e) {}
    }

    playExplosion() {
        const ctx = this._getReadyContext();
        if (!ctx) return;
        try {
            const bufferSize = ctx.sampleRate * 0.35;
            const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

            const noise = ctx.createBufferSource();
            noise.buffer = buffer;
            const filter = ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(800, ctx.currentTime);
            filter.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.35);

            const gain = ctx.createGain();
            gain.gain.setValueAtTime(0.6, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);

            noise.connect(filter);
            filter.connect(gain);
            gain.connect(this._sfxDest());
            noise.start();
        } catch (e) {}
    }

    playLaser() {
        const ctx = this._getReadyContext();
        if (!ctx) return;
        try {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(900, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.2);
            gain.gain.setValueAtTime(0.3, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
            osc.connect(gain);
            gain.connect(this._sfxDest());
            osc.start();
            osc.stop(ctx.currentTime + 0.2);
        } catch (e) {}
    }

    playAnnouncerChime() {
        const ctx = this._getReadyContext();
        if (!ctx) return;
        try {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
            osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1); // E5
            osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.2); // G5
            gain.gain.setValueAtTime(0.3, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
            osc.connect(gain);
            gain.connect(this._sfxDest());
            osc.start();
            osc.stop(ctx.currentTime + 0.4);
        } catch (e) {}
    }

    playUltimate() {
        const ctx = this._getReadyContext();
        if (!ctx) return;
        try {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(250, ctx.currentTime);
            osc.frequency.linearRampToValueAtTime(700, ctx.currentTime + 0.35);
            osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.7);
            gain.gain.setValueAtTime(0.5, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.7);
            osc.connect(gain);
            gain.connect(this._sfxDest());
            osc.start();
            osc.stop(ctx.currentTime + 0.7);
        } catch (e) {}
    }

    playBossRage() {
        const ctx = this._getReadyContext();
        if (!ctx) return;
        try {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(80, ctx.currentTime);
            osc.frequency.linearRampToValueAtTime(320, ctx.currentTime + 0.6);
            gain.gain.setValueAtTime(0.6, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.6);
            osc.connect(gain);
            gain.connect(this._sfxDest());
            osc.start();
            osc.stop(ctx.currentTime + 0.6);
        } catch (e) {}
    }
}

const audio = new SoundFX();

// Global user interaction listener to auto-unlock AudioContext across mobile & desktop
const unlockAudio = () => {
    if (audio) {
        audio.init();
        if (audio.ctx && audio.ctx.state === 'suspended') {
            audio.ctx.resume().catch(() => {});
        }
    }
};
['pointerdown', 'touchstart', 'touchend', 'click', 'keydown'].forEach(evt => {
    window.addEventListener(evt, unlockAudio, { passive: true, capture: true });
});

// ==========================================
// 3. PROJECTILE, SHOCKWAVE & PARTICLE ENGINE
// ==========================================
class DamageText {
    constructor(x, y, text, color) {
        this.x = (typeof x === 'number' && !isNaN(x)) ? x : 0;
        this.y = (typeof y === 'number' && !isNaN(y)) ? y : 0;
        this.text = text || '';
        this.color = color || '#ffffff';
        this.vy = -1.8;
        this.life = 40;
        this.maxLife = 40;
    }

    update() {
        this.y += this.vy;
        this.life--;
    }

    draw(ctx) {
        if (!ctx || isNaN(this.x) || isNaN(this.y)) return;
        const alpha = Math.max(0, this.life / this.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = "900 17px 'Orbitron', sans-serif";
        ctx.fillStyle = this.color;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 12;
        ctx.fillText(this.text, this.x, this.y);
        ctx.restore();
    }
}

// CLASS-STYLED PROJECTILE ENGINE (Plasma Orb, Lightning Spear, Arrow, Ki Wave)
class Projectile {
    constructor(x, y, vx, damage, owner, options = {}) {
        this.x = (typeof x === 'number' && !isNaN(x)) ? x : 0;
        this.y = (typeof y === 'number' && !isNaN(y)) ? y : 0;
        this.vx = (typeof vx === 'number' && !isNaN(vx)) ? vx : 12;
        this.vy = (typeof options.vy === 'number' && !isNaN(options.vy)) ? options.vy : 0;
        this.damage = (typeof damage === 'number' && !isNaN(damage)) ? damage : 30;
        this.owner = owner;
        this.kind = options.kind || 'plasma';
        this.color = options.color || (owner && owner.color) ? (options.color || owner.color) : '#aa00ff';
        this.radius = (typeof options.radius === 'number') ? options.radius : 26;
        this.active = true;
        this.rotation = 0;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.rotation += 0.2;
        particleSystem.createPlasmaSparkTrail(this.x, this.y, this.color);
        if (this.x < -60 || this.x > 1084 || this.y < -60 || this.y > 640 || isNaN(this.x) || isNaN(this.y)) {
            this.active = false;
        }
    }

    draw(ctx) {
        if (!ctx || isNaN(this.x) || isNaN(this.y)) return;
        ctx.save();
        const dir = this.vx >= 0 ? 1 : -1;

        if (this.kind === 'arrow') {
            const angle = Math.atan2(this.vy, this.vx);
            ctx.translate(this.x, this.y);
            ctx.rotate(angle);
            ctx.strokeStyle = '#00ff66';
            ctx.fillStyle = '#ffffff';
            ctx.shadowColor = '#00ff66';
            ctx.shadowBlur = 16;
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.moveTo(-20, 0);
            ctx.lineTo(14, 0);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(20, 0);
            ctx.lineTo(8, -6);
            ctx.lineTo(8, 6);
            ctx.closePath();
            ctx.fill();
        } else if (this.kind === 'lightning' || this.kind === 'bolt') {
            const len = this.kind === 'lightning' ? 36 : 22;
            ctx.strokeStyle = '#00d4ff';
            ctx.shadowColor = '#00f0ff';
            ctx.shadowBlur = 24;
            ctx.lineWidth = this.kind === 'lightning' ? 5 : 3.5;
            ctx.beginPath();
            ctx.moveTo(this.x - dir * len, this.y);
            ctx.lineTo(this.x - dir * (len * 0.45), this.y - 7);
            ctx.lineTo(this.x, this.y + 5);
            ctx.lineTo(this.x + dir * (len * 0.65), this.y);
            ctx.stroke();

            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.stroke();
        } else if (this.kind === 'ki') {
            ctx.translate(this.x, this.y);
            ctx.fillStyle = '#38bdf8';
            ctx.shadowColor = '#38bdf8';
            ctx.shadowBlur = 24;
            ctx.beginPath();
            ctx.arc(0, 0, this.radius, -Math.PI * 0.55 * dir, Math.PI * 0.55 * dir, dir < 0);
            ctx.fill();

            ctx.strokeStyle = '#ffd700';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 0, this.radius + 4, -Math.PI * 0.65 * dir, Math.PI * 0.65 * dir, dir < 0);
            ctx.stroke();
        } else {
            // Outer Glowing Plasma Aura ('plasma' / 'orb')
            ctx.fillStyle = this.color;
            ctx.shadowColor = this.color;
            ctx.shadowBlur = this.kind === 'orb' ? 18 : 30;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fill();

            // Inner White Core
            ctx.fillStyle = '#ffffff';
            ctx.shadowColor = '#ffffff';
            ctx.shadowBlur = 15;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius * 0.5, 0, Math.PI * 2);
            ctx.fill();

            // Rotating Energy Ring
            ctx.strokeStyle = '#00f0ff';
            ctx.lineWidth = this.kind === 'orb' ? 2 : 3;
            ctx.beginPath();
            ctx.ellipse(this.x, this.y, this.radius + 5, (this.radius + 5) * 0.4, this.rotation, 0, Math.PI * 2);
            ctx.stroke();
        }

        ctx.restore();
    }
}

class ShockwaveRing {
    constructor(x, y, color, maxRadius = 180) {
        this.x = (typeof x === 'number' && !isNaN(x)) ? x : 0;
        this.y = (typeof y === 'number' && !isNaN(y)) ? y : 0;
        this.color = color || '#ffd700';
        this.radius = 10;
        this.maxRadius = maxRadius;
        this.active = true;
    }

    update() {
        this.radius += 14;
        if (this.radius >= this.maxRadius || isNaN(this.radius)) this.active = false;
    }

    draw(ctx) {
        if (!ctx || isNaN(this.x) || isNaN(this.y) || isNaN(this.radius)) return;
        const alpha = Math.max(0, 1 - (this.radius / this.maxRadius));
        const radX = Math.max(0.1, this.radius);
        const radY = Math.max(0.1, this.radius * 0.35);

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 7;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 24;
        ctx.beginPath();
        ctx.ellipse(this.x, this.y, radX, radY, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    }
}

class Particle {
    constructor(x, y, vx, vy, color, size, life) {
        this.x = (typeof x === 'number' && !isNaN(x)) ? x : 0;
        this.y = (typeof y === 'number' && !isNaN(y)) ? y : 0;
        this.vx = (typeof vx === 'number' && !isNaN(vx)) ? vx : 0;
        this.vy = (typeof vy === 'number' && !isNaN(vy)) ? vy : 0;
        this.color = color || '#ffffff';
        this.size = size || 3;
        this.maxLife = life || 20;
        this.life = life || 20;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += 0.15;
        this.life--;
        if (isNaN(this.x) || isNaN(this.y)) this.life = 0;
    }

    draw(ctx) {
        if (!ctx || isNaN(this.x) || isNaN(this.y)) return;
        const alpha = Math.max(0, this.life / this.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = this.color;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(this.x, this.y, Math.max(0.1, this.size), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

class ParticleSystem {
    constructor() {
        this.particles = [];
        this.damageTexts = [];
        this.projectiles = [];
        this.shockwaves = [];
    }

    createHitSparks(x, y, color) {
        const px = (typeof x === 'number' && !isNaN(x)) ? x : 0;
        const py = (typeof y === 'number' && !isNaN(y)) ? y : 0;
        for (let i = 0; i < 18; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 2 + Math.random() * 9;
            this.particles.push(new Particle(
                px, py,
                Math.cos(angle) * speed,
                Math.sin(angle) * speed - 2,
                color || '#ffffff',
                2.5 + Math.random() * 3.5,
                22 + Math.random() * 15
            ));
        }
    }

    createRockDebris(x, y) {
        const px = (typeof x === 'number' && !isNaN(x)) ? x : 0;
        const py = (typeof y === 'number' && !isNaN(y)) ? y : 0;
        for (let i = 0; i < 24; i++) {
            const angle = -Math.PI / 4 - (Math.random() * Math.PI / 2);
            const speed = 5 + Math.random() * 12;
            this.particles.push(new Particle(
                px + (Math.random() - 0.5) * 40, py,
                Math.cos(angle) * speed,
                Math.sin(angle) * speed,
                Math.random() < 0.5 ? '#ffd700' : '#ff5500',
                4 + Math.random() * 4,
                25 + Math.random() * 20
            ));
        }
    }

    createShadowSmoke(x, y) {
        const px = (typeof x === 'number' && !isNaN(x)) ? x : 0;
        const py = (typeof y === 'number' && !isNaN(y)) ? y : 0;
        for (let i = 0; i < 20; i++) {
            this.particles.push(new Particle(
                px + (Math.random() - 0.5) * 50,
                py + (Math.random() - 0.5) * 50,
                (Math.random() - 0.5) * 4,
                -Math.random() * 4,
                Math.random() < 0.5 ? '#aa00ff' : '#00f0ff',
                5 + Math.random() * 6,
                25 + Math.random() * 15
            ));
        }
    }

    createPlasmaSparkTrail(x, y, color) {
        for (let i = 0; i < 4; i++) {
            this.particles.push(new Particle(
                x + (Math.random() - 0.5) * 20,
                y + (Math.random() - 0.5) * 20,
                (Math.random() - 0.5) * 3,
                (Math.random() - 0.5) * 3,
                color || '#aa00ff',
                3 + Math.random() * 3,
                12 + Math.random() * 8
            ));
        }
    }

    createDust(x, y) {
        const px = (typeof x === 'number' && !isNaN(x)) ? x : 0;
        const py = (typeof y === 'number' && !isNaN(y)) ? y : 0;
        for (let i = 0; i < 6; i++) {
            this.particles.push(new Particle(
                px + (Math.random() - 0.5) * 30,
                py,
                (Math.random() - 0.5) * 2,
                -Math.random() * 2,
                'rgba(255, 255, 255, 0.4)',
                3 + Math.random() * 3,
                15 + Math.random() * 10
            ));
        }
    }

    createSlideSparks(x, y, facing, color) {
        const px = (typeof x === 'number' && !isNaN(x)) ? x : 0;
        const py = (typeof y === 'number' && !isNaN(y)) ? y : 0;
        const dir = (facing === -1) ? -1 : 1;
        for (let i = 0; i < 3; i++) {
            this.particles.push(new Particle(
                px, py,
                -dir * (3 + Math.random() * 4),
                -Math.random() * 3,
                color || '#ffffff',
                2 + Math.random() * 2,
                10 + Math.random() * 8
            ));
        }
    }

    addDamageText(x, y, text, color) {
        this.damageTexts.push(new DamageText(x, y, text, color));
    }

    addProjectile(p) {
        if (p) this.projectiles.push(p);
    }

    addShockwave(x, y, color, maxRadius = 180) {
        this.shockwaves.push(new ShockwaveRing(x, y, color, maxRadius));
    }

    clear() {
        this.particles = [];
        this.damageTexts = [];
        this.projectiles = [];
        this.shockwaves = [];
    }

    updateParticles() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.update();
            if (p.life <= 0) this.particles.splice(i, 1);
        }

        for (let i = this.damageTexts.length - 1; i >= 0; i--) {
            const dt = this.damageTexts[i];
            dt.update();
            if (dt.life <= 0) this.damageTexts.splice(i, 1);
        }

        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const proj = this.projectiles[i];
            proj.update();
            if (!proj.active) this.projectiles.splice(i, 1);
        }

        for (let i = this.shockwaves.length - 1; i >= 0; i--) {
            const sw = this.shockwaves[i];
            sw.update();
            if (!sw.active) this.shockwaves.splice(i, 1);
        }
    }

    drawAll(ctx) {
        for (let i = 0; i < this.particles.length; i++) this.particles[i].draw(ctx);
        for (let i = 0; i < this.damageTexts.length; i++) this.damageTexts[i].draw(ctx);
        for (let i = 0; i < this.projectiles.length; i++) this.projectiles[i].draw(ctx);
        for (let i = 0; i < this.shockwaves.length; i++) this.shockwaves[i].draw(ctx);
    }

    updateAndDraw(ctx) {
        this.updateParticles();
        this.drawAll(ctx);
    }
}

const particleSystem = new ParticleSystem();

// ==========================================
// 4. STICKMAN FIGHTER CLASS
// ==========================================
class Stickman {
    constructor(id, x, y, color, fighterClass, hat, team, isCPU = false) {
        this.id = id;
        this.x = (typeof x === 'number' && !isNaN(x)) ? x : 200;
        this.y = (typeof y === 'number' && !isNaN(y)) ? y : 300;
        this.width = 38;
        this.height = 85;
        this.color = color || '#00f0ff';
        this.fighterClass = fighterClass || 'NINJA';
        this.hat = hat || 'NONE';
        this.team = team || 1;
        this.isCPU = isCPU;

        const clsCfg = CLASS_CONFIG[this.fighterClass] || CLASS_CONFIG.NINJA;
        this.maxHealth = clsCfg.hp;
        this.health = this.maxHealth;

        this.vx = 0;
        this.vy = 0;
        this.speed = 5.0;
        this.jumpForce = -12.8;
        this.gravity = 0.65;
        this.isGrounded = false;
        this.jumpCount = 0;
        this.facing = this.team === 1 ? 1 : -1;

        this.specialMeter = 0;
        this.isBlocking = false;
        this.parryWindowTimer = 0;
        this.parryFlashTimer = 0;
        this.isSliding = false;
        this.slideTimer = 0;
        this.isDashing = false;
        this.dashTimer = 0;
        this.dashCooldown = 0;
        this.invulnerableTimer = 0;
        this.afterimages = [];
        this.isAttacking = false;
        this.isRangedAttack = false;
        this.attackType = null;
        this.attackTimer = 0;
        this.stunTimer = 0;
        this.invincibleTimer = 0;
        this.dropThroughTimer = 0;
        this.trainingHealDelay = 0;
        this.ultEffect = null;
        this.lightComboStep = 0;
        this.lightComboWindow = 0;

        this.comboHits = 0;
        this.comboDamage = 0;
        this.comboTimer = 0;

        this.aiDecisionTimer = 0;
        this.aiAttackCooldown = 0;
        this.animFrame = Math.floor(Math.random() * 100);
    }

    resetPosition(x, y) {
        this.x = (typeof x === 'number' && !isNaN(x)) ? x : 200;
        this.y = (typeof y === 'number' && !isNaN(y)) ? y : 300;
        this.vx = 0;
        this.vy = 0;
        this.health = this.maxHealth;
        this.specialMeter = 0;
        this.isBlocking = false;
        this.isSliding = false;
        this.slideTimer = 0;
        this.isDashing = false;
        this.dashTimer = 0;
        this.dashCooldown = 0;
        this.invulnerableTimer = 0;
        this.afterimages = [];
        this.isAttacking = false;
        this.isRangedAttack = false;
        this.attackType = null;
        this.attackTimer = 0;
        this.stunTimer = 0;
        this.invincibleTimer = 0;
        this.dropThroughTimer = 0;
        this.trainingHealDelay = 0;
        this.ultEffect = null;
        this.lightComboStep = 0;
        this.lightComboWindow = 0;
        this.comboHits = 0;
        this.comboDamage = 0;
        this.comboTimer = 0;
        this.facing = this.team === 1 ? 1 : -1;
    }

    update(opponents, allies, keys, difficulty, mode, groundY) {
        this.animFrame++;

        if (isNaN(this.x) || !isFinite(this.x)) this.x = 200;
        if (isNaN(this.y) || !isFinite(this.y)) this.y = 300;
        if (isNaN(this.vx) || !isFinite(this.vx)) this.vx = 0;
        if (isNaN(this.vy) || !isFinite(this.vy)) this.vy = 0;
        if (isNaN(this.health) || !isFinite(this.health)) this.health = 100;
        if (isNaN(this.specialMeter) || !isFinite(this.specialMeter)) this.specialMeter = 0;

        if (this.health > 0) {
            this.specialMeter = Math.min(100, this.specialMeter + 0.08);
        }

        if (this.isBoss && this.health <= this.maxHealth * 0.5 && !this.bossRageTriggered) {
            this.bossRageTriggered = true;
            audio.playBossRage();
            triggerCameraShake(24, 18);
            particleSystem.addShockwave(this.x + this.width / 2, this.y + 30, '#ff0033', 200);
            particleSystem.addDamageText(this.x, this.y - 30, '👑 BOSS RAGE MODE ACTIVATED!', '#ff0033');
        }

        // Dynamic fluid arcade movement speed & jump physics for ALL fighters (Human & CPU)
        const clsCfg = CLASS_CONFIG[this.fighterClass] || CLASS_CONFIG.NINJA;
        let baseSpeed = this.isCPU ? 2.5 : 3.21; // CPU movement speed capped to 2.5px/frame for common users
        let baseJump = -11.5;

        this.speed = baseSpeed * clsCfg.speedMult * (this.bossRageTriggered ? 1.15 : 1.0);
        this.jumpForce = baseJump * clsCfg.jumpMult;
        this.gravity = 0.40;

        if (this.bossRageTriggered && Math.random() < 0.3) {
            particleSystem.createShadowSmoke(this.x + (Math.random() - 0.5) * 30, this.y + 30);
        }

        if (this.stunTimer > 0) this.stunTimer--;
        if (this.invincibleTimer > 0) this.invincibleTimer--;
        if (this.parryWindowTimer > 0) this.parryWindowTimer--;
        if (this.parryFlashTimer > 0) this.parryFlashTimer--;
        if (this.dropThroughTimer > 0) this.dropThroughTimer--;
        if (this.ultEffect) {
            this.ultEffect.timer--;
            if (this.ultEffect.timer <= 0) this.ultEffect = null;
        }
        if (this.comboTimer > 0) {
            this.comboTimer--;
            if (this.comboTimer === 0) {
                this.comboHits = 0;
                this.comboDamage = 0;
            }
        }
        if (this.lightComboWindow > 0 && !this.isAttacking) {
            this.lightComboWindow--;
            if (this.lightComboWindow === 0) {
                this.lightComboStep = 0;
            }
        }
        if (this.trainingHealDelay > 0) {
            this.trainingHealDelay--;
        } else if (selectedMode === 'TRAINING' && this.health > 0 && this.health < this.maxHealth) {
            this.health = Math.min(this.maxHealth, this.health + 1.5);
        }

        let target = null;
        let minDist = Infinity;
        if (Array.isArray(opponents)) {
            opponents.forEach(opp => {
                if (opp && opp.health > 0 && typeof opp.x === 'number' && !isNaN(opp.x)) {
                    const dist = Math.hypot(opp.x - this.x, opp.y - this.y);
                    if (dist < minDist) {
                        minDist = dist;
                        target = opp;
                    }
                }
            });
        }

        if (target && !this.isAttacking && !this.isSliding && this.stunTimer === 0) {
            this.facing = (target.x >= this.x) ? 1 : -1;
        }

        if (this.health > 0 && this.stunTimer === 0 && gameState === 'FIGHT') {
            const hasP2Keys = (
                !!keys['ArrowLeft'] || !!keys['ArrowRight'] || !!keys['ArrowUp'] || !!keys['ArrowDown'] ||
                !!keys['Numpad0'] || !!keys['KeyJ'] || !!keys['KeyK'] || !!keys['KeyL'] ||
                !!keys['gp_p2_left'] || !!keys['gp_p2_right'] || !!keys['gp_p2_jump'] || !!keys['gp_p2_punch']
            );
            const shouldUseAI = this.isCPU || (this.id !== 'p1' && !(this.id === 'p3' && !this.isCPU) && !hasP2Keys);

            if (shouldUseAI) {
                if (!target || target.health <= 0) {
                    target = (opponents && opponents.length > 0) ? opponents.find(o => o && o.health > 0) : null;
                    if (!target && Array.isArray(fighters)) {
                        target = fighters.find(f => f && f.id !== this.id && f.health > 0);
                    }
                }
                this.updateAI(target, difficulty);
            } else {
                this.handleInputs(keys, mode, target);
            }
        }

        if (this.dashCooldown > 0) this.dashCooldown--;
        if (this.invulnerableTimer > 0) this.invulnerableTimer--;

        if (this.afterimages && this.afterimages.length > 0) {
            for (let i = this.afterimages.length - 1; i >= 0; i--) {
                this.afterimages[i].opacity -= 0.08;
                if (this.afterimages[i].opacity <= 0) {
                    this.afterimages.splice(i, 1);
                }
            }
        }

        if (this.isDashing) {
            this.dashTimer--;
            this.vx = this.facing * 10.0; // Reduced leap/dash speed from 14.0 to 10.0
            if (this.dashTimer % 2 === 0) {
                this.afterimages.push({ x: this.x, y: this.y, color: this.color, opacity: 0.65, facing: this.facing });
            }
            if (this.dashTimer <= 0) {
                this.isDashing = false;
            }
        }

        if (this.isSliding) {
            this.slideTimer--;
            this.vx = this.facing * (this.speed * 1.35);
            particleSystem.createSlideSparks(this.x + this.width / 2, groundY, this.facing, this.color);
            if (this.slideTimer <= 0) {
                this.isSliding = false;
            }
        }

        this.vy += this.gravity;
        if (this.isCPU) {
            const maxSpd = this.isDashing ? 10.0 : 2.5;
            if (this.vx > maxSpd) this.vx = maxSpd;
            if (this.vx < -maxSpd) this.vx = -maxSpd;
        }
        const prevBottom = this.y + this.height;
        this.x += this.vx;
        this.y += this.vy;
        const nextBottom = this.y + this.height;

        let landedOnPlatform = false;
        if (this.vy >= 0 && this.dropThroughTimer === 0 && typeof getArenaPlatforms === 'function') {
            const platforms = getArenaPlatforms(selectedArena);
            for (let p of platforms) {
                if (this.x + this.width > p.x + 6 && this.x < p.x + p.w - 6 && prevBottom <= p.y + 6 && nextBottom >= p.y) {
                    if (!this.isGrounded) {
                        particleSystem.createDust(this.x + this.width / 2, p.y);
                    }
                    this.y = p.y - this.height;
                    this.vy = 0;
                    this.isGrounded = true;
                    this.jumpCount = 0;
                    landedOnPlatform = true;
                    break;
                }
            }
        }

        if (!landedOnPlatform && this.y + this.height >= groundY) {
            if (!this.isGrounded) {
                particleSystem.createDust(this.x + this.width / 2, groundY);
            }
            this.y = groundY - this.height;
            this.vy = 0;
            this.isGrounded = true;
            this.jumpCount = 0;
        } else if (!landedOnPlatform) {
            this.isGrounded = false;
        }

        this.vx *= this.isSliding ? 0.90 : 0.78;
        if (this.x < 30) this.x = 30;
        if (this.x + this.width > 1024 - 30) this.x = 1024 - 30 - this.width;

        if (this.isAttacking) {
            this.attackTimer--;
            if (this.attackType === 'dive' && this.isGrounded) {
                particleSystem.createDust(this.x + this.width / 2, this.y + this.height);
                this.isAttacking = false;
                this.attackType = null;
            } else if (this.attackTimer <= 0) {
                this.isAttacking = false;
                this.isRangedAttack = false;
                this.attackType = null;
            }
        }
    }

    updateAI(target, difficulty) {
        if (selectedMode === 'TRAINING' && this.id === 'p2') {
            if (trainingDummyMode === 'STAND') {
                this.isBlocking = false;
                return;
            }
            if (trainingDummyMode === 'BLOCK') {
                this.isBlocking = true;
                this.parryWindowTimer = 0;
                if (target) this.facing = (target.x >= this.x) ? 1 : -1;
                return;
            }
        }

        if (!target || target.health <= 0) {
            target = (typeof fighters !== 'undefined' && Array.isArray(fighters)) ?
                fighters.find(f => f && f.id !== this.id && f.health > 0) : null;
        }
        if (!target || target.health <= 0) return;
        if (this.aiAttackCooldown > 0) this.aiAttackCooldown--;

        const dist = Math.abs(target.x - this.x);
        const dy = target.y - this.y;
        const dirToTarget = (target.x >= this.x) ? 1 : -1;
        const clsCfg = CLASS_CONFIG[this.fighterClass] || CLASS_CONFIG.NINJA;
        const isRangedZoner = clsCfg.heavyStyle !== 'melee';

        // Dynamic Difficulty Parameters: Lower hit speed & zero blocking/dodging on Easy & Normal
        const blockProbability = difficulty === 'HARD' ? 0.70 : 0.0; // Block & Dodge ONLY in HARD mode!
        const cpuSpeedFactor = difficulty === 'EASY' ? 0.70 : difficulty === 'NORMAL' ? 0.88 : 1.40;
        const attackFrequency = difficulty === 'EASY' ? 32 : difficulty === 'NORMAL' ? 18 : 4;

        // Always face target when initiating attacks or chasing
        if (!this.isAttacking && !this.isSliding) {
            this.facing = dirToTarget;
        }

        // 1. DEFENSIVE REACTION: Parry / Block / Evasive Dash
        if (target.isAttacking && dist < 95) {
            if (Math.random() < blockProbability) {
                if (this.dashCooldown === 0 && Math.random() < 0.45) {
                    this.isDashing = true;
                    this.dashTimer = 14;
                    this.invulnerableTimer = 14;
                    this.dashCooldown = 28;
                    this.facing = -dirToTarget;
                    return;
                } else if (this.isGrounded && Math.random() < 0.35) {
                    this.isSliding = true;
                    this.slideTimer = 16;
                    audio.playSlide();
                    return;
                } else {
                    this.isBlocking = true;
                    if (Math.random() < (difficulty === 'HARD' ? 0.5 : 0.25)) {
                        this.parryWindowTimer = 6;
                    }
                    return;
                }
            }
        } else {
            this.isBlocking = false;
        }

        // 2. ULTIMATE SIGNATURE MOVE
        const ultRange = isRangedZoner ? 420 : 180;
        if (this.specialMeter >= 100 && dist < ultRange) {
            this.facing = dirToTarget;
            this.executeSignatureSpecial(target, 30);
            this.specialMeter = 0;
            audio.playUltimate();
            return;
        }

        // 2.5 CLASS-AWARE RANGED ZONING (WEAVER, STORM, HUNTER, MONK)
        if (isRangedZoner && dist > 95 && dist <= 380) {
            this.facing = dirToTarget;
            if (dist < 155) {
                // Backstep to maintain ideal ranged spacing
                this.vx = -dirToTarget * Math.min(2.5, this.speed * cpuSpeedFactor * 0.85);
            } else if (dist > 290) {
                this.vx = dirToTarget * Math.min(2.5, this.speed * cpuSpeedFactor * 0.8);
            } else {
                this.vx = 0;
            }

            if (Math.abs(dy) < 50 && !this.isAttacking && !this.isSliding && this.aiAttackCooldown <= 0) {
                this.aiAttackCooldown = attackFrequency + 16;
                this.startAttack('heavy', 34, clsCfg.heavyDmg);
                audio.playLaser();
                return;
            }
            if (dy < -35 && this.isGrounded && Math.random() < 0.25) {
                this.vy = this.jumpForce;
                this.isGrounded = false;
                audio.playJump();
            } else if (dy > 40 && this.isGrounded && this.y + this.height < groundY - 4) {
                this.dropThroughTimer = 14;
                this.isGrounded = false;
            }
            return;
        }

        // 3. COMBAT RANGE: MELEE ATTACKS & FLUID COMBOS (dist <= 85)
        if (dist <= 85) {
            this.facing = dirToTarget;

            // Maintain optimal striking distance: don't crowd or vibrate on top of player
            if (dist < 35) {
                this.vx = -dirToTarget * (this.speed * 0.4);
            } else if (dist > 60) {
                this.vx = dirToTarget * (this.speed * 0.75);
            } else {
                this.vx = 0;
            }

            // Rapid, rhythmic combo strikes
            if (!this.isAttacking && !this.isSliding && this.aiAttackCooldown <= 0) {
                this.aiAttackCooldown = attackFrequency;
                this.facing = dirToTarget;
                const rand = Math.random();
                if (rand < 0.55) {
                    this.startAttack('light', 16, 10);
                    audio.playPunch();
                } else if (rand < 0.88) {
                    this.startAttack('heavy', 24, 18);
                    audio.playPunch();
                } else if (this.isGrounded) {
                    this.isSliding = true;
                    this.slideTimer = 18;
                    audio.playSlide();
                }
            }

            // Aerial jump attack if target jumps, or drop off platform if target is below
            if (dy < -25 && this.isGrounded && Math.random() < 0.45) {
                this.vy = this.jumpForce;
                this.isGrounded = false;
                audio.playJump();
            } else if (dy > 40 && this.isGrounded && this.y + this.height < groundY - 4) {
                this.dropThroughTimer = 14;
                this.isGrounded = false;
            }
        } else {
            // 4. PURSUIT & GAP CLOSING: Relentlessly hunt down opponent!
            if (!this.isAttacking && !this.isSliding) {
                this.facing = dirToTarget;
                this.vx = dirToTarget * Math.min(2.5, this.speed * cpuSpeedFactor);

                // Ranged heavy poke when chasing from mid-range
                const clsCfg = CLASS_CONFIG[this.fighterClass] || CLASS_CONFIG.NINJA;
                if (clsCfg.heavyStyle !== 'melee' && dist > 120 && dist < 380 && Math.abs(dy) < 45 && this.aiAttackCooldown <= 0 && Math.random() < (difficulty === 'EASY' ? 0.02 : 0.05)) {
                    this.aiAttackCooldown = attackFrequency + 18;
                    this.startAttack('heavy', 32, clsCfg.heavyDmg);
                    audio.playLaser();
                }

                // Gap-closing dash
                if (dist > 100 && this.dashCooldown === 0 && Math.random() < (difficulty === 'EASY' ? 0.05 : 0.10)) {
                    this.isDashing = true;
                    this.dashTimer = 14;
                    this.invulnerableTimer = 14;
                    this.dashCooldown = 24;
                    this.facing = dirToTarget;
                }

                // Slide tackle into opponent
                if (dist >= 85 && dist <= 140 && this.isGrounded && Math.random() < 0.08) {
                    this.isSliding = true;
                    this.slideTimer = 20;
                    audio.playSlide();
                }

                // Jump in or drop down from elevated platform
                if ((dy < -30 || (dist > 150 && Math.random() < 0.06)) && this.isGrounded) {
                    this.vy = this.jumpForce;
                    this.isGrounded = false;
                    audio.playJump();
                } else if (dy > 40 && this.isGrounded && this.y + this.height < groundY - 4) {
                    this.dropThroughTimer = 14;
                    this.isGrounded = false;
                }
            }
        }
    }

    handleInputs(keys, mode, target) {
        const pid = this.id === 'p1' ? 'p1' : 'p2';
        const binds = keyBindings[pid] || defaultKeyBindings[pid] || defaultKeyBindings.p1;

        let leftKey = !!keys[binds.left];
        let rightKey = !!keys[binds.right];
        let jumpKey = !!keys[binds.jump];
        let blockKey = !!keys[binds.block];
        let dashKey = !!keys[binds.dash];
        let lightKey = !!keys[binds.punch];
        let heavyKey = !!keys[binds.kick];
        let ultKey = !!keys[binds.ult];

        if (this.id === 'p1') {
            if (mode === 'CPU') {
                leftKey = leftKey || !!keys['ArrowLeft'];
                rightKey = rightKey || !!keys['ArrowRight'];
                jumpKey = jumpKey || !!keys['ArrowUp'];
                blockKey = blockKey || !!keys['ArrowDown'];
            }

            leftKey = leftKey || !!keys['touch_left'] || !!keys['gp_p1_left'];
            rightKey = rightKey || !!keys['touch_right'] || !!keys['gp_p1_right'];
            jumpKey = jumpKey || !!keys['touch_jump'] || !!keys['gp_p1_jump'];
            blockKey = blockKey || !!keys['touch_block'] || !!keys['touch_slide'] || !!keys['gp_p1_block'];
            dashKey = dashKey || !!keys['ShiftLeft'] || !!keys['ShiftRight'] || !!keys['touch_dash'] || !!keys['gp_p1_dash'];

            lightKey = lightKey || !!keys['mouse_punch'] || !!keys['touch_punch'] || !!keys['gp_p1_punch'];
            heavyKey = heavyKey || !!keys['mouse_kick'] || !!keys['touch_kick'] || !!keys['gp_p1_kick'];
            ultKey = ultKey || !!keys['mouse_ult'] || !!keys['touch_ult'] || !!keys['gp_p1_ult'];
        } else if (this.id === 'p2' || (this.id === 'p3' && !this.isCPU)) {
            leftKey = leftKey || !!keys['gp_p2_left'];
            rightKey = rightKey || !!keys['gp_p2_right'];
            jumpKey = jumpKey || !!keys['gp_p2_jump'];
            blockKey = blockKey || !!keys['gp_p2_block'];
            dashKey = dashKey || !!keys['Numpad0'] || !!keys['gp_p2_dash'];

            lightKey = lightKey || !!keys['gp_p2_punch'];
            heavyKey = heavyKey || !!keys['gp_p2_kick'];
            ultKey = ultKey || !!keys['gp_p2_ult'];
        }

        if (dashKey && this.dashCooldown <= 0 && !this.isDashing && !this.isAttacking) {
            this.isDashing = true;
            this.dashTimer = 12;
            this.dashCooldown = 40;
            this.invulnerableTimer = 12;
            audio.playSlide();
            particleSystem.createDust(this.x + this.width / 2, this.y + this.height);
            return;
        }

        if (blockKey && this.isGrounded && !this.isSliding && !this.isAttacking) {
            if (this.y + this.height < groundY - 4) {
                // Drop through elevated platform cleanly
                this.dropThroughTimer = 14;
                this.isGrounded = false;
                this.isBlocking = false;
            } else if (leftKey || rightKey || Math.abs(this.vx) > 1) {
                this.isSliding = true;
                this.slideTimer = 18;
                if (leftKey) this.facing = -1;
                if (rightKey) this.facing = 1;
                audio.playSlide();
            } else {
                if (!this.isBlocking) {
                    this.parryWindowTimer = 6; // 0.1s Perfect Parry Window
                }
                this.isBlocking = true;
            }
        } else if (!blockKey) {
            this.isBlocking = false;
        }

        if (!this.isBlocking && !this.isSliding) {
            if (leftKey) this.vx = -this.speed;
            if (rightKey) this.vx = this.speed;

            if (jumpKey && !keys[`jump_${this.id}`]) {
                if (this.isGrounded || this.jumpCount < 2) {
                    this.vy = this.jumpForce;
                    this.jumpCount++;
                    this.isGrounded = false;
                    keys[`jump_${this.id}`] = true;
                    audio.playJump();
                    particleSystem.createDust(this.x + this.width / 2, this.y + this.height);
                }
            }

            const clsCfg = CLASS_CONFIG[this.fighterClass] || CLASS_CONFIG.NINJA;
            if (lightKey && !this.isAttacking) {
                this.lightComboStep = (this.lightComboStep % 3) + 1;
                this.lightComboWindow = 32;
                const stepDur = this.lightComboStep === 3 ? 24 : 18;
                const stepDmg = this.lightComboStep === 3 ? 13 : this.lightComboStep === 2 ? 10 : 8;
                this.startAttack('light', stepDur, stepDmg);
                audio.playPunch();
            } else if (heavyKey && !this.isAttacking && !this.isGrounded && blockKey) {
                this.vx = this.facing * 7.5;
                this.vy = 10.5;
                this.startAttack('dive', 28, 18);
                audio.playSlide();
            } else if (heavyKey && !this.isAttacking) {
                this.startAttack('heavy', 36, clsCfg.heavyDmg);
                if (clsCfg.heavyStyle !== 'melee') audio.playLaser();
                else audio.playPunch();
            } else if (ultKey && !this.isAttacking && this.specialMeter >= 100) {
                this.executeSignatureSpecial(target, 35);
                this.specialMeter = 0;
                audio.playUltimate();
            }
        }
    }

    // UNIQUE CLASS SIGNATURE SPECIAL MOVES ENGINE
    executeSignatureSpecial(target, damage) {
        const dmg = (typeof damage === 'number' && !isNaN(damage)) ? damage : 35;
        ultCinematicTimer = 30; // 0.5s freeze & 1.35x zoom!
        ultAttacker = this;
        ultSkillName = `${this.fighterClass} SIGNATURE SPECIAL`;

        if (this.fighterClass === 'NINJA') {
            // NINJA: SHADOW TELEPORT HURRICANE SLASH
            particleSystem.createShadowSmoke(this.x + 20, this.y + 30);
            if (target && typeof target.x === 'number' && !isNaN(target.x)) {
                const targetFacing = (target.facing === -1) ? -1 : 1;
                this.x = target.x - (targetFacing * 50);
                this.facing = (target.x >= this.x) ? 1 : -1;
            }
            this.startAttack('ultimate', 32, dmg);
            audio.playSlash();
            particleSystem.createShadowSmoke(this.x + 20, this.y + 30);
            particleSystem.addShockwave(this.x + this.width / 2, 460, '#aa00ff', 120);
            particleSystem.addDamageText(this.x, this.y - 25, 'SHADOW HURRICANE SLASH!', '#00f0ff');
            triggerCameraShake(12, 10);
        } else if (this.fighterClass === 'BRAWLER') {
            // BRAWLER: EARTHBREAKER FOOT GROUND SLAM
            this.vy = 10;
            this.startAttack('ultimate', 36, dmg);
            audio.playExplosion();
            triggerCameraShake(18, 16);
            particleSystem.addShockwave(this.x + this.width / 2, 460, '#ffd700', 200);
            particleSystem.addShockwave(this.x + this.width / 2, 460, '#ff5500', 140);
            particleSystem.createRockDebris(this.x + this.width / 2, 460);
            particleSystem.addDamageText(this.x, this.y - 25, 'EARTHBREAKER FOOT SLAM!', '#ffd700');
        } else if (this.fighterClass === 'WEAVER') {
            // ENERGY WEAVER: SUPERNOVA PLASMA SPHERE BURST
            this.startAttack('ultimate', 38, dmg);
            audio.playLaser();
            const projVx = this.facing * 9.0;
            particleSystem.addProjectile(new Projectile(this.x + (this.facing * 40), this.y + 30, projVx, dmg, this));
            particleSystem.addShockwave(this.x + (this.facing * 40), this.y + 30, '#aa00ff', 90);
            particleSystem.addDamageText(this.x, this.y - 25, 'SUPERNOVA PLASMA SPHERE!', '#aa00ff');
            triggerCameraShake(10, 8);
        } else if (this.fighterClass === 'KNIGHT') {
            // SHADOW KNIGHT: PHANTOM BLADE GRAND EXECUTION
            this.vx = this.facing * 12;
            this.startAttack('ultimate', 42, dmg);
            audio.playSlash();
            particleSystem.createSlideSparks(this.x, 460, this.facing, '#ff0055');
            particleSystem.createShadowSmoke(this.x, this.y + 30);
            particleSystem.addShockwave(this.x + this.width / 2, 460, '#ff0055', 150);
            particleSystem.addDamageText(this.x, this.y - 25, 'PHANTOM BLADE EXECUTION!', '#ff0055');
            triggerCameraShake(15, 12);
        } else if (this.fighterClass === 'STORM') {
            // STORM WARRIOR: LIGHTNING SPEAR THUNDER STORM
            this.startAttack('ultimate', 40, dmg);
            this.isRangedAttack = true;
            audio.playLaser();
            const projVx = this.facing * 12.0;
            particleSystem.addProjectile(new Projectile(this.x + (this.facing * 40), this.y + 24, projVx, dmg, this, { kind: 'lightning', radius: 20, color: '#00d4ff' }));
            particleSystem.addShockwave(this.x + this.width / 2, this.y + this.height, '#00aaff', 160);
            particleSystem.addDamageText(this.x, this.y - 25, 'LIGHTNING THUNDER STORM!', '#00aaff');
            triggerCameraShake(14, 11);
        } else if (this.fighterClass === 'HUNTER') {
            // ARCANE HUNTER: CELESTIAL ARROW VOLLEY
            this.startAttack('ultimate', 36, dmg);
            this.isRangedAttack = true;
            audio.playLaser();
            for (let i = -1; i <= 1; i++) {
                particleSystem.addProjectile(new Projectile(
                    this.x + (this.facing * 32),
                    this.y + 24 + i * 10,
                    this.facing * 11.5,
                    Math.round(dmg * 0.45),
                    this,
                    { kind: 'arrow', vy: i * 1.6, radius: 12, color: '#00ff66' }
                ));
            }
            particleSystem.addShockwave(this.x + this.width / 2, this.y + 30, '#00ff66', 100);
            particleSystem.addDamageText(this.x, this.y - 25, 'CELESTIAL ARROW VOLLEY!', '#00ff66');
            triggerCameraShake(10, 8);
        } else if (this.fighterClass === 'INFERNO') {
            // INFERNO BRAWLER: ERUPTING VOLCANIC FLAME PILLAR
            this.startAttack('ultimate', 34, dmg);
            const pillarX = Math.max(60, Math.min(964, this.x + this.width / 2 + this.facing * 50));
            this.ultEffect = { type: 'flame_pillar', x: pillarX, timer: 34 };
            audio.playExplosion();
            triggerCameraShake(16, 14);
            particleSystem.addShockwave(pillarX, groundY, '#ff5500', 180);
            particleSystem.createHitSparks(pillarX, groundY - 80, '#ff2200');
            particleSystem.addDamageText(this.x, this.y - 25, 'VOLCANIC FLAME PILLAR!', '#ff5500');
        } else if (this.fighterClass === 'MONK') {
            // SPIRIT MONK: DRAGON PALM KI BLAST
            this.startAttack('ultimate', 30, dmg);
            this.isRangedAttack = true;
            audio.playLaser();
            particleSystem.addProjectile(new Projectile(this.x + (this.facing * 42), this.y + 28, this.facing * 10.5, dmg, this, { kind: 'ki', radius: 22, color: '#38bdf8' }));
            particleSystem.addShockwave(this.x + (this.facing * 50), this.y + 30, '#38bdf8', 140);
            particleSystem.createHitSparks(this.x + (this.facing * 50), this.y + 30, '#38bdf8');
            particleSystem.addDamageText(this.x, this.y - 25, 'DRAGON PALM KI BLAST!', '#38bdf8');
            triggerCameraShake(12, 10);
        }
    }

    startAttack(type, duration, damage) {
        this.isAttacking = true;
        this.isRangedAttack = false;
        this.attackType = type;
        this.attackTimer = duration;
        this.currentAttackDamage = (typeof damage === 'number' && !isNaN(damage)) ? damage : 10;
        this.hasHitOpponent = false;

        if (type === 'heavy') {
            const clsCfg = CLASS_CONFIG[this.fighterClass] || CLASS_CONFIG.NINJA;
            if (clsCfg.heavyStyle !== 'melee') {
                this.isRangedAttack = true;
                const projSpeed = clsCfg.heavyStyle === 'arrow' ? 11.5 : 9.5;
                particleSystem.addProjectile(new Projectile(
                    this.x + this.width / 2 + this.facing * 26,
                    this.y + 26,
                    this.facing * projSpeed,
                    this.currentAttackDamage,
                    this,
                    { kind: clsCfg.heavyStyle, radius: 11, color: this.color }
                ));
            }
        }
    }

    getHitbox() {
        if (!this.isAttacking || this.hasHitOpponent || this.isRangedAttack) return null;
        if (this.attackType === 'ultimate' && this.fighterClass === 'INFERNO' && this.ultEffect) {
            return {
                x: this.ultEffect.x - 55,
                y: groundY - 220,
                width: 110,
                height: 220,
                damage: this.currentAttackDamage || 35,
                knockback: 22
            };
        }
        const reach = (this.attackType === 'light') ? 60 : (this.attackType === 'dive') ? 68 : (this.attackType === 'heavy') ? 85 : 140;
        const startX = (this.facing === 1) ? (this.x) : (this.x + this.width - reach);
        return {
            x: startX,
            y: this.attackType === 'dive' ? this.y + 32 : this.y + 10,
            width: reach + 10,
            height: 52,
            damage: this.currentAttackDamage || 10,
            knockback: (this.attackType === 'light') ? (this.lightComboStep === 3 ? 7 : 5) : (this.attackType === 'dive') ? 13 : (this.attackType === 'heavy') ? 11 : 22,
            launchY: (this.attackType === 'light' && this.lightComboStep === 3) ? -6.5 : -3
        };
    }

    takeDamage(amount, knockback, attackerFacing, attacker = null, launchY = -3) {
        if (this.invulnerableTimer > 0 || this.invincibleTimer > 0 || this.health <= 0) return;
        if (this.id === 'p1') p1TookDamageInRound = true;

        const dmg = (typeof amount === 'number' && !isNaN(amount)) ? amount : 10;
        const kb = (typeof knockback === 'number' && !isNaN(knockback)) ? knockback : 5;
        const face = (attackerFacing === -1) ? -1 : 1;

        if (this.isBlocking && this.parryWindowTimer > 0) {
            // ⚡ PERFECT PARRY TRIGGERED!
            this.parryFlashTimer = 18;
            audio.playParry();
            particleSystem.createHitSparks(this.x + this.width / 2, this.y + 30, '#ffd700');
            particleSystem.addShockwave(this.x + this.width / 2, this.y + 30, '#ffd700', 120);
            particleSystem.addDamageText(this.x, this.y - 25, '⚡ PERFECT PARRY! (0 DMG)', '#ffd700');
            if (attacker) {
                attacker.stunTimer = 24;
                attacker.vx = -face * 6;
                attacker.isAttacking = false;
                attacker.attackType = null;
                attacker.hasHitOpponent = true;
            }
            triggerCameraShake(8, 6);
            if (this.id === 'p1' && typeof triggerHaptic === 'function') triggerHaptic(18);
            return;
        }

        if (this.isBlocking || this.isSliding) {
            const damageTaken = dmg * 0.25;
            this.health = selectedMode === 'TRAINING' ? Math.max(1, this.health - damageTaken) : Math.max(0, this.health - damageTaken);
            this.trainingHealDelay = 90;
            this.vx = face * (kb * 0.4);
            audio.playBlock();
            particleSystem.createHitSparks(this.x + this.width / 2, this.y + 30, '#ffffff');
            particleSystem.addDamageText(this.x, this.y - 15, `-${Math.round(damageTaken)} (75% BLOCK)`, '#ffffff');
            this.specialMeter = Math.min(100, this.specialMeter + 15);
            return;
        }

        this.health = selectedMode === 'TRAINING' ? Math.max(1, this.health - dmg) : Math.max(0, this.health - dmg);
        this.trainingHealDelay = 90;
        this.stunTimer = (dmg > 20) ? 20 : 12;
        this.invincibleTimer = 15;
        this.isAttacking = false;
        this.isRangedAttack = false;
        this.attackType = null;
        this.vx = face * kb;
        this.vy = launchY;
        this.specialMeter = Math.min(100, this.specialMeter + 45);

        if (dmg >= 20) {
            audio.playHeavyHit();
            triggerCameraShake(12, 10);
            if (this.id === 'p1' && typeof triggerHaptic === 'function') triggerHaptic(22);
            particleSystem.addDamageText(this.x, this.y - 15, `-${dmg} CRIT!`, '#ffd700');
        } else {
            audio.playPunch();
            triggerCameraShake(5, 5);
            particleSystem.addDamageText(this.x, this.y - 15, `-${dmg}`, this.color);
        }

        particleSystem.createHitSparks(this.x + this.width / 2, this.y + 30, this.color);
    }

    draw(ctx) {
        if (this.health <= 0 || isNaN(this.x) || isNaN(this.y)) return;

        ctx.save();
        ctx.lineWidth = 4;
        ctx.strokeStyle = this.color;
        ctx.fillStyle = this.color;
        ctx.lineCap = 'round';

        if (this.invincibleTimer > 0 && Math.floor(this.animFrame / 3) % 2 === 0) {
            ctx.globalAlpha = 0.4;
        }

        const centerX = this.x + this.width / 2;
        const headY = this.y + 16;
        const shoulderY = headY + 16;
        const hipY = this.y + 55;
        const footY = this.y + this.height;

        ctx.save();
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.beginPath();
        ctx.ellipse(centerX, footY + 4, 18, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (this.afterimages && this.afterimages.length > 0) {
            this.afterimages.forEach(img => {
                ctx.save();
                ctx.globalAlpha = Math.max(0, img.opacity);
                ctx.strokeStyle = img.color;
                ctx.fillStyle = img.color;
                ctx.lineWidth = 4;
                ctx.shadowColor = img.color;
                ctx.shadowBlur = 15;
                const ax = img.x + this.width / 2;
                const ay = img.y + 16;
                ctx.beginPath();
                ctx.arc(ax, ay, 13, 0, Math.PI * 2);
                ctx.fill();
                ctx.beginPath();
                ctx.moveTo(ax, ay + 13);
                ctx.lineTo(ax, img.y + 55);
                ctx.lineTo(ax - 10, img.y + this.height);
                ctx.moveTo(ax, img.y + 55);
                ctx.lineTo(ax + 10, img.y + this.height);
                ctx.stroke();
                ctx.restore();
            });
        }

        const drawHat = (hx, hy) => {
            if (isNaN(hx) || isNaN(hy)) return;
            ctx.save();
            if (this.hat === 'CROWN') {
                ctx.fillStyle = '#ffd700';
                ctx.beginPath();
                ctx.moveTo(hx - 12, hy - 12);
                ctx.lineTo(hx - 12, hy - 22);
                ctx.lineTo(hx - 6, hy - 16);
                ctx.lineTo(hx, hy - 25);
                ctx.lineTo(hx + 6, hy - 16);
                ctx.lineTo(hx + 12, hy - 22);
                ctx.lineTo(hx + 12, hy - 12);
                ctx.closePath();
                ctx.fill();
            } else if (this.hat === 'SHADES') {
                ctx.fillStyle = '#000000';
                ctx.fillRect(hx + this.facing * 2 - 8, hy - 2, 16, 5);
            } else if (this.hat === 'BANDANA') {
                ctx.strokeStyle = '#ff0044';
                ctx.lineWidth = 4;
                ctx.beginPath();
                ctx.arc(hx, hy, 14, -Math.PI / 4, Math.PI / 4, this.facing < 0);
                ctx.stroke();
                ctx.beginPath();
                ctx.moveTo(hx - this.facing * 14, hy);
                ctx.lineTo(hx - this.facing * 24, hy + 6);
                ctx.stroke();
            } else if (this.hat === 'COWBOY') {
                ctx.fillStyle = '#8b4513';
                ctx.beginPath();
                ctx.ellipse(hx, hy - 12, 18, 5, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillRect(hx - 9, hy - 20, 18, 9);
            } else if (this.hat === 'VISOR') {
                ctx.fillStyle = '#00f0ff';
                ctx.shadowColor = '#00f0ff';
                ctx.shadowBlur = 10;
                ctx.fillRect(hx + this.facing * 4 - 8, hy - 4, 14, 6);
            } else if (this.hat === 'TOPHAT') {
                ctx.fillStyle = '#1a1a1a';
                ctx.fillRect(hx - 14, hy - 13, 28, 4);
                ctx.fillRect(hx - 9, hy - 28, 18, 15);
            } else if (this.hat === 'DEMON') {
                ctx.fillStyle = '#ff0033';
                ctx.strokeStyle = '#ffffff';
                ctx.shadowColor = '#ff0033';
                ctx.shadowBlur = 14;
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.moveTo(hx - 8, hy - 8);
                ctx.quadraticCurveTo(hx - 20, hy - 22, hx - 14, hy - 28);
                ctx.quadraticCurveTo(hx - 10, hy - 18, hx - 4, hy - 12);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
                ctx.beginPath();
                ctx.moveTo(hx + 8, hy - 8);
                ctx.quadraticCurveTo(hx + 20, hy - 22, hx + 14, hy - 28);
                ctx.quadraticCurveTo(hx + 10, hy - 18, hx + 4, hy - 12);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
            } else if (this.hat === 'HALO') {
                ctx.strokeStyle = '#ffd700';
                ctx.shadowColor = '#ffd700';
                ctx.shadowBlur = 18;
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.ellipse(hx, hy - 24, 16, 5, 0, 0, Math.PI * 2);
                ctx.stroke();
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 1.5;
                ctx.stroke();
            } else if (this.hat === 'VALKYRIE') {
                ctx.fillStyle = '#00f0ff';
                ctx.strokeStyle = '#ffffff';
                ctx.shadowColor = '#00f0ff';
                ctx.shadowBlur = 14;
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.moveTo(hx - 10, hy - 4);
                ctx.lineTo(hx - 24, hy - 20);
                ctx.lineTo(hx - 16, hy - 8);
                ctx.lineTo(hx - 26, hy - 12);
                ctx.lineTo(hx - 12, hy);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
                ctx.beginPath();
                ctx.moveTo(hx + 10, hy - 4);
                ctx.lineTo(hx + 24, hy - 20);
                ctx.lineTo(hx + 16, hy - 8);
                ctx.lineTo(hx + 26, hy - 12);
                ctx.lineTo(hx + 12, hy);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
            } else if (this.hat === 'PHANTOM') {
                ctx.fillStyle = '#a855f7';
                ctx.shadowColor = '#a855f7';
                ctx.shadowBlur = 16;
                ctx.fillRect(hx + this.facing * 4 - 9, hy - 5, 16, 6);
                ctx.strokeStyle = '#e879f9';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(hx - this.facing * 10, hy - 6);
                ctx.lineTo(hx - this.facing * 24, hy - 14);
                ctx.moveTo(hx - this.facing * 10, hy - 2);
                ctx.lineTo(hx - this.facing * 22, hy - 4);
                ctx.stroke();
            }
            ctx.restore();
        };

        if (this.isSliding) {
            const slideHeadX = centerX - this.facing * 18;
            const slideHeadY = footY - 22;
            const slideHipX = centerX;
            const slideHipY = footY - 12;

            ctx.shadowColor = this.color;
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.arc(slideHeadX, slideHeadY, 12, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;

            drawHat(slideHeadX, slideHeadY);

            ctx.beginPath();
            ctx.moveTo(slideHeadX, slideHeadY);
            ctx.lineTo(slideHipX, slideHipY);
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(slideHipX, slideHipY);
            ctx.lineTo(centerX + this.facing * 30, footY - 4);
            ctx.moveTo(slideHipX, slideHipY);
            ctx.lineTo(centerX + this.facing * 20, footY - 8);
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(slideHipX, slideHipY - 6);
            ctx.lineTo(slideHipX - this.facing * 16, slideHipY - 18);
            ctx.stroke();

            ctx.restore();
            return;
        }

        ctx.shadowColor = this.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(centerX, headY, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        drawHat(centerX, headY);

        ctx.beginPath();
        ctx.moveTo(centerX, headY + 13);
        ctx.lineTo(centerX, hipY);
        ctx.stroke();

        let lLegX = centerX - 12;
        let rLegX = centerX + 12;
        let lFootY = footY;
        let rFootY = footY;

        if (Math.abs(this.vx) > 0.5 && this.isGrounded) {
            const runCycle = Math.sin(this.animFrame * 0.3);
            lLegX = centerX + runCycle * 16;
            rLegX = centerX - runCycle * 16;
        }

        // SPECIAL POSTURE RENDERING FOR ALL CLASS SIGNATURE MOVES
        if (this.isAttacking && this.attackType === 'heavy') {
            rLegX = centerX + this.facing * 56;
            rFootY = shoulderY - 12;

            ctx.save();
            ctx.strokeStyle = this.color;
            ctx.shadowColor = this.color;
            ctx.shadowBlur = 20;
            ctx.lineWidth = 6;
            ctx.beginPath();
            ctx.arc(centerX, hipY, 52, -Math.PI / 4, 0, this.facing < 0);
            ctx.stroke();
            ctx.restore();
        } else if (this.isAttacking && this.attackType === 'dive') {
            lLegX = centerX - this.facing * 16;
            rLegX = centerX + this.facing * 44;
            rFootY = footY + 4;

            ctx.save();
            ctx.strokeStyle = '#ffd700';
            ctx.shadowColor = this.color;
            ctx.shadowBlur = 16;
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(centerX, hipY);
            ctx.lineTo(rLegX + this.facing * 8, rFootY + 4);
            ctx.stroke();
            ctx.restore();
        } else if (this.isAttacking && this.attackType === 'ultimate') {
            if (this.fighterClass === 'NINJA') {
                // Ninja 360 Whirlwind Low Spin Kick
                lLegX = centerX - this.facing * 35;
                rLegX = centerX + this.facing * 45;
                rFootY = footY - 12;

                ctx.save();
                ctx.strokeStyle = '#00f0ff';
                ctx.shadowColor = '#aa00ff';
                ctx.shadowBlur = 25;
                ctx.lineWidth = 6;
                ctx.beginPath();
                ctx.arc(centerX, hipY, 48, 0, Math.PI * 2);
                ctx.stroke();
                ctx.restore();
            } else if (this.fighterClass === 'BRAWLER') {
                // Brawler Heel Ground Slam Posture
                rLegX = centerX + this.facing * 12;
                rFootY = footY + 6;
                lLegX = centerX - this.facing * 18;

                ctx.save();
                ctx.strokeStyle = '#ffd700';
                ctx.shadowColor = '#ffd700';
                ctx.shadowBlur = 22;
                ctx.lineWidth = 7;
                ctx.beginPath();
                ctx.moveTo(centerX, hipY);
                ctx.lineTo(rLegX, rFootY);
                ctx.stroke();
                ctx.restore();
            } else if (this.fighterClass === 'KNIGHT') {
                // Knight Deep Forward Lunge Stance
                rLegX = centerX + this.facing * 40;
                lLegX = centerX - this.facing * 25;
            }
        }

        ctx.beginPath();
        ctx.moveTo(centerX, hipY);
        ctx.lineTo(lLegX, lFootY);
        ctx.moveTo(centerX, hipY);
        ctx.lineTo(rLegX, rFootY);
        ctx.stroke();

        let lHandX = centerX - 14;
        let lHandY = shoulderY + 16;
        let rHandX = centerX + 14;
        let rHandY = shoulderY + 16;

        if (this.isBlocking) {
            lHandX = centerX + this.facing * 10;
            lHandY = shoulderY - 8;
            rHandX = centerX + this.facing * 18;
            rHandY = shoulderY - 4;

            ctx.save();
            ctx.strokeStyle = '#ffffff';
            ctx.shadowColor = '#ffffff';
            ctx.shadowBlur = 12;
            ctx.beginPath();
            ctx.arc(centerX + this.facing * 16, shoulderY, 24, -Math.PI / 2, Math.PI / 2, this.facing < 0);
            ctx.stroke();
            ctx.restore();
        } else if (this.isAttacking) {
            if (this.attackType === 'light') {
                if (this.lightComboStep === 2) {
                    lHandX = centerX + this.facing * 44;
                    lHandY = shoulderY - 8;
                } else if (this.lightComboStep === 3) {
                    rHandX = centerX + this.facing * 32;
                    rHandY = headY - 14;
                } else {
                    rHandX = centerX + this.facing * 45;
                    rHandY = shoulderY - 4;
                }
            } else if (this.attackType === 'ultimate') {
                if (this.fighterClass === 'WEAVER') {
                    // Weaver Hover Both Hands Charged Blast
                    lHandX = centerX + this.facing * 35;
                    lHandY = shoulderY - 6;
                    rHandX = centerX + this.facing * 45;
                    rHandY = shoulderY - 4;
                } else if (this.fighterClass === 'KNIGHT') {
                    // Knight Giant 140px Crimson Energy Sword Beam
                    rHandX = centerX + this.facing * 50;
                    rHandY = shoulderY - 8;

                    ctx.save();
                    ctx.strokeStyle = '#ff0055';
                    ctx.shadowColor = '#ff0055';
                    ctx.shadowBlur = 30;
                    ctx.lineWidth = 9;
                    ctx.beginPath();
                    ctx.moveTo(rHandX, rHandY);
                    ctx.lineTo(rHandX + this.facing * 140, rHandY - 10);
                    ctx.stroke();

                    // White Core Beam
                    ctx.strokeStyle = '#ffffff';
                    ctx.lineWidth = 3;
                    ctx.beginPath();
                    ctx.moveTo(rHandX, rHandY);
                    ctx.lineTo(rHandX + this.facing * 140, rHandY - 10);
                    ctx.stroke();
                    ctx.restore();
                } else if (this.fighterClass === 'NINJA') {
                    rHandX = centerX + this.facing * 40;
                    rHandY = shoulderY - 10;
                } else if (this.fighterClass === 'STORM') {
                    // Storm Warrior: Raised Lightning Caller Pose + Crackling Arcs
                    lHandX = centerX - this.facing * 12;
                    lHandY = headY - 14;
                    rHandX = centerX + this.facing * 42;
                    rHandY = shoulderY - 14;

                    ctx.save();
                    ctx.strokeStyle = '#00e5ff';
                    ctx.shadowColor = '#00aaff';
                    ctx.shadowBlur = 22;
                    ctx.lineWidth = 3;
                    ctx.beginPath();
                    ctx.moveTo(lHandX, lHandY);
                    ctx.lineTo(centerX, headY - 26);
                    ctx.lineTo(rHandX, rHandY);
                    ctx.stroke();
                    ctx.restore();
                } else if (this.fighterClass === 'HUNTER') {
                    // Arcane Hunter: Glowing Emerald Bow Draw Pose
                    lHandX = centerX + this.facing * 36;
                    lHandY = shoulderY - 4;
                    rHandX = centerX - this.facing * 10;
                    rHandY = shoulderY - 4;

                    ctx.save();
                    ctx.strokeStyle = '#00ff66';
                    ctx.shadowColor = '#00ff66';
                    ctx.shadowBlur = 18;
                    ctx.lineWidth = 3.5;
                    ctx.beginPath();
                    ctx.arc(lHandX - this.facing * 6, lHandY, 22, -Math.PI * 0.45, Math.PI * 0.45, this.facing < 0);
                    ctx.stroke();
                    ctx.restore();
                } else if (this.fighterClass === 'INFERNO') {
                    // Inferno Brawler: Raised Arms + Erupting Volcanic Flame Pillar
                    lHandX = centerX - 18;
                    lHandY = headY - 10;
                    rHandX = centerX + 18;
                    rHandY = headY - 10;

                    if (this.ultEffect && this.ultEffect.type === 'flame_pillar') {
                        const px = this.ultEffect.x;
                        const flicker = Math.sin(this.animFrame * 0.6) * 8;
                        ctx.save();
                        const grad = ctx.createLinearGradient(px, groundY, px, groundY - 220);
                        grad.addColorStop(0, 'rgba(255, 50, 0, 0.92)');
                        grad.addColorStop(0.55, 'rgba(255, 140, 0, 0.78)');
                        grad.addColorStop(1, 'rgba(255, 220, 0, 0)');
                        ctx.fillStyle = grad;
                        ctx.shadowColor = '#ff4400';
                        ctx.shadowBlur = 28;
                        ctx.beginPath();
                        ctx.moveTo(px - 48, groundY);
                        ctx.quadraticCurveTo(px - 26 + flicker, groundY - 120, px, groundY - 220);
                        ctx.quadraticCurveTo(px + 26 - flicker, groundY - 120, px + 48, groundY);
                        ctx.closePath();
                        ctx.fill();
                        ctx.restore();
                    }
                } else if (this.fighterClass === 'MONK') {
                    // Spirit Monk: Twin-Palm Ki Thrust + Golden Aura
                    lHandX = centerX + this.facing * 36;
                    lHandY = shoulderY - 8;
                    rHandX = centerX + this.facing * 44;
                    rHandY = shoulderY + 2;

                    ctx.save();
                    ctx.strokeStyle = '#38bdf8';
                    ctx.shadowColor = '#ffd700';
                    ctx.shadowBlur = 20;
                    ctx.lineWidth = 3;
                    ctx.beginPath();
                    ctx.arc(rHandX, rHandY - 4, 16, 0, Math.PI * 2);
                    ctx.stroke();
                    ctx.restore();
                }
            }
        }

        ctx.beginPath();
        ctx.moveTo(centerX, shoulderY);
        ctx.lineTo(lHandX, lHandY);
        ctx.moveTo(centerX, shoulderY);
        ctx.lineTo(rHandX, rHandY);
        ctx.stroke();

        // Role Tag for 2v2 Team Brawl clarity
        if (selectedMode === 'TEAM2V2') {
            const tag = this.id === 'p1' ? 'P1' : this.id === 'p3' ? (this.isCPU ? 'ALLY' : 'P2') : 'CPU';
            ctx.save();
            ctx.font = '700 11px "Orbitron", sans-serif';
            ctx.fillStyle = this.color;
            ctx.textAlign = 'center';
            ctx.fillText(tag, centerX, headY - 28);
            ctx.restore();
        }

        ctx.restore();
    }
}

// SMOOTH CHARACTER OVERLAP & BODY PUSH APART
function resolveCharacterOverlaps() {
    if (!Array.isArray(fighters)) return;
    for (let i = 0; i < fighters.length; i++) {
        for (let j = i + 1; j < fighters.length; j++) {
            const f1 = fighters[i];
            const f2 = fighters[j];
            if (!f1 || !f2 || f1.health <= 0 || f2.health <= 0) continue;

            const dx = (f2.x + f2.width / 2) - (f1.x + f1.width / 2);
            const minDistance = (f1.width + f2.width) / 2;
            if (Math.abs(dx) < minDistance) {
                const overlap = minDistance - Math.abs(dx);
                const pushDir = (dx >= 0) ? 1 : -1;
                f1.x -= pushDir * (overlap / 2);
                f2.x += pushDir * (overlap / 2);
                if (f1.x < 30) f1.x = 30;
                if (f2.x + f2.width > 1024 - 30) f2.x = 1024 - 30 - f2.width;
            }
        }
    }
}

// ==========================================
// 5. GAME MANAGER & PAUSE SYSTEM
// ==========================================
const canvas = document.getElementById('gameCanvas');
const ctx = canvas ? canvas.getContext('2d') : null;

const groundY = 460;
const keys = {};
let selectedMode = 'CPU';
let selectedDifficulty = 'NORMAL';
let gameState = 'START';
let matchTime = 60;
let timerInterval = null;
let currentRound = 1;
let team1Wins = 0;
let team2Wins = 0;

let fighters = [];
let shakeTime = 0;
let shakeIntensity = 0;
let slowMoTimer = 0;
let hitStopTimer = 0;
let p1TookDamageInRound = false;
let gamepadConnected = false;
let trainingDummyMode = 'STAND';
let showHitboxes = false;
let coop2v2Enabled = false;
let survivalWave = 1;
let survivalCarryHP = null;

function triggerHaptic(ms = 10) {
    try {
        if (navigator && typeof navigator.vibrate === 'function') {
            navigator.vibrate(ms);
        }
    } catch (e) {}
}

function resetToMainMenu() {
    const po = document.getElementById('pause-overlay');
    const go = document.getElementById('gameover-overlay');
    const so = document.getElementById('start-overlay');
    const doOv = document.getElementById('dialogue-overlay');
    const aoOv = document.getElementById('announcer-overlay');
    const tt = document.getElementById('training-toolbar');
    const sms = document.getElementById('step-mode-select');
    const ssm = document.getElementById('step-setup-match');
    if (po) po.classList.add('hidden');
    if (go) go.classList.add('hidden');
    if (doOv) doOv.classList.add('hidden');
    if (aoOv) aoOv.classList.add('hidden');
    if (tt) tt.classList.add('hidden');
    if (ssm) ssm.classList.add('hidden');
    if (sms) sms.classList.remove('hidden');
    if (so) so.classList.remove('hidden');
    audio.stopMusic();
    clearInterval(timerInterval);
    countdownTimer = 0;
    if (typeof particleSystem !== 'undefined') particleSystem.clear();
    gameState = 'START';
}

window.addEventListener('gamepadconnected', (e) => {
    gamepadConnected = true;
    const badge = document.getElementById('gamepad-badge');
    if (badge) badge.classList.remove('hidden');
    if (typeof updateTouchVisibility === 'function') updateTouchVisibility();
});

window.addEventListener('gamepaddisconnected', (e) => {
    const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
    let anyActive = false;
    for (let gp of gamepads) if (gp) anyActive = true;
    gamepadConnected = anyActive;
    const badge = document.getElementById('gamepad-badge');
    if (badge) badge.classList.toggle('hidden', !anyActive);
    if (typeof updateTouchVisibility === 'function') updateTouchVisibility();
});

let gpMenuIndex = 0;
let gpLastNavTime = 0;

function getActiveMenuContainer() {
    const ids = ['settings-modal', 'career-modal', 'pause-overlay', 'gameover-overlay', 'exit-overlay', 'dialogue-overlay', 'start-overlay'];
    for (let id of ids) {
        const el = document.getElementById(id);
        if (el && !el.classList.contains('hidden')) {
            if (id === 'start-overlay') {
                const sms = document.getElementById('step-mode-select');
                const ssm = document.getElementById('step-setup-match');
                if (ssm && !ssm.classList.contains('hidden')) return ssm;
                if (sms && !sms.classList.contains('hidden')) return sms;
            }
            return el;
        }
    }
    return null;
}

function handleGamepadMenuNav(gp) {
    if (!gp) return;
    const now = Date.now();
    const stickX = gp.axes[0] || 0;
    const stickY = gp.axes[1] || 0;
    const movePrev = (gp.buttons[12] && gp.buttons[12].pressed) || (gp.buttons[14] && gp.buttons[14].pressed) || stickY < -0.6 || stickX < -0.6;
    const moveNext = (gp.buttons[13] && gp.buttons[13].pressed) || (gp.buttons[15] && gp.buttons[15].pressed) || stickY > 0.6 || stickX > 0.6;
    const confirmPressed = gp.buttons[0] && gp.buttons[0].pressed;
    const backPressed = gp.buttons[1] && gp.buttons[1].pressed;

    const container = getActiveMenuContainer();
    if (!container) {
        document.querySelectorAll('.gp-focused').forEach(el => el.classList.remove('gp-focused'));
        if (gameState === 'ROUND_OVER' && confirmPressed && !keys['gp_menu_a']) {
            keys['gp_menu_a'] = true;
            proceedToNextRoundOrEnd();
        }
        if (!confirmPressed) keys['gp_menu_a'] = false;
        if (!backPressed) keys['gp_menu_b'] = false;
        return;
    }

    const items = Array.from(container.querySelectorAll('button, .mode-card, .arena-card, .class-card, .swatch, input[type="range"]')).filter(el => {
        if (el.offsetParent === null) return false;
        if (el.classList.contains('locked')) return false;
        if (el.closest('.hidden')) return false;
        return true;
    });

    if (items.length > 0 && (movePrev || moveNext) && now - gpLastNavTime > 170) {
        gpLastNavTime = now;
        gpMenuIndex = moveNext ? (gpMenuIndex + 1) % items.length : (gpMenuIndex - 1 + items.length) % items.length;
    }
    if (gpMenuIndex >= items.length) gpMenuIndex = 0;

    document.querySelectorAll('.gp-focused').forEach(el => el.classList.remove('gp-focused'));
    if (items[gpMenuIndex]) {
        items[gpMenuIndex].classList.add('gp-focused');
        if (movePrev || moveNext) {
            try { items[gpMenuIndex].scrollIntoView({ block: 'nearest' }); } catch (e) {}
        }
    }

    if (confirmPressed && !keys['gp_menu_a']) {
        keys['gp_menu_a'] = true;
        if (items[gpMenuIndex]) {
            items[gpMenuIndex].click();
            gpMenuIndex = 0;
        }
    } else if (!confirmPressed) {
        keys['gp_menu_a'] = false;
    }

    if (backPressed && !keys['gp_menu_b']) {
        keys['gp_menu_b'] = true;
        const sm = document.getElementById('settings-modal');
        const cm = document.getElementById('career-modal');
        const po = document.getElementById('pause-overlay');
        const ssm = document.getElementById('step-setup-match');
        if (sm && !sm.classList.contains('hidden')) sm.classList.add('hidden');
        else if (cm && !cm.classList.contains('hidden')) cm.classList.add('hidden');
        else if (po && !po.classList.contains('hidden')) togglePause();
        else if (ssm && !ssm.classList.contains('hidden') && btnBackToModes) btnBackToModes.click();
    } else if (!backPressed) {
        keys['gp_menu_b'] = false;
    }
}

function pollGamepads() {
    if (!navigator.getGamepads) return;
    const gamepads = navigator.getGamepads();
    if (!gamepads) return;

    const gp1 = gamepads[0];
    if (gp1) {
        if (!gamepadConnected) {
            gamepadConnected = true;
            const badge = document.getElementById('gamepad-badge');
            if (badge) badge.classList.remove('hidden');
            if (typeof updateTouchVisibility === 'function') updateTouchVisibility();
        }
        const deadzone = 0.35;
        const leftStickX = gp1.axes[0] || 0;
        const leftStickY = gp1.axes[1] || 0;
        const dpadLeft = gp1.buttons[14] && gp1.buttons[14].pressed;
        const dpadRight = gp1.buttons[15] && gp1.buttons[15].pressed;
        const dpadUp = gp1.buttons[12] && gp1.buttons[12].pressed;
        const dpadDown = gp1.buttons[13] && gp1.buttons[13].pressed;

        if (gameState === 'FIGHT' && !getActiveMenuContainer()) {
            document.querySelectorAll('.gp-focused').forEach(el => el.classList.remove('gp-focused'));
            keys['gp_p1_left'] = leftStickX < -deadzone || dpadLeft;
            keys['gp_p1_right'] = leftStickX > deadzone || dpadRight;
            keys['gp_p1_jump'] = leftStickY < -0.6 || dpadUp || (gp1.buttons[0] && gp1.buttons[0].pressed);
            keys['gp_p1_block'] = leftStickY > 0.6 || dpadDown;

            keys['gp_p1_punch'] = gp1.buttons[2] && gp1.buttons[2].pressed;
            keys['gp_p1_kick'] = gp1.buttons[3] && gp1.buttons[3].pressed;
            keys['gp_p1_dash'] = gp1.buttons[1] && gp1.buttons[1].pressed;
            keys['gp_p1_ult'] = (gp1.buttons[5] && gp1.buttons[5].pressed) || (gp1.buttons[7] && gp1.buttons[7].pressed);

            if (selectedMode === 'TRAINING') {
                if (gp1.buttons[4] && gp1.buttons[4].pressed) {
                    if (!keys['gp_p1_lb']) { keys['gp_p1_lb'] = true; fillTrainingUlt(); }
                } else { keys['gp_p1_lb'] = false; }

                if (gp1.buttons[8] && gp1.buttons[8].pressed) {
                    if (!keys['gp_p1_sel']) { keys['gp_p1_sel'] = true; toggleTrainingHitboxes(); }
                } else { keys['gp_p1_sel'] = false; }
            }
        } else {
            keys['gp_p1_left'] = false;
            keys['gp_p1_right'] = false;
            keys['gp_p1_jump'] = false;
            keys['gp_p1_block'] = false;
            keys['gp_p1_punch'] = false;
            keys['gp_p1_kick'] = false;
            keys['gp_p1_dash'] = false;
            keys['gp_p1_ult'] = false;
            handleGamepadMenuNav(gp1);
        }

        if (gp1.buttons[9] && gp1.buttons[9].pressed) {
            if (!keys['gp_p1_start_pressed']) {
                keys['gp_p1_start_pressed'] = true;
                togglePause();
            }
        } else {
            keys['gp_p1_start_pressed'] = false;
        }
    }

    const gp2 = gamepads[1];
    if (gp2) {
        const deadzone = 0.35;
        const leftStickX = gp2.axes[0] || 0;
        const leftStickY = gp2.axes[1] || 0;
        const dpadLeft = gp2.buttons[14] && gp2.buttons[14].pressed;
        const dpadRight = gp2.buttons[15] && gp2.buttons[15].pressed;
        const dpadUp = gp2.buttons[12] && gp2.buttons[12].pressed;
        const dpadDown = gp2.buttons[13] && gp2.buttons[13].pressed;

        keys['gp_p2_left'] = leftStickX < -deadzone || dpadLeft;
        keys['gp_p2_right'] = leftStickX > deadzone || dpadRight;
        keys['gp_p2_jump'] = leftStickY < -0.6 || dpadUp || (gp2.buttons[0] && gp2.buttons[0].pressed);
        keys['gp_p2_block'] = leftStickY > 0.6 || dpadDown;

        keys['gp_p2_punch'] = gp2.buttons[2] && gp2.buttons[2].pressed;
        keys['gp_p2_kick'] = gp2.buttons[3] && gp2.buttons[3].pressed;
        keys['gp_p2_dash'] = gp2.buttons[1] && gp2.buttons[1].pressed;
        keys['gp_p2_ult'] = (gp2.buttons[5] && gp2.buttons[5].pressed) || (gp2.buttons[7] && gp2.buttons[7].pressed);
    }
}

function triggerCameraShake(time, intensity) {
    shakeTime = time;
    shakeIntensity = intensity;
}

let gameStateBeforePause = 'FIGHT';
let lastPauseToggleTime = 0;

function togglePause() {
    const now = Date.now();
    if (now - lastPauseToggleTime < 320) return;
    lastPauseToggleTime = now;

    if (gameState === 'FIGHT' || gameState === 'COUNTDOWN') {
        gameStateBeforePause = gameState;
        gameState = 'PAUSED';
        audio.stopMusic();
        const po = document.getElementById('pause-overlay');
        if (po) po.classList.remove('hidden');
    } else if (gameState === 'PAUSED') {
        gameState = gameStateBeforePause || 'FIGHT';
        if (gameState === 'FIGHT') audio.startMusic();
        const po = document.getElementById('pause-overlay');
        if (po) po.classList.add('hidden');
    }
}

const pauseTrigger = document.getElementById('btn-pause-trigger');
if (pauseTrigger) {
    let lastPauseTriggerTime = 0;
    const handlePauseClick = (e) => {
        const now = Date.now();
        if (now - lastPauseTriggerTime < 350) return;
        lastPauseTriggerTime = now;
        if (e) {
            e.stopPropagation();
            if (e.cancelable) e.preventDefault();
        }
        togglePause();
    };
    pauseTrigger.addEventListener('click', handlePauseClick);
    pauseTrigger.addEventListener('touchend', handlePauseClick, { passive: false });
}

const btnResume = document.getElementById('btn-resume');
if (btnResume) {
    const handleResume = (e) => {
        if (e && e.cancelable) e.preventDefault();
        togglePause();
    };
    btnResume.addEventListener('click', handleResume);
    btnResume.addEventListener('touchend', handleResume, { passive: false });
}

const btnRestart = document.getElementById('btn-restart');
if (btnRestart) {
    const handleRestart = (e) => {
        if (e && e.cancelable) e.preventDefault();
        const po = document.getElementById('pause-overlay');
        if (po) po.classList.add('hidden');
        audio.stopMusic();
        clearInterval(timerInterval);
        startRound();
    };
    btnRestart.addEventListener('click', handleRestart);
    btnRestart.addEventListener('touchend', handleRestart, { passive: false });
}

const btnPauseMenu = document.getElementById('btn-pause-menu');
if (btnPauseMenu) {
    const handlePauseToMenu = (e) => {
        if (e && e.cancelable) e.preventDefault();
        resetToMainMenu();
    };
    btnPauseMenu.addEventListener('click', handlePauseToMenu);
    btnPauseMenu.addEventListener('touchend', handlePauseToMenu, { passive: false });
}

const pauseSoundBtn = document.getElementById('btn-pause-sound');
if (pauseSoundBtn) {
    pauseSoundBtn.addEventListener('click', () => {
        audio.enabled = !audio.enabled;
        const txt = audio.enabled ? '🔊 SOUND: ON' : '🔊 SOUND: OFF';
        pauseSoundBtn.textContent = txt;
        const stb = document.getElementById('btn-sound-toggle');
        if (stb) stb.textContent = txt;
    });
}

const lastTapTimes = {};

function triggerDoubleTapDash(code) {
    if (gameState !== 'FIGHT' || keys[code]) return;
    const now = Date.now();
    const prev = lastTapTimes[code] || 0;
    lastTapTimes[code] = now;
    if (now - prev > 220) return;

    const p1 = fighters.find(f => f.id === 'p1');
    const p2 = fighters.find(f => f.id === 'p2');
    const p1B = keyBindings.p1 || defaultKeyBindings.p1;
    const p2B = keyBindings.p2 || defaultKeyBindings.p2;

    let targetFighter = null;
    let dashDir = 0;
    if (code === p1B.left || (selectedMode === 'CPU' && code === 'ArrowLeft')) {
        targetFighter = p1; dashDir = -1;
    } else if (code === p1B.right || (selectedMode === 'CPU' && code === 'ArrowRight')) {
        targetFighter = p1; dashDir = 1;
    } else if (p2 && !p2.isCPU && code === p2B.left) {
        targetFighter = p2; dashDir = -1;
    } else if (p2 && !p2.isCPU && code === p2B.right) {
        targetFighter = p2; dashDir = 1;
    }

    if (targetFighter && targetFighter.dashCooldown <= 0 && !targetFighter.isDashing && !targetFighter.isAttacking && targetFighter.stunTimer === 0) {
        targetFighter.facing = dashDir;
        targetFighter.isDashing = true;
        targetFighter.dashTimer = 12;
        targetFighter.dashCooldown = 40;
        targetFighter.invulnerableTimer = 12;
        audio.playSlide();
        particleSystem.createDust(targetFighter.x + targetFighter.width / 2, targetFighter.y + targetFighter.height);
    }
}

function toggleTrainingHitboxes() {
    showHitboxes = !showHitboxes;
    const btn = document.getElementById('tdojo-hitboxes');
    if (btn) {
        btn.textContent = showHitboxes ? '📦 HITBOXES: ON (F1)' : '📦 HITBOXES: OFF (F1)';
        btn.classList.toggle('active', showHitboxes);
    }
}

function fillTrainingUlt() {
    if (selectedMode !== 'TRAINING') return;
    const p1 = fighters.find(f => f.id === 'p1');
    if (p1) {
        p1.specialMeter = 100;
        particleSystem.addDamageText(p1.x, p1.y - 25, '⚡ MAX ULT READY!', '#ffd700');
    }
}

window.addEventListener('keydown', (e) => {
    if (waitingForRebind) {
        e.preventDefault();
        keyBindings[waitingForRebind.player][waitingForRebind.action] = e.code;
        saveKeys();
        waitingForRebind.element.classList.remove('waiting');
        waitingForRebind = null;
        return;
    }

    if (e.code === 'KeyP' || e.code === 'Escape') {
        togglePause();
        return;
    }

    if (e.code === 'F1' && selectedMode === 'TRAINING') {
        e.preventDefault();
        toggleTrainingHitboxes();
        return;
    }

    if (e.code === 'KeyR' && selectedMode === 'TRAINING' && gameState === 'FIGHT') {
        fillTrainingUlt();
        return;
    }

    triggerDoubleTapDash(e.code);
    keys[e.code] = true;
});

window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
    if (e.code === keyBindings.p1.jump || e.code === 'ArrowUp') keys['jump_p1'] = false;
    if (e.code === keyBindings.p2.jump || e.code === 'ArrowUp') keys['jump_p2'] = false;
});

window.addEventListener('contextmenu', e => e.preventDefault());

const handleMouseDown = (e) => {
    if (gameState !== 'FIGHT') return;
    if (e.target.closest('#start-overlay') || e.target.closest('#gameover-overlay') || e.target.closest('#pause-overlay')) return;

    if (e.button === 0) {
        keys['mouse_punch'] = true;
        setTimeout(() => { keys['mouse_punch'] = false; }, 100);
    }
    if (e.button === 2) {
        keys['mouse_kick'] = true;
        setTimeout(() => { keys['mouse_kick'] = false; }, 100);
    }
    if (e.button === 1) {
        keys['mouse_ult'] = true;
        setTimeout(() => { keys['mouse_ult'] = false; }, 100);
    }
};

window.addEventListener('mousedown', handleMouseDown);
window.addEventListener('mouseup', (e) => {
    if (e.button === 0) keys['mouse_punch'] = false;
    if (e.button === 2) keys['mouse_kick'] = false;
    if (e.button === 1) keys['mouse_ult'] = false;
});

const joystickBase = document.getElementById('joystick-base');
const joystickThumb = document.getElementById('joystick-thumb');
const touchOverlay = document.getElementById('touch-overlay');
let isDraggingJoystick = false;
let joystickTouchId = null;
let joystickCenter = { x: 0, y: 0 };
const maxJoystickRadius = 38;

function updateJoystick(clientPos) {
    if (!joystickThumb) return;
    const dx = clientPos.x - joystickCenter.x;
    const dy = clientPos.y - joystickCenter.y;
    const dist = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx);

    const clampedRadius = Math.min(dist, maxJoystickRadius);
    const thumbX = Math.cos(angle) * clampedRadius;
    const thumbY = Math.sin(angle) * clampedRadius;

    joystickThumb.style.transform = `translate(${thumbX}px, ${thumbY}px)`;

    keys['touch_left'] = dx < -14;
    keys['touch_right'] = dx > 14;
    keys['touch_jump'] = dy < -18;
    keys['touch_block'] = dy > 18;
}

function resetJoystick() {
    isDraggingJoystick = false;
    joystickTouchId = null;
    if (joystickThumb) joystickThumb.style.transform = `translate(0px, 0px)`;
    keys['touch_left'] = false;
    keys['touch_right'] = false;
    keys['touch_jump'] = false;
    keys['touch_block'] = false;
    keys['jump_p1'] = false;
}

if (joystickBase) {
    const startJoystickDrag = (clientX, clientY) => {
        const rect = joystickBase.getBoundingClientRect();
        joystickCenter = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
        isDraggingJoystick = true;
        updateJoystick({ x: clientX, y: clientY });
    };

    joystickBase.addEventListener('touchstart', (e) => {
        e.preventDefault();
        const touch = e.changedTouches[0];
        joystickTouchId = touch.identifier;
        startJoystickDrag(touch.clientX, touch.clientY);
    }, { passive: false });

    joystickBase.addEventListener('mousedown', (e) => {
        e.preventDefault();
        startJoystickDrag(e.clientX, e.clientY);
    });
}

window.addEventListener('mousemove', (e) => {
    if (isDraggingJoystick && joystickTouchId === null) {
        updateJoystick({ x: e.clientX, y: e.clientY });
    }
});

window.addEventListener('touchmove', (e) => {
    if (isDraggingJoystick && joystickTouchId !== null) {
        for (let i = 0; i < e.touches.length; i++) {
            if (e.touches[i].identifier === joystickTouchId) {
                updateJoystick({ x: e.touches[i].clientX, y: e.touches[i].clientY });
                break;
            }
        }
    }
}, { passive: false });

window.addEventListener('mouseup', () => { if (isDraggingJoystick && joystickTouchId === null) resetJoystick(); });
window.addEventListener('touchend', (e) => {
    if (isDraggingJoystick && joystickTouchId !== null) {
        let touchStillActive = false;
        for (let i = 0; i < e.touches.length; i++) {
            if (e.touches[i].identifier === joystickTouchId) {
                touchStillActive = true;
                break;
            }
        }
        if (!touchStillActive) resetJoystick();
    }
});
window.addEventListener('touchcancel', () => {
    if (isDraggingJoystick && joystickTouchId !== null) resetJoystick();
});

const setupActionButton = (id, keyName, holdMode = false) => {
    const btn = document.getElementById(id);
    if (!btn) return;
    let releaseTimer = null;

    const pressAction = (e) => {
        if (e.cancelable) e.preventDefault();
        e.stopPropagation();
        keys[keyName] = true;
        btn.classList.add('is-pressed');
        triggerHaptic(8);
        if (!holdMode) {
            if (releaseTimer) clearTimeout(releaseTimer);
            releaseTimer = setTimeout(() => {
                keys[keyName] = false;
                btn.classList.remove('is-pressed');
            }, 130);
        }
    };

    const releaseAction = (e) => {
        if (e && e.cancelable) e.preventDefault();
        if (releaseTimer) { clearTimeout(releaseTimer); releaseTimer = null; }
        keys[keyName] = false;
        btn.classList.remove('is-pressed');
    };

    btn.addEventListener('mousedown', pressAction);
    btn.addEventListener('mouseup', releaseAction);
    btn.addEventListener('mouseleave', releaseAction);
    btn.addEventListener('touchstart', pressAction, { passive: false });
    btn.addEventListener('touchend', releaseAction, { passive: false });
    btn.addEventListener('touchcancel', releaseAction);
};

setupActionButton('tbtn-punch', 'touch_punch', false);
setupActionButton('tbtn-kick', 'touch_kick', false);
setupActionButton('tbtn-slide', 'touch_slide', true);
setupActionButton('tbtn-jump', 'touch_jump', true);
setupActionButton('tbtn-ult', 'touch_ult', false);
setupActionButton('tbtn-dash', 'touch_dash', false);

let touchModeSetting = 'AUTO';
const touchToggleBtn = document.getElementById('btn-touch-toggle');
const isTouchDevice = ('ontouchstart' in window) || navigator.maxTouchPoints > 0 || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);

function updateTouchVisibility() {
    if (!touchOverlay) return;
    let shouldShow = false;
    if (touchModeSetting === 'ON') shouldShow = true;
    else if (touchModeSetting === 'OFF') shouldShow = false;
    else shouldShow = isTouchDevice && !gamepadConnected;

    touchOverlay.classList.toggle('hidden', !shouldShow);
    if (touchToggleBtn) {
        touchToggleBtn.textContent = touchModeSetting === 'ON' ? '📱 TOUCH: ALWAYS ON' : touchModeSetting === 'OFF' ? '📱 TOUCH: OFF' : '📱 TOUCH: AUTO';
    }
}

updateTouchVisibility();

if (touchToggleBtn) {
    touchToggleBtn.addEventListener('click', () => {
        if (touchModeSetting === 'AUTO') touchModeSetting = 'ON';
        else if (touchModeSetting === 'ON') touchModeSetting = 'OFF';
        else touchModeSetting = 'AUTO';
        try { localStorage.setItem('brawl_sticks_touch', touchModeSetting); } catch (e) {}
        updateTouchVisibility();
    });
}

const sliderMusicVol = document.getElementById('slider-music-vol');
if (sliderMusicVol) {
    sliderMusicVol.addEventListener('input', () => {
        audio.setMusicVolume(Number(sliderMusicVol.value) / 100);
        try { localStorage.setItem('brawl_sticks_audio', JSON.stringify({ music: audio.musicVolume, sfx: audio.sfxVolume })); } catch (e) {}
    });
}
const sliderSfxVol = document.getElementById('slider-sfx-vol');
if (sliderSfxVol) {
    sliderSfxVol.addEventListener('input', () => {
        audio.setSfxVolume(Number(sliderSfxVol.value) / 100);
        try { localStorage.setItem('brawl_sticks_audio', JSON.stringify({ music: audio.musicVolume, sfx: audio.sfxVolume })); } catch (e) {}
    });
}

const stepModeSelect = document.getElementById('step-mode-select');
const stepSetupMatch = document.getElementById('step-setup-match');
const setupModeTitle = document.getElementById('setup-mode-title');
const btnBackToModes = document.getElementById('btn-back-to-modes');
const btnSettingsToggle = document.getElementById('btn-settings-toggle');
const settingsModal = document.getElementById('settings-modal');
const btnCloseSettings = document.getElementById('btn-close-settings');
const btnExitGame = document.getElementById('btn-exit-game');

// 🏆 CAREER MODAL & TROPHIES LISTENERS
const btnTrophiesToggle = document.getElementById('btn-trophies-toggle');
const btnPauseTrophies = document.getElementById('btn-pause-trophies');
const careerModal = document.getElementById('career-modal');
const btnCloseCareer = document.getElementById('btn-close-career');

if (btnTrophiesToggle) {
    btnTrophiesToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        CareerManager.load();
        if (careerModal) careerModal.classList.remove('hidden');
    });
}

if (btnPauseTrophies) {
    btnPauseTrophies.addEventListener('click', (e) => {
        e.stopPropagation();
        CareerManager.load();
        if (careerModal) careerModal.classList.remove('hidden');
    });
}

if (btnCloseCareer) {
    btnCloseCareer.addEventListener('click', () => {
        if (careerModal) careerModal.classList.add('hidden');
    });
}

// 📲 PWA INSTALL PROMPT
let deferredInstallPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    const btnInstall = document.getElementById('btn-install-app');
    if (btnInstall) btnInstall.classList.remove('hidden');
});

const btnInstall = document.getElementById('btn-install-app');
if (btnInstall) {
    btnInstall.addEventListener('click', async () => {
        if (deferredInstallPrompt) {
            deferredInstallPrompt.prompt();
            const { outcome } = await deferredInstallPrompt.userChoice;
            deferredInstallPrompt = null;
            btnInstall.classList.add('hidden');
        }
    });
}

document.querySelectorAll('.mode-card').forEach(card => {
    card.addEventListener('click', () => {
        document.querySelectorAll('.mode-card').forEach(c => c.classList.remove('active'));
        card.classList.add('active');
        selectedMode = card.getAttribute('data-mode') || 'CPU';

        const p2Label = document.getElementById('p2-label');
        const p3Hud = document.getElementById('p3-hud');
        const p4Hud = document.getElementById('p4-hud');

        const p3ClassGroup = document.getElementById('p3-class-group');
        const p4ClassGroup = document.getElementById('p4-class-group');
        const p2ClassGroup = document.getElementById('p2-class-group');
        const diffPicker = document.getElementById('diff-picker');
        const coopPicker = document.getElementById('coop-2v2-picker');

        let modeNameStr = '1 PLAYER vs CPU';

        if (selectedMode === 'ARCADE') {
            modeNameStr = 'STORY ARCADE MODE';
            if (p2Label) p2Label.textContent = 'STAGE OPPONENT';
            if (p3Hud) p3Hud.classList.add('hidden');
            if (p4Hud) p4Hud.classList.add('hidden');
            if (p3ClassGroup) p3ClassGroup.classList.add('hidden');
            if (p4ClassGroup) p4ClassGroup.classList.add('hidden');
            if (p2ClassGroup) p2ClassGroup.classList.add('hidden');
            if (diffPicker) diffPicker.classList.remove('hidden');
            if (coopPicker) coopPicker.classList.add('hidden');
        } else if (selectedMode === 'CPU') {
            modeNameStr = '1 PLAYER vs CPU';
            if (p2Label) p2Label.textContent = 'CPU (ENEMY)';
            if (p3Hud) p3Hud.classList.add('hidden');
            if (p4Hud) p4Hud.classList.add('hidden');
            if (p3ClassGroup) p3ClassGroup.classList.add('hidden');
            if (p4ClassGroup) p4ClassGroup.classList.add('hidden');
            if (p2ClassGroup) p2ClassGroup.classList.remove('hidden');
            if (diffPicker) diffPicker.classList.remove('hidden');
            if (coopPicker) coopPicker.classList.add('hidden');
        } else if (selectedMode === 'LOCAL') {
            modeNameStr = '1v1 LOCAL VERSUS';
            if (p2Label) p2Label.textContent = 'PLAYER 2';
            if (p3Hud) p3Hud.classList.add('hidden');
            if (p4Hud) p4Hud.classList.add('hidden');
            if (p3ClassGroup) p3ClassGroup.classList.add('hidden');
            if (p4ClassGroup) p4ClassGroup.classList.add('hidden');
            if (p2ClassGroup) p2ClassGroup.classList.remove('hidden');
            if (diffPicker) diffPicker.classList.add('hidden');
            if (coopPicker) coopPicker.classList.add('hidden');
        } else if (selectedMode === 'TEAM2V2') {
            modeNameStr = '2v2 TEAM BRAWL';
            if (p2Label) p2Label.textContent = 'RED TEAM 1';
            if (p3Hud) p3Hud.classList.remove('hidden');
            if (p4Hud) p4Hud.classList.remove('hidden');
            if (p3ClassGroup) p3ClassGroup.classList.remove('hidden');
            if (p4ClassGroup) p4ClassGroup.classList.remove('hidden');
            if (p2ClassGroup) p2ClassGroup.classList.remove('hidden');
            if (diffPicker) diffPicker.classList.remove('hidden');
            if (coopPicker) coopPicker.classList.remove('hidden');
        } else if (selectedMode === 'SURVIVAL') {
            modeNameStr = 'ENDLESS SURVIVAL';
            if (p2Label) p2Label.textContent = 'WAVE CHALLENGER';
            if (p3Hud) p3Hud.classList.add('hidden');
            if (p4Hud) p4Hud.classList.add('hidden');
            if (p3ClassGroup) p3ClassGroup.classList.add('hidden');
            if (p4ClassGroup) p4ClassGroup.classList.add('hidden');
            if (p2ClassGroup) p2ClassGroup.classList.add('hidden');
            if (diffPicker) diffPicker.classList.remove('hidden');
            if (coopPicker) coopPicker.classList.add('hidden');
        } else if (selectedMode === 'TRAINING') {
            modeNameStr = 'TRAINING DOJO';
            if (p2Label) p2Label.textContent = 'TRAINING DUMMY';
            if (p3Hud) p3Hud.classList.add('hidden');
            if (p4Hud) p4Hud.classList.add('hidden');
            if (p3ClassGroup) p3ClassGroup.classList.add('hidden');
            if (p4ClassGroup) p4ClassGroup.classList.add('hidden');
            if (p2ClassGroup) p2ClassGroup.classList.remove('hidden');
            if (diffPicker) diffPicker.classList.add('hidden');
            if (coopPicker) coopPicker.classList.add('hidden');
        }

        if (setupModeTitle) setupModeTitle.textContent = `MODE: ${modeNameStr}`;

        if (stepModeSelect) stepModeSelect.classList.add('hidden');
        if (stepSetupMatch) stepSetupMatch.classList.remove('hidden');

        syncUIElements();
    });
});

if (btnBackToModes) {
    btnBackToModes.addEventListener('click', () => {
        if (stepSetupMatch) stepSetupMatch.classList.add('hidden');
        if (stepModeSelect) stepModeSelect.classList.remove('hidden');
    });
}

if (btnSettingsToggle) {
    btnSettingsToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        audio.init();
        if (settingsModal) settingsModal.classList.remove('hidden');
    });
}

if (btnCloseSettings) {
    btnCloseSettings.addEventListener('click', () => {
        if (settingsModal) settingsModal.classList.add('hidden');
    });
}

if (btnExitGame) {
    btnExitGame.addEventListener('click', () => {
        const so = document.getElementById('start-overlay');
        const eo = document.getElementById('exit-overlay');
        if (so) so.classList.add('hidden');
        if (eo) eo.classList.remove('hidden');
        try { window.close(); } catch (e) {}
    });
}

const btnReenterGame = document.getElementById('btn-reenter-game');
if (btnReenterGame) {
    btnReenterGame.addEventListener('click', () => {
        const so = document.getElementById('start-overlay');
        const eo = document.getElementById('exit-overlay');
        if (eo) eo.classList.add('hidden');
        if (so) so.classList.remove('hidden');
        const sms = document.getElementById('step-mode-select');
        const ssm = document.getElementById('step-setup-match');
        if (ssm) ssm.classList.add('hidden');
        if (sms) sms.classList.remove('hidden');
    });
}

document.querySelectorAll('.diff-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedDifficulty = btn.getAttribute('data-diff') || 'NORMAL';
    });
});

document.querySelectorAll('.coop-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.coop-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        coop2v2Enabled = btn.getAttribute('data-coop') === 'HUMAN';
        const p3Lbl = document.getElementById('p3-label');
        if (p3Lbl) p3Lbl.textContent = coop2v2Enabled ? 'P2 ALLY (CO-OP)' : 'P1 ALLY (CPU)';
    });
});

const btnStart = document.getElementById('btn-start');
if (btnStart) {
    btnStart.addEventListener('click', () => {
        audio.init();
        const so = document.getElementById('start-overlay');
        if (so) so.classList.add('hidden');
        if (selectedMode === 'ARCADE') arcadeStage = 1;
        if (selectedMode === 'SURVIVAL') {
            survivalWave = 1;
            survivalCarryHP = null;
        }
        startMatch();
    });
}

const btnRematch = document.getElementById('btn-rematch');
if (btnRematch) {
    const handleRematch = (e) => {
        if (e && e.cancelable) e.preventDefault();
        const go = document.getElementById('gameover-overlay');
        if (go) go.classList.add('hidden');
        team1Wins = 0;
        team2Wins = 0;
        if (selectedMode === 'ARCADE') arcadeStage = 1;
        if (selectedMode === 'SURVIVAL') {
            survivalWave = 1;
            survivalCarryHP = null;
        }
        updateScoreDots();
        startMatch();
    };
    btnRematch.addEventListener('click', handleRematch);
    btnRematch.addEventListener('touchend', handleRematch, { passive: false });
}

const btnMenu = document.getElementById('btn-menu');
if (btnMenu) {
    const handleMenu = (e) => {
        if (e && e.cancelable) e.preventDefault();
        resetToMainMenu();
    };
    btnMenu.addEventListener('click', handleMenu);
    btnMenu.addEventListener('touchend', handleMenu, { passive: false });
}

const soundToggleBtn = document.getElementById('btn-sound-toggle');
if (soundToggleBtn) {
    soundToggleBtn.addEventListener('click', () => {
        audio.enabled = !audio.enabled;
        const txt = audio.enabled ? '🔊 SOUND: ON' : '🔊 SOUND: OFF';
        soundToggleBtn.textContent = txt;
        const psb = document.getElementById('btn-pause-sound');
        if (psb) psb.textContent = txt;
    });
}

const tdojoDummyBtn = document.getElementById('tdojo-dummy-mode');
if (tdojoDummyBtn) {
    tdojoDummyBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const order = ['STAND', 'BLOCK', 'SPAR'];
        trainingDummyMode = order[(order.indexOf(trainingDummyMode) + 1) % order.length];
        tdojoDummyBtn.textContent = `🤖 DUMMY: ${trainingDummyMode}`;
    });
}
const tdojoUltBtn = document.getElementById('tdojo-fill-ult');
if (tdojoUltBtn) {
    tdojoUltBtn.addEventListener('click', (e) => { e.stopPropagation(); fillTrainingUlt(); });
}
const tdojoHitboxBtn = document.getElementById('tdojo-hitboxes');
if (tdojoHitboxBtn) {
    tdojoHitboxBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleTrainingHitboxes(); });
}
const tdojoResetBtn = document.getElementById('tdojo-reset');
if (tdojoResetBtn) {
    tdojoResetBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (typeof particleSystem !== 'undefined') particleSystem.clear();
        fighters.forEach(f => {
            f.resetPosition(f.id === 'p1' ? 250 : 730, 300);
        });
    });
}

let arcadeStage = 1;
const arcadeStages = [
    { stage: 1, title: 'STAGE 1: SHADOW SHINOBI', class: 'NINJA', arena: 'TEMPLE', color: '#00f0ff', hat: 'BANDANA', hp: 100 },
    { stage: 2, title: 'STAGE 2: HEAVY BOXER', class: 'BRAWLER', arena: 'CYBER', color: '#ffd700', hat: 'VISOR', hp: 120 },
    { stage: 3, title: 'STAGE 3: VOLCANIC LORD', class: 'INFERNO', arena: 'VOLCANO', color: '#ff5500', hat: 'COWBOY', hp: 140 },
    { stage: 4, title: 'STAGE 4: SKY MAGE', class: 'WEAVER', arena: 'TEMPLE', color: '#aa00ff', hat: 'TOPHAT', hp: 150 },
    { stage: 5, title: 'FINAL BOSS: SHADOW OVERLORD 👑', class: 'KNIGHT', arena: 'VOID', color: '#ff0033', hat: 'CROWN', hp: 350, isBoss: true }
];

function getArcadeStageInfo() {
    const idx = Math.max(0, Math.min(arcadeStages.length - 1, (arcadeStage || 1) - 1));
    return arcadeStages[idx] || arcadeStages[0];
}

function setupFighters() {
    fighters = [];
    if (selectedMode === 'ARCADE') {
        const stageInfo = getArcadeStageInfo();
        selectedArena = stageInfo.arena || 'VOLCANO';
        
        fighters.push(new Stickman('p1', 200, 300, p1Color, p1Class, p1Hat, 1, false));
        
        const bossEnemy = new Stickman('p2', 750, 300, stageInfo.color, stageInfo.class, stageInfo.hat, 2, true);
        bossEnemy.maxHealth = stageInfo.hp || 100;
        bossEnemy.health = stageInfo.hp || 100;
        if (stageInfo.isBoss) {
            bossEnemy.isBoss = true;
            bossEnemy.bossRageTriggered = false;
        }
        fighters.push(bossEnemy);

        const p2Label = document.getElementById('p2-label');
        if (p2Label) {
            p2Label.textContent = stageInfo.title;
            p2Label.style.color = stageInfo.color;
            p2Label.style.textShadow = `0 0 12px ${stageInfo.color}`;
        }
    } else if (selectedMode === 'CPU' || selectedMode === 'TRAINING') {
        fighters.push(new Stickman('p1', 200, 300, p1Color, p1Class, p1Hat, 1, false));
        fighters.push(new Stickman('p2', 750, 300, p2Color, p2Class, p2Hat, 2, true));
    } else if (selectedMode === 'LOCAL') {
        fighters.push(new Stickman('p1', 200, 300, p1Color, p1Class, p1Hat, 1, false));
        fighters.push(new Stickman('p2', 750, 300, p2Color, p2Class, p2Hat, 2, false));
    } else if (selectedMode === 'SURVIVAL') {
        const arenas = ['VOLCANO', 'CYBER', 'TEMPLE', 'VOID'];
        const classes = Object.keys(CLASS_CONFIG);
        const colors = ['#ff0055', '#ffd700', '#aa00ff', '#ff6600', '#00ff66'];
        const hats = ['NONE', 'BANDANA', 'SHADES', 'VISOR', 'COWBOY', 'TOPHAT', 'CROWN'];
        selectedArena = arenas[(survivalWave - 1) % arenas.length];

        const p1 = new Stickman('p1', 200, 300, p1Color, p1Class, p1Hat, 1, false);
        if (typeof survivalCarryHP === 'number' && survivalCarryHP > 0) {
            p1.health = Math.min(p1.maxHealth, survivalCarryHP);
        }
        fighters.push(p1);

        const isBossWave = (survivalWave % 5 === 0);
        const enemyClass = isBossWave ? 'KNIGHT' : classes[(survivalWave * 3) % classes.length];
        const enemyColor = isBossWave ? '#ff0033' : colors[survivalWave % colors.length];
        const enemyHat = isBossWave ? 'CROWN' : hats[survivalWave % hats.length];
        const waveHp = isBossWave ? (260 + survivalWave * 10) : (100 + Math.floor((survivalWave - 1) / 2) * 15);

        const waveEnemy = new Stickman('p2', 750, 300, enemyColor, enemyClass, enemyHat, 2, true);
        waveEnemy.maxHealth = waveHp;
        waveEnemy.health = waveHp;
        if (isBossWave) {
            waveEnemy.isBoss = true;
            waveEnemy.bossRageTriggered = false;
        }
        fighters.push(waveEnemy);

        const p2Label = document.getElementById('p2-label');
        if (p2Label) {
            p2Label.textContent = isBossWave ? `WAVE ${survivalWave} BOSS 👑` : `WAVE ${survivalWave}: ${enemyClass}`;
            p2Label.style.color = enemyColor;
        }
    } else if (selectedMode === 'TEAM2V2') {
        const p3Color = getAllyColor(p1Color, 1);
        const p4Color = getAllyColor(p2Color, 2);
        fighters.push(new Stickman('p1', 180, 300, p1Color, p1Class, p1Hat, 1, false));
        fighters.push(new Stickman('p3', 280, 300, p3Color, p3Class, 'NONE', 1, !coop2v2Enabled));
        fighters.push(new Stickman('p2', 720, 300, p2Color, p2Class, p2Hat, 2, true));
        fighters.push(new Stickman('p4', 820, 300, p4Color, p4Class, 'NONE', 2, true));
    }
    applyHUDColors();
}

function updateScoreDots() {
    const p1Dots = document.querySelectorAll('#p1-score .dot');
    const p2Dots = document.querySelectorAll('#p2-score .dot');

    p1Dots.forEach((dot, idx) => {
        dot.style.background = idx < team1Wins ? p1Color : 'rgba(255, 255, 255, 0.2)';
        dot.style.boxShadow = idx < team1Wins ? `0 0 10px ${p1Color}` : 'none';
    });

    p2Dots.forEach((dot, idx) => {
        dot.style.background = idx < team2Wins ? p2Color : 'rgba(255, 255, 255, 0.2)';
        dot.style.boxShadow = idx < team2Wins ? `0 0 10px ${p2Color}` : 'none';
    });
}

const btnMusicToggle = document.getElementById('btn-music-toggle');
const btnPauseMusic = document.getElementById('btn-pause-music');

function updateMusicButtons() {
    const txt = audio.isMusicOn ? '🎵 MUSIC: ON' : '🎵 MUSIC: OFF';
    if (btnMusicToggle) btnMusicToggle.textContent = txt;
    if (btnPauseMusic) btnPauseMusic.textContent = txt;
}

if (btnMusicToggle) {
    btnMusicToggle.addEventListener('click', () => {
        audio.toggleMusic();
        updateMusicButtons();
    });
}
if (btnPauseMusic) {
    btnPauseMusic.addEventListener('click', () => {
        audio.toggleMusic();
        updateMusicButtons();
    });
}

let ultCinematicTimer = 0;
let ultAttacker = null;
let ultSkillName = '';

const arcadeDialogues = {
    1: { speaker: "STAGE 1: SHADOW SHINOBI 🥷", avatar: "🥷", text: '"Shadows conceal my blade. Show me your true strength!"' },
    2: { speaker: "STAGE 2: HEAVY BOXER 🥊", avatar: "🥊", text: '"You think you can take my heavy hooks? Let\'s brawl!"' },
    3: { speaker: "STAGE 3: VOLCANIC LORD 🔥", avatar: "🔥", text: '"Magma burns eternal! Fall before the flames of victory!"' },
    4: { speaker: "STAGE 4: SKY MAGE 🔮", avatar: "🔮", text: '"The winds and celestial skies bow to my spellwork!"' },
    5: { speaker: "STAGE 5: SHADOW OVERLORD 👑", avatar: "👑", text: '"Fools think they can claim my throne. I am the Overlord of Shadows!"' }
};

function triggerArcadeDialogue(stageNum, callback) {
    const dialogueOverlay = document.getElementById('dialogue-overlay');
    const dialogueSpeaker = document.getElementById('dialogue-speaker');
    const dialogueAvatar = document.getElementById('dialogue-avatar');
    const dialogueText = document.getElementById('dialogue-text');
    const btnContinue = document.getElementById('btn-continue-dialogue');

    const info = arcadeDialogues[stageNum] || arcadeDialogues[1];
    if (dialogueSpeaker) dialogueSpeaker.textContent = info.speaker;
    if (dialogueAvatar) dialogueAvatar.textContent = info.avatar;
    if (dialogueText) dialogueText.textContent = info.text;

    if (dialogueOverlay) dialogueOverlay.classList.remove('hidden');

    const handleContinue = (e) => {
        if (e) {
            e.stopPropagation();
            if (e.cancelable) e.preventDefault();
        }
        if (dialogueOverlay) dialogueOverlay.classList.add('hidden');
        if (btnContinue) {
            btnContinue.removeEventListener('click', handleContinue);
            btnContinue.removeEventListener('touchend', handleContinue);
        }
        window.removeEventListener('keydown', handleSpaceKey);
        callback();
    };

    const handleSpaceKey = (e) => {
        if (e.code === 'Space' || e.code === 'Enter') {
            handleContinue();
        }
    };

    if (btnContinue) {
        btnContinue.addEventListener('click', handleContinue);
        btnContinue.addEventListener('touchend', handleContinue, { passive: false });
    }
    window.addEventListener('keydown', handleSpaceKey);
}

function startMatch() {
    currentRound = 1;
    team1Wins = 0;
    team2Wins = 0;
    updateScoreDots();
    startRound();
}

function startRound() {
    p1TookDamageInRound = false;
    slowMoTimer = 0;
    hitStopTimer = 0;
    ultCinematicTimer = 0;
    ultAttacker = null;
    ultSkillName = '';
    shakeTime = 0;
    countdownTimer = 0;
    isLowHpMusic = false;
    arenaMeteorites = [];
    arenaSakuraPetals = [];
    arenaTimer = 0;
    if (typeof particleSystem !== 'undefined') particleSystem.clear();
    if (roundTransitionTimer1) { clearTimeout(roundTransitionTimer1); roundTransitionTimer1 = null; }
    if (roundTransitionTimer2) { clearTimeout(roundTransitionTimer2); roundTransitionTimer2 = null; }
    if (roundFailsafeTimer) { clearTimeout(roundFailsafeTimer); roundFailsafeTimer = null; }
    for (let k in keys) keys[k] = false;

    setupFighters();
    updateHUD();

    matchTime = 60;
    const mt = document.getElementById('match-timer');
    const rl = document.getElementById('round-label');
    const tt = document.getElementById('training-toolbar');
    if (tt) tt.classList.toggle('hidden', selectedMode !== 'TRAINING');
    if (mt) mt.textContent = (selectedMode === 'TRAINING') ? '∞' : matchTime;

    const stageInfo = getArcadeStageInfo();
    if (selectedMode === 'ARCADE') {
        if (rl) rl.textContent = stageInfo.title;
        triggerArcadeDialogue(arcadeStage, () => {
            runCountdown(stageInfo);
        });
    } else if (selectedMode === 'SURVIVAL') {
        if (rl) rl.textContent = `WAVE ${survivalWave}`;
        runCountdown(stageInfo);
    } else if (selectedMode === 'TRAINING') {
        if (rl) rl.textContent = 'TRAINING DOJO';
        const ao = document.getElementById('announcer-overlay');
        if (ao) ao.classList.add('hidden');
        gameState = 'FIGHT';
        audio.startMusic(false);
    } else {
        if (rl) rl.textContent = `ROUND ${currentRound}`;
        runCountdown(stageInfo);
    }
}

let countdownTimer = 0;
let countdownTitle = 'ROUND 1';

function runCountdown(stageInfo) {
    const announcerOverlay = document.getElementById('announcer-overlay');
    const announcerText = document.getElementById('announcer-text');

    gameState = 'COUNTDOWN';
    countdownTitle = (selectedMode === 'ARCADE') ? stageInfo.title : (selectedMode === 'SURVIVAL') ? `WAVE ${survivalWave}` : `ROUND ${currentRound}`;
    countdownTimer = 108; // 1.8s at 60Hz (ticks cleanly inside fixed-timestep gameLoop)
    if (announcerOverlay) announcerOverlay.classList.remove('hidden');
    if (announcerText) announcerText.textContent = countdownTitle;
    audio.playAnnouncerChime();
}

function startTimer() {
    clearInterval(timerInterval);
    if (selectedMode === 'TRAINING') return;
    timerInterval = setInterval(() => {
        if (gameState === 'FIGHT') {
            matchTime--;
            const mt = document.getElementById('match-timer');
            if (mt) mt.textContent = matchTime;
            if (matchTime <= 0) {
                handleRoundEnd('TIMEOUT');
            }
        }
    }, 1000);
}

let koZoomX = 512;
let koZoomY = 300;

function getColorName(hex) {
    if (!hex) return 'PLAYER';
    const h = hex.toLowerCase();
    if (h === '#00f0ff') return 'CYAN';
    if (h === '#ff0055' || h === '#e60000') return 'RED';
    if (h === '#00ff66') return 'GREEN';
    if (h === '#ffd700') return 'GOLD';
    if (h === '#aa00ff') return 'PURPLE';
    if (h === '#ff6600') return 'ORANGE';
    if (h === '#ff00aa') return 'PINK';
    if (h === '#ffffff') return 'WHITE';
    if (h === '#00f5c4') return 'TEAL';
    return 'FIGHTER';
}

let roundTransitionTimer1 = null;
let roundTransitionTimer2 = null;
let roundFailsafeTimer = null;
let activeRoundWinner = null;
let roundScoreRecorded = false;

function recordRoundScore() {
    if (roundScoreRecorded) return;
    roundScoreRecorded = true;
    try {
        if (activeRoundWinner === 1) {
            team1Wins++;
            if (!p1TookDamageInRound) {
                try {
                    if (typeof CareerManager !== 'undefined' && typeof CareerManager.recordPerfect === 'function') {
                        CareerManager.recordPerfect();
                    }
                } catch (e) {
                    console.warn('Error recording perfect round:', e);
                }
            }
        } else if (activeRoundWinner === 2) {
            team2Wins++;
        }
        updateScoreDots();
    } catch (err) {
        console.error('Error during round score resolution:', err);
    }
}

function proceedToNextRoundOrEnd() {
    if (gameState !== 'ROUND_OVER') return;
    recordRoundScore();

    if (roundTransitionTimer1) { clearTimeout(roundTransitionTimer1); roundTransitionTimer1 = null; }
    if (roundTransitionTimer2) { clearTimeout(roundTransitionTimer2); roundTransitionTimer2 = null; }
    if (roundFailsafeTimer) { clearTimeout(roundFailsafeTimer); roundFailsafeTimer = null; }

    const ao = document.getElementById('announcer-overlay');
    if (ao) ao.classList.add('hidden');

    if (selectedMode === 'ARCADE') {
        if (activeRoundWinner === 1) {
            if (arcadeStage < 5) {
                arcadeStage++;
                startMatch();
            } else {
                handleMatchEnd(1);
            }
        } else {
            handleMatchEnd(2);
        }
    } else if (selectedMode === 'SURVIVAL') {
        if (activeRoundWinner === 1) {
            const p1 = fighters.find(f => f.id === 'p1');
            if (p1) {
                survivalCarryHP = Math.min(p1.maxHealth, p1.health + Math.round(p1.maxHealth * 0.35));
            }
            survivalWave++;
            startRound();
        } else {
            handleMatchEnd(2);
        }
    } else {
        if (team1Wins >= 2 || team2Wins >= 2) {
            handleMatchEnd(team1Wins >= 2 ? 1 : 2);
        } else {
            currentRound++;
            startRound();
        }
    }
}

function setupRoundSkipListeners() {
    const handleRoundSkip = (e) => {
        if (gameState === 'ROUND_OVER') {
            if (e && e.cancelable) e.preventDefault();
            proceedToNextRoundOrEnd();
        }
    };

    const announcerOverlayEl = document.getElementById('announcer-overlay');
    if (announcerOverlayEl) {
        announcerOverlayEl.addEventListener('click', handleRoundSkip);
        announcerOverlayEl.addEventListener('touchend', handleRoundSkip, { passive: false });
    }

    const canvasEl = document.getElementById('gameCanvas');
    if (canvasEl) {
        canvasEl.addEventListener('click', handleRoundSkip);
        canvasEl.addEventListener('touchend', handleRoundSkip, { passive: false });
    }

    const canvasContainerEl = document.getElementById('canvas-container');
    if (canvasContainerEl) {
        canvasContainerEl.addEventListener('click', handleRoundSkip);
    }
}
setupRoundSkipListeners();

function handleRoundEnd(reason, defender = null) {
    if (gameState === 'ROUND_OVER' || gameState === 'MATCH_OVER') return;
    clearInterval(timerInterval);
    gameState = 'ROUND_OVER';
    roundScoreRecorded = false;

    if (roundTransitionTimer1) { clearTimeout(roundTransitionTimer1); roundTransitionTimer1 = null; }
    if (roundTransitionTimer2) { clearTimeout(roundTransitionTimer2); roundTransitionTimer2 = null; }
    if (roundFailsafeTimer) { clearTimeout(roundFailsafeTimer); roundFailsafeTimer = null; }

    if (reason === 'KO') {
        slowMoTimer = 60; // 1.0 Second of dramatic slow-motion KO time dilation
        if (defender && typeof defender.x === 'number') {
            koZoomX = defender.x + defender.width / 2;
            koZoomY = defender.y + 30;
        } else {
            koZoomX = 512;
            koZoomY = 300;
        }
        triggerCameraShake(20, 16);
        audio.playHeavyHit();
    } else {
        slowMoTimer = 0;
    }

    const announcerOverlay = document.getElementById('announcer-overlay');
    const announcerText = document.getElementById('announcer-text');
    if (announcerOverlay) announcerOverlay.classList.remove('hidden');

    const team1HealthTotal = fighters.filter(f => f.team === 1).reduce((sum, f) => sum + f.health, 0);
    const team2HealthTotal = fighters.filter(f => f.team === 2).reduce((sum, f) => sum + f.health, 0);

    let roundWinnerTeam = null;
    if (team1HealthTotal > team2HealthTotal) roundWinnerTeam = 1;
    else if (team2HealthTotal > team1HealthTotal) roundWinnerTeam = 2;
    activeRoundWinner = roundWinnerTeam;

    if (announcerText) announcerText.textContent = (reason === 'KO') ? 'K.O.!' : 'TIME OVER!';

    const p1ColorName = getColorName(p1Color);
    const p2ColorName = getColorName(p2Color);

    // After 850ms, update the announcer text to show the winner and record score
    roundTransitionTimer1 = setTimeout(() => {
        recordRoundScore();
        if (announcerText) {
            if (activeRoundWinner === 1) {
                announcerText.textContent = (selectedMode === 'ARCADE') ? 'STAGE CLEARED!' : (selectedMode === 'SURVIVAL') ? `WAVE ${survivalWave} CLEARED! (+35% HP)` : `${p1ColorName} FIGHTER WINS!`;
            } else if (activeRoundWinner === 2) {
                announcerText.textContent = (selectedMode === 'ARCADE' || selectedMode === 'SURVIVAL') ? 'DEFEATED!' : `${p2ColorName} FIGHTER WINS!`;
            } else {
                announcerText.textContent = 'DRAW!';
            }
        }

        // After another 1100ms, proceed automatically
        roundTransitionTimer2 = setTimeout(() => {
            proceedToNextRoundOrEnd();
        }, 1100);
    }, 850);

    // Hard failsafe: guarantee next round/match progression after 3.2 seconds under all circumstances
    roundFailsafeTimer = setTimeout(() => {
        if (gameState === 'ROUND_OVER') {
            console.warn('Round progression failsafe timer activated');
            proceedToNextRoundOrEnd();
        }
    }, 3200);
}

function handleMatchEnd(winningTeam) {
    gameState = 'MATCH_OVER';
    const ao = document.getElementById('announcer-overlay');
    if (ao) ao.classList.add('hidden');
    const gameOverOverlay = document.getElementById('gameover-overlay');
    const winnerTitle = document.getElementById('winner-title');

    const stageInfo = getArcadeStageInfo();
    const p1ColorName = getColorName(p1Color);
    const p2ColorName = getColorName(p2Color);

    if (winnerTitle) {
        if (selectedMode === 'ARCADE') {
            if (winningTeam === 1) {
                winnerTitle.textContent = '🏆 STORY ARCADE CHAMPION! YOU DEFEATED SHADOW OVERLORD!';
                winnerTitle.style.color = '#ffd700';
                winnerTitle.style.textShadow = '0 0 20px #ffd700';
            } else {
                winnerTitle.textContent = `DEFEATED ON ${stageInfo.title}`;
                winnerTitle.style.color = '#ff0055';
                winnerTitle.style.textShadow = '0 0 15px #ff0055';
            }
        } else if (selectedMode === 'SURVIVAL') {
            winnerTitle.textContent = `♾️ SURVIVED TO WAVE ${survivalWave}!`;
            winnerTitle.style.color = '#ffd700';
            winnerTitle.style.textShadow = '0 0 18px #ffd700';
        } else {
            const winColorName = (winningTeam === 1) ? p1ColorName : p2ColorName;
            const winColorHex = (winningTeam === 1) ? p1Color : p2Color;
            winnerTitle.textContent = `${winColorName} FIGHTER WINS MATCH!`;
            winnerTitle.style.color = winColorHex;
            winnerTitle.style.textShadow = `0 0 15px ${winColorHex}`;
        }
    }

    const sr = document.getElementById('stat-rounds');
    if (sr) sr.textContent = (selectedMode === 'ARCADE') ? `Stage ${arcadeStage} / 5` : (selectedMode === 'SURVIVAL') ? `Wave ${survivalWave}` : `${team1Wins} - ${team2Wins}`;
    if (gameOverOverlay) gameOverOverlay.classList.remove('hidden');

    if (selectedMode === 'SURVIVAL') {
        CareerManager.recordSurvivalWave(survivalWave);
    }
    const isOverlordBeaten = (selectedMode === 'ARCADE' && winningTeam === 1 && arcadeStage >= 5);
    CareerManager.recordMatchResult(winningTeam === 1, isOverlordBeaten, p1TookDamageInRound);
}

// 🏟️ INTERACTIVE 2D STAGE ARENA & HAZARDS ENGINE
let arenaMeteorites = [];
let arenaSakuraPetals = [];
let arenaTimer = 0;

function getArenaPlatforms(arena) {
    if (arena === 'TEMPLE') {
        return [
            { x: 165, y: 335, w: 185 },
            { x: 674, y: 335, w: 185 },
            { x: 420, y: 245, w: 184 }
        ];
    }
    if (arena === 'CYBER') {
        return [
            { x: 140, y: 330, w: 200 },
            { x: 684, y: 330, w: 200 }
        ];
    }
    if (arena === 'VOID') {
        return [
            { x: 130, y: 340, w: 170 },
            { x: 427, y: 270, w: 170 },
            { x: 724, y: 340, w: 170 }
        ];
    }
    return [];
}

function updateArenaHazards() {
    arenaTimer++;

    if (selectedArena === 'VOLCANO') {
        if (arenaTimer % 280 === 0 && gameState === 'FIGHT') {
            const mx = 120 + Math.random() * 784;
            arenaMeteorites.push({ x: mx, y: -40, vx: (Math.random() - 0.5) * 3, vy: 7 + Math.random() * 4, radius: 18 });
        }

        for (let i = arenaMeteorites.length - 1; i >= 0; i--) {
            const m = arenaMeteorites[i];
            m.x += m.vx;
            m.y += m.vy;

            if (m.y >= groundY - 10) {
                particleSystem.addShockwave(m.x, groundY, '#ff3300', 140);
                particleSystem.createHitSparks(m.x, groundY, '#ff5500');
                triggerCameraShake(12, 10);

                fighters.forEach(f => {
                    if (f && f.health > 0 && Math.abs(f.x + f.width / 2 - m.x) < 70) {
                        f.takeDamage(15, 12, f.x > m.x ? 1 : -1);
                        particleSystem.addDamageText(f.x, f.y - 20, 'METEOR STRIKE!', '#ff3300');
                    }
                });

                arenaMeteorites.splice(i, 1);
            }
        }
    } else if (selectedArena === 'CYBER') {
        if (gameState === 'FIGHT') {
            for (let xPos of [40, 984]) {
                fighters.forEach(f => {
                    if (f && f.health > 0 && Math.abs(f.x + f.width / 2 - xPos) < 25) {
                        const knockDir = (xPos < 500) ? 1 : -1;
                        f.takeDamage(10, 14, knockDir);
                        particleSystem.createHitSparks(f.x + f.width / 2, f.y + 30, '#00f0ff');
                        particleSystem.addShockwave(f.x + f.width / 2, f.y + 30, '#00f0ff', 90);
                        particleSystem.addDamageText(f.x, f.y - 20, 'ELECTRIC SHOCK!', '#00f0ff');
                    }
                });
            }
        }
    } else if (selectedArena === 'VOID') {
        if (arenaTimer % 320 === 0 && gameState === 'FIGHT') {
            const vx = 180 + Math.random() * 664;
            particleSystem.addShockwave(vx, groundY, '#a855f7', 150);
            particleSystem.createShadowSmoke(vx, groundY - 25);
            triggerCameraShake(10, 8);
            fighters.forEach(f => {
                if (f && f.health > 0 && Math.abs(f.x + f.width / 2 - vx) < 65 && f.y + f.height >= groundY - 25) {
                    f.takeDamage(12, 11, f.x > vx ? 1 : -1);
                    particleSystem.addDamageText(f.x, f.y - 20, 'VOID STRIKE!', '#a855f7');
                }
            });
        }
    } else {
        if (arenaTimer % 15 === 0 && arenaSakuraPetals.length < 35) {
            arenaSakuraPetals.push({ x: Math.random() * canvas.width, y: -10, vx: 1 + Math.random() * 2, vy: 1 + Math.random() * 1.5 });
        }
        for (let i = arenaSakuraPetals.length - 1; i >= 0; i--) {
            const p = arenaSakuraPetals[i];
            p.x += p.vx;
            p.y += p.vy;
            if (p.y > canvas.height || p.x > canvas.width) arenaSakuraPetals.splice(i, 1);
        }
    }
}

function drawArenaPlatforms(ctx, arena) {
    const platforms = getArenaPlatforms(arena);
    if (!platforms.length) return;
    ctx.save();
    for (let p of platforms) {
        if (arena === 'CYBER') {
            ctx.fillStyle = '#111a38';
            ctx.fillRect(p.x, p.y, p.w, 10);
            ctx.strokeStyle = '#00f0ff';
            ctx.shadowColor = '#00f0ff';
            ctx.shadowBlur = 12;
        } else if (arena === 'VOID') {
            ctx.fillStyle = '#1f0b2e';
            ctx.fillRect(p.x, p.y, p.w, 10);
            ctx.strokeStyle = '#a855f7';
            ctx.shadowColor = '#a855f7';
            ctx.shadowBlur = 14;
        } else {
            ctx.fillStyle = '#334155';
            ctx.fillRect(p.x, p.y, p.w, 10);
            ctx.strokeStyle = '#f59e0b';
            ctx.shadowColor = '#f59e0b';
            ctx.shadowBlur = 10;
        }
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + p.w, p.y);
        ctx.stroke();
    }
    ctx.restore();
}

function draw2DArena(ctx) {
    if (!ctx) return;

    if (selectedArena === 'VOLCANO') {
        // 🌋 VOLCANIC MAGMA PIT ARENA
        ctx.fillStyle = '#0f0303';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Volcanic Sky Glow
        const bgGrad = ctx.createLinearGradient(0, 0, 0, groundY);
        bgGrad.addColorStop(0, '#1c0505');
        bgGrad.addColorStop(1, '#470b04');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, canvas.width, groundY);

        // Pulsing Lava Ground Base
        ctx.fillStyle = '#170c0c';
        ctx.fillRect(0, groundY, canvas.width, canvas.height - groundY);

        // Magma Edge Sea
        ctx.fillStyle = '#ff3300';
        ctx.shadowColor = '#ff2200';
        ctx.shadowBlur = 20;
        ctx.fillRect(0, groundY + 10, 90, canvas.height - groundY - 10);
        ctx.fillRect(934, groundY + 10, 90, canvas.height - groundY - 10);

        // Glowing Center Runic Compass Circle
        ctx.strokeStyle = '#ff4400';
        ctx.shadowColor = '#ff3300';
        ctx.shadowBlur = 20;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(512, groundY, 180, 25, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Draw Meteorites
        for (let i = 0; i < arenaMeteorites.length; i++) {
            const m = arenaMeteorites[i];
            ctx.save();
            ctx.fillStyle = '#ff3300';
            ctx.shadowColor = '#ff3300';
            ctx.shadowBlur = 25;
            ctx.beginPath();
            ctx.arc(m.x, m.y, m.radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

    } else if (selectedArena === 'CYBER') {
        // 🌆 CYBERPUNK NEON ROOFTOP ARENA
        ctx.fillStyle = '#030511';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Cyber Skyline Skyscrapers
        ctx.fillStyle = '#091026';
        for (let i = 0; i < 18; i++) {
            const bx = i * 60;
            const bh = 140 + Math.sin(i * 2.5) * 80;
            ctx.fillRect(bx, groundY - bh, 48, bh);
        }

        // Neon Grid Floor
        ctx.fillStyle = '#0a1024';
        ctx.fillRect(0, groundY, canvas.width, canvas.height - groundY);

        ctx.strokeStyle = '#00f0ff';
        ctx.shadowColor = '#00f0ff';
        ctx.shadowBlur = 15;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, groundY);
        ctx.lineTo(canvas.width, groundY);
        ctx.stroke();

        drawArenaPlatforms(ctx, 'CYBER');

        // Electric Barrier Fences (Left & Right Perimeter Shock Hazards)
        for (let xPos of [40, 984]) {
            ctx.strokeStyle = (Math.floor(arenaTimer / 4) % 2 === 0) ? '#00f0ff' : '#ff00aa';
            ctx.shadowColor = '#00f0ff';
            ctx.shadowBlur = 25;
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(xPos, 120);
            ctx.lineTo(xPos, groundY);
            ctx.stroke();
        }

    } else if (selectedArena === 'VOID') {
        // 🌑 VOID CITADEL ARENA
        const voidGrad = ctx.createLinearGradient(0, 0, 0, groundY);
        voidGrad.addColorStop(0, '#070212');
        voidGrad.addColorStop(1, '#1e0636');
        ctx.fillStyle = voidGrad;
        ctx.fillRect(0, 0, canvas.width, groundY);

        // Distant Monolith Pillars
        ctx.fillStyle = '#120424';
        for (let px of [90, 260, 720, 890]) {
            ctx.fillRect(px, 110, 44, groundY - 110);
        }

        // Floating Crimson Void Moon
        ctx.save();
        ctx.fillStyle = 'rgba(255, 0, 85, 0.22)';
        ctx.shadowColor = '#ff0055';
        ctx.shadowBlur = 40;
        ctx.beginPath();
        ctx.arc(512, 130, 58, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Obsidian Ground
        ctx.fillStyle = '#0c051a';
        ctx.fillRect(0, groundY, canvas.width, canvas.height - groundY);

        ctx.strokeStyle = '#a855f7';
        ctx.shadowColor = '#a855f7';
        ctx.shadowBlur = 18;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, groundY);
        ctx.lineTo(canvas.width, groundY);
        ctx.stroke();

        drawArenaPlatforms(ctx, 'VOID');

    } else {
        // ⛩️ CELESTIAL SKY DOJO ARENA
        const skyGrad = ctx.createLinearGradient(0, 0, 0, groundY);
        skyGrad.addColorStop(0, '#74abdd');
        skyGrad.addColorStop(1, '#e6f2fc');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // White Marble Floor Base
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(0, groundY, canvas.width, canvas.height - groundY);

        ctx.strokeStyle = '#f59e0b';
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 15;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(0, groundY);
        ctx.lineTo(canvas.width, groundY);
        ctx.stroke();

        drawArenaPlatforms(ctx, 'TEMPLE');

        ctx.fillStyle = '#fda4af';
        for (let i = 0; i < arenaSakuraPetals.length; i++) {
            const p = arenaSakuraPetals[i];
            ctx.beginPath();
            ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}

function checkCombatCollisions() {
    if (gameState !== 'FIGHT') return;

    resolveCharacterOverlaps();

    fighters.forEach(attacker => {
        if (!attacker || attacker.health <= 0) return;
        const hb = attacker.getHitbox();
        if (hb) {
            fighters.forEach(defender => {
                if (defender && defender.team !== attacker.team && defender.health > 0) {
                    if (hb.x < defender.x + defender.width &&
                        hb.x + hb.width > defender.x &&
                        hb.y < defender.y + defender.height &&
                        hb.y + hb.height > defender.y) {

                        const wasParried = (defender.isBlocking && defender.parryWindowTimer > 0);
                        defender.takeDamage(hb.damage, hb.knockback, attacker.facing, attacker, hb.launchY || -3);
                        attacker.hasHitOpponent = true;

                        if (!wasParried) {
                            // HIT-STOP MICRO-FREEZE
                            hitStopTimer = (hb.damage >= 25) ? 4 : 2;

                            // COMBO COUNTER TRACKING
                            attacker.comboHits = (attacker.comboHits || 0) + 1;
                            attacker.comboDamage = (attacker.comboDamage || 0) + hb.damage;
                            attacker.comboTimer = 75;

                            if (attacker.id === 'p1' && selectedMode !== 'TRAINING') {
                                CareerManager.recordCombo(attacker.comboHits);
                            }

                            let comboText = `${attacker.comboHits} HITS!`;
                            if (attacker.comboHits === 3) comboText = "3 HITS - RAGE COMBO!";
                            else if (attacker.comboHits === 5) comboText = "5 HITS - UNSTOPPABLE!";
                            else if (attacker.comboHits === 8) comboText = "8 HITS - SUPER CANCEL!";
                            else if (attacker.comboHits >= 10) comboText = `${attacker.comboHits} HITS - GODLIKE!`;

                            particleSystem.addDamageText(attacker.x, attacker.y - 40, comboText, attacker.color);

                            const meterGain = (attacker.attackType === 'light') ? 25 : 35;
                            attacker.specialMeter = Math.min(100, attacker.specialMeter + meterGain);
                        }

                        if (selectedMode !== 'TRAINING') {
                            const teamRemaining = fighters.filter(f => f.team === defender.team && f.health > 0);
                            if (teamRemaining.length === 0) {
                                handleRoundEnd('KO', defender);
                            }
                        }
                    }
                }
            });
        }
    });

    particleSystem.projectiles.forEach(proj => {
        if (!proj || !proj.active || !proj.owner) return;
        fighters.forEach(defender => {
            if (defender && defender.team !== proj.owner.team && defender.health > 0) {
                const dist = Math.hypot(defender.x + defender.width / 2 - proj.x, defender.y + 30 - proj.y);
                if (dist < proj.radius + 20) {
                    const wasParried = (defender.isBlocking && defender.parryWindowTimer > 0);
                    defender.takeDamage(proj.damage, 18, proj.vx > 0 ? 1 : -1);
                    particleSystem.createHitSparks(proj.x, proj.y, proj.color);
                    particleSystem.addShockwave(proj.x, proj.y, proj.color, 120);
                    proj.active = false;

                    if (!wasParried) {
                        hitStopTimer = 2;
                        proj.owner.comboHits = (proj.owner.comboHits || 0) + 1;
                        proj.owner.comboDamage = (proj.owner.comboDamage || 0) + proj.damage;
                        proj.owner.comboTimer = 75;
                        if (proj.owner.id === 'p1' && selectedMode !== 'TRAINING') {
                            CareerManager.recordCombo(proj.owner.comboHits);
                        }
                    }

                    if (selectedMode !== 'TRAINING') {
                        const teamRemaining = fighters.filter(f => f.team === defender.team && f.health > 0);
                        if (teamRemaining.length === 0) {
                            handleRoundEnd('KO', defender);
                        }
                    }
                }
            }
        });
    });
}

function updateHUD() {
    const p1 = fighters.find(f => f.id === 'p1');
    const p2 = fighters.find(f => f.id === 'p2');
    const p3 = fighters.find(f => f.id === 'p3');
    const p4 = fighters.find(f => f.id === 'p4');

    if (p1) {
        const p1h = document.getElementById('p1-health');
        const p1g = document.getElementById('p1-health-ghost');
        const p1s = document.getElementById('p1-special');
        const pct = Math.max(0, (p1.health / p1.maxHealth) * 100);
        if (p1h) p1h.style.width = `${pct}%`;
        if (p1g) p1g.style.width = `${pct}%`;
        if (p1s) p1s.style.width = `${p1.specialMeter}%`;
    }
    if (p2) {
        const p2h = document.getElementById('p2-health');
        const p2g = document.getElementById('p2-health-ghost');
        const p2s = document.getElementById('p2-special');
        const pct = Math.max(0, (p2.health / p2.maxHealth) * 100);
        if (p2h) p2h.style.width = `${pct}%`;
        if (p2g) p2g.style.width = `${pct}%`;
        if (p2s) p2s.style.width = `${p2.specialMeter}%`;
    }
    if (p3) {
        const p3h = document.getElementById('p3-health');
        const p3g = document.getElementById('p3-health-ghost');
        const p3s = document.getElementById('p3-special');
        const pct = Math.max(0, (p3.health / p3.maxHealth) * 100);
        if (p3h) p3h.style.width = `${pct}%`;
        if (p3g) p3g.style.width = `${pct}%`;
        if (p3s) p3s.style.width = `${p3.specialMeter}%`;
    }
    if (p4) {
        const p4h = document.getElementById('p4-health');
        const p4g = document.getElementById('p4-health-ghost');
        const p4s = document.getElementById('p4-special');
        const pct = Math.max(0, (p4.health / p4.maxHealth) * 100);
        if (p4h) p4h.style.width = `${pct}%`;
        if (p4g) p4g.style.width = `${pct}%`;
        if (p4s) p4s.style.width = `${p4.specialMeter}%`;
    }
}

const FIXED_STEP_MS = 1000 / 60;
let lastFrameTime = 0;
let physicsAccumulator = 0;
let isLowHpMusic = false;

function stepSimulation() {
    if (gameState === 'PAUSED') return;

    if (shakeTime > 0) shakeTime--;

    if (gameState === 'COUNTDOWN') {
        countdownTimer--;
        const announcerOverlay = document.getElementById('announcer-overlay');
        const announcerText = document.getElementById('announcer-text');
        if (announcerText) {
            if (countdownTimer <= 30) announcerText.textContent = 'FIGHT!';
            else if (countdownTimer <= 66) announcerText.textContent = 'READY...';
            else announcerText.textContent = countdownTitle;
        }
        fighters.forEach(f => {
            f.vx = 0;
            f.vy = 0;
            f.isAttacking = false;
            f.isBlocking = false;
            f.isSliding = false;
            f.y = groundY - f.height;
            const opp = fighters.find(o => o.team !== f.team);
            if (opp) f.facing = (opp.x >= f.x) ? 1 : -1;
        });
        if (countdownTimer <= 0) {
            if (announcerOverlay) announcerOverlay.classList.add('hidden');
            gameState = 'FIGHT';
            audio.startMusic(false);
            startTimer();
        }
        return;
    }

    updateArenaHazards();

    let isPhysicsStep = true;
    if (hitStopTimer > 0) {
        hitStopTimer--;
        isPhysicsStep = false;
    } else if (ultCinematicTimer > 0) {
        ultCinematicTimer--;
        isPhysicsStep = false;
    } else if (slowMoTimer > 0) {
        slowMoTimer--;
        isPhysicsStep = (slowMoTimer % 3 === 0);
    }

    if ((gameState === 'FIGHT' || gameState === 'ROUND_OVER') && isPhysicsStep) {
        fighters.forEach(f => {
            const opponents = fighters.filter(o => o.team !== f.team);
            const allies = fighters.filter(a => a.team === f.team && a.id !== f.id);
            f.update(opponents, allies, keys, selectedDifficulty, selectedMode, groundY);
        });
        checkCombatCollisions();

        if (gameState === 'FIGHT' && !isLowHpMusic && fighters.some(f => f && f.health > 0 && f.health <= f.maxHealth * 0.30)) {
            isLowHpMusic = true;
            audio.startMusic(true);
        }
    }

    if (isPhysicsStep) {
        particleSystem.updateParticles();
    }
}

function drawHitboxOverlay(ctx) {
    if (!showHitboxes || selectedMode !== 'TRAINING') return;
    ctx.save();
    fighters.forEach(f => {
        if (!f || f.health <= 0) return;
        // Hurtbox
        ctx.strokeStyle = '#00ff66';
        ctx.lineWidth = 2;
        ctx.strokeRect(f.x, f.y, f.width, f.height);

        // Active Attack Hitbox
        const hb = f.getHitbox();
        if (hb) {
            ctx.fillStyle = 'rgba(255, 0, 85, 0.28)';
            ctx.strokeStyle = '#ff0055';
            ctx.fillRect(hb.x, hb.y, hb.width, hb.height);
            ctx.strokeRect(hb.x, hb.y, hb.width, hb.height);
        }
    });
    particleSystem.projectiles.forEach(proj => {
        if (!proj || !proj.active) return;
        ctx.strokeStyle = '#ffd700';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(proj.x, proj.y, proj.radius + 20, 0, Math.PI * 2);
        ctx.stroke();
    });
    ctx.restore();
}

function gameLoop(timestamp = 0) {
    if (!ctx) return;
    pollGamepads();

    if (!lastFrameTime) lastFrameTime = timestamp;
    const frameDelta = Math.min(100, Math.max(0, timestamp - lastFrameTime));
    lastFrameTime = timestamp;
    physicsAccumulator += frameDelta;

    let steps = 0;
    while (physicsAccumulator >= FIXED_STEP_MS && steps < 4) {
        stepSimulation();
        physicsAccumulator -= FIXED_STEP_MS;
        steps++;
    }
    if (steps >= 4) physicsAccumulator = 0;

    ctx.save();

    if (ultCinematicTimer > 0) {
        const zoom = 1.35;
        const focusX = (ultAttacker && typeof ultAttacker.x === 'number') ? ultAttacker.x + ultAttacker.width / 2 : canvas.width / 2;
        const focusY = (ultAttacker && typeof ultAttacker.y === 'number') ? ultAttacker.y + 30 : 300;
        ctx.translate(focusX, focusY);
        ctx.scale(zoom, zoom);
        ctx.translate(-focusX, -focusY);
    } else if (slowMoTimer > 0) {
        const zoom = 1.35;
        const focusX = (typeof koZoomX === 'number' && !isNaN(koZoomX)) ? koZoomX : canvas.width / 2;
        const focusY = (typeof koZoomY === 'number' && !isNaN(koZoomY)) ? koZoomY : 300;
        ctx.translate(focusX, focusY);
        ctx.scale(zoom, zoom);
        ctx.translate(-focusX, -focusY);
    }

    if (shakeTime > 0 && gameState !== 'PAUSED') {
        const dx = (Math.random() - 0.5) * shakeIntensity;
        const dy = (Math.random() - 0.5) * shakeIntensity;
        ctx.translate(dx, dy);
    }

    draw2DArena(ctx);
    particleSystem.drawAll(ctx);
    fighters.forEach(f => f.draw(ctx));
    drawHitboxOverlay(ctx);

    if (ultCinematicTimer > 0 && ultAttacker) {
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, canvas.width, 35);
        ctx.fillRect(0, canvas.height - 35, canvas.width, 35);

        ctx.font = '900 18px "Orbitron", sans-serif';
        ctx.fillStyle = '#ffd700';
        ctx.shadowColor = '#ffd700';
        ctx.shadowBlur = 15;
        ctx.textAlign = 'center';
        ctx.fillText(`⚡ ${ultAttacker.fighterClass}: ${ultSkillName}`, canvas.width / 2, 24);
    }

    ctx.restore();
    updateHUD();
    requestAnimationFrame(gameLoop);
}

loadSavedPreferences();
gameLoop();
