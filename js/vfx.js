// 經典第三世代寶可夢像素精靈圖 VFX 渲染器（8 種元素攻擊 + 強化 Boost + 補血 Recover + 防禦保護泡泡）
window.PLAKORO_VFX = (function () {
  const BASE = 'assets/vfx/';

  const SPRITE_MAP = {
    火: {
      cls: 'elem-fire',
      proj: `${BASE}fire_proj.png`,
      projClass: 'proj-fire',
      hits: [`${BASE}fire_hit1.png`, `${BASE}fire_hit2.png`, `${BASE}fire_hit3.png`],
      hitClass: 'hit-frames-3',
      spark: `${BASE}fire_hit1.png`
    },
    水: {
      cls: 'elem-water',
      proj: `${BASE}water_proj.png`,
      projClass: 'proj-spin',
      hits: [`${BASE}water_hit1.png`, `${BASE}water_hit2.png`],
      hitClass: 'hit-frames-2',
      spark: `${BASE}water_proj.png`
    },
    雷: {
      cls: 'elem-electric',
      proj: `${BASE}electric_proj.png`,
      projClass: 'proj-zap',
      hits: [`${BASE}electric_hit1.png`, `${BASE}electric_hit2.png`],
      hitClass: 'hit-thunder',
      spark: `${BASE}electric_hit2.png`
    },
    草: {
      cls: 'elem-grass',
      proj: `${BASE}grass_proj.png`,
      projClass: 'proj-leaf-spin',
      hits: [`${BASE}grass_hit1.png`, `${BASE}grass_hit2.png`],
      hitClass: 'hit-leaf-burst',
      spark: `${BASE}grass_hit1.png`
    },
    無色: {
      cls: 'elem-normal',
      proj: `${BASE}normal_proj.png`,
      projClass: 'proj-punch',
      hits: [`${BASE}normal_hit1.png`, `${BASE}normal_hit2.png`],
      hitClass: 'hit-frames-2',
      spark: `${BASE}normal_hit1.png`
    },
    鋼: {
      cls: 'elem-steel',
      proj: `${BASE}steel_proj.png`,
      projClass: 'proj-blade',
      hits: [`${BASE}steel_hit1.png`, `${BASE}steel_hit2.png`],
      hitClass: 'hit-frames-2',
      spark: `${BASE}boost_star.png`
    },
    超: {
      cls: 'elem-psychic',
      proj: `${BASE}psychic_proj.png`,
      projClass: 'proj-spin',
      hits: [`${BASE}psychic_hit2.png`, `${BASE}psychic_hit1.png`],
      hitClass: 'hit-psychic',
      spark: `${BASE}psychic_proj.png`
    },
    惡: {
      cls: 'elem-dark',
      proj: `${BASE}dark_proj.png`,
      projClass: 'proj-slash',
      hits: [`${BASE}dark_hit1.png`],
      hitClass: 'hit-crunch',
      spark: `${BASE}dark_proj.png`
    },
    格鬥: {
      cls: 'elem-fighting',
      proj: `${BASE}normal_proj.png`,
      projClass: 'proj-punch',
      hits: [`${BASE}normal_hit1.png`, `${BASE}normal_hit2.png`],
      hitClass: 'hit-frames-2',
      spark: `${BASE}normal_hit1.png`
    },
    龍: {
      cls: 'elem-dragon',
      proj: `${BASE}fire_proj.png`,
      projClass: 'proj-fire',
      hits: [`${BASE}psychic_hit1.png`, `${BASE}fire_hit2.png`],
      hitClass: 'hit-frames-2',
      spark: `${BASE}boost_star.png`
    }
  };

  // 預載入全部 30 張精靈圖，確保戰鬥動畫零延遲
  const preloadSet = new Set([
    `${BASE}boost_sword.png`,
    `${BASE}boost_star.png`,
    `${BASE}recover_sparkle1.png`,
    `${BASE}recover_sparkle2.png`,
    `${BASE}recover_heart.png`,
    `${BASE}shield_bubble.png`
  ]);
  Object.values(SPRITE_MAP).forEach((s) => {
    preloadSet.add(s.proj);
    s.hits.forEach((h) => preloadSet.add(h));
  });
  if (typeof Image !== 'undefined') {
    preloadSet.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }

  function renderBoostVisual(sideCls) {
    return `
      <div class="vfx-boost-fx ${sideCls}">
        <img src="${BASE}boost_sword.png" class="px-sprite boost-sword sw-1" alt="強化劍舞" />
        <img src="${BASE}boost_sword.png" class="px-sprite boost-sword sw-2" alt="強化劍舞" />
        <img src="${BASE}boost_star.png" class="px-sprite boost-star st-1" alt="強化星光" />
        <img src="${BASE}boost_star.png" class="px-sprite boost-star st-2" alt="強化星光" />
        <img src="${BASE}boost_star.png" class="px-sprite boost-star st-3" alt="強化星光" />
      </div>
    `;
  }

  function renderRecoverVisual(sideCls) {
    return `
      <div class="vfx-recover-fx ${sideCls}">
        <img src="${BASE}recover_sparkle1.png" class="px-sprite recover-sp sp-a" alt="回復星光" />
        <img src="${BASE}recover_sparkle2.png" class="px-sprite recover-sp sp-b" alt="回復星光" />
        <img src="${BASE}recover_heart.png" class="px-sprite recover-heart ht-1" alt="回復愛心" />
        <img src="${BASE}recover_heart.png" class="px-sprite recover-heart ht-2" alt="回復愛心" />
        <img src="${BASE}recover_heart.png" class="px-sprite recover-heart ht-3" alt="回復愛心" />
      </div>
    `;
  }

  function renderImpactVisual(spec, defenderSide) {
    if (spec.hitClass === 'hit-thunder') {
      return `
        <div class="vfx-impact ${defenderSide} ${spec.cls} hit-thunder">
          <div class="vfx-impact-ring"></div>
          <img src="${spec.hits[0]}" class="px-sprite thunder-bolt-img" alt="雷擊" />
          <img src="${spec.hits[1]}" class="px-sprite thunder-spark-img" alt="電花" />
        </div>
      `;
    }
    if (spec.hitClass === 'hit-crunch') {
      return `
        <div class="vfx-impact ${defenderSide} ${spec.cls} hit-crunch">
          <div class="vfx-impact-ring"></div>
          <img src="${spec.hits[0]}" class="px-sprite crunch-jaws-img" alt="咬碎" />
        </div>
      `;
    }
    if (spec.hitClass === 'hit-leaf-burst') {
      return `
        <div class="vfx-impact ${defenderSide} ${spec.cls}">
          <div class="vfx-impact-ring"></div>
          <img src="${spec.hits[0]}" class="px-sprite leaf-burst lb-1" alt="飛葉" />
          <img src="${spec.hits[1]}" class="px-sprite leaf-burst lb-2" alt="飛葉" />
          <img src="${spec.proj}" class="px-sprite leaf-burst lb-3" alt="飛葉" />
          <img src="${spec.hits[0]}" class="px-sprite leaf-burst lb-4" alt="飛葉" />
        </div>
      `;
    }
    if (spec.hitClass === 'hit-frames-3') {
      return `
        <div class="vfx-impact ${defenderSide} ${spec.cls}">
          <div class="vfx-impact-ring"></div>
          <img src="${spec.hits[0]}" class="px-sprite hit-f3 f1" alt="命中特效" />
          <img src="${spec.hits[1]}" class="px-sprite hit-f3 f2" alt="命中特效" />
          <img src="${spec.hits[2]}" class="px-sprite hit-f3 f3" alt="命中特效" />
        </div>
      `;
    }
    if (spec.hitClass === 'hit-psychic') {
      return `
        <div class="vfx-impact ${defenderSide} ${spec.cls}">
          <div class="vfx-impact-ring"></div>
          <img src="${spec.hits[0]}" class="px-sprite psychic-eye-img" alt="超能波動" />
          <img src="${spec.hits[1]}" class="px-sprite psychic-ring-img" alt="超能光環" />
        </div>
      `;
    }
    // 預設 2 格逐格命中特效（水、無色、鋼）
    return `
      <div class="vfx-impact ${defenderSide} ${spec.cls}">
        <div class="vfx-impact-ring"></div>
        <img src="${spec.hits[0]}" class="px-sprite hit-f2 f1" alt="命中特效" />
        <img src="${spec.hits[1] || spec.hits[0]}" class="px-sprite hit-f2 f2" alt="命中特效" />
      </div>
    `;
  }

  function renderStageOverlay(vfx) {
    if (!vfx || vfx.kind === 'miss') return '';
    const spec = SPRITE_MAP[vfx.moveType] || SPRITE_MAP['無色'];
    const dir = vfx.attackerIdx === 0 ? 'ltr' : 'rtl';
    const defenderSide = vfx.defenderIdx === 0 ? 'side-left' : 'side-right';
    const attackerSide = vfx.attackerIdx === 0 ? 'side-left' : 'side-right';

    // 純輔助／強化／補血技能特效
    if (vfx.kind === 'support') {
      const hasBoost = vfx.buffAmt > 0 || vfx.selfShieldAmt > 0;
      const hasHeal = vfx.healAmt > 0;
      const chips = [];
      if (vfx.healAmt > 0) chips.push(`💚 ＋${vfx.healAmt} HP`);
      if (vfx.buffAmt > 0) chips.push(`🔥 蓄力 ＋${vfx.buffAmt}`);
      if (vfx.selfShieldAmt > 0) chips.push(`🛡️ 護盾 －${vfx.selfShieldAmt}`);
      if (!chips.length) chips.push(`✨ ${vfx.moveName} 發動！`);

      return `
        <div class="vfx-layer ${spec.cls}" data-vfx-id="${vfx.id}">
          <div class="vfx-stage-tint ${hasHeal && !hasBoost ? 'elem-grass' : spec.cls}"></div>
          ${hasBoost ? renderBoostVisual(attackerSide) : ''}
          ${hasHeal ? renderRecoverVisual(attackerSide) : ''}
          ${!hasBoost && !hasHeal ? renderBoostVisual(attackerSide) : ''}
          <div class="vfx-float-num heal ${attackerSide}" style="top:14%">${chips.join(' ')}</div>
          ${vfx.isPerfect ? `<div class="vfx-perfect-ribbon ${attackerSide}">🌟 完美滿能量！</div>` : ''}
        </div>
      `;
    }

    // 攻擊動畫：元素精靈彈道 + 逐格元素命中 + 防禦保護泡泡盾牌 + 可選自身回復/強化精靈
    const isShielded = vfx.shieldBlock > 0;
    const shieldLevelCls = vfx.defenseResult === 'independent' ? 'shield-perfect' : 'shield-assisted';

    return `
      <div class="vfx-layer ${spec.cls}" data-vfx-id="${vfx.id}">
        <div class="vfx-stage-tint ${spec.cls}"></div>

        <!-- 飛向防守方的寶可夢像素元素彈道 -->
        <div class="vfx-projectile ${dir} ${isShielded ? 'blocked' : ''}">
          ${vfx.moveType === '草'
            ? `<div class="leaf-trio">
                <img src="${spec.proj}" class="px-sprite proj-img ${spec.projClass}" alt="草葉" />
                <img src="${spec.hits[0]}" class="px-sprite proj-img ${spec.projClass}" style="margin-left:-18px;margin-top:16px" alt="草葉" />
              </div>`
            : `<img src="${spec.proj}" class="px-sprite proj-img ${spec.projClass}" alt="${vfx.moveType}屬性攻擊" />`
          }
        </div>

        ${vfx.isPerfect ? `<div class="vfx-perfect-ribbon ${attackerSide}">🌟 完美滿能量！</div>` : ''}
        ${vfx.healAmt > 0 ? renderRecoverVisual(attackerSide) + `<div class="vfx-float-num heal ${attackerSide}" style="top:16%">💚 ＋${vfx.healAmt} HP</div>` : ''}
        ${(vfx.buffAmt > 0 || vfx.selfShieldAmt > 0) ? renderBoostVisual(attackerSide) : ''}

        <!-- 防守方受擊元素逐格動畫（完全擋下 0 傷害時不播放受擊爆裂） -->
        ${vfx.finalDamage > 0 ? renderImpactVisual(spec, defenderSide) : ''}

        <!-- 防守方防禦動作特效：原版保護泡泡精靈 + 能量漣漪 -->
        ${isShielded ? `
          <div class="vfx-shield-dome ${defenderSide} ${shieldLevelCls}">
            <div class="vfx-shield-ripple"></div>
            <img src="${BASE}shield_bubble.png" class="px-sprite shield-bubble-img" alt="防禦護盾" />
            <div class="vfx-shield-label">
              ${vfx.defenseResult === 'independent' ? '🛡️ 完美防禦！擋下 10 傷' : '🛡️ 協助防禦！擋下 5 傷'}
            </div>
          </div>
        ` : ''}

        <!-- 浮動傷害數字 -->
        <div class="vfx-float-num ${vfx.finalDamage === 0 ? 'blocked-zero' : 'dmg'} ${defenderSide}" style="top:${isShielded ? '4%' : '20%'}">
          ${vfx.finalDamage > 0 ? (isShielded ? `僅受 －${vfx.finalDamage} HP` : `－${vfx.finalDamage} HP`) : '🛡️ 0 傷害！完全擋下！'}
        </div>
      </div>
    `;
  }

  return {
    SPRITE_MAP,
    renderStageOverlay
  };
})();
