// PLAKORO 音效引擎：8 種元素攻擊 MP3 ＋ boost.mp3（攻防強化）＋ recover.mp3（補血回復）＋ 介面／計時／護盾 Web Audio 音效
window.PLAKORO_AUDIO = (function () {
  let ctx = null;
  let muted = false;
  let bgmMuted = false;
  let activePreviewAudio = null;
  let activeVictoryAudio = null;
  let battleBgmAudio = null;

  const SFX_FILES = {
    火: 'assets/sfx/fire.mp3',
    水: 'assets/sfx/water.mp3',
    雷: 'assets/sfx/electric.mp3',
    草: 'assets/sfx/grass.mp3',
    無色: 'assets/sfx/normal.mp3',
    鋼: 'assets/sfx/steel.mp3',
    超: 'assets/sfx/psychic.mp3',
    惡: 'assets/sfx/dark.mp3',
    格鬥: 'assets/sfx/normal.mp3',
    龍: 'assets/sfx/fire.mp3',
    boost: 'assets/sfx/boost.mp3',
    recover: 'assets/sfx/recover.mp3',
    victory: 'assets/sfx/victory.mp3',
    battleBgm: 'assets/sfx/battle_bgm.mp3?v=38'
  };

  // 預載入所有 MP3 檔案（減少首次點擊延遲）
  const preloaded = {};
  Object.keys(SFX_FILES).forEach((key) => {
    try {
      const a = new Audio(SFX_FILES[key]);
      a.preload = 'auto';
      preloaded[key] = a;
    } catch (err) {
      // 忽略無 DOM 環境（如 Node 測試）
    }
  });

  function playSfxFile(key, opts) {
    if (muted) return false;
    const src = SFX_FILES[key];
    if (!src || typeof Audio === 'undefined') return false;

    const isPreview = opts && opts.preview;
    if (isPreview && activePreviewAudio) {
      try {
        activePreviewAudio.pause();
        activePreviewAudio.currentTime = 0;
      } catch (_) {}
      activePreviewAudio = null;
    }

    try {
      const base = preloaded[key];
      const audio = base ? base.cloneNode(true) : new Audio(src);
      audio.volume = (opts && opts.volume) || 0.8;
      if (isPreview) activePreviewAudio = audio;
      const p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {});
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  function ensureCtx() {
    if (muted) return null;
    if (!ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration, type, volume, delay, endFreq) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + (delay || 0);
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(Math.max(40, freq), now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume || 0.14, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  function playElementAttack(moveType, tier, opts) {
    const key = SFX_FILES[moveType] ? moveType : '無色';
    const ok = playSfxFile(key, opts);
    if (!ok) {
      playTone(320, 0.16, 'triangle', 0.16, 0, 140);
    }
  }

  function playBoost(opts) {
    const ok = playSfxFile('boost', opts);
    if (!ok) {
      playTone(440, 0.18, 'triangle', 0.15, 0, 660);
    }
  }

  function playRecover(opts) {
    const ok = playSfxFile('recover', opts);
    if (!ok) {
      playTone(523.25, 0.18, 'sine', 0.14, 0, 783.99);
    }
  }

  function playDefenseShield(defenseResult) {
    if (defenseResult === 'independent') {
      playTone(523.25, 0.20, 'triangle', 0.18, 0, 659.25);
      playTone(783.99, 0.24, 'sine', 0.18, 0.06, 1046.5);
      playTone(1318.5, 0.30, 'sine', 0.14, 0.12, 1567.98);
    } else {
      playTone(392, 0.18, 'sine', 0.16, 0, 493.88);
      playTone(523.25, 0.22, 'triangle', 0.15, 0.08, 659.25);
    }
  }

  function stopVictory() {
    if (activeVictoryAudio) {
      try {
        activeVictoryAudio.pause();
        activeVictoryAudio.currentTime = 0;
      } catch (_) {}
      activeVictoryAudio = null;
    }
  }

  function stopPreview() {
    if (activePreviewAudio) {
      try {
        activePreviewAudio.pause();
        activePreviewAudio.currentTime = 0;
      } catch (_) {}
      activePreviewAudio = null;
    }
  }

  function startBattleBgm() {
    if (muted || bgmMuted || typeof Audio === 'undefined') return;
    stopVictory();
    if (!battleBgmAudio) {
      battleBgmAudio = new Audio(SFX_FILES.battleBgm);
      battleBgmAudio.loop = true;
      battleBgmAudio.preload = 'auto';
    }
    battleBgmAudio.volume = 0.26;
    if (battleBgmAudio.paused) {
      const p = battleBgmAudio.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    }
  }

  function stopBattleBgm() {
    if (battleBgmAudio) {
      try {
        battleBgmAudio.pause();
        battleBgmAudio.currentTime = 0;
      } catch (_) {}
    }
  }

  function playVictory(opts) {
    stopBattleBgm();
    stopVictory();
    stopPreview();
    if (muted || typeof Audio === 'undefined') return;
    try {
      const base = preloaded.victory;
      const audio = base ? base.cloneNode(true) : new Audio(SFX_FILES.victory);
      audio.volume = (opts && opts.volume) || 0.72;
      activeVictoryAudio = audio;
      const p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {});
      }
    } catch (_) {
      const melody = [523.25, 587.33, 659.25, 783.99, 1046.5];
      melody.forEach((n, i) => playTone(n, 0.25, 'triangle', 0.15, i * 0.11));
    }
  }

  return {
    SFX_FILES,
    isMuted: () => muted,
    isBgmMuted: () => bgmMuted,
    toggleMute: () => {
      muted = !muted;
      if (muted) {
        stopPreview();
        stopVictory();
        stopBattleBgm();
      }
      return muted;
    },
    toggleBgm: (shouldResumeIfBattle) => {
      bgmMuted = !bgmMuted;
      if (bgmMuted) {
        stopBattleBgm();
      } else if (shouldResumeIfBattle) {
        startBattleBgm();
      }
      return bgmMuted;
    },
    startBattleBgm,
    stopBattleBgm,
    stopVictory,
    stopPreview,
    click: () => playTone(520, 0.08, 'sine', 0.10),
    tick: () => playTone(660, 0.06, 'triangle', 0.09),
    timerDone: () => {
      playTone(523.25, 0.15, 'sine', 0.14, 0);
      playTone(659.25, 0.15, 'sine', 0.14, 0.12);
      playTone(783.99, 0.24, 'sine', 0.16, 0.24);
    },
    hit: () => playSfxFile('無色'),
    elementAttack: playElementAttack,
    defenseShield: playDefenseShield,
    boost: playBoost,
    buff: playBoost,
    recover: playRecover,
    heal: playRecover,
    perfectEnergy: () => {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => playTone(n, 0.18, 'triangle', 0.11, i * 0.06));
    },
    bonusSparkle: () => {
      const notes = [783.99, 987.77, 1174.66, 1567.98];
      notes.forEach((n, i) => playTone(n, 0.16, 'sine', 0.10, i * 0.05));
    },
    shield: () => playDefenseShield('independent'),
    miss: () => {
      playTone(310, 0.16, 'sine', 0.11, 0, 260);
      playTone(250, 0.20, 'sine', 0.10, 0.12, 180);
    },
    victory: playVictory
  };
})();
