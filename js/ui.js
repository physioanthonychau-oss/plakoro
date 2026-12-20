// PLAKORO 大肌肉對戰網頁遊戲 — UI 與互動控制器
(function () {
  const DATA = window.PLAKORO_DATA;
  const ENGINE = window.PLAKORO_ENGINE;
  const STICK = window.PLAKORO_STICK;
  const VFX = window.PLAKORO_VFX;
  const STORAGE = window.PLAKORO_STORAGE;
  const AUDIO = window.PLAKORO_AUDIO;

  let savedGender = 'boy';
  try {
    const g = localStorage.getItem('plakoro_demo_gender');
    if (g === 'girl' || g === 'boy') savedGender = g;
  } catch (_) {}
  window.PLAKORO_DEMO_GENDER = savedGender;

  const app = {
    screen: 'setup', // 'setup' | 'battle' | 'summary' | 'database'
    demoGender: savedGender, // 'boy' | 'girl'
    setup: {
      mode: '1p', // '1p' | '2p'
      ruleMode: 'hp', // 'hp' | 'rounds'
      maxHp: 90,
      maxRounds: 4,
      weaknessEnabled: true,
      defenseEnabled: true,
      firstTurn: 0,
      p1PokemonId: 'pikachu',
      p2PokemonId: 'charmander',
      p1Difficulty: 'L2',
      p2Difficulty: 'L2',
      p1MoveIds: ENGINE.getDefaultMoveIds('pikachu'),
      p2MoveIds: ENGINE.getDefaultMoveIds('charmander')
    },
    battle: null,
    activeVfx: null,
    previewVfx: null,
    previewVfxTimerId: null,
    loadoutModalPlayer: null, // null | 0 | 1
    soundLabOpen: false,
    dbFilter: { difficulty: 'ALL', posture: 'ALL', domain: 'ALL', intensity: 'ALL', type: 'ALL' },
    actionUi: {
      bonusChecked: false,
      forceStick: false,
      timerLeft: 0,
      timerRunning: false,
      repCount: 0
    },
    aiTimerId: null,
    vfxTimerId: null,
    finishTimerId: null,
    countdownIntervalId: null,
    toastMsg: '',
    iosTipDismissed: false
  };

  function isIosSafariNotStandalone() {
    if (typeof navigator === 'undefined' || typeof window === 'undefined') return false;
    const ua = navigator.userAgent || '';
    const isIos = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isStandalone = window.navigator.standalone === true || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
    return isIos && !isStandalone;
  }

  function clearTimers() {
    if (app.aiTimerId) {
      clearTimeout(app.aiTimerId);
      app.aiTimerId = null;
    }
    if (app.vfxTimerId) {
      clearTimeout(app.vfxTimerId);
      app.vfxTimerId = null;
    }
    if (app.finishTimerId) {
      clearTimeout(app.finishTimerId);
      app.finishTimerId = null;
    }
    if (app.countdownIntervalId) {
      clearInterval(app.countdownIntervalId);
      app.countdownIntervalId = null;
    }
    app.actionUi.timerRunning = false;
  }

  function playVfxAudio(vfx) {
    if (!vfx) return;
    if (vfx.kind === 'miss') {
      AUDIO.miss();
      return;
    }
    if (vfx.kind === 'support') {
      // 強化攻擊／防禦招式使用 boost.mp3；回復補血使用 recover.mp3
      const hasBoost = vfx.buffAmt > 0 || vfx.selfShieldAmt > 0;
      const hasHeal = vfx.healAmt > 0;
      if (hasBoost) {
        AUDIO.boost();
        if (hasHeal) setTimeout(() => AUDIO.recover(), 750);
      } else if (hasHeal) {
        AUDIO.recover();
      } else {
        AUDIO.elementAttack(vfx.moveType, vfx.moveTier);
      }
      return;
    }
    // 攻擊技能：若屬回復吸取招式（如終極吸取、寄生種子、魅惑之聲回血）使用 recover.mp3；其餘使用對應元素 MP3
    if (vfx.healAmt > 0) {
      AUDIO.recover();
    } else {
      AUDIO.elementAttack(vfx.moveType, vfx.moveTier);
      if (vfx.buffAmt > 0 || vfx.selfShieldAmt > 0) {
        setTimeout(() => AUDIO.boost(), 650);
      }
    }
    if (vfx.shieldBlock > 0) {
      setTimeout(() => AUDIO.defenseShield(vfx.defenseResult), 320);
    }
  }

  function triggerVfxPlayback(vfx, onFinishedIfEnded) {
    if (app.vfxTimerId) {
      clearTimeout(app.vfxTimerId);
      app.vfxTimerId = null;
    }
    playVfxAudio(vfx);
    if (vfx && vfx.kind !== 'miss') {
      app.activeVfx = vfx;
      app.vfxTimerId = setTimeout(() => {
        app.activeVfx = null;
        app.vfxTimerId = null;
        if (onFinishedIfEnded) onFinishedIfEnded();
        else render();
      }, 1350);
    } else if (onFinishedIfEnded) {
      onFinishedIfEnded();
    }
  }

  function showToast(msg) {
    app.toastMsg = msg;
    render();
    setTimeout(() => {
      if (app.toastMsg === msg) {
        app.toastMsg = '';
        render();
      }
    }, 2400);
  }

  function initActionModalState(exercise) {
    clearTimers();
    app.actionUi = {
      bonusChecked: false,
      forceStick: false,
      timerLeft: exercise && exercise.unit === '秒' ? (exercise.scaledBase || exercise.baseNum) : 0,
      timerRunning: false,
      repCount: 0
    };
  }

  function renderTopbar() {
    // 進入對戰畫面後自動收起最上方橫條，把畫面空間留給角色與招式卡
    if (app.screen === 'battle') return '';
    const photoCount = STORAGE.getPhotoCount();
    const muted = AUDIO.isMuted();
    const bgmMuted = AUDIO.isBgmMuted();
    return `
      <header class="topbar">
        <div class="brand">
          <span class="brand-badge">PLAKORO</span>
          <span class="brand-text">大肌肉寶可夢對戰</span>
        </div>
        <div class="topbar-actions">
          <button class="nav-btn desktop-only-nav ${app.screen === 'setup' ? 'primary' : ''}" data-action="go-setup">🏠 開局設定</button>
          <button class="nav-btn desktop-only-nav ${app.screen === 'database' ? 'primary' : ''}" data-action="go-db">📚 120 項動作庫＆照片${photoCount ? ` (${photoCount})` : ''}</button>
          <button class="nav-btn desktop-only-nav" data-action="open-sound-lab">✨ 音效＆特效預覽</button>
          <button class="nav-btn compact-audio-btn" data-action="toggle-bgm" aria-label="切換背景音樂">${bgmMuted ? '🎵 配樂關' : '🎶 配樂開'}</button>
          <button class="nav-btn compact-audio-btn" data-action="toggle-mute" aria-label="切換靜音">${muted ? '🔇 靜音' : '🔊 音效開'}</button>
        </div>
      </header>
    `;
  }

  function renderIosTabBar() {
    const photoCount = STORAGE.getPhotoCount();
    const inBattle = !!(app.battle && app.battle.phase !== 'finished');
    return `
      <nav class="ios-tabbar" aria-label="主導覽列">
        <button class="ios-tab ${app.screen === 'setup' && !app.soundLabOpen ? 'active' : ''}" data-action="go-setup">
          <span class="ios-tab-icon">🏠</span>
          <span class="ios-tab-label">開局設定</span>
        </button>
        ${inBattle ? `
          <button class="ios-tab ${app.screen === 'battle' && !app.soundLabOpen ? 'active' : ''}" data-action="go-battle">
            <span class="ios-tab-icon">⚔️</span>
            <span class="ios-tab-label">對戰中</span>
          </button>
        ` : ''}
        <button class="ios-tab ${app.screen === 'database' && !app.soundLabOpen ? 'active' : ''}" data-action="go-db">
          <span class="ios-tab-icon">📚</span>
          <span class="ios-tab-label">120 動作${photoCount ? `(${photoCount})` : ''}</span>
        </button>
        <button class="ios-tab ${app.soundLabOpen ? 'active' : ''}" data-action="open-sound-lab">
          <span class="ios-tab-icon">✨</span>
          <span class="ios-tab-label">特效音效</span>
        </button>
      </nav>
    `;
  }

  function renderIosInstallTip() {
    if (app.iosTipDismissed || !isIosSafariNotStandalone() || app.screen !== 'setup') return '';
    return `
      <div class="ios-install-tip">
        <span>📱 <strong>iPad／iPhone 全螢幕提示</strong>：點 Safari 底部「分享」→「加入主畫面」，即可像原生 App 般全螢幕操作！</span>
        <button class="ios-tip-close" data-action="dismiss-ios-tip" aria-label="關閉提示">✕</button>
      </div>
    `;
  }

  function renderTypeTag(typeName) {
    const t = DATA.TYPES[typeName] || DATA.TYPES['一般'];
    return `<span class="poke-type-tag" style="background:${t.bg};color:${t.text};border:1.5px solid ${t.color}">${t.icon} ${t.name}</span>`;
  }

  // ==================== 畫面 1：開局設定 ====================
  function renderSetupScreen() {
    const s = app.setup;
    return `
      <div class="card hero-banner">
        <h1>🎲 PLAKORO 大肌肉寶可夢對戰</h1>
        <p>兒科物理治療專用（2–6 歲）｜100% 無道具・5 大領域・7 種姿勢 120 項動作庫・可愛火柴人＆自訂示範照</p>
      </div>

      <div class="card" style="margin-bottom:16px">
        <h2 class="section-title">⚙️ 對戰模式與規則設定</h2>
        <div class="setup-grid">
          <div>
            <div class="rule-row">
              <span class="rule-label">1. 遊玩模式</span>
              <div class="pill-group">
                <button class="pill-btn ${s.mode === '1p' ? 'active' : ''}" data-action="set-mode" data-val="1p">👦 1P vs 電腦 AI</button>
                <button class="pill-btn ${s.mode === '2p' ? 'active' : ''}" data-action="set-mode" data-val="2p">👫 2P 輪流對戰</button>
              </div>
            </div>
            <div class="rule-row">
              <span class="rule-label">2. 賽制模式（M1 雙制並存）</span>
              <div class="pill-group">
                <button class="pill-btn ${s.ruleMode === 'hp' ? 'active' : ''}" data-action="set-rule-mode" data-val="hp">❤️ HP 對戰制</button>
                <button class="pill-btn ${s.ruleMode === 'rounds' ? 'active' : ''}" data-action="set-rule-mode" data-val="rounds">⭐ 固定回合練習制</button>
              </div>
            </div>
          </div>

          <div>
            ${s.ruleMode === 'hp' ? `
              <div class="rule-row">
                <span class="rule-label">3. 初始血量（依專注時間調整）</span>
                <div class="pill-group">
                  <button class="pill-btn ${s.maxHp === 60 ? 'active' : ''}" data-action="set-hp" data-val="60">60 HP（短局）</button>
                  <button class="pill-btn ${s.maxHp === 90 ? 'active' : ''}" data-action="set-hp" data-val="90">90 HP（中局）</button>
                  <button class="pill-btn ${s.maxHp === 120 ? 'active' : ''}" data-action="set-hp" data-val="120">120 HP（原版）</button>
                </div>
              </div>
            ` : `
              <div class="rule-row">
                <span class="rule-label">3. 每位玩家練習回合數</span>
                <div class="pill-group">
                  <button class="pill-btn ${s.maxRounds === 3 ? 'active' : ''}" data-action="set-rounds" data-val="3">每人 3 回合</button>
                  <button class="pill-btn ${s.maxRounds === 4 ? 'active' : ''}" data-action="set-rounds" data-val="4">每人 4 回合</button>
                  <button class="pill-btn ${s.maxRounds === 5 ? 'active' : ''}" data-action="set-rounds" data-val="5">每人 5 回合</button>
                </div>
              </div>
            `}
            <div class="rule-row">
              <span class="rule-label">4. 屬性相剋（弱點 ＋20 傷害）</span>
              <div class="pill-group">
                <button class="pill-btn ${s.weaknessEnabled ? 'active' : ''}" data-action="set-weakness" data-val="1">🔥 開啟相剋</button>
                <button class="pill-btn ${!s.weaknessEnabled ? 'active' : ''}" data-action="set-weakness" data-val="0">⚖️ 關閉相剋</button>
              </div>
            </div>
            <div class="rule-row">
              <span class="rule-label">5. 防禦姿勢機制（受擊時擺姿勢減傷：獨立 －10／協助 －5）</span>
              <div class="pill-group">
                <button class="pill-btn ${s.defenseEnabled ? 'active' : ''}" data-action="set-defense" data-val="1">🛡️ 開啟防禦機制</button>
                <button class="pill-btn ${!s.defenseEnabled ? 'active' : ''}" data-action="set-defense" data-val="0">⚡ 關閉防禦機制</button>
              </div>
            </div>
            <div class="rule-row">
              <span class="rule-label">6. 大肌肉動作示範角色（標準插畫支援男／女切換）</span>
              <div class="pill-group">
                <button class="pill-btn ${app.demoGender === 'boy' ? 'active' : ''}" data-action="set-demo-gender" data-val="boy">👦 男孩示範</button>
                <button class="pill-btn ${app.demoGender === 'girl' ? 'active' : ''}" data-action="set-demo-gender" data-val="girl">👧 女孩示範</button>
              </div>
            </div>
          </div>
        </div>

        ${s.mode === '2p' ? `
          <div class="rule-row" style="margin-bottom:0;padding-top:8px;border-top:2px dashed #e2e8f0">
            <span class="rule-label">7. 先攻設定（2P 模式・無首回合削弱）</span>
            <div class="pill-group">
              <button class="pill-btn ${s.firstTurn === 0 ? 'active' : ''}" data-action="set-first" data-val="0">P1 先攻</button>
              <button class="pill-btn ${s.firstTurn === 1 ? 'active' : ''}" data-action="set-first" data-val="1">P2 先攻</button>
              <button class="pill-btn" data-action="rand-first">🎲 隨機抽先攻</button>
            </div>
          </div>
        ` : ''}
      </div>

      <div class="player-setup-grid">
        ${renderPlayerSetupCard(0)}
        ${renderPlayerSetupCard(1)}
      </div>

      <div style="text-align:center">
        <button class="big-cta" data-action="start-battle">🚀 開始大肌肉對戰！</button>
      </div>
    `;
  }

  function renderPlayerSetupCard(playerIdx) {
    const s = app.setup;
    const isP1 = playerIdx === 0;
    const isAI = !isP1 && s.mode === '1p';
    const pokeId = isP1 ? s.p1PokemonId : s.p2PokemonId;
    const diffId = isP1 ? s.p1Difficulty : s.p2Difficulty;
    const moveIds = isP1 ? s.p1MoveIds : s.p2MoveIds;
    const poke = ENGINE.getPokemonById(pokeId);
    const activeMoves = moveIds.map((id) => poke.moves.find((m) => m.id === id)).filter(Boolean);

    return `
      <div class="card">
        <h2 class="section-title">
          ${isP1 ? (s.mode === '1p' ? '👦 小朋友（1P）設定' : '🔵 玩家 1（P1）設定') : (isAI ? '🤖 電腦對手（AI）設定' : '🟠 玩家 2（P2）設定')}
        </h2>
        <span class="rule-label">選擇寶可夢（收錄 14 種 PLAKORO 角色）</span>
        <div class="poke-grid">
          ${DATA.POKEMON.map((p) => `
            <button class="poke-tile ${p.id === pokeId ? 'active' : ''}" data-action="pick-poke" data-player="${playerIdx}" data-val="${p.id}">
              ${DATA.renderPokemonImg(p.id)}
              <span>${p.name}</span>
              ${renderTypeTag(p.type)}
            </button>
          `).join('')}
        </div>

        ${!isAI ? `
          <span class="rule-label">大肌肉動作難度分級（可各自獨立設定）</span>
          <div class="diff-grid">
            ${Object.values(DATA.DIFFICULTIES).map((d) => `
              <button class="diff-btn ${d.id === diffId ? 'active' : ''}"
                style="--diff-color:${d.color};--diff-bg:${d.bg};--diff-border:${d.border}"
                data-action="pick-diff" data-player="${playerIdx}" data-val="${d.id}">
                ${d.label}
                <small>${d.age}</small>
              </button>
            `).join('')}
          </div>
        ` : `
          <div style="padding:10px 12px;background:#f8fafc;border-radius:12px;margin-bottom:12px;font-size:0.86rem;font-weight:700;color:#475569">
            ${s.defenseEnabled
              ? '🤖 電腦 AI 將自動出招；輪到電腦攻擊時，小朋友可做「🛡️ 防禦姿勢」（獨立減傷 10 點／協助減傷 5 點）！'
              : '🤖 電腦 AI 將自動出招（已關閉防禦機制，受擊將直接播放元素攻擊動畫並結算）。'}
          </div>
        `}

        <div class="loadout-bar">
          <div>
            <div style="font-size:0.76rem;color:#64748b;font-weight:800">目前攜帶 4 張招式卡（弱點：${poke.weakness}）</div>
            <div class="loadout-moves">${activeMoves.map((m) => m.name).join(' ・ ')}</div>
          </div>
          <button class="nav-btn" data-action="open-loadout" data-player="${playerIdx}">✏️ 6 選 4</button>
        </div>
      </div>
    `;
  }

  function renderLoadoutModal() {
    if (app.loadoutModalPlayer === null) return '';
    const idx = app.loadoutModalPlayer;
    const isP1 = idx === 0;
    const pokeId = isP1 ? app.setup.p1PokemonId : app.setup.p2PokemonId;
    const moveIds = isP1 ? app.setup.p1MoveIds : app.setup.p2MoveIds;
    const poke = ENGINE.getPokemonById(pokeId);

    return `
      <div class="modal-backdrop">
        <div class="modal-box">
          <div class="sheet-handle"></div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
            <h2 style="margin:0;font-size:1.25rem">✏️ 自訂 ${poke.name} 招式卡（請選擇剛好 4 張：已選 ${moveIds.length}/4）</h2>
            <button class="nav-btn" data-action="close-loadout" ${moveIds.length !== 4 ? 'disabled' : ''}>完成</button>
          </div>
          <div class="moves-grid">
            ${poke.moves.map((m) => {
              const selected = moveIds.includes(m.id);
              const stars = '⭐'.repeat(m.tier);
              return `
                <button class="move-card" style="${selected ? 'border-color:#2563eb;background:#eff6ff' : ''}"
                  data-action="toggle-loadout-move" data-player="${idx}" data-move="${m.id}">
                  <div class="move-card-head">
                    <span class="move-title-wrap">
                      ${VFX ? VFX.renderMoveGif(m) : ''}
                      <span class="move-title">${selected ? '✅ ' : '⬜ '}${m.name}</span>
                    </span>
                    ${renderTypeTag(m.type)}
                  </div>
                  <div class="move-tier-row">
                    <span>${stars} ${m.tier === 1 ? '輕招' : (m.tier === 2 ? '中招' : '大招')}</span>
                    <span class="move-dmg-pill ${m.baseDamage === 0 ? 'support' : ''}">${m.baseDamage > 0 ? `基本 ${m.baseDamage} 傷` : '純輔助／控制'}</span>
                  </div>
                  <div style="font-size:0.82rem;color:#334155;font-weight:700">${m.baseDesc}</div>
                  <div class="move-bonus-line">${m.bonusDesc}</div>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  }

  // ==================== 畫面 2：對戰舞台 ====================
  function renderBattleScreen() {
    const b = app.battle;
    const p1 = b.players[0];
    const p2 = b.players[1];
    const active = b.players[b.activePlayerIndex];

    const step1State = b.phase === 'select_move' ? 'active' : 'done';
    const step2State = b.phase === 'perform_action' ? 'active' : (b.phase === 'defense_posture' ? 'done' : '');
    const step3State = b.phase === 'defense_posture' ? 'active' : '';
    const muted = AUDIO.isMuted();
    const bgmMuted = AUDIO.isBgmMuted();

    return `
      <!-- 精簡步驟條 + 內嵌迷你音效／返回鈕（對戰時取代最上方橫條，不佔高度） -->
      <div class="battle-schedule-row">
        <div class="schedule-bar">
          <div class="schedule-step ${step1State}"><span class="step-long">① 選招式卡</span><span class="step-short">① 選招式</span></div>
          <div class="schedule-step ${step2State}"><span class="step-long">② 做大肌肉動作</span><span class="step-short">② 做動作</span></div>
          <div class="schedule-step ${step3State}"><span class="step-long">${b.config.defenseEnabled ? '③ 防禦姿勢與結算' : '③ 元素攻擊結算'}</span><span class="step-short">${b.config.defenseEnabled ? '③ 防禦結算' : '③ 攻擊結算'}</span></div>
        </div>
        <div class="battle-mini-tools">
          <button class="mini-tool-btn desktop-only-nav" data-action="go-setup" title="返回開局設定" aria-label="返回開局設定">🏠</button>
          <button class="mini-tool-btn" data-action="toggle-bgm" title="切換背景音樂" aria-label="切換背景音樂">${bgmMuted ? '🎵' : '🎶'}</button>
          <button class="mini-tool-btn" data-action="toggle-mute" title="切換靜音" aria-label="切換靜音">${muted ? '🔇' : '🔊'}</button>
        </div>
      </div>

      <!-- 固定於上方的雙方對戰框（往下滑挑選招式卡時仍可清楚看到角色與血量） -->
      <div class="battle-stage-sticky">
        <div class="battle-stage">
          ${renderFighterCard(p1, b)}
          <div class="vs-center">
            <div class="vs-badge">VS</div>
            <div class="round-badge">
              ${b.config.ruleMode === 'hp' ? `第 ${b.turnNumber} 回合` : `練習 ${Math.min(p1.turnsTaken + 1, b.config.maxRounds)}/${b.config.maxRounds} 輪`}
            </div>
          </div>
          ${renderFighterCard(p2, b)}
          ${VFX ? VFX.renderStageOverlay(app.activeVfx) : ''}
        </div>
      </div>

      <!-- 狀態訊息橫幅 -->
      <div class="fx-banner ${b.bannerPerfect ? 'perfect' : ''}">${b.bannerText}</div>

      <!-- 招式選擇區 -->
      ${b.phase === 'select_move' ? renderMoveSelectionArea(active, b) : ''}
      ${b.phase === 'ai_thinking' ? `
        <div class="card ai-turn-card">
          <div style="font-size:2rem;margin-bottom:4px">🤖⚔️</div>
          <h3 style="margin:0 0 6px;font-size:1.12rem;color:#0f172a">
            接下來換對手【${p2.pokemon.name}】出招反擊！
          </h3>
          <p style="margin:0 0 14px;color:#475569;font-weight:700;font-size:0.9rem">
            ${b.config.defenseEnabled
              ? `請 ${p1.label} 先看清楚上方血量變化，準備好擺出防禦姿勢減少 ${p2.pokemon.name} 的攻擊傷害！`
              : `點擊下方按鈕，讓 ${p2.pokemon.name} 進行本回合攻擊。`}
          </p>
          <button class="big-cta" data-action="trigger-ai-turn" ${app.activeVfx ? 'disabled' : ''}>
            ${app.activeVfx ? '✨ 正在播放攻擊特效…' : (b.config.defenseEnabled ? `🛡️ 換 ${p2.pokemon.name} 出招（開始防禦！）` : `⚔️ 讓 ${p2.pokemon.name} 出招`)}
          </button>
        </div>
      ` : ''}

      <!-- 底部控場與對戰紀錄 -->
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:16px;gap:10px;flex-wrap:wrap">
        <div style="font-size:0.84rem;font-weight:800;color:#475569">
          已完成動作紀錄：${b.sessionRecords.length} 筆
        </div>
        <button class="nav-btn" data-action="finish-early">📊 結束並查看療程摘要</button>
      </div>
      ${b.battleLogs.length ? `
        <div class="battle-log-strip">
          ${b.battleLogs.slice(0, 6).map((l) => `<div>• ${l}</div>`).join('')}
        </div>
      ` : ''}

      ${b.phase === 'perform_action' ? renderPerformActionModal(b) : ''}
      ${b.phase === 'defense_posture' ? renderDefensePostureModal(b) : ''}
    `;
  }

  function renderFighterCard(player, battle) {
    const vfx = app.activeVfx;
    const isPlayingVfx = !!(vfx && vfx.kind !== 'miss');
    const isTurn = !isPlayingVfx && battle.activePlayerIndex === player.index && battle.phase !== 'finished';
    const fxClasses = [];
    let roleTagHtml = isTurn ? '<span class="turn-tag">🎯 輪到你！</span>' : '';
    if (isPlayingVfx) {
      if (vfx.kind === 'attack') {
        if (vfx.attackerIdx === player.index) {
          fxClasses.push(player.index === 0 ? 'fx-lunge-right' : 'fx-lunge-left');
          if (vfx.isPerfect) fxClasses.push('fx-perfect');
          roleTagHtml = '<span class="turn-tag" style="background:#fee2e2;color:#b91c1c;border-color:#ef4444">⚔️ 攻擊方</span>';
        }
        if (vfx.defenderIdx === player.index) {
          fxClasses.push(vfx.shieldBlock > 0 ? 'fx-guard-brace' : 'fx-hit');
          roleTagHtml = vfx.shieldBlock > 0
            ? '<span class="turn-tag" style="background:#e0f2fe;color:#0369a1;border-color:#0284c7">🛡️ 防禦擋傷</span>'
            : '<span class="turn-tag" style="background:#fce7f3;color:#9d174d;border-color:#ec4899">💥 受擊</span>';
        }
      } else if (vfx.kind === 'support' && vfx.attackerIdx === player.index) {
        fxClasses.push(vfx.isPerfect ? 'fx-perfect' : 'fx-heal');
        roleTagHtml = '<span class="turn-tag" style="background:#dcfce7;color:#166534;border-color:#22c55e">✨ 輔助強化</span>';
      }
    }
    const fxCls = fxClasses.join(' ');

    const hpPct = battle.config.ruleMode === 'hp' ? Math.max(0, Math.round((player.hp / player.maxHp) * 100)) : 100;
    const hpColorCls = hpPct <= 25 ? 'low' : (hpPct <= 55 ? 'mid' : '');
    const diffObj = DATA.DIFFICULTIES[player.difficulty];

    return `
      <div class="fighter-card ${isTurn ? 'active-turn' : ''} ${fxCls}">
        <div class="fighter-top">
          <div class="fighter-avatar" style="background:${player.pokemon.bgGrad}">
            ${DATA.renderPokemonImg(player.pokemon.id, { flipX: player.index === 0 })}
          </div>
          <div class="fighter-info">
            <div class="fighter-name-row">
              <span class="fighter-name">${player.pokemon.name}</span>
              ${roleTagHtml}
            </div>
            <div class="fighter-meta-row" style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:4px">
              <span class="fighter-sub-label" style="font-size:0.8rem;font-weight:800;color:#475569">${player.label}</span>
              ${renderTypeTag(player.pokemon.type)}
              ${!player.isAI ? `<span class="tag" style="background:${diffObj.bg};color:#0f172a;border:1px solid ${diffObj.border}">${diffObj.short}難度</span>` : ''}
            </div>
            ${battle.config.ruleMode === 'hp' ? `
              <div class="hp-bar-outer">
                <div class="hp-bar-inner ${hpColorCls}" style="width:${hpPct}%"></div>
              </div>
              <div class="hp-text">
                <span>HP ${player.hp} / ${player.maxHp}</span>
                ${battle.config.weaknessEnabled ? `<span>弱點：${player.pokemon.weakness}</span>` : ''}
              </div>
            ` : `
              <div class="hp-text" style="margin-top:6px;padding:6px 10px;background:#fefce8;border-radius:10px;border:1.5px solid #fde047">
                <span>⭐ 累積得分：${player.totalDamageDealt}</span>
                <span>已出招：${player.turnsTaken}/${battle.config.maxRounds}</span>
              </div>
            `}
          </div>
        </div>
        <div class="status-row">
          ${player.nextAtkBuff > 0 ? `<span class="status-chip buff">🔥 下回傷害 ＋${player.nextAtkBuff}</span>` : ''}
          ${player.selfShield > 0 ? `<span class="status-chip shield">🛡️ 護盾減傷 －${player.selfShield}</span>` : ''}
          ${player.atkDebuff > 0 ? `<span class="status-chip debuff">💫 下回減攻 －${player.atkDebuff}</span>` : ''}
          ${player.skipNextTurn ? `<span class="status-chip skip">💤 下回暫停</span>` : ''}
        </div>
      </div>
    `;
  }

  function renderMoveSelectionArea(active, battle) {
    return `
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px">
          <h2 class="section-title" style="margin:0">🃏 ${active.label} 的 4 張招式卡（本回合已依 ${DATA.DIFFICULTIES[active.difficulty].label} 重新配對動作）</h2>
          <span style="font-size:0.82rem;font-weight:700;color:#64748b">※ 上回合用過的招式須休息 1 回合</span>
        </div>
        <div class="moves-grid">
          ${active.moves.map((m) => {
            const onCooldown = active.lastUsedMoveId === m.id;
            const ex = battle.turnExercises[m.id];
            const stars = '⭐'.repeat(m.tier);
            const postureObj = DATA.POSTURES[ex.posture];
            return `
              <button class="move-card ${onCooldown ? 'cooldown' : ''}"
                data-action="select-move" data-move="${m.id}" ${onCooldown ? 'disabled' : ''}>
                <div class="move-card-head">
                  <span class="move-title-wrap">
                    ${VFX ? VFX.renderMoveGif(m) : ''}
                    <span class="move-title">${m.name}</span>
                  </span>
                  ${renderTypeTag(m.type)}
                </div>
                <div class="move-tier-row">
                  <span>${stars} ${m.tier === 1 ? '輕招' : (m.tier === 2 ? '中招' : '大招')}</span>
                  <span class="move-dmg-pill ${m.baseDamage === 0 ? 'support' : ''}">
                    ${onCooldown ? '⏳ 休息 1 回合' : (m.baseDamage > 0 ? `基本 ${m.baseDamage} 傷` : '輔助／控制')}
                  </span>
                </div>
                <div class="move-exercise-preview">
                  ${STICK.renderExerciseVisual(ex, { compact: true })}
                  <div class="move-ex-meta">
                    <div>
                      <span class="tag" style="background:#e0f2fe;color:#075985">${postureObj.icon} ${ex.posture}</span>
                      <span class="tag" style="background:${DATA.INTENSITIES[ex.intensity].bg};color:${DATA.INTENSITIES[ex.intensity].color}">${DATA.INTENSITIES[ex.intensity].label}</span>
                      <span class="tag" style="background:#f1f5f9;color:#334155">${ex.type === 'posture' ? '姿勢模仿' : '重複動作'}</span>
                    </div>
                    <div class="move-ex-name" style="margin-top:3px">${ex.name}</div>
                    <div style="color:#2563eb;font-weight:800">目標：${ex.baseDisplay}</div>
                  </div>
                </div>
                <div class="move-bonus-line">${m.bonusDesc}</div>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  // ==================== 彈窗：執行攻擊大肌肉動作 ====================
  function renderPerformActionModal(battle) {
    const active = battle.players[battle.activePlayerIndex];
    const { move, exercise } = battle.pendingAction;
    const hasCustomPhoto = !!STORAGE.getPhotoSync(exercise.id);
    const hasStdArt = !!(DATA.getExerciseArt && DATA.getExerciseArt(exercise.id, app.demoGender));
    const postureObj = DATA.POSTURES[exercise.posture];
    const domainObj = DATA.DOMAINS[exercise.domain];
    const ui = app.actionUi;

    return `
      <div class="modal-backdrop">
        <div class="modal-box">
          <div class="sheet-handle"></div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px">
            <div>
              <span class="tag" style="background:#dbeafe;color:#1e40af;margin-right:6px">${active.label}</span>
              <span class="tag" style="background:#fef3c7;color:#92400e;margin-right:6px">${exercise.tierBadge}</span>
              <span class="tag" style="background:#f3e8ff;color:#6b21a8">${postureObj.icon} ${exercise.posture}・${domainObj.label}</span>
            </div>
            <button class="nav-btn" data-action="cancel-action">← 重選招式</button>
          </div>

          <h2 class="action-modal-title">
            ${VFX ? VFX.renderMoveGif(move, 'lg') : '⚡'}
            <span>準備發動【${move.name}】— ${exercise.name}</span>
          </h2>

          <div class="kid-cue-box">「${exercise.cue}」</div>

          <div class="action-split">
            <div>
              ${STICK.renderExerciseVisual(exercise, { forceStick: ui.forceStick, gender: app.demoGender })}
              ${(hasCustomPhoto || hasStdArt) ? `
                <div style="display:flex;gap:6px;margin-top:8px">
                  ${hasStdArt && !hasCustomPhoto && !ui.forceStick ? `
                    <button class="nav-btn" style="flex:1" data-action="set-demo-gender" data-val="${app.demoGender === 'boy' ? 'girl' : 'boy'}">
                      ${app.demoGender === 'boy' ? '👧 換女孩示範' : '👦 換男孩示範'}
                    </button>
                  ` : ''}
                  <button class="nav-btn" style="flex:1" data-action="toggle-force-stick">
                    ${ui.forceStick ? (hasCustomPhoto ? '📷 切回診所照片' : '🎨 切回標準插畫') : '🏃 火柴人'}
                  </button>
                </div>
              ` : ''}
            </div>

            <div>
              <div class="goal-card">
                <div class="goal-title">🎯 基本發動目標（${move.baseDesc}）</div>
                <div class="goal-value">${exercise.baseDisplay}</div>
              </div>

              <div class="goal-card bonus">
                <div class="goal-title">✨ 加碼獎賞目標（增加難度／次數 → 觸發招式特殊效果！）</div>
                <div class="goal-value">${exercise.bonusDisplay}</div>
                <div style="margin-top:4px;font-size:0.84rem;font-weight:800;color:#b45309">
                  解鎖效果：${move.bonusDesc}
                </div>
              </div>

              <!-- 輔助倒數計時器或計數器 -->
              <div class="helper-bar">
                ${exercise.unit === '秒' ? `
                  <span style="font-weight:900;font-size:0.9rem">⏱️ 倒數計時：</span>
                  <span class="timer-display">${ui.timerLeft} 秒</span>
                  <button class="helper-btn" data-action="toggle-timer">${ui.timerRunning ? '⏸ 暫停' : '▶ 開始倒數'}</button>
                  <button class="helper-btn secondary" data-action="reset-timer" data-sec="${exercise.scaledBase}">↺ 重設</button>
                ` : `
                  <span style="font-weight:900;font-size:0.9rem">🔢 次數計數：</span>
                  <span class="timer-display">${ui.repCount} / ${exercise.scaledBase}</span>
                  <button class="helper-btn" data-action="inc-rep">＋1 ${exercise.unit}</button>
                  <button class="helper-btn secondary" data-action="reset-rep">↺ 歸零</button>
                `}
              </div>
            </div>
          </div>

          <div class="therapist-panel">
            <label class="bonus-toggle-row">
              <input type="checkbox" data-action="toggle-bonus-check" ${ui.bonusChecked ? 'checked' : ''} />
              <span>✨ 孩子已達成「加碼獎賞」（確認完成時同步觸發招式特殊效果！）</span>
            </label>

            <div class="judge-grid">
              <button class="judge-btn fail" data-action="judge-attack" data-res="failed">
                <span>❌ 未能完成</span>
                <small>招式未發動（0 傷害）</small>
              </button>
              <button class="judge-btn assisted" data-action="judge-attack" data-res="assisted">
                <span>🤝 協助完成</span>
                <small>${move.baseDamage > 0 ? `攻擊力 －${ENGINE.getAssistedAttackPenalty(move)} 傷` : '輔助效果略減（－5）'}${ui.bonusChecked ? '＋特殊效果' : ''}</small>
              </button>
              <button class="judge-btn independent" data-action="judge-attack" data-res="independent">
                <span>⭐ 獨立完成</span>
                <small>全額威力＋完美滿能量特效${ui.bonusChecked ? '＋特殊效果' : ''}</small>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // ==================== 彈窗：防守方防禦姿勢模仿（M12: C） ====================
  function renderDefensePostureModal(battle) {
    const def = battle.pendingDefense;
    const attacker = battle.players[def.attackerIdx];
    const defender = battle.players[def.defenderIdx];
    const ex = def.defenseExercise;
    const postureObj = DATA.POSTURES[ex.posture];
    const ui = app.actionUi;
    const isHpMode = battle.config.ruleMode === 'hp';
    const dmgFail = def.rawDamage;
    const dmgAss = Math.max(0, def.rawDamage - 5);
    const dmgInd = Math.max(0, def.rawDamage - 10);

    return `
      <div class="modal-backdrop">
        <div class="modal-box defense-modal">
          <div class="sheet-handle"></div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px">
            <span class="tag" style="background:#0284c7;color:#fff;font-size:0.84rem;padding:4px 12px">🛡️ 防禦減傷挑戰（${DATA.INTENSITIES[ex.intensity].label}）</span>
            <span class="tag" style="background:#e0f2fe;color:#075985">${defender.label} 防守中・${postureObj.icon} ${ex.posture}</span>
          </div>

          <!-- 清楚標示「攻擊方 ➔ 防禦方」，避免誤解傷害歸屬 -->
          <div class="defense-matchup-bar">
            <div class="defense-side atk">
              ${DATA.renderPokemonImg(attacker.pokemon.id, { flipX: attacker.index === 0 })}
              <div>
                <div class="defense-role">⚔️ 攻擊方</div>
                <div class="defense-name">${attacker.pokemon.name}</div>
                <div class="defense-sub">【${def.move.name}】原傷 ${def.rawDamage}</div>
              </div>
            </div>
            <div class="defense-arrow">➔</div>
            <div class="defense-side def">
              ${DATA.renderPokemonImg(defender.pokemon.id, { flipX: defender.index === 0 })}
              <div>
                <div class="defense-role">🛡️ 防禦方（減傷）</div>
                <div class="defense-name">${defender.pokemon.name}</div>
                <div class="defense-sub">${isHpMode ? `目前 HP ${defender.hp}` : defender.label}</div>
              </div>
            </div>
          </div>

          <p style="margin:0 0 10px;font-weight:800;font-size:0.9rem;color:#0369a1">
            請 ${defender.label} 模仿下方姿勢，<strong>減低 ${attacker.pokemon.name} 對 ${defender.pokemon.name} 造成的傷害</strong>（獨立擋下 10 傷／協助擋下 5 傷，不會反彈）：
          </p>

          <div class="kid-cue-box">「${ex.cue}」</div>

          <div class="action-split">
            <div>
              ${STICK.renderExerciseVisual(ex, { forceStick: ui.forceStick, gender: app.demoGender })}
              ${(STORAGE.getPhotoSync(ex.id) || (DATA.getExerciseArt && DATA.getExerciseArt(ex.id, app.demoGender))) ? `
                <div style="display:flex;gap:6px;margin-top:8px">
                  ${(DATA.getExerciseArt && DATA.getExerciseArt(ex.id, app.demoGender)) && !STORAGE.getPhotoSync(ex.id) && !ui.forceStick ? `
                    <button class="nav-btn" style="flex:1" data-action="set-demo-gender" data-val="${app.demoGender === 'boy' ? 'girl' : 'boy'}">
                      ${app.demoGender === 'boy' ? '👧 換女孩示範' : '👦 換男孩示範'}
                    </button>
                  ` : ''}
                  <button class="nav-btn" style="flex:1" data-action="toggle-force-stick">
                    ${ui.forceStick ? (STORAGE.getPhotoSync(ex.id) ? '📷 切回診所照片' : '🎨 切回標準插畫') : '🏃 火柴人'}
                  </button>
                </div>
              ` : ''}
            </div>
            <div>
              <div class="goal-card">
                <div class="goal-title">🛡️ 防禦姿勢目標</div>
                <div class="goal-value">${ex.name} — ${ex.baseDisplay}</div>
              </div>

              <div class="helper-bar">
                <span style="font-weight:900;font-size:0.9rem">⏱️ 姿勢倒數：</span>
                <span class="timer-display">${ui.timerLeft} 秒</span>
                <button class="helper-btn" data-action="toggle-timer">${ui.timerRunning ? '⏸ 暫停' : '▶ 開始倒數'}</button>
                <button class="helper-btn secondary" data-action="reset-timer" data-sec="${ex.scaledBase}">↺ 重設</button>
              </div>
            </div>
          </div>

          <div class="therapist-panel">
            <div class="judge-grid">
              <button class="judge-btn fail" data-action="judge-defense" data-res="failed">
                <span>❌ 未能完成</span>
                <small>${defender.pokemon.name}受 ${dmgFail} 傷${isHpMode ? ` (${defender.hp}→${Math.max(0, defender.hp - dmgFail)})` : ''}</small>
              </button>
              <button class="judge-btn assisted" data-action="judge-defense" data-res="assisted">
                <span>🤝 協助防禦</span>
                <small>擋 5 傷！${defender.pokemon.name}受 ${dmgAss}${isHpMode ? ` (${defender.hp}→${Math.max(0, defender.hp - dmgAss)})` : ''}</small>
              </button>
              <button class="judge-btn independent" data-action="judge-defense" data-res="independent">
                <span>🛡️ 獨立防禦</span>
                <small>擋 10 傷！${defender.pokemon.name}受 ${dmgInd}${isHpMode ? ` (${defender.hp}→${Math.max(0, defender.hp - dmgInd)})` : ''}</small>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // ==================== 畫面 3：療程紀錄摘要 ====================
  function renderSummaryScreen() {
    const b = app.battle;
    const sum = ENGINE.buildSessionSummary(b);
    const winner = b.winnerIndex === 0 ? b.players[0] : (b.winnerIndex === 1 ? b.players[1] : null);
    const maxDomain = Math.max(1, ...Object.values(sum.domainCounts));

    return `
      <div class="card hero-banner" style="margin-bottom:18px">
        <div style="font-size:2.6rem;margin-bottom:6px">🏆✨🎉</div>
        <h1>
          ${b.config.ruleMode === 'rounds'
            ? '太棒了！今日大肌肉練習全數完成！'
            : (winner ? `恭喜 ${winner.label}（${winner.pokemon.name}）獲得勝利！` : '今日大肌肉對戰完成！')}
        </h1>
        <p>共進行約 ${sum.elapsedMin} 分鐘・完成 ${sum.completed} 項大肌肉動作</p>
      </div>

      <div class="card" style="margin-bottom:16px">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
          <h2 class="section-title" style="margin:0">📊 治療師療程紀錄摘要</h2>
          <button class="nav-btn primary" data-action="copy-summary">📋 一鍵複製臨床紀錄文字</button>
        </div>

        <div class="summary-stats">
          <div class="stat-box"><div class="stat-num">${sum.completed}</div><div class="stat-label">成功完成動作</div></div>
          <div class="stat-box"><div class="stat-num" style="color:#16a34a">${sum.independent}</div><div class="stat-label">⭐ 獨立完成</div></div>
          <div class="stat-box"><div class="stat-num" style="color:#0284c7">${sum.assisted}</div><div class="stat-label">🤝 協助完成</div></div>
          <div class="stat-box"><div class="stat-num" style="color:#d97706">${sum.bonusCount}</div><div class="stat-label">✨ 達成加碼獎賞</div></div>
          <div class="stat-box"><div class="stat-num" style="color:#64748b">${sum.failed}</div><div class="stat-label">未完成次數</div></div>
        </div>

        <div class="setup-grid">
          <div>
            <h3 style="margin:0 0 10px;font-size:1rem">五大訓練領域完成次數</h3>
            ${Object.values(DATA.DOMAINS).map((d) => {
              const cnt = sum.domainCounts[d.id] || 0;
              const pct = Math.round((cnt / maxDomain) * 100);
              return `
                <div class="bar-row">
                  <span style="width:140px">${d.icon} ${d.label}</span>
                  <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${d.color}"></div></div>
                  <span style="width:28px;text-align:right">${cnt}</span>
                </div>
              `;
            }).join('')}
          </div>

          <div>
            <h3 style="margin:0 0 10px;font-size:1rem">身體姿勢覆蓋分布</h3>
            <div class="pill-group">
              ${Object.values(DATA.POSTURES).map((p) => `
                <div style="padding:10px 14px;border-radius:14px;background:#f8fafc;border:2px solid #cbd5e1;font-weight:900">
                  ${p.icon} ${p.label}：<span style="color:#2563eb">${sum.postureCounts[p.label] || 0}</span> 次
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <h3 style="margin:18px 0 8px;font-size:1rem">動作執行明細</h3>
        ${sum.records.length ? `
          <div style="overflow-x:auto">
            <table class="log-table">
              <thead>
                <tr><th>#</th><th>玩家</th><th>動作編號與名稱</th><th>姿勢／難度</th><th>結果</th></tr>
              </thead>
              <tbody>
                ${sum.records.map((r, i) => `
                  <tr>
                    <td>${i + 1}</td>
                    <td>${r.playerLabel}</td>
                    <td><strong>${r.exerciseId}</strong> ${r.exerciseName} <small style="color:#64748b">(${r.moveName})</small></td>
                    <td>${r.posture}・${r.difficulty}</td>
                    <td>
                      ${r.result === 'independent' ? '<span class="tag tag-ind">⭐ 獨立完成</span>' : (r.result === 'assisted' ? '<span class="tag tag-ass">🤝 協助完成</span>' : '<span class="tag tag-fail">未完成</span>')}
                      ${r.bonusAchieved ? '<span class="tag tag-bonus">✨ 加碼獎賞</span>' : ''}
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        ` : '<p style="color:#64748b">尚無完成動作紀錄。</p>'}
      </div>

      <div style="text-align:center;display:flex;justify-content:center;gap:12px;flex-wrap:wrap">
        <button class="big-cta" data-action="rematch">🔁 同設定再玩一局</button>
        <button class="nav-btn" style="padding:14px 24px;font-size:1rem" data-action="go-setup">🏠 回到開局設定</button>
      </div>
    `;
  }

  // ==================== 畫面 4：120 項動作資料庫與示範照片管理 ====================
  function renderDatabaseScreen() {
    const f = app.dbFilter;
    const filtered = DATA.EXERCISES.filter((ex) => {
      if (f.difficulty !== 'ALL' && ex.difficulty !== f.difficulty) return false;
      if (f.posture !== 'ALL' && ex.posture !== f.posture) return false;
      if (f.domain !== 'ALL' && ex.domain !== f.domain) return false;
      if (f.intensity !== 'ALL' && String(ex.intensity) !== String(f.intensity)) return false;
      if (f.type !== 'ALL' && ex.type !== f.type) return false;
      return true;
    });

    return `
      <div class="card" style="margin-bottom:16px">
        <h2 class="section-title">📚 兒科大肌肉動作資料庫（共 120 項・100% 無道具・5 大領域・7 種姿勢）</h2>
        <p style="margin:0 0 12px;font-size:0.9rem;color:#475569;font-weight:600">
          每個難度（輕／中／高／困難）皆含 30 項動作，並細分為「基礎／標準／進階」三階強度，自動對應對戰中的 ⭐輕招／⭐⭐中招／⭐⭐⭐大招 與防禦姿勢；您可為任一動作上傳本機實拍示範照。
        </p>

        <div class="filter-bar">
          ${['ALL', 'L1', 'L2', 'L3', 'L4'].map((d) => `
            <button class="pill-btn ${f.difficulty === d ? 'active' : ''}" data-action="db-filter" data-key="difficulty" data-val="${d}">
              ${d === 'ALL' ? '全部難度 (120)' : `${DATA.DIFFICULTIES[d].label} (30)`}
            </button>
          `).join('')}
        </div>
        <div class="filter-bar">
          ${['ALL', '1', '2', '3'].map((lv) => `
            <button class="pill-btn ${String(f.intensity) === lv ? 'active' : ''}" data-action="db-filter" data-key="intensity" data-val="${lv}">
              ${lv === 'ALL' ? '全部招式強度' : DATA.INTENSITIES[lv].badge + '・' + DATA.INTENSITIES[lv].label}
            </button>
          `).join('')}
        </div>
        <div class="filter-bar">
          ${['ALL', '站姿', '跪姿', '坐姿', '俯臥', '仰臥', '側臥', '轉換'].map((p) => `
            <button class="pill-btn ${f.posture === p ? 'active' : ''}" data-action="db-filter" data-key="posture" data-val="${p}">
              ${p === 'ALL' ? '全部 7 種姿勢' : `${DATA.POSTURES[p].icon} ${p}`}
            </button>
          `).join('')}
        </div>
        <div class="filter-bar">
          ${['ALL', 'balance', 'lower', 'bilateral', 'upper', 'agility'].map((dm) => `
            <button class="pill-btn ${f.domain === dm ? 'active' : ''}" data-action="db-filter" data-key="domain" data-val="${dm}">
              ${dm === 'ALL' ? '全部 5 大領域' : `${DATA.DOMAINS[dm].icon} ${DATA.DOMAINS[dm].label}`}
            </button>
          `).join('')}
          ${['ALL', 'posture', 'repeat'].map((t) => `
            <button class="pill-btn ${f.type === t ? 'active' : ''}" data-action="db-filter" data-key="type" data-val="${t}">
              ${t === 'ALL' ? '全部類型' : (t === 'posture' ? '靜態姿勢模仿 (49)' : '動態重複動作 (71)')}
            </button>
          `).join('')}
        </div>
        <div class="filter-bar" style="align-items:center">
          <span style="font-size:0.84rem;font-weight:900;color:#334155">示範角色：</span>
          <button class="pill-btn ${app.demoGender === 'boy' ? 'active' : ''}" data-action="set-demo-gender" data-val="boy">👦 男孩示範 (${DATA.getArtCoverageCount('boy')})</button>
          <button class="pill-btn ${app.demoGender === 'girl' ? 'active' : ''}" data-action="set-demo-gender" data-val="girl">👧 女孩示範 (${DATA.getArtCoverageCount('girl')})</button>
        </div>
        <div style="font-size:0.86rem;font-weight:800;color:#2563eb">目前顯示：${filtered.length} 項動作（🎨 ${app.demoGender === 'boy' ? '男孩' : '女孩'}標準插畫：${DATA.getArtCoverageCount(app.demoGender)} / 120 項）</div>
      </div>

      <div class="db-grid">
        ${filtered.map((ex) => {
          const hasPhoto = !!STORAGE.getPhotoSync(ex.id);
          const diff = DATA.DIFFICULTIES[ex.difficulty];
          const domain = DATA.DOMAINS[ex.domain];
          const intObj = DATA.INTENSITIES[ex.intensity];
          return `
            <div class="db-card">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap">
                <strong>${ex.id}</strong>
                <div>
                  <span class="tag" style="background:${diff.bg};border:1px solid ${diff.border}">${diff.short}</span>
                  <span class="tag" style="background:${intObj.bg};color:${intObj.color}">${intObj.label}</span>
                  <span class="tag" style="background:#e0f2fe;color:#075985">${DATA.POSTURES[ex.posture].icon} ${ex.posture}</span>
                </div>
              </div>
              <div class="db-visual">${STICK.renderExerciseVisual(ex)}</div>
              <div style="font-weight:900;font-size:0.98rem">${ex.name}</div>
              <div style="font-size:0.8rem;color:#475569;font-weight:700">${domain.icon} ${domain.label} ・ ${ex.type === 'posture' ? '姿勢模仿' : '重複動作'}</div>
              <div style="font-size:0.82rem;background:#f8fafc;padding:6px 8px;border-radius:10px">
                <div><strong>基本：</strong>${ex.baseText}</div>
                <div style="color:#b45309"><strong>✨ 獎賞：</strong>${ex.bonusText}</div>
              </div>
              <div style="font-size:0.8rem;color:#64748b">💬 「${ex.cue}」</div>
              <div class="upload-row">
                <label class="upload-label">
                  📷 ${hasPhoto ? '更換示範照' : '上傳示範照'}
                  <input type="file" accept="image/*" style="display:none" data-upload-id="${ex.id}" />
                </label>
                ${hasPhoto ? `<button class="reset-photo-btn" data-action="delete-photo" data-id="${ex.id}">🔄 還原</button>` : ''}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderSoundLabModal() {
    if (!app.soundLabOpen) return '';
    const elements = [
      { type: '火', title: '🔥 火屬性（fire.mp3）', desc: '火焰攻擊音效（Fire Spin）' },
      { type: '水', title: '💧 水屬性（water.mp3）', desc: '水系攻擊音效（Water Sport）' },
      { type: '雷', title: '⚡ 雷屬性（electric.mp3）', desc: '雷電攻擊音效（Thunderbolt）' },
      { type: '草', title: '🌿 草屬性（grass.mp3）', desc: '草系攻擊音效（Leaf Blade）' },
      { type: '一般', title: '⭐ 一般屬性（normal.mp3）', desc: '一般攻擊音效（Mega Punch）' },
      { type: '鋼', title: '🛡️ 鋼屬性（steel.mp3）', desc: '鋼系攻擊音效（Steel Wing）' },
      { type: '超', title: '🔮 超能力（psychic.mp3）', desc: '超能攻擊音效（Psych Up）' },
      { type: '惡', title: '🌙 惡屬性（dark.mp3）', desc: '惡系攻擊音效（Crunch）' }
    ];
    return `
      <div class="modal-backdrop">
        <div class="modal-box">
          <div class="sheet-handle"></div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
            <h2 style="margin:0;font-size:1.25rem">✨ 寶可夢元素特效 ＆ 音效試看室</h2>
            <button class="nav-btn" data-action="close-sound-lab">關閉</button>
          </div>
          <div class="preview-mini-stage">
            <div class="preview-mini-poke">${DATA.renderPokemonImg('pikachu', { flipX: true })}</div>
            <div style="font-weight:900;color:#64748b;font-size:0.88rem">${app.previewVfx ? '' : '點擊下方任一元素，立即預覽動畫與原版音效！'}</div>
            <div class="preview-mini-poke">${DATA.renderPokemonImg('charmander', { flipX: false })}</div>
            ${VFX && app.previewVfx ? VFX.renderStageOverlay(app.previewVfx) : ''}
          </div>
          <div class="moves-grid" style="margin-bottom:12px">
            ${elements.map((el) => {
              const t = DATA.TYPES[el.type];
              return `
                <button class="move-card" style="border-color:${t.color};background:${t.bg}"
                  data-action="preview-elem-sfx" data-type="${el.type}">
                  <div class="move-card-head">
                    <span class="move-title" style="color:${t.text}">${el.title}</span>
                    <span class="tag" style="background:#fff;color:${t.text}">▶ 試看</span>
                  </div>
                  <div style="font-size:0.8rem;color:#334155;font-weight:700">${el.desc}</div>
                </button>
              `;
            }).join('')}
          </div>
          <div class="pill-group">
            <button class="pill-btn" data-action="preview-misc-sfx" data-kind="buff">🔥 攻防強化（劍舞＋boost.mp3）</button>
            <button class="pill-btn" data-action="preview-misc-sfx" data-kind="heal">💚 補血回復（星光愛心＋recover.mp3）</button>
            <button class="pill-btn" data-action="preview-misc-sfx" data-kind="def-ind">🛡️ 完美防禦（保護泡泡）</button>
            <button class="pill-btn" data-action="preview-misc-sfx" data-kind="def-ass">🛡️ 協助防禦（保護泡泡）</button>
            <button class="pill-btn" data-action="preview-misc-sfx" data-kind="victory">🏆 勝利配樂（victory.mp3）</button>
          </div>
        </div>
      </div>
    `;
  }

  function render() {
    const root = document.getElementById('app');
    let body = '';
    if (app.screen === 'setup') body = renderSetupScreen() + renderLoadoutModal();
    else if (app.screen === 'battle') body = renderBattleScreen();
    else if (app.screen === 'summary') body = renderSummaryScreen();
    else if (app.screen === 'database') body = renderDatabaseScreen();

    root.innerHTML = `
      ${renderTopbar()}
      <main class="app-container ${app.screen === 'battle' ? 'in-battle' : ''}">
        ${app.screen === 'battle' ? '' : renderIosInstallTip()}
        ${body}
      </main>
      ${renderIosTabBar()}
      ${renderSoundLabModal()}
      ${app.toastMsg ? `<div class="ios-toast">${app.toastMsg}</div>` : ''}
    `;
  }

  function startCountdown() {
    if (app.actionUi.timerRunning) {
      clearInterval(app.countdownIntervalId);
      app.countdownIntervalId = null;
      app.actionUi.timerRunning = false;
      render();
      return;
    }
    if (app.actionUi.timerLeft <= 0) return;
    app.actionUi.timerRunning = true;
    AUDIO.tick();
    render();
    app.countdownIntervalId = setInterval(() => {
      app.actionUi.timerLeft = Math.max(0, app.actionUi.timerLeft - 1);
      if (app.actionUi.timerLeft > 0) {
        AUDIO.tick();
      } else {
        AUDIO.timerDone();
        clearInterval(app.countdownIntervalId);
        app.countdownIntervalId = null;
        app.actionUi.timerRunning = false;
      }
      render();
    }, 1000);
  }

  // 全域事件委派
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;

    if (action === 'set-demo-gender') {
      AUDIO.click();
      app.demoGender = btn.dataset.val === 'girl' ? 'girl' : 'boy';
      window.PLAKORO_DEMO_GENDER = app.demoGender;
      try { localStorage.setItem('plakoro_demo_gender', app.demoGender); } catch (_) {}
      render();
      return;
    }
    if (action === 'toggle-mute') {
      const nowMuted = AUDIO.toggleMute();
      if (!nowMuted && app.screen === 'battle') {
        AUDIO.startBattleBgm();
      }
      render();
      return;
    }
    if (action === 'toggle-bgm') {
      AUDIO.toggleBgm(app.screen === 'battle');
      render();
      return;
    }
    if (action === 'open-sound-lab') {
      AUDIO.click();
      app.soundLabOpen = true;
      render();
      return;
    }
    if (action === 'close-sound-lab') {
      AUDIO.click();
      AUDIO.stopPreview();
      AUDIO.stopVictory();
      app.soundLabOpen = false;
      app.previewVfx = null;
      if (app.previewVfxTimerId) clearTimeout(app.previewVfxTimerId);
      render();
      return;
    }
    if (action === 'preview-elem-sfx') {
      const t = btn.dataset.type;
      AUDIO.stopVictory();
      AUDIO.elementAttack(t, 3, { preview: true });
      app.previewVfx = {
        id: Date.now() + Math.random(),
        kind: 'attack',
        attackerIdx: 0,
        defenderIdx: 1,
        moveType: t,
        moveName: `${t}屬性攻擊`,
        rawDamage: 25,
        shieldBlock: 0,
        finalDamage: 25,
        isPerfect: false
      };
      if (app.previewVfxTimerId) clearTimeout(app.previewVfxTimerId);
      app.previewVfxTimerId = setTimeout(() => { app.previewVfx = null; render(); }, 1350);
      render();
      return;
    }
    if (action === 'preview-misc-sfx') {
      const k = btn.dataset.kind;
      AUDIO.stopVictory();
      if (k === 'victory') {
        AUDIO.victory();
        showToast('🏆 正在播放勝利配樂（victory.mp3）');
        return;
      }
      if (k === 'def-ind' || k === 'def-ass') {
        const isInd = k === 'def-ind';
        AUDIO.elementAttack('火', 1, { preview: true });
        setTimeout(() => AUDIO.defenseShield(isInd ? 'independent' : 'assisted'), 260);
        app.previewVfx = {
          id: Date.now() + Math.random(),
          kind: 'attack',
          attackerIdx: 0,
          defenderIdx: 1,
          moveType: '火',
          moveName: '火花',
          rawDamage: 20,
          shieldBlock: isInd ? 10 : 5,
          finalDamage: isInd ? 10 : 15,
          defenseResult: isInd ? 'independent' : 'assisted'
        };
      } else if (k === 'buff') {
        AUDIO.boost({ preview: true });
        app.previewVfx = {
          id: Date.now() + Math.random(),
          kind: 'support',
          attackerIdx: 0,
          defenderIdx: 1,
          moveType: '火',
          moveName: '高溫蓄力',
          buffAmt: 20,
          selfShieldAmt: 0,
          healAmt: 0
        };
      } else if (k === 'heal') {
        AUDIO.recover({ preview: true });
        app.previewVfx = {
          id: Date.now() + Math.random(),
          kind: 'support',
          attackerIdx: 0,
          defenderIdx: 1,
          moveType: '草',
          moveName: '終極吸取',
          buffAmt: 0,
          selfShieldAmt: 0,
          healAmt: 20
        };
      }
      if (app.previewVfxTimerId) clearTimeout(app.previewVfxTimerId);
      app.previewVfxTimerId = setTimeout(() => { app.previewVfx = null; render(); }, 1350);
      render();
      return;
    }
    if (action === 'dismiss-ios-tip') {
      app.iosTipDismissed = true;
      render();
      return;
    }
    if (action === 'go-battle') {
      if (app.battle) {
        AUDIO.click();
        app.soundLabOpen = false;
        app.screen = 'battle';
        AUDIO.startBattleBgm();
        render();
      }
      return;
    }
    if (action === 'go-setup') {
      clearTimers();
      AUDIO.stopBattleBgm();
      AUDIO.stopVictory();
      AUDIO.click();
      app.soundLabOpen = false;
      app.screen = 'setup';
      render();
      return;
    }
    if (action === 'go-db') {
      clearTimers();
      AUDIO.stopBattleBgm();
      AUDIO.stopVictory();
      AUDIO.click();
      app.soundLabOpen = false;
      app.screen = 'database';
      render();
      return;
    }

    // 設定頁互動
    if (action === 'set-mode') {
      AUDIO.click();
      app.setup.mode = btn.dataset.val;
      render();
    } else if (action === 'set-rule-mode') {
      AUDIO.click();
      app.setup.ruleMode = btn.dataset.val;
      render();
    } else if (action === 'set-hp') {
      AUDIO.click();
      app.setup.maxHp = Number(btn.dataset.val);
      render();
    } else if (action === 'set-rounds') {
      AUDIO.click();
      app.setup.maxRounds = Number(btn.dataset.val);
      render();
    } else if (action === 'set-weakness') {
      AUDIO.click();
      app.setup.weaknessEnabled = btn.dataset.val === '1';
      render();
    } else if (action === 'set-defense') {
      AUDIO.click();
      app.setup.defenseEnabled = btn.dataset.val === '1';
      render();
    } else if (action === 'set-first') {
      AUDIO.click();
      app.setup.firstTurn = Number(btn.dataset.val);
      render();
    } else if (action === 'rand-first') {
      AUDIO.click();
      app.setup.firstTurn = Math.random() < 0.5 ? 0 : 1;
      showToast(`🎲 抽籤結果：${app.setup.firstTurn === 0 ? 'P1' : 'P2'} 先攻！`);
    } else if (action === 'pick-poke') {
      AUDIO.click();
      const idx = Number(btn.dataset.player);
      const val = btn.dataset.val;
      if (idx === 0) {
        app.setup.p1PokemonId = val;
        app.setup.p1MoveIds = ENGINE.getDefaultMoveIds(val);
      } else {
        app.setup.p2PokemonId = val;
        app.setup.p2MoveIds = ENGINE.getDefaultMoveIds(val);
      }
      render();
    } else if (action === 'pick-diff') {
      AUDIO.click();
      const idx = Number(btn.dataset.player);
      if (idx === 0) app.setup.p1Difficulty = btn.dataset.val;
      else app.setup.p2Difficulty = btn.dataset.val;
      render();
    } else if (action === 'open-loadout') {
      AUDIO.click();
      app.loadoutModalPlayer = Number(btn.dataset.player);
      render();
    } else if (action === 'close-loadout') {
      AUDIO.click();
      app.loadoutModalPlayer = null;
      render();
    } else if (action === 'toggle-loadout-move') {
      AUDIO.click();
      const idx = Number(btn.dataset.player);
      const moveId = btn.dataset.move;
      const list = idx === 0 ? app.setup.p1MoveIds.slice() : app.setup.p2MoveIds.slice();
      const pos = list.indexOf(moveId);
      if (pos >= 0) {
        if (list.length > 1) list.splice(pos, 1);
      } else if (list.length < 4) {
        list.push(moveId);
      }
      if (idx === 0) app.setup.p1MoveIds = list;
      else app.setup.p2MoveIds = list;
      render();
    } else if (action === 'start-battle' || action === 'rematch') {
      clearTimers();
      AUDIO.stopVictory();
      app.activeVfx = null;
      AUDIO.startBattleBgm();
      app.battle = ENGINE.createBattle(app.setup);
      app.screen = 'battle';
      render();
    }

    // 對戰頁互動
    else if (action === 'select-move') {
      AUDIO.click();
      if (ENGINE.selectMove(app.battle, btn.dataset.move)) {
        initActionModalState(app.battle.pendingAction.exercise);
        render();
      }
    } else if (action === 'cancel-action') {
      clearTimers();
      AUDIO.click();
      ENGINE.cancelPendingAction(app.battle);
      render();
    } else if (action === 'toggle-force-stick') {
      AUDIO.click();
      app.actionUi.forceStick = !app.actionUi.forceStick;
      render();
    } else if (action === 'toggle-timer') {
      startCountdown();
    } else if (action === 'reset-timer') {
      clearTimers();
      app.actionUi.timerLeft = Number(btn.dataset.sec) || 5;
      render();
    } else if (action === 'inc-rep') {
      AUDIO.tick();
      app.actionUi.repCount += 1;
      if (app.battle && app.battle.pendingAction && app.actionUi.repCount === app.battle.pendingAction.exercise.scaledBase) {
        AUDIO.timerDone();
      }
      render();
    } else if (action === 'reset-rep') {
      AUDIO.click();
      app.actionUi.repCount = 0;
      render();
    } else if (action === 'judge-attack') {
      clearTimers();
      const res = btn.dataset.res;
      const bonus = app.actionUi.bonusChecked;
      ENGINE.resolvePlayerAction(app.battle, res, bonus);

      if (app.battle.phase === 'defense_posture') {
        if (res === 'independent') AUDIO.perfectEnergy();
        else AUDIO.click();
        initActionModalState(app.battle.pendingDefense.defenseExercise);
        render();
      } else {
        const ended = app.battle.phase === 'finished';
        triggerVfxPlayback(app.battle.lastVfx, ended ? () => {
          AUDIO.victory();
          app.screen = 'summary';
          render();
        } : null);
        render();
      }
    } else if (action === 'trigger-ai-turn') {
      if (!app.battle || app.battle.phase !== 'ai_thinking' || app.activeVfx) return;
      AUDIO.click();
      const res = ENGINE.runAITurn(app.battle);
      if (res && res.triggeredDefense) {
        AUDIO.elementAttack(res.move.type);
        initActionModalState(app.battle.pendingDefense.defenseExercise);
        render();
      } else if (res) {
        const ended = app.battle.phase === 'finished';
        triggerVfxPlayback(app.battle.lastVfx, ended ? () => {
          AUDIO.victory();
          app.screen = 'summary';
          render();
        } : null);
        render();
      }
    } else if (action === 'judge-defense') {
      clearTimers();
      const res = btn.dataset.res;
      ENGINE.resolveDefensePosture(app.battle, res);

      const ended = app.battle.phase === 'finished';
      triggerVfxPlayback(app.battle.lastVfx, ended ? () => {
        AUDIO.victory();
        app.screen = 'summary';
        render();
      } : null);
      render();
    } else if (action === 'finish-early') {
      clearTimers();
      AUDIO.stopBattleBgm();
      AUDIO.click();
      app.battle.phase = 'finished';
      app.screen = 'summary';
      render();
    }

    // 摘要頁複製紀錄
    else if (action === 'copy-summary') {
      const txt = ENGINE.formatSummaryPlainText(app.battle);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(() => showToast('📋 已複製臨床訓練紀錄文字！'));
      } else {
        const ta = document.createElement('textarea');
        ta.value = txt;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        showToast('📋 已複製臨床訓練紀錄文字！');
      }
    }

    // 資料庫篩選與刪除自訂照
    else if (action === 'db-filter') {
      AUDIO.click();
      app.dbFilter[btn.dataset.key] = btn.dataset.val;
      render();
    } else if (action === 'delete-photo') {
      AUDIO.click();
      STORAGE.deletePhoto(btn.dataset.id).then(() => {
        showToast('🔄 已還原預設可愛火柴人！');
      });
    }
  });

  // 監聽 Checkbox 與照片上傳
  document.addEventListener('change', (e) => {
    const target = e.target;
    if (target.dataset && target.dataset.action === 'toggle-bonus-check') {
      app.actionUi.bonusChecked = target.checked;
      AUDIO.click();
      render();
      return;
    }
    if (target.dataset && target.dataset.uploadId && target.files && target.files[0]) {
      const exId = target.dataset.uploadId;
      const file = target.files[0];
      STORAGE.processImageFile(file)
        .then((dataUrl) => STORAGE.savePhoto(exId, dataUrl))
        .then(() => showToast(`📷 已儲存 ${exId} 診所示範照片！`))
        .catch(() => showToast('⚠️ 照片讀取失敗，請換一張圖片試試'));
    }
  });

  // 啟動應用程式
  STORAGE.loadAllPhotos().then(() => {
    render();
  });
})();
