// PLAKORO 大肌肉對戰網頁遊戲 — UI 與互動控制器（支援 1v1 / 2v2 / 3v3、多人合作動作與學校器材選項）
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

  function makeSlot(pokemonId, difficulty) {
    return {
      name: '',
      pokemonId,
      difficulty: difficulty || 'L2',
      moveIds: ENGINE.getDefaultMoveIds(pokemonId)
    };
  }

  const app = {
    screen: 'setup', // 'setup' | 'battle' | 'summary' | 'database'
    demoGender: savedGender, // 'boy' | 'girl'
    setup: {
      teamSize: 1, // 1 | 2 | 3
      mode: '1p', // '1p' (藍隊真人 vs 紅隊 AI) | '2p' (藍隊真人 vs 紅隊真人)
      ruleMode: 'hp', // 'hp' | 'rounds'
      hpMode: 'individual', // 'individual' | 'shared'
      maxHp: 90,
      sharedMaxHp: 120,
      maxRounds: 4,
      weaknessEnabled: true,
      defenseEnabled: true,
      assistDefenseEnabled: true,
      teamComboEnabled: true,
      enabledEquipment: [], // e.g. ['ball', 'beanbag', 'hoop', 'cone', 'line', 'bench']
      firstTurn: 0,
      team0: [makeSlot('pikachu', 'L2'), makeSlot('bulbasaur', 'L2'), makeSlot('squirtle', 'L2')],
      team1: [makeSlot('charmander', 'L2'), makeSlot('gengar', 'L2'), makeSlot('lucario', 'L2')],
      activeSlot: [0, 0] // 2v2 / 3v3 設定頁各隊當前編輯的隊員索引
    },
    battle: null,
    activeVfx: null,
    previewVfx: null,
    previewVfxTimerId: null,
    loadoutModalTarget: null, // null | { teamIdx, slotIdx }
    soundLabOpen: false,
    dbFilter: { category: 'ALL', equipment: 'ALL', difficulty: 'ALL', posture: 'ALL', domain: 'ALL', intensity: 'ALL', type: 'ALL' },
    actionUi: {
      bonusChecked: false,
      teammateAssistChecked: false,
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
    if (app.aiTimerId) { clearTimeout(app.aiTimerId); app.aiTimerId = null; }
    if (app.vfxTimerId) { clearTimeout(app.vfxTimerId); app.vfxTimerId = null; }
    if (app.finishTimerId) { clearTimeout(app.finishTimerId); app.finishTimerId = null; }
    if (app.countdownIntervalId) { clearInterval(app.countdownIntervalId); app.countdownIntervalId = null; }
    app.actionUi.timerRunning = false;
  }

  function playVfxAudio(vfx) {
    if (!vfx) return;
    if (vfx.kind === 'miss') {
      AUDIO.miss();
      return;
    }
    if (vfx.isTeamCombo) {
      AUDIO.perfectEnergy();
      setTimeout(() => AUDIO.elementAttack(vfx.moveType, 3), 260);
      setTimeout(() => AUDIO.recover(), 760);
      return;
    }
    if (vfx.kind === 'support') {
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
      teammateAssistChecked: false,
      forceStick: false,
      timerLeft: exercise && exercise.unit === '秒' ? (exercise.scaledBase || exercise.baseNum) : 0,
      timerRunning: false,
      repCount: 0
    };
  }

  function renderEquipTag(ex) {
    if (!ex || !ex.equipment || !DATA.EQUIPMENT || !DATA.EQUIPMENT[ex.equipment]) return '';
    const eq = DATA.EQUIPMENT[ex.equipment];
    return `<span class="tag" style="background:${eq.bg};color:${eq.color};border:1px solid ${eq.color}44">${eq.icon} ${eq.short}</span>`;
  }

  function renderCoopTag(ex) {
    if (!ex || !ex.coop) return '';
    return `<span class="tag" style="background:#fef3c7;color:#b45309;border:1px solid #f59e0b">🤝 多人合作</span>`;
  }

  function renderTopbar() {
    if (app.screen === 'battle') return '';
    const photoCount = STORAGE.getPhotoCount();
    const totalEx = DATA.getAllExercises ? DATA.getAllExercises().length : DATA.EXERCISES.length;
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
          <button class="nav-btn desktop-only-nav ${app.screen === 'database' ? 'primary' : ''}" data-action="go-db">📚 ${totalEx} 項動作庫＆照片${photoCount ? ` (${photoCount})` : ''}</button>
          <button class="nav-btn desktop-only-nav" data-action="open-sound-lab">✨ 音效＆特效預覽</button>
          <button class="nav-btn compact-audio-btn" data-action="toggle-bgm" aria-label="切換背景音樂">${bgmMuted ? '🎵 配樂關' : '🎶 配樂開'}</button>
          <button class="nav-btn compact-audio-btn" data-action="toggle-mute" aria-label="切換靜音">${muted ? '🔇 靜音' : '🔊 音效開'}</button>
        </div>
      </header>
    `;
  }

  function renderIosTabBar() {
    const photoCount = STORAGE.getPhotoCount();
    const totalEx = DATA.getAllExercises ? DATA.getAllExercises().length : DATA.EXERCISES.length;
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
          <span class="ios-tab-label">${totalEx} 動作${photoCount ? `(${photoCount})` : ''}</span>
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

  // ==================== 畫面 1：開局設定（支援 1v1 / 2v2 / 3v3 與器材選項） ====================
  function renderSetupScreen() {
    const s = app.setup;
    const isTeam = s.teamSize > 1;
    const eqList = Object.values(DATA.EQUIPMENT || {});
    const activePoolCount = DATA.getActiveExercisePool ? DATA.getActiveExercisePool(s.enabledEquipment).length : DATA.EXERCISES.length;

    const hpChoices = s.hpMode === 'shared'
      ? (s.teamSize === 3 ? [120, 160, 200] : [100, 120, 160])
      : (s.teamSize === 3 ? [40, 50, 60] : (s.teamSize === 2 ? [50, 60, 80] : [60, 90, 120]));
    const curHpVal = s.hpMode === 'shared' ? s.sharedMaxHp : s.maxHp;

    return `
      <div class="card hero-banner">
        <h1>🎲 PLAKORO 大肌肉寶可夢對戰</h1>
        <p>兒科物理治療專用（2–6 歲）｜支援 1v1／2v2／3v3 團隊對戰・120 無道具＋48 學校器材＋16 多人合作動作庫</p>
      </div>

      <div class="card" style="margin-bottom:16px">
        <h2 class="section-title">⚙️ 對戰規模與規則設定</h2>
        <div class="setup-grid">
          <div>
            <div class="rule-row">
              <span class="rule-label">1. 對戰規模（同時上陣・交錯輪流）</span>
              <div class="pill-group">
                <button class="pill-btn ${s.teamSize === 1 ? 'active' : ''}" data-action="set-team-size" data-val="1">⚔️ 1v1 經典</button>
                <button class="pill-btn ${s.teamSize === 2 ? 'active' : ''}" data-action="set-team-size" data-val="2">🤝 2v2 雙打小隊</button>
                <button class="pill-btn ${s.teamSize === 3 ? 'active' : ''}" data-action="set-team-size" data-val="3">🔥 3v3 三人團隊</button>
              </div>
            </div>

            <div class="rule-row">
              <span class="rule-label">2. 陣營控制模式</span>
              <div class="pill-group">
                <button class="pill-btn ${s.mode === '1p' ? 'active' : ''}" data-action="set-mode" data-val="1p">
                  ${isTeam ? '🤖 我方合作打電腦小隊（1–3人）' : '👦 1P vs 電腦 AI'}
                </button>
                <button class="pill-btn ${s.mode === '2p' ? 'active' : ''}" data-action="set-mode" data-val="2p">
                  ${isTeam ? `👫 紅藍真人對抗（2–${s.teamSize * 2}人）` : '👫 2P 輪流對戰'}
                </button>
              </div>
            </div>

            <div class="rule-row">
              <span class="rule-label">3. 賽制與血量方式</span>
              <div class="pill-group">
                <button class="pill-btn ${s.ruleMode === 'hp' ? 'active' : ''}" data-action="set-rule-mode" data-val="hp">❤️ HP 對戰制</button>
                <button class="pill-btn ${s.ruleMode === 'rounds' ? 'active' : ''}" data-action="set-rule-mode" data-val="rounds">⭐ 固定回合練習制</button>
              </div>
            </div>

            ${isTeam && s.ruleMode === 'hp' ? `
              <div class="rule-row">
                <span class="rule-label">3b. 隊伍血量規則（T7 防挫折選項）</span>
                <div class="pill-group">
                  <button class="pill-btn ${s.hpMode === 'individual' ? 'active' : ''}" data-action="set-hp-mode" data-val="individual">❤️ 個別血條（策略集火）</button>
                  <button class="pill-btn ${s.hpMode === 'shared' ? 'active' : ''}" data-action="set-hp-mode" data-val="shared">🌈 全隊共用血條（無淘汰零挫折）</button>
                </div>
              </div>
            ` : ''}
          </div>

          <div>
            ${s.ruleMode === 'hp' ? `
              <div class="rule-row">
                <span class="rule-label">4. ${s.hpMode === 'shared' ? '每隊共用總血量' : '每隻角色初始血量'}</span>
                <div class="pill-group">
                  ${hpChoices.map((v, idx) => `
                    <button class="pill-btn ${curHpVal === v ? 'active' : ''}" data-action="set-hp" data-val="${v}">
                      ${v} HP${idx === 1 ? '（建議）' : ''}
                    </button>
                  `).join('')}
                </div>
              </div>
            ` : `
              <div class="rule-row">
                <span class="rule-label">4. 每隻角色練習回合數</span>
                <div class="pill-group">
                  ${(isTeam ? [2, 3, 4] : [3, 4, 5]).map((r) => `
                    <button class="pill-btn ${s.maxRounds === r ? 'active' : ''}" data-action="set-rounds" data-val="${r}">每隻 ${r} 回合</button>
                  `).join('')}
                </div>
              </div>
            `}

            <div class="rule-row">
              <span class="rule-label">5. 屬性相剋＆防禦機制</span>
              <div class="pill-group">
                <button class="pill-btn ${s.weaknessEnabled ? 'active' : ''}" data-action="set-weakness" data-val="${s.weaknessEnabled ? '0' : '1'}">${s.weaknessEnabled ? '🔥 弱點＋20：開' : '⚖️ 弱點相剋：關'}</button>
                <button class="pill-btn ${s.defenseEnabled ? 'active' : ''}" data-action="set-defense" data-val="${s.defenseEnabled ? '0' : '1'}">${s.defenseEnabled ? '🛡️ 防禦減傷：開' : '⚡ 防禦減傷：關'}</button>
              </div>
            </div>

            ${isTeam ? `
              <div class="rule-row">
                <span class="rule-label">6. 團隊合作特色機制（T5 / T6）</span>
                <div class="pill-group">
                  <button class="pill-btn ${s.teamComboEnabled ? 'active' : ''}" data-action="toggle-team-combo">${s.teamComboEnabled ? '🌟 友情合體大招：開' : '🌟 友情合體大招：關'}</button>
                  ${s.defenseEnabled ? `
                    <button class="pill-btn ${s.assistDefenseEnabled ? 'active' : ''}" data-action="toggle-assist-defense">${s.assistDefenseEnabled ? '🤝 隊友援護防禦：開' : '🤝 隊友援護防禦：關'}</button>
                  ` : ''}
                </div>
              </div>
            ` : ''}

            <div class="rule-row">
              <span class="rule-label">${isTeam ? '7.' : '6.'} 動作示範角色（標準插畫支援男／女切換）</span>
              <div class="pill-group">
                <button class="pill-btn ${app.demoGender === 'boy' ? 'active' : ''}" data-action="set-demo-gender" data-val="boy">👦 男孩示範</button>
                <button class="pill-btn ${app.demoGender === 'girl' ? 'active' : ''}" data-action="set-demo-gender" data-val="girl">👧 女孩示範</button>
              </div>
            </div>
          </div>
        </div>

        <!-- 學校與治療中心常見訓練器材選項 -->
        <div class="equip-picker-box">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
            <span class="rule-label" style="margin:0">🎒 學校／中心訓練器材選項（已啟用題庫：<strong>${activePoolCount}</strong> 項｜預設為純無道具 120 項）</span>
            <div style="display:flex;gap:6px">
              <button class="nav-btn" style="padding:4px 10px;font-size:0.78rem;min-height:32px" data-action="clear-equipment">🧘 純無道具</button>
              <button class="nav-btn" style="padding:4px 10px;font-size:0.78rem;min-height:32px" data-action="select-all-equipment">🎒 全選 6 種器材</button>
            </div>
          </div>
          <div class="pill-group">
            ${eqList.map((eq) => {
              const on = s.enabledEquipment.includes(eq.id);
              return `
                <button class="pill-btn equip-pill ${on ? 'active' : ''}" data-action="toggle-equipment" data-val="${eq.id}">
                  ${on ? '✅ ' : ''}${eq.icon} ${eq.label}
                </button>
              `;
            }).join('')}
          </div>
        </div>

        ${s.mode === '2p' ? `
          <div class="rule-row" style="margin-bottom:0;margin-top:10px;padding-top:8px;border-top:2px dashed #e2e8f0">
            <span class="rule-label">先攻隊伍（真人對抗模式）</span>
            <div class="pill-group">
              <button class="pill-btn ${s.firstTurn === 0 ? 'active' : ''}" data-action="set-first" data-val="0">${isTeam ? '🔵 藍隊先攻' : 'P1 先攻'}</button>
              <button class="pill-btn ${s.firstTurn === 1 ? 'active' : ''}" data-action="set-first" data-val="1">${isTeam ? '🔴 紅隊先攻' : 'P2 先攻'}</button>
              <button class="pill-btn" data-action="rand-first">🎲 隨機抽先攻</button>
            </div>
          </div>
        ` : ''}
      </div>

      <div class="player-setup-grid">
        ${renderTeamSetupCard(0)}
        ${renderTeamSetupCard(1)}
      </div>

      <div style="text-align:center">
        <button class="big-cta" data-action="start-battle">🚀 開始 ${s.teamSize}v${s.teamSize} 大肌肉對戰！</button>
      </div>
    `;
  }

  function renderTeamSetupCard(teamIdx) {
    const s = app.setup;
    const isBlue = teamIdx === 0;
    const isAI = !isBlue && s.mode === '1p';
    const isTeam = s.teamSize > 1;
    const roster = isBlue ? s.team0 : s.team1;
    const slotIdx = Math.min(s.teamSize - 1, s.activeSlot[teamIdx] || 0);
    const slot = roster[slotIdx];
    const poke = ENGINE.getPokemonById(slot.pokemonId);
    const activeMoves = slot.moveIds.map((id) => poke.moves.find((m) => m.id === id)).filter(Boolean);

    const cardTitle = isTeam
      ? (isBlue ? `🔵 藍隊陣容（${s.teamSize} 隻）` : (isAI ? `🤖 紅隊電腦小隊（${s.teamSize} 隻）` : `🔴 紅隊陣容（${s.teamSize} 隻）`))
      : (isBlue ? (s.mode === '1p' ? '👦 小朋友（1P）設定' : '🔵 玩家 1（P1）設定') : (isAI ? '🤖 電腦對手（AI）設定' : '🟠 玩家 2（P2）設定'));

    return `
      <div class="card">
        <h2 class="section-title">${cardTitle}</h2>

        ${isTeam ? `
          <div class="slot-tabs">
            ${roster.slice(0, s.teamSize).map((sl, i) => {
              const pObj = ENGINE.getPokemonById(sl.pokemonId);
              const dObj = DATA.DIFFICULTIES[sl.difficulty];
              const slName = (sl.name && sl.name.trim()) ? sl.name.trim() : `${isBlue ? '藍' : (isAI ? 'AI' : '紅')}${i + 1}`;
              return `
                <button class="slot-tab ${i === slotIdx ? 'active' : ''}" data-action="select-setup-slot" data-team="${teamIdx}" data-slot="${i}">
                  ${DATA.renderPokemonImg(pObj.id)}
                  <div class="slot-tab-info">
                    <strong>${slName}</strong>
                    <small>${pObj.name}${!isAI ? `・${dObj.short}` : ''}</small>
                  </div>
                </button>
              `;
            }).join('')}
          </div>
        ` : ''}

        ${!isAI && isTeam ? `
          <div class="slot-name-row">
            <label style="font-size:0.8rem;font-weight:900;color:#334155">小朋友稱呼（選填）：</label>
            <input type="text" class="slot-name-input" maxlength="10"
              placeholder="${isBlue ? `藍隊 ${slotIdx + 1} 號` : `紅隊 ${slotIdx + 1} 號`}"
              value="${(slot.name || '').replace(/"/g, '&quot;')}"
              data-name-team="${teamIdx}" data-name-slot="${slotIdx}" />
          </div>
        ` : ''}

        <span class="rule-label">${isTeam ? `為第 ${slotIdx + 1} 號隊員選擇寶可夢` : '選擇寶可夢'}（14 種 PLAKORO 角色）</span>
        <div class="poke-grid">
          ${DATA.POKEMON.map((p) => `
            <button class="poke-tile ${p.id === slot.pokemonId ? 'active' : ''}"
              data-action="pick-poke" data-team="${teamIdx}" data-slot="${slotIdx}" data-val="${p.id}">
              ${DATA.renderPokemonImg(p.id)}
              <span>${p.name}</span>
              ${renderTypeTag(p.type)}
            </button>
          `).join('')}
        </div>

        ${!isAI ? `
          <span class="rule-label">大肌肉動作難度分級（每位小朋友可獨立設定）</span>
          <div class="diff-grid">
            ${Object.values(DATA.DIFFICULTIES).map((d) => `
              <button class="diff-btn ${d.id === slot.difficulty ? 'active' : ''}"
                style="--diff-color:${d.color};--diff-bg:${d.bg};--diff-border:${d.border}"
                data-action="pick-diff" data-team="${teamIdx}" data-slot="${slotIdx}" data-val="${d.id}">
                ${d.label}
                <small>${d.age}</small>
              </button>
            `).join('')}
          </div>
        ` : `
          <div style="padding:10px 12px;background:#f8fafc;border-radius:12px;margin-bottom:12px;font-size:0.84rem;font-weight:700;color:#475569">
            ${s.defenseEnabled
              ? `🤖 電腦小隊自動出招；受擊時可由被鎖定的小朋友做「🛡️ 防禦姿勢」${isTeam && s.assistDefenseEnabled ? '，隊友同步援護最高可擋 15 傷！' : '（獨立 －10／協助 －5）！'}`
              : '🤖 電腦小隊自動出招（已關閉防禦機制，受擊直接結算）。'}
          </div>
        `}

        <div class="loadout-bar">
          <div>
            <div style="font-size:0.76rem;color:#64748b;font-weight:800">${poke.name} 攜帶 4 張招式卡（弱點：${poke.weakness}）</div>
            <div class="loadout-moves">${activeMoves.map((m) => m.name).join(' ・ ')}</div>
          </div>
          <button class="nav-btn" data-action="open-loadout" data-team="${teamIdx}" data-slot="${slotIdx}">✏️ 6 選 4</button>
        </div>
      </div>
    `;
  }

  function renderLoadoutModal() {
    if (!app.loadoutModalTarget) return '';
    const { teamIdx, slotIdx } = app.loadoutModalTarget;
    const slot = (teamIdx === 0 ? app.setup.team0 : app.setup.team1)[slotIdx];
    const poke = ENGINE.getPokemonById(slot.pokemonId);
    const moveIds = slot.moveIds;

    return `
      <div class="modal-backdrop">
        <div class="modal-box">
          <div class="sheet-handle"></div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
            <h2 style="margin:0;font-size:1.2rem">✏️ 自訂 ${poke.name} 招式卡（請選滿 4 張：已選 ${moveIds.length}/4）</h2>
            <button class="nav-btn" data-action="close-loadout" ${moveIds.length !== 4 ? 'disabled' : ''}>完成</button>
          </div>
          <div class="moves-grid">
            ${poke.moves.map((m) => {
              const selected = moveIds.includes(m.id);
              const stars = '⭐'.repeat(m.tier);
              return `
                <button class="move-card" style="${selected ? 'border-color:#2563eb;background:#eff6ff' : ''}"
                  data-action="toggle-loadout-move" data-team="${teamIdx}" data-slot="${slotIdx}" data-move="${m.id}">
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

  // ==================== 畫面 2：對戰舞台（相容 1v1 經典＋2v2/3v3 團隊同框固定框） ====================
  function renderBattleScreen() {
    const b = app.battle;
    const isTeam = b.config.teamSize > 1;
    const active = ENGINE.getActiveFighter(b);

    const step1State = b.phase === 'select_move' ? 'active' : 'done';
    const step2State = (b.phase === 'perform_action' || b.phase === 'team_combo') ? 'active' : (b.phase === 'defense_posture' ? 'done' : '');
    const step3State = b.phase === 'defense_posture' ? 'active' : '';
    const muted = AUDIO.isMuted();
    const bgmMuted = AUDIO.isBgmMuted();

    const canCombo = ENGINE.canTriggerTeamCombo(b);

    return `
      <!-- 精簡步驟條 + 內嵌迷你音效／返回鈕 -->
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

      <!-- 固定於上方的雙方對戰框 -->
      <div class="battle-stage-sticky ${isTeam ? 'is-team-stage' : ''}">
        ${isTeam ? renderTeamBattleStage(b) : renderClassic1v1Stage(b)}
      </div>

      <!-- 狀態訊息橫幅 -->
      <div class="fx-banner ${b.bannerPerfect ? 'perfect' : ''}">${b.bannerText}</div>

      <!-- T6：友情合體大招滿格觸發按鈕 -->
      ${canCombo ? `
        <div class="combo-ready-banner">
          <div>
            <strong>🌟 ${b.teams[b.activeTeamIndex].name} 友情能量滿格！</strong>
            <div style="font-size:0.8rem;font-weight:700;color:#92400e">全隊一起做一個多人合作大肌肉動作 → 敵方全體重創＋我方全隊補血！</div>
          </div>
          <button class="combo-cta-btn" data-action="start-team-combo">🤝 發動合體大招！</button>
        </div>
      ` : ''}

      <!-- 招式選擇區 -->
      ${b.phase === 'select_move' ? renderMoveSelectionArea(active, b) : ''}
      ${b.phase === 'ai_thinking' ? `
        <div class="card ai-turn-card">
          <div style="font-size:2rem;margin-bottom:4px">🤖⚔️</div>
          <h3 style="margin:0 0 6px;font-size:1.12rem;color:#0f172a">
            接下來換對手【${active.label}】出招反擊！
          </h3>
          <p style="margin:0 0 14px;color:#475569;font-weight:700;font-size:0.9rem">
            ${b.config.defenseEnabled
              ? `請先看清楚上方血量變化，準備好擺出防禦姿勢減少 ${active.pokemon.name} 的攻擊傷害！`
              : `點擊下方按鈕，讓 ${active.pokemon.name} 進行本回合攻擊。`}
          </p>
          <button class="big-cta" data-action="trigger-ai-turn" ${app.activeVfx ? 'disabled' : ''}>
            ${app.activeVfx ? '✨ 正在播放攻擊特效…' : (b.config.defenseEnabled ? `🛡️ 換 ${active.pokemon.name} 出招（開始防禦！）` : `⚔️ 讓 ${active.pokemon.name} 出招`)}
          </button>
        </div>
      ` : ''}

      <!-- 底部控場與對戰紀錄 -->
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px;gap:10px;flex-wrap:wrap">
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
      ${b.phase === 'team_combo' ? renderTeamComboModal(b) : ''}
    `;
  }

  function renderClassic1v1Stage(b) {
    const p1 = b.fighters[0];
    const p2 = b.fighters[1];
    return `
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
    `;
  }

  function renderTeamBattleStage(b) {
    return `
      <div class="battle-stage team-stage size-${b.config.teamSize}">
        ${renderTeamColumn(b, 0)}
        <div class="vs-center">
          <div class="vs-badge">VS</div>
          <div class="round-badge">第 ${b.turnNumber} 回合</div>
        </div>
        ${renderTeamColumn(b, 1)}
        ${VFX ? VFX.renderStageOverlay(app.activeVfx) : ''}
      </div>
    `;
  }

  function renderTeamColumn(b, teamIdx) {
    const team = b.teams[teamIdx];
    const fighters = ENGINE.getTeamFighters(b, teamIdx);
    const isBlue = teamIdx === 0;
    const sharedPct = b.config.hpMode === 'shared' && b.config.ruleMode === 'hp'
      ? Math.max(0, Math.round((team.sharedHp / team.maxSharedHp) * 100))
      : 100;
    const sharedColor = sharedPct <= 25 ? 'low' : (sharedPct <= 55 ? 'mid' : '');

    return `
      <div class="team-col ${isBlue ? 'team-blue' : 'team-red'}">
        <div class="team-col-header">
          <span class="team-col-name">${isBlue ? '🔵' : '🔴'} ${team.name}</span>
          ${b.config.teamComboEnabled && !team.isAI ? `
            <span class="combo-mini-meter ${team.comboEnergy >= team.comboMax ? 'full' : ''}" title="友情合體能量">
              🌟 ${'⚡'.repeat(team.comboEnergy)}${'·'.repeat(Math.max(0, team.comboMax - team.comboEnergy))} ${team.comboEnergy}/${team.comboMax}
            </span>
          ` : ''}
        </div>

        ${b.config.ruleMode === 'hp' && b.config.hpMode === 'shared' ? `
          <div class="shared-hp-wrap">
            <div class="hp-bar-outer" style="height:12px;margin:0 0 2px">
              <div class="hp-bar-inner ${sharedColor}" style="width:${sharedPct}%"></div>
            </div>
            <div class="hp-text shared-hp-text" style="font-size:0.7rem">
              <span style="white-space:nowrap">🌈 HP ${team.sharedHp}/${team.maxSharedHp}</span>
              <span style="white-space:nowrap">不淘汰</span>
            </div>
          </div>
        ` : ''}

        <div class="team-roster-grid size-${b.config.teamSize}">
          ${fighters.map((f) => renderCompactTeamFighterCard(f, b)).join('')}
        </div>
      </div>
    `;
  }

  function renderCompactTeamFighterCard(f, b) {
    const vfx = app.activeVfx;
    const isPlayingVfx = !!(vfx && vfx.kind !== 'miss');
    const isTurn = !isPlayingVfx && b.activeFighterIndex === f.index && b.phase !== 'finished';
    const fxClasses = [];
    let roleBadge = isTurn ? '<span class="mini-role-tag turn">🎯 行動</span>' : '';
    if (f.fainted) roleBadge = '<span class="mini-role-tag fainted">💤 休息</span>';
    if (isPlayingVfx) {
      if (vfx.attackerFighterIdx === f.index) {
        fxClasses.push(f.teamIndex === 0 ? 'fx-lunge-right' : 'fx-lunge-left');
        roleBadge = '<span class="mini-role-tag atk">⚔️ 攻</span>';
      } else if (vfx.kind === 'attack' && (vfx.defenderFighterIdx === f.index || (vfx.isTeamCombo && f.teamIndex === vfx.defenderIdx && !f.fainted))) {
        fxClasses.push(vfx.shieldBlock > 0 ? 'fx-guard-brace' : 'fx-hit');
        roleBadge = vfx.shieldBlock > 0
          ? '<span class="mini-role-tag def">🛡️ 擋</span>'
          : '<span class="mini-role-tag hit">💥 受擊</span>';
      }
    }

    const hpPct = b.config.ruleMode === 'hp' ? Math.max(0, Math.round((f.hp / f.maxHp) * 100)) : 100;
    const hpColorCls = hpPct <= 25 ? 'low' : (hpPct <= 55 ? 'mid' : '');

    return `
      <div class="team-fighter-card ${isTurn ? 'active-turn' : ''} ${f.fainted ? 'is-fainted' : ''} ${fxClasses.join(' ')}">
        <div class="tf-top">
          <div class="tf-avatar" style="background:${f.pokemon.bgGrad}">
            ${DATA.renderPokemonImg(f.pokemon.id, { flipX: f.teamIndex === 0 })}
          </div>
          <div class="tf-info">
            <div class="tf-name-row">
              <span class="tf-name">${f.pokemon.name}</span>
              ${roleBadge}
            </div>
            <div class="tf-sub">${f.label}</div>
            ${b.config.ruleMode === 'hp' && b.config.hpMode === 'individual' ? `
              <div class="hp-bar-outer" style="height:9px;margin:2px 0">
                <div class="hp-bar-inner ${hpColorCls}" style="width:${hpPct}%"></div>
              </div>
              <div class="tf-hp-txt">HP ${f.hp}/${f.maxHp}${b.config.weaknessEnabled ? `・弱${f.pokemon.weakness}` : ''}</div>
            ` : `
              <div class="tf-hp-txt">${b.config.ruleMode === 'rounds' ? `已出招 ${f.turnsTaken}/${b.config.maxRounds}` : (b.config.weaknessEnabled ? `弱點：${f.pokemon.weakness}` : f.pokemon.type + '屬性')}</div>
            `}
          </div>
        </div>
        ${(f.nextAtkBuff > 0 || f.selfShield > 0 || f.atkDebuff > 0) ? `
          <div class="tf-buffs">
            ${f.nextAtkBuff > 0 ? `<span class="status-chip buff">🔥+${f.nextAtkBuff}</span>` : ''}
            ${f.selfShield > 0 ? `<span class="status-chip shield">🛡️-${f.selfShield}</span>` : ''}
            ${f.atkDebuff > 0 ? `<span class="status-chip debuff">💫-${f.atkDebuff}</span>` : ''}
          </div>
        ` : ''}
      </div>
    `;
  }

  function renderFighterCard(player, battle) {
    const vfx = app.activeVfx;
    const isPlayingVfx = !!(vfx && vfx.kind !== 'miss');
    const isTurn = !isPlayingVfx && battle.activeFighterIndex === player.index && battle.phase !== 'finished';
    const fxClasses = [];
    let roleTagHtml = isTurn ? '<span class="turn-tag">🎯 輪到你！</span>' : '';
    if (isPlayingVfx) {
      if (vfx.kind === 'attack') {
        if (vfx.attackerFighterIdx === player.index) {
          fxClasses.push(player.teamIndex === 0 ? 'fx-lunge-right' : 'fx-lunge-left');
          if (vfx.isPerfect) fxClasses.push('fx-perfect');
          roleTagHtml = '<span class="turn-tag" style="background:#fee2e2;color:#b91c1c;border-color:#ef4444">⚔️ 攻擊方</span>';
        }
        if (vfx.defenderFighterIdx === player.index) {
          fxClasses.push(vfx.shieldBlock > 0 ? 'fx-guard-brace' : 'fx-hit');
          roleTagHtml = vfx.shieldBlock > 0
            ? '<span class="turn-tag" style="background:#e0f2fe;color:#0369a1;border-color:#0284c7">🛡️ 防禦擋傷</span>'
            : '<span class="turn-tag" style="background:#fce7f3;color:#9d174d;border-color:#ec4899">💥 受擊</span>';
        }
      } else if (vfx.kind === 'support' && vfx.attackerFighterIdx === player.index) {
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
            ${DATA.renderPokemonImg(player.pokemon.id, { flipX: player.teamIndex === 0 })}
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
          <h2 class="section-title" style="margin:0">🃏 ${active.label}（${active.pokemon.name}）的 4 張招式卡（${DATA.DIFFICULTIES[active.difficulty].label}）</h2>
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
                    ${onCooldown ? '⏳ 休息 1 回合' : (m.baseDamage > 0 ? `基本 ${m.baseDamage} 傷` : '輔助／支援')}
                  </span>
                </div>
                <div class="move-exercise-preview">
                  ${STICK.renderExerciseVisual(ex, { compact: true })}
                  <div class="move-ex-meta">
                    <div>
                      <span class="tag" style="background:#e0f2fe;color:#075985">${postureObj.icon} ${ex.posture}</span>
                      <span class="tag" style="background:${DATA.INTENSITIES[ex.intensity].bg};color:${DATA.INTENSITIES[ex.intensity].color}">${DATA.INTENSITIES[ex.intensity].label}</span>
                      ${renderEquipTag(ex)}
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

  // ==================== 彈窗：執行攻擊／輔助大肌肉動作（含 T4 目標切換） ====================
  function renderPerformActionModal(battle) {
    const active = ENGINE.getActiveFighter(battle);
    const { move, exercise, targetSide, targetIndex } = battle.pendingAction;
    const hasCustomPhoto = !!STORAGE.getPhotoSync(exercise.id);
    const hasStdArt = !!(DATA.getExerciseArt && DATA.getExerciseArt(exercise.id, app.demoGender));
    const postureObj = DATA.POSTURES[exercise.posture];
    const domainObj = DATA.DOMAINS[exercise.domain];
    const ui = app.actionUi;

    const candidateTargets = battle.config.teamSize > 1
      ? ENGINE.getAliveFighters(battle, targetSide === 'ally' ? active.teamIndex : (1 - active.teamIndex))
      : [];

    return `
      <div class="modal-backdrop">
        <div class="modal-box">
          <div class="sheet-handle"></div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px">
            <div>
              <span class="tag" style="background:#dbeafe;color:#1e40af;margin-right:4px">${active.label}</span>
              <span class="tag" style="background:#fef3c7;color:#92400e;margin-right:4px">${exercise.tierBadge}</span>
              <span class="tag" style="background:#f3e8ff;color:#6b21a8;margin-right:4px">${postureObj.icon} ${exercise.posture}・${domainObj.label}</span>
              ${renderEquipTag(exercise)}
            </div>
            <button class="nav-btn" data-action="cancel-action">← 重選招式</button>
          </div>

          <h2 class="action-modal-title">
            ${VFX ? VFX.renderMoveGif(move, 'lg') : '⚡'}
            <span>準備發動【${move.name}】— ${exercise.name}</span>
          </h2>

          ${candidateTargets.length > 1 ? `
            <div class="target-picker-bar">
              <span class="target-picker-label">${targetSide === 'ally' ? '💚 選擇支援對象（可幫自己或隊友）：' : '🎯 攻擊目標（點頭像切換）：'}</span>
              <div class="target-pills">
                ${candidateTargets.map((cand) => {
                  const isWeak = targetSide === 'enemy' && battle.config.weaknessEnabled && cand.pokemon.weakness === move.type;
                  const isSel = cand.index === targetIndex;
                  return `
                    <button class="target-pill ${isSel ? 'active' : ''}" data-action="pick-target" data-idx="${cand.index}">
                      ${DATA.renderPokemonImg(cand.pokemon.id)}
                      <span>
                        <strong>${cand.pokemon.name}</strong>
                        <small>${cand.index === active.index ? '自己' : cand.label}${battle.config.hpMode === 'individual' && battle.config.ruleMode === 'hp' ? `・HP ${cand.hp}` : ''}${isWeak ? ' 🔥弱點+20' : ''}</small>
                      </span>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>
          ` : ''}

          <div class="kid-cue-box">「${exercise.cue}」</div>

          <div class="action-split">
            <div>
              ${STICK.renderExerciseVisual(exercise, { forceStick: ui.forceStick })}
              <div style="display:flex;gap:6px;margin-top:8px">
                ${hasStdArt ? `
                  <button class="nav-btn" style="flex:1;padding:6px 8px;font-size:0.82rem" data-action="set-demo-gender" data-val="${app.demoGender === 'boy' ? 'girl' : 'boy'}">
                    ${app.demoGender === 'boy' ? '👧 換女孩示範' : '👦 換男孩示範'}
                  </button>
                ` : ''}
                ${(hasCustomPhoto || hasStdArt) ? `
                  <button class="nav-btn" style="flex:1;padding:6px 8px;font-size:0.82rem" data-action="toggle-force-stick">
                    ${ui.forceStick ? (hasCustomPhoto ? '📷 切回診所示範照' : '🎨 切回插畫示範') : '🏃 預覽火柴人'}
                  </button>
                ` : ''}
              </div>
            </div>

            <div>
              <div class="goal-card">
                <div class="goal-title">🎯 基本發動目標（${move.baseDesc}）</div>
                <div class="goal-value">${exercise.baseDisplay}</div>
              </div>

              <div class="goal-card bonus">
                <div class="goal-title">✨ 加碼獎賞目標（增加難度／次數 → 觸發特殊效果！）</div>
                <div class="goal-value">${exercise.bonusDisplay}</div>
                <div style="margin-top:4px;font-size:0.84rem;font-weight:800;color:#b45309">
                  解鎖效果：${move.bonusDesc}
                </div>
              </div>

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
                <small>全額威力${battle.config.teamComboEnabled ? '＋友情能量+1' : '＋完美滿能量'}${ui.bonusChecked ? '＋特效' : ''}</small>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // ==================== 彈窗：防守方防禦姿勢模仿（T5：含隊友援護防禦） ====================
  function renderDefensePostureModal(battle) {
    const def = battle.pendingDefense;
    const attacker = battle.fighters[def.attackerIdx];
    const defender = battle.fighters[def.defenderIdx];
    const defTeam = battle.teams[defender.teamIndex];
    const ex = def.defenseExercise;
    const postureObj = DATA.POSTURES[ex.posture];
    const ui = app.actionUi;
    const isHpMode = battle.config.ruleMode === 'hp';
    const isShared = battle.config.hpMode === 'shared';
    const curHp = isShared ? defTeam.sharedHp : defender.hp;
    const targetName = isShared ? defTeam.name : defender.pokemon.name;

    const canAssist = battle.config.assistDefenseEnabled && ENGINE.getAliveFighters(battle, defender.teamIndex).length > 1;
    const extraBlock = (canAssist && ui.teammateAssistChecked) ? 5 : 0;

    const dmgFail = def.rawDamage;
    const blockAss = 5 + extraBlock;
    const blockInd = 10 + extraBlock;
    const dmgAss = Math.max(0, def.rawDamage - blockAss);
    const dmgInd = Math.max(0, def.rawDamage - blockInd);

    return `
      <div class="modal-backdrop">
        <div class="modal-box defense-modal">
          <div class="sheet-handle"></div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px">
            <span class="tag" style="background:#0284c7;color:#fff;font-size:0.84rem;padding:4px 12px">🛡️ 防禦減傷挑戰（${DATA.INTENSITIES[ex.intensity].label}）</span>
            <div>
              <span class="tag" style="background:#e0f2fe;color:#075985">${defender.label} 防守中・${postureObj.icon} ${ex.posture}</span>
              ${renderEquipTag(ex)}
            </div>
          </div>

          <div class="defense-matchup-bar">
            <div class="defense-side atk">
              ${DATA.renderPokemonImg(attacker.pokemon.id, { flipX: attacker.teamIndex === 0 })}
              <div>
                <div class="defense-role">⚔️ 攻擊方</div>
                <div class="defense-name">${attacker.pokemon.name}</div>
                <div class="defense-sub">【${def.move.name}】原傷 ${def.rawDamage}</div>
              </div>
            </div>
            <div class="defense-arrow">➔</div>
            <div class="defense-side def">
              ${DATA.renderPokemonImg(defender.pokemon.id, { flipX: defender.teamIndex === 0 })}
              <div>
                <div class="defense-role">🛡️ 防禦方（減傷）</div>
                <div class="defense-name">${defender.pokemon.name}</div>
                <div class="defense-sub">${isHpMode ? `目前 HP ${curHp}` : defender.label}</div>
              </div>
            </div>
          </div>

          <p style="margin:0 0 10px;font-weight:800;font-size:0.88rem;color:#0369a1">
            請 ${defender.label} 模仿下方姿勢，<strong>減低 ${attacker.pokemon.name} 對 ${targetName} 造成的傷害</strong>（不會反彈傷害）：
          </p>

          <div class="kid-cue-box">「${ex.cue}」</div>

          <div class="action-split">
            <div>${STICK.renderExerciseVisual(ex)}</div>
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
            ${canAssist ? `
              <label class="bonus-toggle-row" style="background:#e0f2fe;border-color:#38bdf8;color:#075985">
                <input type="checkbox" data-action="toggle-assist-check" ${ui.teammateAssistChecked ? 'checked' : ''} />
                <span>🤝 隊友援護防禦：同隊夥伴也一起同步完成防禦姿勢！（額外再擋 5 傷！）</span>
              </label>
            ` : ''}

            <div class="judge-grid">
              <button class="judge-btn fail" data-action="judge-defense" data-res="failed">
                <span>❌ 未能完成</span>
                <small>${targetName}受 ${dmgFail} 傷${isHpMode ? ` (${curHp}→${Math.max(0, curHp - dmgFail)})` : ''}</small>
              </button>
              <button class="judge-btn assisted" data-action="judge-defense" data-res="assisted">
                <span>🤝 協助防禦</span>
                <small>擋 ${blockAss} 傷！受 ${dmgAss}${isHpMode ? ` (${curHp}→${Math.max(0, curHp - dmgAss)})` : ''}</small>
              </button>
              <button class="judge-btn independent" data-action="judge-defense" data-res="independent">
                <span>🛡️ 獨立防禦</span>
                <small>擋 ${blockInd} 傷！受 ${dmgInd}${isHpMode ? ` (${curHp}→${Math.max(0, curHp - dmgInd)})` : ''}</small>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // ==================== 彈窗：T6 友情合體大招（多人合作大肌肉動作！） ====================
  function renderTeamComboModal(battle) {
    const combo = battle.pendingCombo;
    if (!combo) return '';
    const team = battle.teams[combo.teamIndex];
    const ex = combo.exercise;
    const mates = combo.participants.map((idx) => battle.fighters[idx]).filter(Boolean);
    const ui = app.actionUi;
    const isShared = battle.config.hpMode === 'shared';

    return `
      <div class="modal-backdrop">
        <div class="modal-box combo-modal">
          <div class="sheet-handle"></div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
            <div>
              <span class="tag" style="background:#f59e0b;color:#fff;font-size:0.84rem;padding:4px 12px">🌟 友情合體大招・多人合作動作</span>
              ${renderEquipTag(ex)}
            </div>
            <button class="nav-btn" data-action="cancel-team-combo">← 稍後再放</button>
          </div>

          <h2 style="margin:4px 0 8px;font-size:1.3rem;color:#92400e">
            🤝 ${team.name} 全員一起挑戰：【${ex.name}】！
          </h2>

          <div class="combo-mates-strip">
            ${mates.map((m) => `
              <span class="combo-mate-chip">
                ${DATA.renderPokemonImg(m.pokemon.id)}
                <strong>${m.label}（${m.pokemon.name}）</strong>
              </span>
            `).join('')}
          </div>

          <div class="kid-cue-box">「${ex.cue}」</div>

          <div class="action-split">
            <div>${STICK.renderExerciseVisual(ex)}</div>
            <div>
              <div class="goal-card bonus">
                <div class="goal-title">🤝 全隊合作目標（共同注意力＋同步動作）</div>
                <div class="goal-value">${ex.baseDisplay}</div>
                <div style="margin-top:4px;font-size:0.84rem;font-weight:800;color:#b45309">
                  加碼挑戰：${ex.bonusDisplay}
                </div>
              </div>

              <div class="helper-bar">
                ${ex.unit === '秒' ? `
                  <span style="font-weight:900;font-size:0.9rem">⏱️ 倒數計時：</span>
                  <span class="timer-display">${ui.timerLeft} 秒</span>
                  <button class="helper-btn" data-action="toggle-timer">${ui.timerRunning ? '⏸ 暫停' : '▶ 開始倒數'}</button>
                  <button class="helper-btn secondary" data-action="reset-timer" data-sec="${ex.scaledBase}">↺ 重設</button>
                ` : `
                  <span style="font-weight:900;font-size:0.9rem">🔢 合作計數：</span>
                  <span class="timer-display">${ui.repCount} / ${ex.scaledBase}</span>
                  <button class="helper-btn" data-action="inc-rep">＋1 ${ex.unit}</button>
                  <button class="helper-btn secondary" data-action="reset-rep">↺ 歸零</button>
                `}
              </div>
            </div>
          </div>

          <div class="therapist-panel">
            <div class="judge-grid">
              <button class="judge-btn fail" data-action="judge-team-combo" data-res="failed">
                <span>❌ 暫緩挑戰</span>
                <small>保留滿格能量，稍後再試</small>
              </button>
              <button class="judge-btn assisted" data-action="judge-team-combo" data-res="assisted">
                <span>🤝 協助完成合作</span>
                <small>${isShared ? '敵隊 －20 傷／我隊 ＋10 HP' : '敵全體 －15 傷／全員 ＋5 HP'}</small>
              </button>
              <button class="judge-btn independent" data-action="judge-team-combo" data-res="independent">
                <span>🌟 全隊獨立合作</span>
                <small>${isShared ? '敵隊 －35 傷／我隊 ＋20 HP' : '敵全體 －25 傷／全員 ＋10 HP'}</small>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // ==================== 畫面 3：療程紀錄摘要（T8：全場＋個別個案分組統計） ====================
  function renderSummaryScreen() {
    const b = app.battle;
    const sum = ENGINE.buildSessionSummary(b);
    const winTeam = b.winnerTeamIndex === 0 ? b.teams[0] : (b.winnerTeamIndex === 1 ? b.teams[1] : null);
    const maxDomain = Math.max(1, ...Object.values(sum.domainCounts));

    return `
      <div class="card hero-banner" style="margin-bottom:18px">
        <div style="font-size:2.6rem;margin-bottom:6px">🏆✨🎉</div>
        <h1>
          ${b.config.ruleMode === 'rounds'
            ? '太棒了！今日大肌肉練習全數完成！'
            : (winTeam ? `恭喜 ${winTeam.name} 獲得勝利！` : '今日大肌肉對戰圓滿完成！')}
        </h1>
        <p>共進行約 ${sum.elapsedMin} 分鐘・完成 ${sum.completed} 人次大肌肉動作${sum.coopCount ? `（含 ${sum.coopCount} 人次多人合作合體！）` : ''}</p>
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
          <div class="stat-box"><div class="stat-num" style="color:#d97706">${sum.bonusCount}</div><div class="stat-label">✨ 加碼／援護</div></div>
          <div class="stat-box"><div class="stat-num" style="color:#64748b">${sum.failed}</div><div class="stat-label">未完成次數</div></div>
        </div>

        ${sum.byFighter.length > 1 ? `
          <h3 style="margin:14px 0 8px;font-size:1rem">👥 個別小朋友完成統計（方便分別貼入病歷）</h3>
          <div class="fighter-summary-grid">
            ${sum.byFighter.map((f) => `
              <div class="fighter-summary-card ${f.teamIndex === 0 ? 'blue' : 'red'}">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
                  <strong>${f.label}（${f.pokemonName}）</strong>
                  <span class="tag" style="background:#e0f2fe;color:#075985">${DATA.DIFFICULTIES[f.difficulty].label}</span>
                </div>
                <div style="font-size:0.84rem;font-weight:800;color:#334155;margin-bottom:4px">
                  完成 <strong>${f.completed}/${f.total}</strong> 次（⭐獨立 ${f.independent}｜🤝協助 ${f.assisted}｜未完 ${f.failed}${f.coopCount ? `｜🌟合作 ${f.coopCount}` : ''}）
                </div>
                <div style="font-size:0.78rem;color:#64748b;font-weight:700">
                  ⚖️平衡 ${f.domainCounts.balance}・🦵下肢 ${f.domainCounts.lower}・🤸雙側 ${f.domainCounts.bilateral}・💪上肢 ${f.domainCounts.upper}・🏃敏捷 ${f.domainCounts.agility}
                </div>
              </div>
            `).join('')}
          </div>
        ` : ''}

        <div class="setup-grid" style="margin-top:14px">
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
                <tr><th>#</th><th>小朋友</th><th>動作編號與名稱</th><th>姿勢／難度</th><th>結果</th></tr>
              </thead>
              <tbody>
                ${sum.records.map((r, i) => `
                  <tr>
                    <td>${i + 1}</td>
                    <td>${r.playerLabel}</td>
                    <td><strong>${r.exerciseId}</strong> ${r.exerciseName} <small style="color:#64748b">(${r.moveName})</small></td>
                    <td>${r.posture}・${r.difficulty}${r.equipment && DATA.EQUIPMENT[r.equipment] ? `・${DATA.EQUIPMENT[r.equipment].icon}${DATA.EQUIPMENT[r.equipment].short}` : ''}</td>
                    <td>
                      ${r.result === 'independent' ? '<span class="tag tag-ind">⭐ 獨立完成</span>' : (r.result === 'assisted' ? '<span class="tag tag-ass">🤝 協助完成</span>' : '<span class="tag tag-fail">未完成</span>')}
                      ${r.bonusAchieved ? `<span class="tag tag-bonus">${r.role === 'defense' ? '🤝 隊友援護' : '✨ 加碼獎賞'}</span>` : ''}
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

  // ==================== 畫面 4：184 項動作資料庫與示範照片管理 ====================
  function renderDatabaseScreen() {
    const f = app.dbFilter;
    const allEx = DATA.getAllExercises ? DATA.getAllExercises() : DATA.EXERCISES;
    const filtered = allEx.filter((ex) => {
      if (f.category === 'base' && (ex.equipment || ex.coop)) return false;
      if (f.category === 'equip' && (!ex.equipment || ex.coop)) return false;
      if (f.category === 'coop' && !ex.coop) return false;
      if (f.equipment !== 'ALL' && ex.equipment !== f.equipment) return false;
      if (f.difficulty !== 'ALL' && ex.difficulty !== f.difficulty) return false;
      if (f.posture !== 'ALL' && ex.posture !== f.posture) return false;
      if (f.domain !== 'ALL' && ex.domain !== f.domain) return false;
      if (f.intensity !== 'ALL' && String(ex.intensity) !== String(f.intensity)) return false;
      if (f.type !== 'ALL' && ex.type !== f.type) return false;
      return true;
    });

    return `
      <div class="card" style="margin-bottom:16px">
        <h2 class="section-title">📚 兒科大肌肉動作資料庫（共 ${allEx.length} 項・無道具 120＋器材 48＋多人合作 16）</h2>
        <p style="margin:0 0 12px;font-size:0.9rem;color:#475569;font-weight:600">
          除了原本 120 項 100% 無道具標準插畫動作外，新增 48 項學校／中心常見器材動作與 16 項 2v2／3v3 多人合作大肌肉動作；任一動作皆可上傳本機實拍示範照。
        </p>

        <div class="filter-bar">
          <button class="pill-btn ${f.category === 'ALL' ? 'active' : ''}" data-action="db-filter" data-key="category" data-val="ALL">全部動作 (${allEx.length})</button>
          <button class="pill-btn ${f.category === 'base' ? 'active' : ''}" data-action="db-filter" data-key="category" data-val="base">🧘 無道具 (120)</button>
          <button class="pill-btn ${f.category === 'equip' ? 'active' : ''}" data-action="db-filter" data-key="category" data-val="equip">🎒 學校／中心器材 (48)</button>
          <button class="pill-btn ${f.category === 'coop' ? 'active' : ''}" data-action="db-filter" data-key="category" data-val="coop">🤝 多人合作動作 (16)</button>
        </div>

        ${(f.category === 'equip' || f.category === 'ALL') && DATA.EQUIPMENT ? `
          <div class="filter-bar">
            <button class="pill-btn ${f.equipment === 'ALL' ? 'active' : ''}" data-action="db-filter" data-key="equipment" data-val="ALL">全部器材</button>
            ${Object.values(DATA.EQUIPMENT).map((eq) => `
              <button class="pill-btn ${f.equipment === eq.id ? 'active' : ''}" data-action="db-filter" data-key="equipment" data-val="${eq.id}">
                ${eq.icon} ${eq.short}
              </button>
            `).join('')}
          </div>
        ` : ''}

        <div class="filter-bar">
          ${['ALL', 'L1', 'L2', 'L3', 'L4'].map((d) => `
            <button class="pill-btn ${f.difficulty === d ? 'active' : ''}" data-action="db-filter" data-key="difficulty" data-val="${d}">
              ${d === 'ALL' ? '全部難度' : DATA.DIFFICULTIES[d].label}
            </button>
          `).join('')}
          ${['ALL', '1', '2', '3'].map((lv) => `
            <button class="pill-btn ${String(f.intensity) === lv ? 'active' : ''}" data-action="db-filter" data-key="intensity" data-val="${lv}">
              ${lv === 'ALL' ? '全部強度' : DATA.INTENSITIES[lv].label}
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
        </div>

        <div class="filter-bar" style="align-items:center">
          <span style="font-size:0.84rem;font-weight:900;color:#334155">示範角色：</span>
          <button class="pill-btn ${app.demoGender === 'boy' ? 'active' : ''}" data-action="set-demo-gender" data-val="boy">👦 男孩示範 (${DATA.getArtCoverageCount('boy')})</button>
          <button class="pill-btn ${app.demoGender === 'girl' ? 'active' : ''}" data-action="set-demo-gender" data-val="girl">👧 女孩示範 (${DATA.getArtCoverageCount('girl')})</button>
        </div>
        <div style="font-size:0.86rem;font-weight:800;color:#2563eb">目前顯示：${filtered.length} 項動作</div>
      </div>

      <div class="db-grid">
        ${filtered.map((ex) => {
          const hasPhoto = !!STORAGE.getPhotoSync(ex.id);
          const diff = DATA.DIFFICULTIES[ex.difficulty];
          const domain = DATA.DOMAINS[ex.domain];
          const intObj = DATA.INTENSITIES[ex.intensity] || DATA.INTENSITIES[1];
          return `
            <div class="db-card">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap">
                <div>
                  <span class="tag" style="background:${diff.bg};color:#0f172a;border:1.5px solid ${diff.border}">${ex.id}・${diff.label}</span>
                  <span class="tag" style="background:${intObj.bg};color:${intObj.color}">${intObj.label}</span>
                  ${renderCoopTag(ex)}
                  ${renderEquipTag(ex)}
                </div>
                <span class="tag" style="background:#e0f2fe;color:#075985">${DATA.POSTURES[ex.posture].icon} ${ex.posture}</span>
              </div>
              <div style="font-weight:900;font-size:1rem">${ex.name}</div>
              <div style="font-size:0.8rem;font-weight:700;color:#475569">${domain.icon} ${domain.label}・${ex.type === 'posture' ? '姿勢模仿' : '重複動作'}</div>
              ${STICK.renderExerciseVisual(ex)}
              <div style="font-size:0.82rem;background:#f8fafc;padding:8px 10px;border-radius:10px;font-weight:700;color:#334155">
                <div>🎯 基本：${ex.baseText}</div>
                <div style="color:#b45309">✨ 加碼：${ex.bonusText}</div>
                <div style="color:#0284c7;margin-top:2px">💬 「${ex.cue}」</div>
              </div>
              <div class="upload-row">
                <label class="upload-label">
                  📷 ${hasPhoto ? '更換示範照' : '上傳示範照片'}
                  <input type="file" accept="image/*" style="display:none" data-upload-id="${ex.id}" />
                </label>
                ${hasPhoto ? `<button class="nav-btn" style="padding:6px 10px;font-size:0.8rem" data-action="delete-photo" data-id="${ex.id}">還原預設</button>` : ''}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  // ==================== 音效與特效試看室彈窗 ====================
  function renderSoundLabModal() {
    if (!app.soundLabOpen) return '';
    const elements = [
      { type: '火', title: '🔥 火屬性（fire.mp3）', desc: '噴射火焰＋三格像素火球爆裂' },
      { type: '水', title: '💧 水屬性（water.mp3）', desc: '水槍水泡＋旋轉水球飛濺' },
      { type: '雷', title: '⚡ 雷屬性（electric.mp3）', desc: '十萬伏特＋落雷閃電擊落' },
      { type: '草', title: '🌿 草屬性（grass.mp3）', desc: '飛葉快刀＋四散飛葉爆裂' },
      { type: '鋼', title: '🛡️ 鋼屬性（steel.mp3）', desc: '鐵尾鋼鐵斬擊＋銀白刀光' },
      { type: '超', title: '🔮 超能力（psychic.mp3）', desc: '念力波動＋奇幻眼神光環' },
      { type: '惡', title: '🌙 惡屬性（dark.mp3）', desc: '咬碎利齒＋暗影巨顎合攏' },
      { type: '格鬥', title: '🥊 格鬥屬性（normal.mp3）', desc: '波導彈／近身戰重擊拳印' },
      { type: '龍', title: '🐉 龍屬性（fire.mp3）', desc: '龍之怒／畫龍點睛雙重能量' },
      { type: '一般', title: '⭐ 一般屬性（normal.mp3）', desc: '一般攻擊音效（Mega Punch）' }
    ];
    return `
      <div class="modal-backdrop">
        <div class="modal-box" style="max-width:720px">
          <div class="sheet-handle"></div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:8px">
            <h2 style="margin:0;font-size:1.25rem">✨ 寶可夢原版像素特效＆音效試看室</h2>
            <button class="nav-btn" data-action="close-sound-lab">✕ 關閉</button>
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

    if (action === 'toggle-mute') {
      const nowMuted = AUDIO.toggleMute();
      if (!nowMuted && app.screen === 'battle') AUDIO.startBattleBgm();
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
        id: Date.now() + Math.random(), kind: 'attack', attackerIdx: 0, defenderIdx: 1,
        moveType: t, moveName: `${t}屬性攻擊`, rawDamage: 25, shieldBlock: 0, finalDamage: 25, isPerfect: false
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
          id: Date.now() + Math.random(), kind: 'attack', attackerIdx: 0, defenderIdx: 1,
          moveType: '火', moveName: '火花', rawDamage: 20, shieldBlock: isInd ? 10 : 5,
          finalDamage: isInd ? 10 : 15, defenseResult: isInd ? 'independent' : 'assisted'
        };
      } else if (k === 'buff') {
        AUDIO.boost({ preview: true });
        app.previewVfx = {
          id: Date.now() + Math.random(), kind: 'support', attackerIdx: 0, defenderIdx: 1,
          moveType: '火', moveName: '高溫蓄力', buffAmt: 20, selfShieldAmt: 0, healAmt: 0
        };
      } else if (k === 'heal') {
        AUDIO.recover({ preview: true });
        app.previewVfx = {
          id: Date.now() + Math.random(), kind: 'support', attackerIdx: 0, defenderIdx: 1,
          moveType: '草', moveName: '終極吸取', buffAmt: 0, selfShieldAmt: 0, healAmt: 20
        };
      }
      if (app.previewVfxTimerId) clearTimeout(app.previewVfxTimerId);
      app.previewVfxTimerId = setTimeout(() => { app.previewVfx = null; render(); }, 1350);
      render();
      return;
    }
    if (action === 'dismiss-ios-tip') { app.iosTipDismissed = true; render(); return; }
    if (action === 'go-battle') {
      if (app.battle) { AUDIO.click(); app.soundLabOpen = false; app.screen = 'battle'; AUDIO.startBattleBgm(); render(); }
      return;
    }
    if (action === 'go-setup') {
      clearTimers(); AUDIO.stopBattleBgm(); AUDIO.stopVictory(); AUDIO.click();
      app.soundLabOpen = false; app.screen = 'setup'; render();
      return;
    }
    if (action === 'go-db') {
      clearTimers(); AUDIO.stopBattleBgm(); AUDIO.stopVictory(); AUDIO.click();
      app.soundLabOpen = false; app.screen = 'database'; render();
      return;
    }

    // 設定頁互動
    if (action === 'set-team-size') {
      AUDIO.click();
      const sz = Number(btn.dataset.val) || 1;
      app.setup.teamSize = sz;
      app.setup.maxHp = ENGINE.getRecommendedHp(sz, 'individual');
      app.setup.sharedMaxHp = ENGINE.getRecommendedHp(sz, 'shared');
      app.setup.maxRounds = sz === 1 ? 4 : (sz === 2 ? 3 : 2);
      if (sz === 1) app.setup.hpMode = 'individual';
      app.setup.activeSlot = [0, 0];
      render();
    } else if (action === 'set-mode') {
      AUDIO.click(); app.setup.mode = btn.dataset.val; render();
    } else if (action === 'set-rule-mode') {
      AUDIO.click(); app.setup.ruleMode = btn.dataset.val; render();
    } else if (action === 'set-hp-mode') {
      AUDIO.click(); app.setup.hpMode = btn.dataset.val; render();
    } else if (action === 'set-hp') {
      AUDIO.click();
      const v = Number(btn.dataset.val);
      if (app.setup.hpMode === 'shared') app.setup.sharedMaxHp = v;
      else app.setup.maxHp = v;
      render();
    } else if (action === 'set-rounds') {
      AUDIO.click(); app.setup.maxRounds = Number(btn.dataset.val); render();
    } else if (action === 'set-weakness') {
      AUDIO.click(); app.setup.weaknessEnabled = btn.dataset.val === '1'; render();
    } else if (action === 'set-defense') {
      AUDIO.click(); app.setup.defenseEnabled = btn.dataset.val === '1'; render();
    } else if (action === 'toggle-team-combo') {
      AUDIO.click(); app.setup.teamComboEnabled = !app.setup.teamComboEnabled; render();
    } else if (action === 'toggle-assist-defense') {
      AUDIO.click(); app.setup.assistDefenseEnabled = !app.setup.assistDefenseEnabled; render();
    } else if (action === 'toggle-equipment') {
      AUDIO.click();
      const id = btn.dataset.val;
      const list = app.setup.enabledEquipment.slice();
      const idx = list.indexOf(id);
      if (idx >= 0) list.splice(idx, 1);
      else list.push(id);
      app.setup.enabledEquipment = list;
      render();
    } else if (action === 'clear-equipment') {
      AUDIO.click(); app.setup.enabledEquipment = []; render();
    } else if (action === 'select-all-equipment') {
      AUDIO.click(); app.setup.enabledEquipment = Object.keys(DATA.EQUIPMENT || {}); render();
    } else if (action === 'set-demo-gender') {
      AUDIO.click();
      const g = btn.dataset.val === 'girl' ? 'girl' : 'boy';
      app.demoGender = g;
      window.PLAKORO_DEMO_GENDER = g;
      try { localStorage.setItem('plakoro_demo_gender', g); } catch (_) {}
      render();
    } else if (action === 'set-first') {
      AUDIO.click(); app.setup.firstTurn = Number(btn.dataset.val); render();
    } else if (action === 'rand-first') {
      AUDIO.click();
      app.setup.firstTurn = Math.random() < 0.5 ? 0 : 1;
      showToast(`🎲 抽籤結果：${app.setup.firstTurn === 0 ? '藍隊／P1' : '紅隊／P2'} 先攻！`);
    } else if (action === 'select-setup-slot') {
      AUDIO.click();
      app.setup.activeSlot[Number(btn.dataset.team)] = Number(btn.dataset.slot);
      render();
    } else if (action === 'pick-poke') {
      AUDIO.click();
      const tIdx = Number(btn.dataset.team);
      const sIdx = Number(btn.dataset.slot);
      const val = btn.dataset.val;
      const slot = (tIdx === 0 ? app.setup.team0 : app.setup.team1)[sIdx];
      slot.pokemonId = val;
      slot.moveIds = ENGINE.getDefaultMoveIds(val);
      render();
    } else if (action === 'pick-diff') {
      AUDIO.click();
      const tIdx = Number(btn.dataset.team);
      const sIdx = Number(btn.dataset.slot);
      const slot = (tIdx === 0 ? app.setup.team0 : app.setup.team1)[sIdx];
      slot.difficulty = btn.dataset.val;
      render();
    } else if (action === 'open-loadout') {
      AUDIO.click();
      app.loadoutModalTarget = { teamIdx: Number(btn.dataset.team), slotIdx: Number(btn.dataset.slot) };
      render();
    } else if (action === 'close-loadout') {
      AUDIO.click();
      app.loadoutModalTarget = null;
      render();
    } else if (action === 'toggle-loadout-move') {
      AUDIO.click();
      const tIdx = Number(btn.dataset.team);
      const sIdx = Number(btn.dataset.slot);
      const moveId = btn.dataset.move;
      const slot = (tIdx === 0 ? app.setup.team0 : app.setup.team1)[sIdx];
      const list = slot.moveIds.slice();
      const pos = list.indexOf(moveId);
      if (pos >= 0) { if (list.length > 1) list.splice(pos, 1); }
      else if (list.length < 4) list.push(moveId);
      slot.moveIds = list;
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
    } else if (action === 'pick-target') {
      AUDIO.click();
      if (ENGINE.setPendingTarget(app.battle, Number(btn.dataset.idx))) {
        render();
      }
    } else if (action === 'cancel-action') {
      clearTimers(); AUDIO.click(); ENGINE.cancelPendingAction(app.battle); render();
    } else if (action === 'start-team-combo') {
      AUDIO.perfectEnergy();
      if (ENGINE.startTeamCombo(app.battle)) {
        initActionModalState(app.battle.pendingCombo.exercise);
        render();
      }
    } else if (action === 'cancel-team-combo') {
      clearTimers(); AUDIO.click(); ENGINE.cancelTeamCombo(app.battle); render();
    } else if (action === 'judge-team-combo') {
      clearTimers();
      const res = btn.dataset.res;
      const out = ENGINE.resolveTeamCombo(app.battle, res);
      if (out && out.executed) {
        const ended = app.battle.phase === 'finished';
        triggerVfxPlayback(app.battle.lastVfx, ended ? () => {
          AUDIO.victory(); app.screen = 'summary'; render();
        } : null);
      } else {
        AUDIO.click();
      }
      render();
    } else if (action === 'toggle-force-stick') {
      AUDIO.click(); app.actionUi.forceStick = !app.actionUi.forceStick; render();
    } else if (action === 'toggle-timer') {
      startCountdown();
    } else if (action === 'reset-timer') {
      clearTimers(); app.actionUi.timerLeft = Number(btn.dataset.sec) || 5; render();
    } else if (action === 'inc-rep') {
      AUDIO.tick();
      app.actionUi.repCount += 1;
      const curEx = (app.battle && app.battle.pendingAction && app.battle.pendingAction.exercise)
        || (app.battle && app.battle.pendingCombo && app.battle.pendingCombo.exercise);
      if (curEx && app.actionUi.repCount === curEx.scaledBase) AUDIO.timerDone();
      render();
    } else if (action === 'reset-rep') {
      AUDIO.click(); app.actionUi.repCount = 0; render();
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
          AUDIO.victory(); app.screen = 'summary'; render();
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
          AUDIO.victory(); app.screen = 'summary'; render();
        } : null);
        render();
      }
    } else if (action === 'judge-defense') {
      clearTimers();
      const res = btn.dataset.res;
      const assist = app.actionUi.teammateAssistChecked;
      ENGINE.resolveDefensePosture(app.battle, res, assist);

      const ended = app.battle.phase === 'finished';
      triggerVfxPlayback(app.battle.lastVfx, ended ? () => {
        AUDIO.victory(); app.screen = 'summary'; render();
      } : null);
      render();
    } else if (action === 'finish-early') {
      clearTimers(); AUDIO.stopBattleBgm(); AUDIO.click();
      app.battle.phase = 'finished'; app.screen = 'summary'; render();
    }

    // 摘要頁複製紀錄
    else if (action === 'copy-summary') {
      const txt = ENGINE.formatSummaryPlainText(app.battle);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(() => showToast('📋 已複製臨床訓練紀錄文字！'));
      } else {
        const ta = document.createElement('textarea');
        ta.value = txt; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta);
        showToast('📋 已複製臨床訓練紀錄文字！');
      }
    }

    // 資料庫篩選與刪除自訂照
    else if (action === 'db-filter') {
      AUDIO.click();
      app.dbFilter[btn.dataset.key] = btn.dataset.val;
      if (btn.dataset.key === 'category' && btn.dataset.val !== 'equip' && btn.dataset.val !== 'ALL') {
        app.dbFilter.equipment = 'ALL';
      }
      render();
    } else if (action === 'delete-photo') {
      AUDIO.click();
      STORAGE.deletePhoto(btn.dataset.id).then(() => showToast('🔄 已還原預設動作示範！'));
    }
  });

  // 監聽隊員稱呼輸入（不觸發整頁重繪，避免鍵盤跳走）
  document.addEventListener('input', (e) => {
    const t = e.target;
    if (t && t.dataset && t.dataset.nameTeam !== undefined) {
      const tIdx = Number(t.dataset.nameTeam);
      const sIdx = Number(t.dataset.nameSlot);
      const slot = (tIdx === 0 ? app.setup.team0 : app.setup.team1)[sIdx];
      if (slot) slot.name = t.value;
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
    if (target.dataset && target.dataset.action === 'toggle-assist-check') {
      app.actionUi.teammateAssistChecked = target.checked;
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
