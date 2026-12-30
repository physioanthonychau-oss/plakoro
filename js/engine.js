// PLAKORO 大肌肉對戰規則引擎（v5：完整支援 1v1 / 2v2 / 3v3、個別／共用血條、隊友援護防禦、友情合體大招與器材動作池）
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

  function getRecommendedHp(teamSize, hpMode) {
    if (hpMode === 'shared') {
      if (teamSize === 3) return 160;
      if (teamSize === 2) return 120;
      return 90;
    }
    if (teamSize === 3) return 50;
    if (teamSize === 2) return 60;
    return 90;
  }

  // 計算「協助完成」的攻擊力扣減（輕招減 5、中/大招減 10）
  function getAssistedAttackPenalty(move) {
    if (!move || !move.baseDamage) return 0;
    return move.baseDamage >= 25 || move.tier >= 3 ? 10 : 5;
  }

  // 防禦減傷數值：獨立完成減傷 10 點；協助完成減傷 5 點；若開啟隊友援護且完成再多擋 5 點
  function getDefenseBlockAmount(result, teammateAssisted) {
    if (result === 'independent') return 10 + (teammateAssisted ? 5 : 0);
    if (result === 'assisted') return 5 + (teammateAssisted ? 5 : 0);
    return 0;
  }

  function getTeamFighters(state, teamIndex) {
    return state.fighters.filter((f) => f.teamIndex === teamIndex);
  }

  function getAliveFighters(state, teamIndex) {
    return state.fighters.filter((f) => f.teamIndex === teamIndex && !f.fainted);
  }

  function getActiveFighter(state) {
    return state.fighters[state.activeFighterIndex] || state.fighters[0];
  }

  function getActiveExercisePool(state) {
    if (DATA.getActiveExercisePool) {
      return DATA.getActiveExercisePool(state.config.enabledEquipment);
    }
    return DATA.EXERCISES;
  }

  // 無放回洗牌池（Shuffle-Bag）：依招式難度（tier 1/2/3）精準抽取對應強度動作，支援器材池自動混入
  function rollTurnExercises(state, fighter, moveList) {
    if (!fighter.attackBagByTier) {
      fighter.attackBagByTier = { 1: [], 2: [], 3: [] };
    }

    const poolAll = getActiveExercisePool(state);
    const hasEquip = (state.config.enabledEquipment || []).length > 0;
    const mapping = {};
    const usedIdsThisTurn = new Set();
    const usedPosturesThisTurn = new Set();
    const usedDomainsThisTurn = new Set();
    const prevIds = new Set(fighter.prevExerciseIds || []);
    let equipPickedCount = 0;

    const order = shuffle(moveList);

    order.forEach((move) => {
      const targetTier = Math.min(3, Math.max(1, move.tier || 1));
      let bag = fighter.attackBagByTier[targetTier];

      const fullTierPool = poolAll.filter(
        (e) => e.difficulty === fighter.difficulty && e.intensity === targetTier
      );

      const availableInBag = bag.filter((e) => !usedIdsThisTurn.has(e.id));
      if (availableInBag.length === 0) {
        bag = shuffle(fullTierPool);
        fighter.attackBagByTier[targetTier] = bag;
      }

      let bestIdx = -1;
      let bestScore = -999;
      for (let i = 0; i < bag.length; i++) {
        const ex = bag[i];
        if (usedIdsThisTurn.has(ex.id)) continue;
        let score = 0;
        if (!prevIds.has(ex.id)) score += 10;
        if (!usedPosturesThisTurn.has(ex.posture)) score += 6;
        if (!usedDomainsThisTurn.has(ex.domain)) score += 4;
        // 若治療師有勾選器材，每回合適度優先抽 1–2 項器材動作，讓準備好的器材實際派上用場
        if (hasEquip && ex.equipment && equipPickedCount < 2) score += 5;
        if (score > bestScore) {
          bestScore = score;
          bestIdx = i;
        }
      }

      let chosen;
      if (bestIdx >= 0) {
        chosen = bag.splice(bestIdx, 1)[0];
      } else {
        chosen = shuffle(fullTierPool).find((e) => !usedIdsThisTurn.has(e.id)) || fullTierPool[0];
      }

      usedIdsThisTurn.add(chosen.id);
      usedPosturesThisTurn.add(chosen.posture);
      usedDomainsThisTurn.add(chosen.domain);
      if (chosen.equipment) equipPickedCount += 1;
      mapping[move.id] = DATA.getScaledExercise(chosen, targetTier);
    });

    fighter.prevExerciseIds = Array.from(usedIdsThisTurn);
    return mapping;
  }

  // 防禦姿勢洗牌池：依來襲招式難度抽取對應強度的靜態防禦姿勢（含已啟用器材的靜態平衡姿勢）
  function rollDefensePosture(state, defender, incomingMoveTier) {
    const targetTier = Math.min(3, Math.max(1, incomingMoveTier || 1));
    if (!defender.defenseBagByTier) {
      defender.defenseBagByTier = { 1: [], 2: [], 3: [] };
    }

    const poolAll = getActiveExercisePool(state);
    const tierPosturePool = poolAll.filter(
      (e) => e.difficulty === defender.difficulty && e.type === 'posture' && e.intensity === targetTier
    );
    const anyPosturePool = poolAll.filter(
      (e) => e.difficulty === defender.difficulty && e.type === 'posture'
    );
    const sourcePool = tierPosturePool.length ? tierPosturePool : anyPosturePool;

    let bag = defender.defenseBagByTier[targetTier];
    if (!bag || bag.length === 0) {
      bag = shuffle(sourcePool);
      defender.defenseBagByTier[targetTier] = bag;
    }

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

  // 挑選多人合作大肌肉動作（依隊伍內最低難度為主，確保最年幼小朋友也能開心參與！）
  function rollCoopExercise(state, teamIndex) {
    const team = state.teams[teamIndex];
    const alive = getAliveFighters(state, teamIndex);
    const diffRank = { L1: 1, L2: 2, L3: 3, L4: 4 };
    let chosenDiff = 'L2';
    if (alive.length) {
      chosenDiff = alive.reduce((minD, f) => (diffRank[f.difficulty] < diffRank[minD] ? f.difficulty : minD), alive[0].difficulty);
    }
    const pool = DATA.getCoopExercisePool
      ? DATA.getCoopExercisePool(chosenDiff, state.config.enabledEquipment)
      : [];
    if (!pool.length) return null;

    const prev = new Set(team.prevCoopIds || []);
    let candidates = pool.filter((e) => !prev.has(e.id));
    if (!candidates.length) {
      team.prevCoopIds = [];
      candidates = pool;
    }
    const picked = pickRandom(candidates);
    team.prevCoopIds.push(picked.id);
    return DATA.getScaledExercise(picked, 3);
  }

  function normalizeRoster(config, teamIndex, teamSize, isAI) {
    const rawList = teamIndex === 0 ? config.team0 : config.team1;
    const defaultPokes = teamIndex === 0
      ? ['pikachu', 'bulbasaur', 'squirtle']
      : ['charmander', 'gengar', 'lucario'];
    const result = [];

    for (let s = 0; s < teamSize; s++) {
      let item = rawList && rawList[s] ? rawList[s] : null;
      if (!item) {
        // 相容舊版 1v1 設定欄位
        if (s === 0 && teamIndex === 0 && config.p1PokemonId) {
          item = {
            pokemonId: config.p1PokemonId,
            difficulty: config.p1Difficulty || 'L2',
            moveIds: config.p1MoveIds
          };
        } else if (s === 0 && teamIndex === 1 && config.p2PokemonId) {
          item = {
            pokemonId: config.p2PokemonId,
            difficulty: config.p2Difficulty || 'L2',
            moveIds: config.p2MoveIds
          };
        } else {
          item = {
            pokemonId: defaultPokes[s % defaultPokes.length],
            difficulty: 'L2',
            moveIds: null
          };
        }
      }
      const poke = getPokemonById(item.pokemonId);
      const moves = (item.moveIds && item.moveIds.length ? item.moveIds : getDefaultMoveIds(poke.id))
        .map((id) => poke.moves.find((m) => m.id === id))
        .filter(Boolean);

      let defaultLabel;
      if (teamSize === 1) {
        if (teamIndex === 0) defaultLabel = config.mode === '1p' ? '小朋友（1P）' : '玩家 1（P1）';
        else defaultLabel = isAI ? `電腦對手（${poke.name}）` : '玩家 2（P2）';
      } else {
        if (teamIndex === 0) defaultLabel = `藍隊 ${s + 1} 號`;
        else defaultLabel = isAI ? `電腦 ${s + 1} 號（${poke.name}）` : `紅隊 ${s + 1} 號`;
      }

      result.push({
        label: (item.name && item.name.trim()) ? item.name.trim() : defaultLabel,
        pokemon: poke,
        moves: moves.length ? moves : poke.moves.slice(0, 4),
        difficulty: item.difficulty || 'L2'
      });
    }
    return result;
  }

  function createBattle(config) {
    const teamSize = Math.min(3, Math.max(1, Number(config.teamSize) || 1));
    const mode = config.mode === '2p' ? '2p' : '1p';
    const ruleMode = config.ruleMode === 'rounds' ? 'rounds' : 'hp';
    const hpMode = teamSize === 1 ? 'individual' : (config.hpMode === 'shared' ? 'shared' : 'individual');

    const indMaxHp = ruleMode === 'hp' ? (Number(config.maxHp) || getRecommendedHp(teamSize, 'individual')) : 999;
    const sharedMaxHp = ruleMode === 'hp' ? (Number(config.sharedMaxHp) || getRecommendedHp(teamSize, 'shared')) : 999;
    const firstTurn = mode === '1p' ? 0 : (config.firstTurn ? 1 : 0);

    const team0Spec = normalizeRoster(config, 0, teamSize, false);
    const team1Spec = normalizeRoster(config, 1, teamSize, mode === '1p');

    const comboMax = teamSize === 3 ? 4 : 3;
    const teams = [
      {
        index: 0,
        name: teamSize === 1 ? (mode === '1p' ? '我方' : '玩家 1') : '藍隊（我方）',
        isAI: false,
        sharedHp: sharedMaxHp,
        maxSharedHp: sharedMaxHp,
        comboEnergy: 0,
        comboMax,
        nextSlotCursor: 0,
        totalDamageDealt: 0,
        prevCoopIds: []
      },
      {
        index: 1,
        name: teamSize === 1 ? (mode === '1p' ? '電腦對手' : '玩家 2') : (mode === '1p' ? '紅隊（電腦小隊）' : '紅隊（對手）'),
        isAI: mode === '1p',
        sharedHp: sharedMaxHp,
        maxSharedHp: sharedMaxHp,
        comboEnergy: 0,
        comboMax,
        nextSlotCursor: 0,
        totalDamageDealt: 0,
        prevCoopIds: []
      }
    ];

    const fighters = [];
    [team0Spec, team1Spec].forEach((specList, tIdx) => {
      specList.forEach((spec, sIdx) => {
        fighters.push({
          id: `t${tIdx}-${sIdx}`,
          index: fighters.length,
          teamIndex: tIdx,
          slotIndex: sIdx,
          label: spec.label,
          isAI: tIdx === 1 && mode === '1p',
          pokemon: spec.pokemon,
          moves: spec.moves,
          difficulty: spec.difficulty,
          hp: indMaxHp,
          maxHp: indMaxHp,
          fainted: false,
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
        });
      });
    });

    const state = {
      config: {
        teamSize,
        mode, // '1p' (Human Team vs AI Team) | '2p' (Blue Human Team vs Red Human Team)
        ruleMode, // 'hp' | 'rounds'
        hpMode, // 'individual' | 'shared'
        maxHp: indMaxHp,
        sharedMaxHp,
        maxRounds: Number(config.maxRounds) || (teamSize === 1 ? 4 : (teamSize === 2 ? 3 : 2)),
        weaknessEnabled: config.weaknessEnabled !== false,
        defenseEnabled: config.defenseEnabled !== false,
        assistDefenseEnabled: teamSize > 1 && config.assistDefenseEnabled !== false,
        teamComboEnabled: teamSize > 1 && config.teamComboEnabled !== false,
        enabledEquipment: Array.isArray(config.enabledEquipment) ? config.enabledEquipment.slice() : []
      },
      teams,
      fighters,
      // 保留 players 別名相容 1v1 舊存取（指向兩隊首位成員）
      players: [fighters[0], fighters[teamSize]],
      activeTeamIndex: firstTurn,
      activeFighterIndex: 0,
      activePlayerIndex: firstTurn,
      turnNumber: 1,
      phase: 'select_move', // 'select_move' | 'perform_action' | 'defense_posture' | 'team_combo' | 'ai_thinking' | 'finished'
      turnExercises: {},
      pendingAction: null,
      pendingDefense: null,
      pendingCombo: null,
      winnerTeamIndex: null,
      winnerIndex: null,
      bannerText: '',
      bannerPerfect: false,
      lastVfx: null,
      battleLogs: [],
      sessionRecords: [],
      startedAt: Date.now()
    };

    prepareTurn(state);
    return state;
  }

  function pickNextAliveOnTeam(state, teamIndex) {
    const team = state.teams[teamIndex];
    const teamFighters = getTeamFighters(state, teamIndex);
    const size = teamFighters.length;
    for (let offset = 0; offset < size; offset++) {
      const slot = (team.nextSlotCursor + offset) % size;
      const cand = teamFighters[slot];
      if (cand && !cand.fainted) {
        team.nextSlotCursor = (slot + 1) % size;
        return cand;
      }
    }
    return null;
  }

  function getDefaultOpponentTarget(state, attacker) {
    const enemies = getAliveFighters(state, 1 - attacker.teamIndex);
    if (!enemies.length) return null;
    const sameSlot = enemies.find((e) => e.slotIndex === attacker.slotIndex);
    return sameSlot || enemies[0];
  }

  function prepareTurn(state) {
    const active = pickNextAliveOnTeam(state, state.activeTeamIndex);
    if (!active) {
      checkEndCondition(state);
      return;
    }

    state.activeFighterIndex = active.index;
    state.activePlayerIndex = active.teamIndex;

    if (active.skipNextTurn) {
      active.skipNextTurn = false;
      active.turnsTaken += 1;
      const oppTeam = state.teams[1 - active.teamIndex];
      const msg = `💤 ${active.label}（${active.pokemon.name}）因為狀態效果暫停 1 回合！輪到 ${oppTeam.name}！`;
      state.battleLogs.unshift(msg);
      state.bannerText = msg;
      state.bannerPerfect = false;
      if (checkEndCondition(state)) return;
      state.activeTeamIndex = 1 - state.activeTeamIndex;
      state.turnNumber += 1;
      prepareTurn(state);
      return;
    }

    if (active.isAI) {
      state.phase = 'ai_thinking';
      if (!state.bannerText) {
        state.bannerText = `🤖 輪到 ${active.label} 準備出招囉！`;
        state.bannerPerfect = false;
      }
    } else {
      state.phase = 'select_move';
      state.turnExercises = rollTurnExercises(state, active, active.moves);
      if (!state.bannerText) {
        state.bannerText = `🎯 輪到 ${active.label}（${active.pokemon.name}）！請選一張招式卡準備做動作！`;
      }
    }
  }

  function selectMove(state, moveId) {
    const active = getActiveFighter(state);
    const move = active.moves.find((m) => m.id === moveId);
    if (!move || active.lastUsedMoveId === moveId) return false;

    const isSupportOnly = (move.baseDamage || 0) === 0;
    const defaultOpp = getDefaultOpponentTarget(state, active);
    const hasOppDebuffOnly = isSupportOnly && (
      (move.baseEffect && move.baseEffect.oppDebuff) ||
      (move.bonusEffect && (move.bonusEffect.oppDebuff || move.bonusEffect.control))
    ) && !(
      (move.baseEffect && (move.baseEffect.heal || move.baseEffect.nextAtkBuff || move.baseEffect.selfShield)) ||
      (move.bonusEffect && (move.bonusEffect.heal || move.bonusEffect.nextAtkBuff || move.bonusEffect.selfShield))
    );

    const targetSide = (isSupportOnly && !hasOppDebuffOnly) ? 'ally' : 'enemy';
    const defaultTarget = targetSide === 'ally' ? active : defaultOpp;

    state.pendingAction = {
      move,
      exercise: state.turnExercises[moveId],
      targetSide, // 'enemy' | 'ally'
      targetIndex: defaultTarget ? defaultTarget.index : active.index
    };
    state.phase = 'perform_action';
    return true;
  }

  function setPendingTarget(state, fighterIndex) {
    if (!state.pendingAction) return false;
    const target = state.fighters[fighterIndex];
    const active = getActiveFighter(state);
    if (!target || target.fainted) return false;
    if (state.pendingAction.targetSide === 'ally' && target.teamIndex !== active.teamIndex) return false;
    if (state.pendingAction.targetSide === 'enemy' && target.teamIndex === active.teamIndex) return false;
    state.pendingAction.targetIndex = fighterIndex;
    return true;
  }

  function cancelPendingAction(state) {
    state.pendingAction = null;
    state.phase = 'select_move';
  }

  // 純計算攻擊／輔助結果（不提前改動雙方狀態，待防禦動作完成後於 applyFinalDamage 一次性結算）
  function computeAttackOutcome(state, attackerIdx, defenderIdx, move, bonusAchieved, isAssisted) {
    const attacker = state.fighters[attackerIdx];
    const defender = state.fighters[defenderIdx];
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

    if (dmg > 0 && defender && defender.teamIndex !== attacker.teamIndex) {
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

    const supportPenalty = isAssisted ? 5 : 0;

    let healAmt = Math.max(baseEff.heal || 0, bonusEff.heal || 0);
    if (healAmt > 0 && supportPenalty > 0) healAmt = Math.max(5, healAmt - supportPenalty);

    let nextBuff = Math.max(baseEff.nextAtkBuff || 0, bonusEff.nextAtkBuff || 0);
    if (nextBuff > 0 && supportPenalty > 0) nextBuff = Math.max(5, nextBuff - supportPenalty);

    let shieldAmt = Math.max(baseEff.selfShield || 0, bonusEff.selfShield || 0);
    if (shieldAmt > 0 && supportPenalty > 0) shieldAmt = Math.max(5, shieldAmt - supportPenalty);

    let oppDebuff = Math.max(baseEff.oppDebuff || 0, bonusEff.oppDebuff || 0);
    if (oppDebuff > 0 && supportPenalty > 0) oppDebuff = Math.max(5, oppDebuff - supportPenalty);

    let skipAI = false;
    let controlLabel = '';
    if (bonusEff.control) {
      if (state.config.mode === '1p' && defender && defender.isAI) {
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

  function addComboEnergy(state, teamIndex, amount) {
    if (!state.config.teamComboEnabled || state.config.teamSize < 2) return;
    const team = state.teams[teamIndex];
    if (!team || team.isAI) return;
    team.comboEnergy = Math.min(team.comboMax, team.comboEnergy + amount);
  }

  function resolvePlayerAction(state, result, bonusAchieved) {
    const attacker = getActiveFighter(state);
    const attackerIdx = attacker.index;
    const { move, exercise, targetSide, targetIndex } = state.pendingAction;
    const actualBonus = result === 'failed' ? false : !!bonusAchieved;

    let chosenTarget = state.fighters[targetIndex];
    if (!chosenTarget || chosenTarget.fainted) {
      chosenTarget = targetSide === 'ally' ? attacker : (getDefaultOpponentTarget(state, attacker) || attacker);
    }
    const defenderIdx = targetSide === 'enemy' ? chosenTarget.index : (getDefaultOpponentTarget(state, attacker) || attacker).index;
    const supportRecipientIdx = targetSide === 'ally' ? chosenTarget.index : attackerIdx;

    state.sessionRecords.push({
      turn: state.turnNumber,
      fighterId: attacker.id,
      teamIndex: attacker.teamIndex,
      playerLabel: attacker.label,
      pokemonName: attacker.pokemon.name,
      role: 'attack',
      moveName: move.name,
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      equipment: exercise.equipment || null,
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
      const msg = `💨 ${attacker.label}（${attacker.pokemon.name}）使用【${move.name}】未能完成動作，本回合沒有造成傷害，下次加油！`;
      state.battleLogs.unshift(msg);
      state.bannerText = msg;
      state.bannerPerfect = false;
      state.lastVfx = {
        id: Date.now(),
        kind: 'miss',
        attackerIdx: attacker.teamIndex,
        defenderIdx: 1 - attacker.teamIndex,
        attackerFighterIdx: attackerIdx,
        defenderFighterIdx: defenderIdx,
        moveType: move.type,
        moveName: move.name
      };
      finishTurn(state);
      return { triggeredDefense: false, failed: true };
    }

    const isPerfect = result === 'independent';
    const isAssisted = result === 'assisted';
    if (isPerfect) {
      addComboEnergy(state, attacker.teamIndex, 1);
    }

    const outcome = computeAttackOutcome(state, attackerIdx, defenderIdx, move, actualBonus, isAssisted);
    const defender = state.fighters[defenderIdx];

    // 若開啟防禦機制、造成傷害、且防守方為真人玩家 → 依來襲招式難度觸發對應強度的防禦姿勢挑戰
    if (state.config.defenseEnabled && outcome.damage > 0 && defender && !defender.isAI) {
      const defEx = rollDefensePosture(state, defender, move.tier);
      state.pendingDefense = {
        attackerIdx,
        defenderIdx,
        supportRecipientIdx,
        move,
        rawDamage: outcome.damage,
        bonusAchieved: actualBonus,
        isPerfect,
        outcome,
        defenseExercise: defEx
      };
      state.phase = 'defense_posture';
      state.bannerText = isPerfect
        ? `🌟 完美滿能量！【${move.name}】準備命中 ${defender.pokemon.name}！請 ${defender.label} 擺出防禦姿勢！`
        : `💥 【${move.name}】發動！請 ${defender.label} 擺出防禦姿勢舉盾！`;
      state.bannerPerfect = isPerfect;
      return { triggeredDefense: true, isPerfect, bonusAchieved: actualBonus };
    }

    applyFinalDamage(
      state,
      attackerIdx,
      defenderIdx,
      supportRecipientIdx,
      move,
      outcome.damage,
      0,
      isPerfect,
      actualBonus,
      outcome.effectsText,
      null,
      false,
      outcome
    );
    return { triggeredDefense: false, isPerfect, bonusAchieved: actualBonus, damage: outcome.damage };
  }

  function runAITurn(state) {
    if (!state || state.phase !== 'ai_thinking') return null;
    const ai = getActiveFighter(state);
    if (!ai || !ai.isAI) return null;

    const target = getDefaultOpponentTarget(state, ai);
    if (!target) {
      checkEndCondition(state);
      return null;
    }

    // 2v2 / 3v3 AI 隨機挑一名存活對手（偏向對位，增加團體全員互動）
    const aliveOpps = getAliveFighters(state, 1 - ai.teamIndex);
    const chosenTarget = aliveOpps.length > 1 && Math.random() < 0.55 ? pickRandom(aliveOpps) : target;

    const available = ai.moves.filter((m) => m.id !== ai.lastUsedMoveId);
    const move = pickRandom(available.length ? available : ai.moves);
    const bonusAchieved = Math.random() < 0.25;

    ai.lastUsedMoveId = move.id;
    ai.turnsTaken += 1;

    const outcome = computeAttackOutcome(state, ai.index, chosenTarget.index, move, bonusAchieved, false);

    if (state.config.defenseEnabled && outcome.damage > 0 && !chosenTarget.isAI) {
      const defEx = rollDefensePosture(state, chosenTarget, move.tier);
      state.pendingDefense = {
        attackerIdx: ai.index,
        defenderIdx: chosenTarget.index,
        supportRecipientIdx: ai.index,
        move,
        rawDamage: outcome.damage,
        bonusAchieved,
        isPerfect: false,
        outcome,
        defenseExercise: defEx
      };
      state.phase = 'defense_posture';
      state.bannerText = `🤖 ${ai.pokemon.name} 使出【${move.name}】鎖定 ${chosenTarget.label}（${chosenTarget.pokemon.name}，預計 ${outcome.damage} 傷害）！快擺出防禦姿勢！`;
      state.bannerPerfect = false;
      return { triggeredDefense: true, move };
    }

    applyFinalDamage(
      state,
      ai.index,
      chosenTarget.index,
      ai.index,
      move,
      outcome.damage,
      0,
      false,
      bonusAchieved,
      outcome.effectsText,
      null,
      false,
      outcome
    );
    return { triggeredDefense: false, move, damage: outcome.damage };
  }

  // 防守方判定：獨立完成減傷 10、協助完成減傷 5、未完成減傷 0；若開啟隊友援護且同隊同步完成再多擋 5 傷
  function resolveDefensePosture(state, result, teammateAssisted) {
    const def = state.pendingDefense;
    if (!def) return;
    const defender = state.fighters[def.defenderIdx];
    const hasAliveMate = getAliveFighters(state, defender.teamIndex).length > 1;
    const actualAssist = !!(teammateAssisted && state.config.assistDefenseEnabled && hasAliveMate && result !== 'failed');
    const blocked = getDefenseBlockAmount(result, actualAssist);

    if (result === 'independent') {
      addComboEnergy(state, defender.teamIndex, 1);
    }

    if (result !== 'skip') {
      state.sessionRecords.push({
        turn: state.turnNumber,
        fighterId: defender.id,
        teamIndex: defender.teamIndex,
        playerLabel: defender.label,
        pokemonName: defender.pokemon.name,
        role: 'defense',
        moveName: `防禦【${def.move.name}】${actualAssist ? '（含隊友援護）' : ''}`,
        exerciseId: def.defenseExercise.id,
        exerciseName: def.defenseExercise.name,
        equipment: def.defenseExercise.equipment || null,
        difficulty: def.defenseExercise.difficulty,
        domain: def.defenseExercise.domain,
        posture: def.defenseExercise.posture,
        result,
        bonusAchieved: actualAssist
      });
    }

    state.pendingDefense = null;
    applyFinalDamage(
      state,
      def.attackerIdx,
      def.defenderIdx,
      def.supportRecipientIdx != null ? def.supportRecipientIdx : def.attackerIdx,
      def.move,
      def.rawDamage,
      blocked,
      def.isPerfect,
      def.bonusAchieved,
      def.outcome.effectsText,
      result,
      actualAssist,
      def.outcome
    );
    return { blocked, finalDamage: Math.max(0, def.rawDamage - blocked), defenseResult: result, teammateAssisted: actualAssist };
  }

  function applyFinalDamage(
    state,
    attackerIdx,
    defenderIdx,
    supportRecipientIdx,
    move,
    rawDamage,
    shieldBlock,
    isPerfect,
    bonusAchieved,
    effectsText,
    defenseResult,
    teammateAssisted,
    meta
  ) {
    const attacker = state.fighters[attackerIdx];
    const defender = state.fighters[defenderIdx];
    const recipient = state.fighters[supportRecipientIdx] || attacker;
    const atkTeam = state.teams[attacker.teamIndex];
    const defTeam = defender ? state.teams[defender.teamIndex] : state.teams[1 - attacker.teamIndex];

    const safeRaw = Math.max(0, rawDamage || 0);
    const safeBlock = Math.max(0, shieldBlock || 0);
    const finalDamage = Math.max(0, safeRaw - safeBlock);
    const effs = (effectsText || []).slice();

    // 消耗先前已生效的蓄力／減攻／既有護盾
    if (meta) {
      if (meta.consumedAttackerBuff) attacker.nextAtkBuff = 0;
      if (meta.consumedAttackerDebuff) attacker.atkDebuff = 0;
      if (meta.consumedDefenderShield && defender) defender.selfShield = 0;
    }

    const attackerHpBefore = attacker.hp;
    const defenderHpBefore = state.config.hpMode === 'shared' ? defTeam.sharedHp : (defender ? defender.hp : 0);

    // 僅扣減防守方（或防守隊共用血條）HP — 防禦成功只減傷，絕對不會反彈傷害給攻擊方！
    if (finalDamage > 0 && defender && defender.teamIndex !== attacker.teamIndex) {
      attacker.totalDamageDealt += finalDamage;
      atkTeam.totalDamageDealt += finalDamage;
      if (state.config.ruleMode === 'hp') {
        if (state.config.hpMode === 'shared') {
          defTeam.sharedHp = Math.max(0, defTeam.sharedHp - finalDamage);
        } else {
          defender.hp = Math.max(0, defender.hp - finalDamage);
          if (defender.hp <= 0) {
            defender.fainted = true;
            effs.push(`💤 ${defender.pokemon.name} 體力歸零休息中！`);
          }
        }
      }
    }

    // 一次性套用回復、蓄力、護盾（支援 2v2/3v3 幫隊友補血／上盾／蓄力！）
    const helpedMate = recipient.index !== attacker.index;
    const recLabel = helpedMate ? `${recipient.pokemon.name}` : '';
    let actualHealed = 0;
    if (meta && meta.healAmt > 0) {
      if (state.config.ruleMode === 'hp') {
        if (state.config.hpMode === 'shared') {
          const before = atkTeam.sharedHp;
          atkTeam.sharedHp = Math.min(atkTeam.maxSharedHp, atkTeam.sharedHp + meta.healAmt);
          actualHealed = atkTeam.sharedHp - before;
        } else {
          const before = recipient.hp;
          recipient.hp = Math.min(recipient.maxHp, recipient.hp + meta.healAmt);
          actualHealed = recipient.hp - before;
        }
      } else {
        actualHealed = meta.healAmt;
      }
      effs.push(`💚 ${recLabel ? `幫${recLabel}` : ''}回復 ${actualHealed} HP`);
    }
    if (meta && meta.buffAmt > 0) {
      recipient.nextAtkBuff = Math.max(recipient.nextAtkBuff, meta.buffAmt);
      effs.push(`🔥 ${recLabel ? `${recLabel}` : ''}下回合傷害 ＋${meta.buffAmt}`);
    }
    if (meta && meta.selfShieldAmt > 0) {
      recipient.selfShield = Math.max(recipient.selfShield, meta.selfShieldAmt);
      effs.push(`🛡️ ${recLabel ? `幫${recLabel}` : ''}下回合受擊 －${meta.selfShieldAmt}`);
    }
    if (meta && meta.oppDebuff > 0 && defender && defender.teamIndex !== attacker.teamIndex) {
      defender.atkDebuff = Math.max(defender.atkDebuff, meta.oppDebuff);
      effs.push(`💫 ${defender.pokemon.name} 下回合傷害 －${meta.oppDebuff}`);
    }
    if (meta && meta.skipAI && defender && defender.teamIndex !== attacker.teamIndex) {
      defender.skipNextTurn = true;
      effs.push(`⚡ ${defender.pokemon.name} ${meta.controlLabel}，暫停 1 回合！`);
    }

    const parts = [];
    if (isPerfect) parts.push('🌟 完美滿能量！');
    if (safeRaw > 0 && defender) {
      if (safeBlock > 0) {
        const defTag = teammateAssisted
          ? '🤝 團隊守護防禦'
          : (defenseResult === 'independent' ? '🛡️ 完美防禦' : '🛡️ 協助防禦');
        if (finalDamage === 0) {
          parts.push(`${attacker.pokemon.name}【${move.name}】（原傷 ${safeRaw}）→ ${defender.label} ${defTag}完全擋下攻擊（0 傷害）！`);
        } else {
          parts.push(`${attacker.pokemon.name}【${move.name}】（原傷 ${safeRaw}）→ ${defender.label} ${defTag}擋下 ${safeBlock} 傷，${state.config.hpMode === 'shared' ? `${defTeam.name}` : defender.pokemon.name}僅受 ${finalDamage} 傷害`);
        }
      } else {
        parts.push(`${attacker.label}（${attacker.pokemon.name}）【${move.name}】對 ${defender.pokemon.name} 造成 ${finalDamage} 傷害！`);
      }
    } else {
      parts.push(`${attacker.label}（${attacker.pokemon.name}）使用【${move.name}】${helpedMate ? `支援隊友 ${recipient.pokemon.name}` : ''}！`);
    }
    if (effs.length) {
      parts.push(`（${effs.join('、')}）`);
    }

    const msg = parts.join(' ');
    state.battleLogs.unshift(msg);
    state.bannerText = msg;
    state.bannerPerfect = isPerfect || defenseResult === 'independent' || teammateAssisted;

    state.lastVfx = {
      id: Date.now() + Math.random(),
      kind: safeRaw > 0 ? 'attack' : 'support',
      // 保留 teamIndex 在 attackerIdx/defenderIdx，讓 VFX 彈道始終在左隊 ↔ 右隊間飛行
      attackerIdx: attacker.teamIndex,
      defenderIdx: defender ? defender.teamIndex : (1 - attacker.teamIndex),
      attackerFighterIdx: attackerIdx,
      defenderFighterIdx: defenderIdx,
      supportRecipientIdx,
      moveType: move.type,
      moveTier: move.tier || 1,
      moveName: move.name,
      rawDamage: safeRaw,
      shieldBlock: safeBlock,
      finalDamage,
      isPerfect,
      bonusAchieved,
      teammateAssisted: !!teammateAssisted,
      defenseResult: safeBlock > 0 ? defenseResult : null,
      healAmt: actualHealed,
      buffAmt: (meta && meta.buffAmt) || 0,
      selfShieldAmt: (meta && meta.selfShieldAmt) || 0,
      attackerHpBefore,
      attackerHpAfter: attacker.hp,
      defenderHpBefore,
      defenderHpAfter: state.config.hpMode === 'shared' ? defTeam.sharedHp : (defender ? defender.hp : 0)
    };

    finishTurn(state);
  }

  // ==================== T6：友情合體大招（多人合作大肌肉動作！） ====================
  function canTriggerTeamCombo(state) {
    if (!state || state.phase !== 'select_move') return false;
    if (state.config.teamSize < 2 || !state.config.teamComboEnabled) return false;
    const team = state.teams[state.activeTeamIndex];
    if (!team || team.isAI) return false;
    return team.comboEnergy >= team.comboMax;
  }

  function startTeamCombo(state) {
    if (!canTriggerTeamCombo(state)) return false;
    const teamIndex = state.activeTeamIndex;
    const coopEx = rollCoopExercise(state, teamIndex);
    if (!coopEx) return false;

    state.pendingCombo = {
      teamIndex,
      exercise: coopEx,
      participants: getAliveFighters(state, teamIndex).map((f) => f.index)
    };
    state.phase = 'team_combo';
    return true;
  }

  function cancelTeamCombo(state) {
    state.pendingCombo = null;
    state.phase = 'select_move';
  }

  function resolveTeamCombo(state, result) {
    const combo = state.pendingCombo;
    if (!combo) return null;
    const team = state.teams[combo.teamIndex];
    const enemyTeam = state.teams[1 - combo.teamIndex];
    const active = getActiveFighter(state);
    const participants = combo.participants.map((idx) => state.fighters[idx]).filter(Boolean);
    const ex = combo.exercise;

    state.pendingCombo = null;

    if (result === 'failed') {
      // 未能完成不扣除集氣條，降低挫折感，讓孩子回到選招或下回合再挑戰！
      state.phase = 'select_move';
      const msg = `💛 ${team.name} 友情合體動作先休息一下，合體能量條完整保留，下次再一起挑戰！`;
      state.bannerText = msg;
      state.bannerPerfect = false;
      return { executed: false };
    }

    const isInd = result === 'independent';
    team.comboEnergy = 0;
    active.turnsTaken += 1;

    // 紀錄每位參與隊友的合作大肌肉訓練
    participants.forEach((p) => {
      state.sessionRecords.push({
        turn: state.turnNumber,
        fighterId: p.id,
        teamIndex: p.teamIndex,
        playerLabel: p.label,
        pokemonName: p.pokemon.name,
        role: 'coop',
        moveName: '🌟 友情合體大招',
        exerciseId: ex.id,
        exerciseName: ex.name,
        equipment: ex.equipment || null,
        difficulty: ex.difficulty,
        domain: ex.domain,
        posture: ex.posture,
        result,
        bonusAchieved: isInd
      });
    });

    const aoeDmg = state.config.hpMode === 'shared'
      ? (isInd ? 35 : 20)
      : (isInd ? 25 : 15);
    const healAmt = state.config.hpMode === 'shared'
      ? (isInd ? 20 : 10)
      : (isInd ? 10 : 5);

    // 對敵方全體造成合體傷害
    let totalDealt = 0;
    const aliveEnemies = getAliveFighters(state, enemyTeam.index);
    if (state.config.hpMode === 'shared') {
      totalDealt = aoeDmg;
      if (state.config.ruleMode === 'hp') {
        enemyTeam.sharedHp = Math.max(0, enemyTeam.sharedHp - aoeDmg);
      }
    } else {
      aliveEnemies.forEach((en) => {
        totalDealt += aoeDmg;
        if (state.config.ruleMode === 'hp') {
          en.hp = Math.max(0, en.hp - aoeDmg);
          if (en.hp <= 0) en.fainted = true;
        }
      });
    }
    team.totalDamageDealt += totalDealt;
    active.totalDamageDealt += totalDealt;

    // 全隊回復體力
    if (state.config.ruleMode === 'hp') {
      if (state.config.hpMode === 'shared') {
        team.sharedHp = Math.min(team.maxSharedHp, team.sharedHp + healAmt);
      } else {
        participants.forEach((p) => {
          p.hp = Math.min(p.maxHp, p.hp + healAmt);
        });
      }
    }

    const msg = isInd
      ? `🌟🤝 ${team.name} 完美達成友情合體大招【${ex.name}】！敵方全體受到 ${aoeDmg} 傷害，我方全員回復 ＋${healAmt} HP！`
      : `🤝 ${team.name} 協力完成友情合體大招【${ex.name}】！敵方全體受到 ${aoeDmg} 傷害，我方回復 ＋${healAmt} HP！`;
    state.battleLogs.unshift(msg);
    state.bannerText = msg;
    state.bannerPerfect = true;

    state.lastVfx = {
      id: Date.now() + Math.random(),
      kind: 'attack',
      isTeamCombo: true,
      attackerIdx: team.index,
      defenderIdx: enemyTeam.index,
      attackerFighterIdx: active.index,
      defenderFighterIdx: aliveEnemies[0] ? aliveEnemies[0].index : active.index,
      moveType: active.pokemon.type,
      moveTier: 3,
      moveName: '🌟 友情合體大招',
      rawDamage: aoeDmg,
      shieldBlock: 0,
      finalDamage: aoeDmg,
      isPerfect: true,
      bonusAchieved: true,
      defenseResult: null,
      healAmt,
      buffAmt: 0,
      selfShieldAmt: 0
    };

    finishTurn(state);
    return { executed: true, aoeDmg, healAmt };
  }

  function checkEndCondition(state) {
    if (state.config.ruleMode === 'hp') {
      if (state.config.hpMode === 'shared') {
        if (state.teams[0].sharedHp <= 0 || state.teams[1].sharedHp <= 0) {
          state.phase = 'finished';
          state.winnerTeamIndex = state.teams[0].sharedHp <= 0 ? 1 : 0;
          state.winnerIndex = state.winnerTeamIndex;
          return true;
        }
      } else {
        const t0Alive = getAliveFighters(state, 0).length;
        const t1Alive = getAliveFighters(state, 1).length;
        if (t0Alive === 0 || t1Alive === 0) {
          state.phase = 'finished';
          state.winnerTeamIndex = t0Alive === 0 ? 1 : 0;
          state.winnerIndex = state.winnerTeamIndex;
          return true;
        }
      }
    } else {
      const target = state.config.maxRounds;
      const allDone = state.fighters.every((f) => f.fainted || f.turnsTaken >= target);
      if (allDone) {
        state.phase = 'finished';
        if (state.teams[0].totalDamageDealt > state.teams[1].totalDamageDealt) {
          state.winnerTeamIndex = 0;
        } else if (state.teams[1].totalDamageDealt > state.teams[0].totalDamageDealt) {
          state.winnerTeamIndex = 1;
        } else {
          state.winnerTeamIndex = -1;
        }
        state.winnerIndex = state.winnerTeamIndex;
        return true;
      }
    }
    return false;
  }

  function finishTurn(state) {
    if (checkEndCondition(state)) return;
    state.activeTeamIndex = 1 - state.activeTeamIndex;
    state.turnNumber += 1;
    prepareTurn(state);
  }

  // ==================== T8：分人療程紀錄摘要 ====================
  function buildSessionSummary(state) {
    const records = state.sessionRecords;
    const domainCounts = { balance: 0, lower: 0, bilateral: 0, upper: 0, agility: 0 };
    const postureCounts = { 站姿: 0, 跪姿: 0, 坐姿: 0, 俯臥: 0, 仰臥: 0, 側臥: 0, 轉換: 0 };
    const equipmentCounts = {};
    let independent = 0;
    let assisted = 0;
    let failed = 0;
    let bonusCount = 0;
    let coopCount = 0;

    // 依個別真人角色分組統計
    const byFighterMap = {};
    state.fighters.filter((f) => !f.isAI).forEach((f) => {
      byFighterMap[f.id] = {
        fighterId: f.id,
        teamIndex: f.teamIndex,
        label: f.label,
        pokemonName: f.pokemon.name,
        difficulty: f.difficulty,
        total: 0,
        completed: 0,
        independent: 0,
        assisted: 0,
        failed: 0,
        bonusCount: 0,
        coopCount: 0,
        domainCounts: { balance: 0, lower: 0, bilateral: 0, upper: 0, agility: 0 },
        postureCounts: { 站姿: 0, 跪姿: 0, 坐姿: 0, 俯臥: 0, 仰臥: 0, 側臥: 0, 轉換: 0 }
      };
    });

    records.forEach((r) => {
      const fStat = byFighterMap[r.fighterId];
      if (fStat) fStat.total += 1;

      if (r.result === 'independent') {
        independent += 1;
        if (fStat) { fStat.independent += 1; fStat.completed += 1; }
      } else if (r.result === 'assisted') {
        assisted += 1;
        if (fStat) { fStat.assisted += 1; fStat.completed += 1; }
      } else {
        failed += 1;
        if (fStat) fStat.failed += 1;
      }

      if (r.bonusAchieved) {
        bonusCount += 1;
        if (fStat) fStat.bonusCount += 1;
      }
      if (r.role === 'coop' && r.result !== 'failed') {
        coopCount += 1;
        if (fStat) fStat.coopCount += 1;
      }
      if (r.result !== 'failed') {
        if (domainCounts[r.domain] !== undefined) {
          domainCounts[r.domain] += 1;
          if (fStat) fStat.domainCounts[r.domain] += 1;
        }
        if (postureCounts[r.posture] !== undefined) {
          postureCounts[r.posture] += 1;
          if (fStat) fStat.postureCounts[r.posture] += 1;
        }
        if (r.equipment) {
          equipmentCounts[r.equipment] = (equipmentCounts[r.equipment] || 0) + 1;
        }
      }
    });

    const elapsedMin = Math.max(1, Math.round((Date.now() - state.startedAt) / 60000));
    return {
      total: records.length,
      completed: independent + assisted,
      independent,
      assisted,
      failed,
      bonusCount,
      coopCount,
      domainCounts,
      postureCounts,
      equipmentCounts,
      byFighter: Object.values(byFighterMap),
      elapsedMin,
      records
    };
  }

  function formatSummaryPlainText(state) {
    const s = buildSessionSummary(state);
    const today = new Date().toLocaleDateString('zh-TW');
    const sizeLabel = `${state.config.teamSize}v${state.config.teamSize}`;
    const modeLabel = state.config.mode === '1p'
      ? (state.config.teamSize === 1 ? '1P vs AI' : `${sizeLabel} 合作打電腦隊`)
      : (state.config.teamSize === 1 ? '2P 對戰' : `${sizeLabel} 紅藍真人對抗`);
    const eqNames = (state.config.enabledEquipment || [])
      .map((id) => (DATA.EQUIPMENT && DATA.EQUIPMENT[id] ? DATA.EQUIPMENT[id].short : id));

    const lines = [
      `【PLAKORO 大肌肉物理治療訓練紀錄】`,
      `日期：${today}｜賽制：${modeLabel}｜血量：${state.config.hpMode === 'shared' ? '全隊共用' : '個別血條'}｜防禦：${state.config.defenseEnabled ? '開' : '關'}｜器材：${eqNames.length ? eqNames.join('、') : '純無道具'}｜約 ${s.elapsedMin} 分鐘`,
      `全場總計：${s.total} 次（成功完成 ${s.completed} 次：獨立 ${s.independent}／協助 ${s.assisted}／未完成 ${s.failed}｜加碼獎賞 ${s.bonusCount} 次${s.coopCount ? `｜多人合作 ${s.coopCount} 人次` : ''}）`,
      `領域分布：平衡核心 ${s.domainCounts.balance}、下肢跳躍 ${s.domainCounts.lower}、雙側跨中線 ${s.domainCounts.bilateral}、上肢手眼 ${s.domainCounts.upper}、敏捷轉換 ${s.domainCounts.agility}`,
      `姿勢分布：站姿 ${s.postureCounts['站姿']}、跪姿 ${s.postureCounts['跪姿']}、坐姿 ${s.postureCounts['坐姿']}、俯臥 ${s.postureCounts['俯臥']}、仰臥 ${s.postureCounts['仰臥']}、側臥 ${s.postureCounts['側臥']}、轉換 ${s.postureCounts['轉換']}`
    ];

    if (s.byFighter.length > 1) {
      lines.push(`--- 個別個案完成統計 ---`);
      s.byFighter.forEach((f) => {
        lines.push(`• ${f.label}（${f.pokemonName}／${f.difficulty}）：完成 ${f.completed}/${f.total} 次（獨立 ${f.independent}、協助 ${f.assisted}、未完成 ${f.failed}、合體合作 ${f.coopCount} 次）｜平衡${f.domainCounts.balance} 下肢${f.domainCounts.lower} 雙側${f.domainCounts.bilateral} 上肢${f.domainCounts.upper} 敏捷${f.domainCounts.agility}`);
      });
    }

    lines.push(`--- 動作執行明細 ---`);
    s.records.forEach((r, idx) => {
      const resTxt = r.result === 'independent' ? '獨立完成' : (r.result === 'assisted' ? '協助完成' : '未能完成');
      const bonusTxt = r.bonusAchieved ? (r.role === 'defense' ? '＋隊友援護' : '＋加碼獎賞') : '';
      const eqTxt = r.equipment && DATA.EQUIPMENT && DATA.EQUIPMENT[r.equipment] ? `・🎒${DATA.EQUIPMENT[r.equipment].short}` : '';
      lines.push(`${idx + 1}. [${r.playerLabel}] ${r.exerciseId} ${r.exerciseName}（${r.posture}／${r.difficulty}${eqTxt}）→ ${resTxt}${bonusTxt}`);
    });
    return lines.join('\n');
  }

  return {
    getPokemonById,
    getDefaultMoveIds,
    getRecommendedHp,
    getAssistedAttackPenalty,
    getDefenseBlockAmount,
    getTeamFighters,
    getAliveFighters,
    getActiveFighter,
    createBattle,
    selectMove,
    setPendingTarget,
    cancelPendingAction,
    resolvePlayerAction,
    runAITurn,
    resolveDefensePosture,
    canTriggerTeamCombo,
    startTeamCombo,
    cancelTeamCombo,
    resolveTeamCombo,
    buildSessionSummary,
    formatSummaryPlainText
  };
})();
