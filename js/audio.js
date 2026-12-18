// PLAKORO 音效引擎（含 iOS / iPadOS Safari 首次觸控自動解鎖機制）
window.PLAKORO_AUDIO = (function () {
  let ctx = null;
  let muted = false;
  let bgmMuted = false;
  let iosUnlocked = false;

  // 專為 iOS Safari 設計的 3 條可解鎖獨立音軌（避免 setTimeout 內 cloneNode 被 Safari 靜音封鎖）
  let sfxChannel = null;
  let battleBgmAudio = null;
  let victoryAudio = null;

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

  function makeAudioEl(src, loop) {
    if (typeof Audio === 'undefined') return null;
    const a = new Audio();
    a.preload = 'auto';
    a.playsInline = true;
    a.setAttribute('playsinline', '');
    if (loop) a.loop = true;
    if (src) a.src = src;
    return a;
  }

  // 預先建立 3 條主要音軌
  if (typeof Audio !== 'undefined') {
    sfxChannel = makeAudioEl(SFX_FILES['無色'], false);
    battleBgmAudio = makeAudioEl(SFX_FILES.battleBgm, true);
    victoryAudio = makeAudioEl(SFX_FILES.victory, false);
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

  // iOS / iPadOS Safari 首次手勢解鎖（無聲解鎖 Web Audio + 3 條 HTMLAudio 音軌）
  function unlockForIOS() {
    if (iosUnlocked) return;
    iosUnlocked = true;
    try {
      const c = ensureCtx();
      if (c) {
        const buf = c.createBuffer(1, 1, 22050);
        const src = c.createBufferSource();
        src.buffer = buf;
        src.connect(c.destination);
        src.start(0);
      }
    } catch (_) {}

    [sfxChannel, battleBgmAudio, victoryAudio].forEach((el) => {
      if (!el) return;
      try {
        const prevMuted = el.muted;
        el.muted = true;
        const p = el.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            el.pause();
            el.currentTime = 0;
            el.muted = prevMuted;
          }).catch(() => {
            el.muted = prevMuted;
          });
        } else {
          el.pause();
          el.currentTime = 0;
          el.muted = prevMuted;
        }
      } catch (_) {}
    });
  }

  if (typeof document !== 'undefined') {
    const onceUnlock = () => {
      unlockForIOS();
      document.removeEventListener('touchstart', onceUnlock);
      document.removeEventListener('pointerdown', onceUnlock);
      document.removeEventListener('click', onceUnlock);
    };
    document.addEventListener('touchstart', onceUnlock, { passive: true });
    document.addEventListener('pointerdown', onceUnlock, { passive: true });
    document.addEventListener('click', onceUnlock, { passive: true });
  }

  function playSfxFile(key, opts) {
    if (muted) return false;
    const src = SFX_FILES[key];
    if (!src || typeof Audio === 'undefined') return false;

    try {
      if (!sfxChannel) sfxChannel = makeAudioEl(src, false);
      sfxChannel.pause();
      if (!sfxChannel.src || !sfxChannel.src.endsWith(src)) {
        sfxChannel.src = src;
      }
      sfxChannel.currentTime = 0;
      sfxChannel.muted = false;
      sfxChannel.volume = (opts && opts.volume) || 0.82;
      const p = sfxChannel.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
      return true;
    } catch (_) {
      return false;
    }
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

  function stopPreview() {
    if (sfxChannel) {
      try {
        sfxChannel.pause();
        sfxChannel.currentTime = 0;
      } catch (_) {}
    }
  }

  function stopVictory() {
    if (victoryAudio) {
      try {
        victoryAudio.pause();
        victoryAudio.currentTime = 0;
      } catch (_) {}
    }
  }

  function startBattleBgm() {
    if (muted || bgmMuted || typeof Audio === 'undefined') return;
    stopVictory();
    if (!battleBgmAudio) battleBgmAudio = makeAudioEl(SFX_FILES.battleBgm, true);
    battleBgmAudio.muted = false;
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
      if (!victoryAudio) victoryAudio = makeAudioEl(SFX_FILES.victory, false);
      victoryAudio.currentTime = 0;
      victoryAudio.muted = false;
      victoryAudio.volume = (opts && opts.volume) || 0.72;
      const p = victoryAudio.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch (_) {
      const melody = [523.25, 587.33, 659.25, 783.99, 1046.5];
      melody.forEach((n, i) => playTone(n, 0.25, 'triangle', 0.15, i * 0.11));
    }
  }

  function playElementAttack(moveType, tier, opts) {
    const key = SFX_FILES[moveType] ? moveType : '無色';
    const ok = playSfxFile(key, opts);
    if (!ok) playTone(320, 0.16, 'triangle', 0.16, 0, 140);
  }

  function playBoost(opts) {
    const ok = playSfxFile('boost', opts);
    if (!ok) playTone(440, 0.18, 'triangle', 0.15, 0, 660);
  }

  function playRecover(opts) {
    const ok = playSfxFile('recover', opts);
    if (!ok) playTone(523.25, 0.18, 'sine', 0.14, 0, 783.99);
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

  return {
    SFX_FILES,
    unlockForIOS,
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
      if (bgmMuted) stopBattleBgm();
      else if (shouldResumeIfBattle) startBattleBgm();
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
