// PLAKORO 大肌肉對戰規則引擎（v3.1：含協助完成攻防區分、防禦機制開關與元素特效資料）
window.PLAKORO_ENGINE = (function () {
  const DATA = window.PLAKORO_DATA;

  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function getPokemonById(id) {
    return DATA.POKEMON.find((p) => p.id === id) || DATA.POKEMON[0];
  }

  function getDefaultMoveIds(pokemonId) {
    const p = getPokemonById(pokemonId);
    return p.moves.filter((m) => m.defaultSelected).slice(0, 4).map((m) => m.id);
  }

  // 計算「協助完成」的攻擊力扣減（輕招減 5、中/大招減 10）
  function getAssistedAttackPenalty(move) {
    if (!move || !move.baseDamage) return 0;
    return move.baseDamage >= 25 || move.tier >= 3 ? 10 : 5;
  }

  // 防禦減傷數值：獨立完成減傷 10 點；協助完成減傷 5 點
  function getDefenseBlockAmount(result) {
    if (result === 'independent') return 10;
    if (result === 'assisted') return 5;
    return 0;
  }

  // 透過無放回洗牌池（Shuffle-Bag）依「招式難度（tier 1/2/3）」精準抽取對應強度的動作
  // 確保輕招抽基礎動作、中招抽標準動作、大招抽挑戰動作，且同一回合 4 張招式卡盡量分散不同姿勢與領域
  function rollTurnExercises(player, moveList) {
    if (!player.attackBagByTier) {
      player.attackBagByTier = { 1: [], 2: [], 3: [] };
    }

    const mapping = {};
    const usedIdsThisTurn = new Set();
    const usedPosturesThisTurn = new Set();
    const usedDomainsThisTurn = new Set();
    const prevIds = new Set(player.prevExerciseIds || []);

    // 先依招式順序隨機化抽取優先序，確保同 tier 多招（例如兩張輕招）也有不同姿勢與領域
    const order = shuffle(moveList);

    order.forEach((move) => {
      const targetTier = Math.min(3, Math.max(1, move.tier || 1));
      let bag = player.attackBagByTier[targetTier];

      const fullTierPool = DATA.EXERCISES.filter(
        (e) => e.difficulty === player.difficulty && e.intensity === targetTier
      );

      // 若洗牌袋快空或無可用不重複項目，補入一輪全新洗牌
      const availableInBag = bag.filter((e) => !usedIdsThisTurn.has(e.id));
      if (availableInBag.length === 0) {
        bag = shuffle(fullTierPool);
        player.attackBagByTier[targetTier] = bag;
      }

      // 在洗牌袋中評分挑選：優先不與上回合重複、且本回合姿勢＆領域皆不重複
      let bestIdx = -1;
      let bestScore = -999;
      for (let i = 0; i < bag.length; i++) {
        const ex = bag[i];
        if (usedIdsThisTurn.has(ex.id)) continue;
        let score = 0;
        if (!prevIds.has(ex.id)) score += 10;
        if (!usedPosturesThisTurn.has(ex.posture)) score += 6;
        if (!usedDomainsThisTurn.has(ex.domain)) score += 4;
        if (score > bestScore) {
          bestScore = score;
          bestIdx = i;
        }
      }

      let chosen;
      if (bestIdx >= 0) {
        chosen = bag.splice(bestIdx, 1)[0];
      } else {
        const fallback = shuffle(fullTierPool).find((e) => !usedIdsThisTurn.has(e.id)) || fullTierPool[0];
        chosen = fallback;
      }

      usedIdsThisTurn.add(chosen.id);
      usedPosturesThisTurn.add(chosen.posture);
      usedDomainsThisTurn.add(chosen.domain);
      mapping[move.id] = DATA.getScaledExercise(chosen, targetTier);
    });

    player.prevExerciseIds = Array.from(usedIdsThisTurn);
    return mapping;
  }

  // 防禦姿勢洗牌池：依來襲招式難度（tier 1/2/3）精準抽取對應強度的靜態防禦姿勢，且輪完前不重複
  function rollDefensePosture(defender, incomingMoveTier) {
    const targetTier = Math.min(3, Math.max(1, incomingMoveTier || 1));
    if (!defender.defenseBagByTier) {
      defender.defenseBagByTier = { 1: [], 2: [], 3: [] };
    }

    const tierPosturePool = DATA.EXERCISES.filter(
      (e) => e.difficulty === defender.difficulty && e.type === 'posture' && e.intensity === targetTier
    );
    const anyPosturePool = DATA.EXERCISES.filter(
      (e) => e.difficulty === defender.difficulty && e.type === 'posture'
    );
    const sourcePool = tierPosturePool.length ? tierPosturePool : anyPosturePool;

    let bag = defender.defenseBagByTier[targetTier];
    if (!bag || bag.length === 0) {
      bag = shuffle(sourcePool);
      defender.defenseBagByTier[targetTier] = bag;
    }

    // 盡量避開上一回剛做過的防禦姿勢與剛做過的姿勢類型
    let pickIdx = bag.findIndex(
      (e) => e.id !== defender.prevDefenseId && e.posture !== defender.prevDefensePosture
    );
    if (pickIdx < 0) {
      pickIdx = bag.findIndex((e) => e.id !== defender.prevDefenseId);
    }
    if (pickIdx < 0) pickIdx = 0;

    const chosen = bag.splice(pickIdx, 1)[0];
    defender.prevDefenseId = chosen.id;
    defender.prevDefensePosture = chosen.posture;
    return DATA.getScaledExercise(chosen, targetTier);
  }

  function createBattle(config) {
    const p1Poke = getPokemonById(config.p1PokemonId);
    const p2Poke = getPokemonById(config.p2PokemonId);
    const p1Moves = (config.p1MoveIds || getDefaultMoveIds(p1Poke.id))
      .map((id) => p1Poke.moves.find((m) => m.id === id))
      .filter(Boolean);
    const p2Moves = (config.p2MoveIds || getDefaultMoveIds(p2Poke.id))
      .map((id) => p2Poke.moves.find((m) => m.id === id))
      .filter(Boolean);

    const maxHp = config.ruleMode === 'hp' ? (config.maxHp || 120) : 999;
    const firstTurn = config.mode === '1p' ? 0 : (config.firstTurn || 0);

    const state = {
      config: {
        mode: config.mode, // '1p' | '2p'
        ruleMode: config.ruleMode, // 'hp' | 'rounds'
        maxHp,
        maxRounds: config.maxRounds || 4,
        weaknessEnabled: !!config.weaknessEnabled,
        defenseEnabled: config.defenseEnabled !== false // 預設開啟，可於設定頁自由開關
      },
      players: [
        {
          index: 0,
          label: config.mode === '1p' ? '小朋友（1P）' : '玩家 1（P1）',
          isAI: false,
          pokemon: p1Poke,
          moves: p1Moves,
          difficulty: config.p1Difficulty || 'L2',
          hp: maxHp,
          maxHp,
          lastUsedMoveId: null,
          nextAtkBuff: 0,
          selfShield: 0,
          atkDebuff: 0,
          skipNextTurn: false,
          turnsTaken: 0,
          prevExerciseIds: [],
          prevDefenseId: null,
          prevDefensePosture: null,
          attackBagByTier: { 1: [], 2: [], 3: [] },
          defenseBagByTier: { 1: [], 2: [], 3: [] },
          totalDamageDealt: 0
        },
        {
          index: 1,
          label: config.mode === '1p' ? `電腦對手（${p2Poke.name}）` : '玩家 2（P2）',
          isAI: config.mode === '1p',
          pokemon: p2Poke,
          moves: p2Moves,
          difficulty: config.p2Difficulty || 'L2',
          hp: maxHp,
          maxHp,
          lastUsedMoveId: null,
          nextAtkBuff: 0,
          selfShield: 0,
          atkDebuff: 0,
          skipNextTurn: false,
          turnsTaken: 0,
          prevExerciseIds: [],
          prevDefenseId: null,
          prevDefensePosture: null,
          attackBagByTier: { 1: [], 2: [], 3: [] },
          defenseBagByTier: { 1: [], 2: [], 3: [] },
          totalDamageDealt: 0
        }
      ],
      activePlayerIndex: firstTurn,
      turnNumber: 1,
      phase: 'select_move', // 'select_move' | 'perform_action' | 'defense_posture' | 'ai_thinking' | 'finished'
      turnExercises: {},
      pendingAction: null,
      pendingDefense: null,
      winnerIndex: null,
      bannerText: '',
      bannerPerfect: false,
      lastVfx: null, // 供 UI 播放元素攻擊與防禦護盾動畫
      battleLogs: [],
      sessionRecords: [],
      startedAt: Date.now()
    };

    prepareTurn(state);
    return state;
  }

  function prepareTurn(state) {
    const active = state.players[state.activePlayerIndex];
    const opp = state.players[1 - state.activePlayerIndex];

    if (active.skipNextTurn) {
      active.skipNextTurn = false;
      active.turnsTaken += 1;
      const msg = `💤 ${active.label} 因為狀態效果暫停 1 回合！輪回 ${opp.label}！`;
      state.battleLogs.unshift(msg);
      state.bannerText = msg;
      state.bannerPerfect = false;
      if (checkEndCondition(state)) return;
      state.activePlayerIndex = 1 - state.activePlayerIndex;
      state.turnNumber += 1;
      prepareTurn(state);
      return;
    }

    if (active.isAI) {
      state.phase = 'ai_thinking';
      // 保留玩家剛打出的攻擊結果橫幅（不立即覆蓋），只在無橫幅時顯示準備提示
      if (!state.bannerText) {
        state.bannerText = `🤖 輪到 ${active.label} 準備出招囉！`;
        state.bannerPerfect = false;
      }
    } else {
      state.phase = 'select_move';
      state.turnExercises = rollTurnExercises(active, active.moves);
      if (!state.bannerText) {
        state.bannerText = `🎯 輪到 ${active.label}！請選一張招式卡準備做動作！`;
      }
    }
  }

  function selectMove(state, moveId) {
    const active = state.players[state.activePlayerIndex];
    const move = active.moves.find((m) => m.id === moveId);
    if (!move || active.lastUsedMoveId === moveId) return false;
    state.pendingAction = {
      move,
      exercise: state.turnExercises[moveId]
    };
    state.phase = 'perform_action';
    return true;
  }

  function cancelPendingAction(state) {
    state.pendingAction = null;
    state.phase = 'select_move';
  }

  // 純計算攻擊方出招結果（不提前改動雙方狀態，待防禦動作完成後於 applyFinalDamage 一次性結算）
  function computeAttackOutcome(state, attackerIdx, move, bonusAchieved, isAssisted) {
    const attacker = state.players[attackerIdx];
    const defender = state.players[1 - attackerIdx];
    const baseEff = move.baseEffect || {};
    const bonusEff = bonusAchieved ? (move.bonusEffect || {}) : {};
    const effs = [];

    let dmg = move.baseDamage || 0;
    if (bonusEff.extraDamage) {
      dmg += bonusEff.extraDamage;
      effs.push(`加碼追加 ＋${bonusEff.extraDamage} 傷`);
    }

    // 協助完成攻擊力減 5–10 點（保留至少 5 點基礎傷害以免歸零挫折）
    if (dmg > 0 && isAssisted) {
      const penalty = getAssistedAttackPenalty(move);
      const reduced = Math.max(5, dmg - penalty);
      const actualDrop = dmg - reduced;
      dmg = reduced;
      if (actualDrop > 0) {
        effs.push(`協助完成 －${actualDrop} 傷`);
      }
    }

    let consumedAttackerBuff = false;
    let consumedAttackerDebuff = false;
    let consumedDefenderShield = false;

    if (dmg > 0) {
      if (attacker.nextAtkBuff > 0) {
        dmg += attacker.nextAtkBuff;
        effs.push(`蓄力加成 ＋${attacker.nextAtkBuff}`);
        consumedAttackerBuff = true;
      }
      if (attacker.atkDebuff > 0) {
        dmg = Math.max(0, dmg - attacker.atkDebuff);
        effs.push(`被干擾減攻 －${attacker.atkDebuff}`);
        consumedAttackerDebuff = true;
      }
      if (state.config.weaknessEnabled && defender.pokemon.weakness === move.type) {
        dmg += 20;
        effs.push(`弱點相剋 ＋20！`);
      }
      if (defender.selfShield > 0) {
        const blocked = Math.min(dmg, defender.selfShield);
        dmg -= blocked;
        effs.push(`對手既有護盾抵擋 －${blocked}`);
        consumedDefenderShield = true;
      }
    }

    // 協助完成時，輔助增益／護盾／回血也微降 5 點（最低保留 5）
    const supportPenalty = isAssisted ? 5 : 0;

    let healAmt = Math.max(baseEff.heal || 0, bonusEff.heal || 0);
    if (healAmt > 0 && supportPenalty > 0) {
      healAmt = Math.max(5, healAmt - supportPenalty);
    }

    let nextBuff = Math.max(baseEff.nextAtkBuff || 0, bonusEff.nextAtkBuff || 0);
    if (nextBuff > 0 && supportPenalty > 0) {
      nextBuff = Math.max(5, nextBuff - supportPenalty);
    }

    let shieldAmt = Math.max(baseEff.selfShield || 0, bonusEff.selfShield || 0);
    if (shieldAmt > 0 && supportPenalty > 0) {
      shieldAmt = Math.max(5, shieldAmt - supportPenalty);
    }

    let oppDebuff = Math.max(baseEff.oppDebuff || 0, bonusEff.oppDebuff || 0);
    if (oppDebuff > 0 && supportPenalty > 0) {
      oppDebuff = Math.max(5, oppDebuff - supportPenalty);
    }

    let skipAI = false;
    let controlLabel = '';
    if (bonusEff.control) {
      if (state.config.mode === '1p' && defender.isAI) {
        skipAI = true;
        controlLabel = bonusEff.control === 'sleep' ? '睡著' : (bonusEff.control === 'bubble' ? '泡泡纏住' : '麻痺');
      } else {
        const dAmt = Math.max(5, (bonusEff.pvpDebuff || 10) - supportPenalty);
        oppDebuff = Math.max(oppDebuff, dAmt);
      }
    }

    return {
      damage: dmg,
      effectsText: effs,
      healAmt,
      buffAmt: nextBuff,
      selfShieldAmt: shieldAmt,
      oppDebuff,
      skipAI,
      controlLabel,
      consumedAttackerBuff,
      consumedAttackerDebuff,
      consumedDefenderShield
    };
  }

  function resolvePlayerAction(state, result, bonusAchieved) {
    const attackerIdx = state.activePlayerIndex;
    const defenderIdx = 1 - attackerIdx;
    const attacker = state.players[attackerIdx];
    const defender = state.players[defenderIdx];
    const { move, exercise } = state.pendingAction;
    const actualBonus = result === 'failed' ? false : !!bonusAchieved;

    state.sessionRecords.push({
      turn: state.turnNumber,
      playerLabel: attacker.label,
      role: 'attack',
      moveName: move.name,
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      difficulty: exercise.difficulty,
      domain: exercise.domain,
      posture: exercise.posture,
      result,
      bonusAchieved: actualBonus
    });

    attacker.lastUsedMoveId = move.id;
    attacker.turnsTaken += 1;
    state.pendingAction = null;

    if (result === 'failed') {
      const msg = `💨 ${attacker.label} 使用【${move.name}】未能完成動作，本回合沒有造成傷害，下次加油！`;
      state.battleLogs.unshift(msg);
      state.bannerText = msg;
      state.bannerPerfect = false;
      state.lastVfx = {
        id: Date.now(),
        kind: 'miss',
        attackerIdx,
        defenderIdx,
        moveType: move.type,
        moveName: move.name
      };
      finishTurn(state);
      return { triggeredDefense: false, failed: true };
    }

    const isPerfect = result === 'independent';
    const isAssisted = result === 'assisted';
    const outcome = computeAttackOutcome(state, attackerIdx, move, actualBonus, isAssisted);

    // 若開啟防禦機制、造成傷害、且防守方為真人玩家 → 依來襲招式難度觸發對應強度的防禦姿勢挑戰
    if (state.config.defenseEnabled && outcome.damage > 0 && !defender.isAI) {
      const defEx = rollDefensePosture(defender, move.tier);
      state.pendingDefense = {
        attackerIdx,
        defenderIdx,
        move,
        rawDamage: outcome.damage,
        bonusAchieved: actualBonus,
        isPerfect,
        outcome,
        defenseExercise: defEx
      };
      state.phase = 'defense_posture';
      state.bannerText = isPerfect
        ? `🌟 完美滿能量！【${move.name}】準備命中！請 ${defender.label} 擺出防禦姿勢！`
        : `💥 【${move.name}】發動！請 ${defender.label} 擺出防禦姿勢舉盾！`;
      state.bannerPerfect = isPerfect;
      return { triggeredDefense: true, isPerfect, bonusAchieved: actualBonus };
    }

    applyFinalDamage(
      state,
      attackerIdx,
      defenderIdx,
      move,
      outcome.damage,
      0,
      isPerfect,
      actualBonus,
      outcome.effectsText,
      null,
      outcome
    );
    return { triggeredDefense: false, isPerfect, bonusAchieved: actualBonus, damage: outcome.damage };
  }

  function runAITurn(state) {
    if (!state || state.phase !== 'ai_thinking') return null;
    const aiIdx = state.activePlayerIndex;
    const childIdx = 1 - aiIdx;
    const ai = state.players[aiIdx];
    const child = state.players[childIdx];
    if (!ai || !ai.isAI) return null;

    const available = ai.moves.filter((m) => m.id !== ai.lastUsedMoveId);
    const move = pickRandom(available.length ? available : ai.moves);
    const bonusAchieved = Math.random() < 0.3;

    ai.lastUsedMoveId = move.id;
    ai.turnsTaken += 1;

    const outcome = computeAttackOutcome(state, aiIdx, move, bonusAchieved, false);

    if (state.config.defenseEnabled && outcome.damage > 0) {
      const defEx = rollDefensePosture(child, move.tier);
      state.pendingDefense = {
        attackerIdx: aiIdx,
        defenderIdx: childIdx,
        move,
        rawDamage: outcome.damage,
        bonusAchieved,
        isPerfect: false,
        outcome,
        defenseExercise: defEx
      };
      state.phase = 'defense_posture';
      state.bannerText = `🤖 ${ai.pokemon.name} 使出【${move.name}】（預計 ${outcome.damage} 傷害）！快擺出防禦姿勢減少傷害！`;
      state.bannerPerfect = false;
      return { triggeredDefense: true, move };
    }

    applyFinalDamage(
      state,
      aiIdx,
      childIdx,
      move,
      outcome.damage,
      0,
      false,
      bonusAchieved,
      outcome.effectsText,
      null,
      outcome
    );
    return { triggeredDefense: false, move, damage: outcome.damage };
  }

  // 防守方判定：獨立完成減傷 10、協助完成減傷 5、未完成減傷 0
  function resolveDefensePosture(state, result) {
    const def = state.pendingDefense;
    if (!def) return;
    const defender = state.players[def.defenderIdx];
    const blocked = getDefenseBlockAmount(result);

    if (result !== 'skip') {
      state.sessionRecords.push({
        turn: state.turnNumber,
        playerLabel: defender.label,
        role: 'defense',
        moveName: `防禦【${def.move.name}】`,
        exerciseId: def.defenseExercise.id,
        exerciseName: def.defenseExercise.name,
        difficulty: def.defenseExercise.difficulty,
        domain: def.defenseExercise.domain,
        posture: def.defenseExercise.posture,
        result,
        bonusAchieved: false
      });
    }

    state.pendingDefense = null;
    applyFinalDamage(
      state,
      def.attackerIdx,
      def.defenderIdx,
      def.move,
      def.rawDamage,
      blocked,
      def.isPerfect,
      def.bonusAchieved,
      def.outcome.effectsText,
      result,
      def.outcome
    );
    return { blocked, finalDamage: Math.max(0, def.rawDamage - blocked), defenseResult: result };
  }

  function applyFinalDamage(state, attackerIdx, defenderIdx, move, rawDamage, shieldBlock, isPerfect, bonusAchieved, effectsText, defenseResult, meta) {
    if (attackerIdx === defenderIdx) return;
    const attacker = state.players[attackerIdx];
    const defender = state.players[defenderIdx];
    const safeRaw = Math.max(0, rawDamage || 0);
    const safeBlock = Math.max(0, shieldBlock || 0);
    const finalDamage = Math.max(0, safeRaw - safeBlock);
    const effs = (effectsText || []).slice();

    // 消耗先前已生效的蓄力／減攻／既有護盾
    if (meta) {
      if (meta.consumedAttackerBuff) attacker.nextAtkBuff = 0;
      if (meta.consumedAttackerDebuff) attacker.atkDebuff = 0;
      if (meta.consumedDefenderShield) defender.selfShield = 0;
    }

    const attackerHpBefore = attacker.hp;
    const defenderHpBefore = defender.hp;

    // 僅扣減防守方 HP（防禦成功只減傷，絕對不會反彈或扣減攻擊方 HP）
    if (finalDamage > 0) {
      attacker.totalDamageDealt += finalDamage;
      if (state.config.ruleMode === 'hp') {
        defender.hp = Math.max(0, defender.hp - finalDamage);
      }
    }

    // 一次性套用回復、蓄力、護盾與干擾效果
    let actualHealed = 0;
    if (meta && meta.healAmt > 0) {
      const before = attacker.hp;
      if (state.config.ruleMode === 'hp') {
        attacker.hp = Math.min(attacker.maxHp, attacker.hp + meta.healAmt);
      }
      actualHealed = state.config.ruleMode === 'hp' ? attacker.hp - before : meta.healAmt;
      effs.push(`💚 回復 ${actualHealed} HP`);
    }
    if (meta && meta.buffAmt > 0) {
      attacker.nextAtkBuff = Math.max(attacker.nextAtkBuff, meta.buffAmt);
      effs.push(`🔥 下回合傷害 ＋${meta.buffAmt}`);
    }
    if (meta && meta.selfShieldAmt > 0) {
      attacker.selfShield = Math.max(attacker.selfShield, meta.selfShieldAmt);
      effs.push(`🛡️ 下回合受擊 －${meta.selfShieldAmt}`);
    }
    if (meta && meta.oppDebuff > 0) {
      defender.atkDebuff = Math.max(defender.atkDebuff, meta.oppDebuff);
      effs.push(`💫 對手下回合傷害 －${meta.oppDebuff}`);
    }
    if (meta && meta.skipAI) {
      defender.skipNextTurn = true;
      effs.push(`⚡ 電腦${meta.controlLabel}，暫停 1 回合！`);
    }

    const parts = [];
    if (isPerfect) parts.push('🌟 完美滿能量！');
    if (rawDamage > 0) {
      if (shieldBlock > 0) {
        const defTag = defenseResult === 'independent' ? '🛡️ 完美防禦' : '🛡️ 協助防禦';
        if (finalDamage === 0) {
          parts.push(`${attacker.pokemon.name}【${move.name}】（原傷 ${rawDamage}）→ ${defender.label} ${defTag}完全擋下攻擊（0 傷害）！`);
        } else {
          parts.push(`${attacker.pokemon.name}【${move.name}】（原傷 ${rawDamage}）→ ${defender.label} ${defTag}擋下 ${shieldBlock} 傷，${defender.pokemon.name}僅受 ${finalDamage} 傷害`);
        }
      } else {
        parts.push(`${attacker.label}（${attacker.pokemon.name}）【${move.name}】對 ${defender.pokemon.name} 造成 ${finalDamage} 傷害！`);
      }
    } else {
      parts.push(`${attacker.label}（${attacker.pokemon.name}）使用【${move.name}】！`);
    }
    if (effs.length) {
      parts.push(`（${effs.join('、')}）`);
    }

    const msg = parts.join(' ');
    state.battleLogs.unshift(msg);
    state.bannerText = msg;
    state.bannerPerfect = isPerfect || defenseResult === 'independent';

    state.lastVfx = {
      id: Date.now() + Math.random(),
      kind: rawDamage > 0 ? 'attack' : 'support',
      attackerIdx,
      defenderIdx,
      moveType: move.type,
      moveTier: move.tier || 1,
      moveName: move.name,
      rawDamage,
      shieldBlock,
      finalDamage,
      isPerfect,
      bonusAchieved,
      defenseResult: shieldBlock > 0 ? defenseResult : null,
      healAmt: actualHealed,
      buffAmt: (meta && meta.buffAmt) || 0,
      selfShieldAmt: (meta && meta.selfShieldAmt) || 0,
      attackerHpBefore,
      attackerHpAfter: attacker.hp,
      defenderHpBefore,
      defenderHpAfter: defender.hp
    };

    finishTurn(state);
  }

  function checkEndCondition(state) {
    if (state.config.ruleMode === 'hp') {
      if (state.players[0].hp <= 0 || state.players[1].hp <= 0) {
        state.phase = 'finished';
        state.winnerIndex = state.players[0].hp <= 0 ? 1 : 0;
        return true;
      }
    } else {
      const target = state.config.maxRounds;
      if (state.players[0].turnsTaken >= target && state.players[1].turnsTaken >= target) {
        state.phase = 'finished';
        if (state.players[0].totalDamageDealt > state.players[1].totalDamageDealt) {
          state.winnerIndex = 0;
        } else if (state.players[1].totalDamageDealt > state.players[0].totalDamageDealt) {
          state.winnerIndex = 1;
        } else {
          state.winnerIndex = -1;
        }
        return true;
      }
    }
    return false;
  }

  function finishTurn(state) {
    if (checkEndCondition(state)) return;
    state.activePlayerIndex = 1 - state.activePlayerIndex;
    state.turnNumber += 1;
    prepareTurn(state);
  }

  function buildSessionSummary(state) {
    const records = state.sessionRecords || [];
    const total = records.length;
    const independent = records.filter((r) => r.result === 'independent').length;
    const assisted = records.filter((r) => r.result === 'assisted').length;
    const failed = records.filter((r) => r.result === 'failed').length;
    const bonusCount = records.filter((r) => r.bonusAchieved).length;

    const domainCounts = { balance: 0, lower: 0, bilateral: 0, upper: 0, agility: 0 };
    const postureCounts = { 站姿: 0, 跪姿: 0, 坐姿: 0, 俯臥: 0, 仰臥: 0, 側臥: 0, 轉換: 0 };

    records.forEach((r) => {
      if (r.result !== 'failed') {
        if (domainCounts[r.domain] !== undefined) domainCounts[r.domain] += 1;
        if (postureCounts[r.posture] !== undefined) postureCounts[r.posture] += 1;
      }
    });

    const elapsedMin = Math.max(1, Math.round((Date.now() - state.startedAt) / 60000));

    return {
      total,
      completed: independent + assisted,
      independent,
      assisted,
      failed,
      bonusCount,
      domainCounts,
      postureCounts,
      elapsedMin,
      records
    };
  }

  function formatSummaryPlainText(state) {
    const s = buildSessionSummary(state);
    const today = new Date().toLocaleDateString('zh-TW');
    const lines = [
      `【PLAKORO 大肌肉物理治療訓練紀錄】`,
      `日期：${today}｜模式：${state.config.mode === '1p' ? '1P vs AI' : '2P 對戰'}｜防禦機制：${state.config.defenseEnabled ? '開' : '關'}｜約 ${s.elapsedMin} 分鐘`,
      `角色：${state.players[0].pokemon.name}（${state.players[0].difficulty}） vs ${state.players[1].pokemon.name}（${state.players[1].difficulty}）`,
      `動作總計：${s.total} 次（成功完成 ${s.completed} 次：獨立 ${s.independent}／協助 ${s.assisted}／未完成 ${s.failed}｜達成加碼獎賞 ${s.bonusCount} 次）`,
      `領域分布：平衡核心 ${s.domainCounts.balance}、下肢跳躍 ${s.domainCounts.lower}、雙側跨中線 ${s.domainCounts.bilateral}、上肢手眼 ${s.domainCounts.upper}、敏捷轉換 ${s.domainCounts.agility}`,
      `姿勢分布：站姿 ${s.postureCounts['站姿']}、跪姿 ${s.postureCounts['跪姿']}、坐姿 ${s.postureCounts['坐姿']}、俯臥 ${s.postureCounts['俯臥']}、仰臥 ${s.postureCounts['仰臥']}、側臥 ${s.postureCounts['側臥']}、轉換 ${s.postureCounts['轉換']}`,
      `--- 執行明細 ---`
    ];
    s.records.forEach((r, idx) => {
      const resTxt = r.result === 'independent' ? '獨立完成' : (r.result === 'assisted' ? '協助完成' : '未能完成');
      const bonusTxt = r.bonusAchieved ? '＋加碼獎賞' : '';
      lines.push(`${idx + 1}. [${r.playerLabel}] ${r.exerciseId} ${r.exerciseName}（${r.posture}／${r.difficulty}）→ ${resTxt}${bonusTxt}`);
    });
    return lines.join('\n');
  }

  return {
    getPokemonById,
    getDefaultMoveIds,
    getAssistedAttackPenalty,
    getDefenseBlockAmount,
    createBattle,
    selectMove,
    cancelPendingAction,
    resolvePlayerAction,
    runAITurn,
    resolveDefensePosture,
    buildSessionSummary,
    formatSummaryPlainText
  };
})();
