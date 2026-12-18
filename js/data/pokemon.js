// PLAKORO 首發 6 隻寶可夢 × 6 張招式卡（共 36 張）
// 對照 pla-koro.com/moves 整理，適配 v3 無骰子大肌肉規則
window.PLAKORO_DATA = window.PLAKORO_DATA || {};

window.PLAKORO_DATA.TYPES = {
  雷: { name: '雷', icon: '⚡', color: '#eab308', bg: '#fef9c3', text: '#854d0e' },
  火: { name: '火', icon: '🔥', color: '#ef4444', bg: '#fee2e2', text: '#991b1b' },
  水: { name: '水', icon: '💧', color: '#3b82f6', bg: '#dbeafe', text: '#1e40af' },
  草: { name: '草', icon: '🌿', color: '#22c55e', bg: '#dcfce7', text: '#166534' },
  無色: { name: '無色', icon: '⭐', color: '#a855f7', bg: '#f3e8ff', text: '#6b21a8' },
  鋼: { name: '鋼', icon: '🛡️', color: '#64748b', bg: '#f1f5f9', text: '#334155' },
  超: { name: '超', icon: '🔮', color: '#ec4899', bg: '#fce7f3', text: '#9d174d' },
  惡: { name: '惡', icon: '🌙', color: '#475569', bg: '#e2e8f0', text: '#1e293b' },
  格鬥: { name: '格鬥', icon: '🥊', color: '#b45309', bg: '#fef3c7', text: '#78350f' },
  龍: { name: '龍', icon: '🐉', color: '#4f46e5', bg: '#e0e7ff', text: '#312e81' }
};

// 可愛 PLAKORO 積木方塊風 SVG 頭像（100% 離線清晰呈現）
window.PLAKORO_DATA.POKEMON_SVGS = {
  pikachu: `<svg viewBox="0 0 120 120" class="poke-svg" aria-label="皮卡丘">
    <defs><linearGradient id="pkBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fde047"/><stop offset="100%" stop-color="#facc15"/></linearGradient></defs>
    <!-- 耳朵 -->
    <path d="M26 42 L12 8 L44 28 Z" fill="#facc15" stroke="#1e293b" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M12 8 L22 14 L18 23 Z" fill="#1e293b"/>
    <path d="M94 42 L108 8 L76 28 Z" fill="#facc15" stroke="#1e293b" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M108 8 L98 14 L102 23 Z" fill="#1e293b"/>
    <!-- PLAKORO 圓角方塊身體 -->
    <rect x="20" y="26" width="80" height="80" rx="22" fill="url(#pkBg)" stroke="#1e293b" stroke-width="4"/>
    <!-- 閃電尾巴角飾 -->
    <path d="M97 74 L112 62 L106 76 L117 72 L101 92" fill="#facc15" stroke="#1e293b" stroke-width="3" stroke-linejoin="round"/>
    <!-- 眼睛與腮紅 -->
    <circle cx="43" cy="60" r="6.5" fill="#1e293b"/><circle cx="45" cy="58" r="2.2" fill="#fff"/>
    <circle cx="77" cy="60" r="6.5" fill="#1e293b"/><circle cx="79" cy="58" r="2.2" fill="#fff"/>
    <circle cx="32" cy="74" r="8" fill="#ef4444" opacity="0.9"/>
    <circle cx="88" cy="74" r="8" fill="#ef4444" opacity="0.9"/>
    <!-- 鼻子與笑臉 -->
    <polygon points="58,66 62,66 60,69" fill="#1e293b"/>
    <path d="M51 74 Q55.5 79 60 74 Q64.5 79 69 74" fill="none" stroke="#1e293b" stroke-width="3" stroke-linecap="round"/>
  </svg>`,

  charmander: `<svg viewBox="0 0 120 120" class="poke-svg" aria-label="小火龍">
    <defs><linearGradient id="chBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fb923c"/><stop offset="100%" stop-color="#f97316"/></linearGradient></defs>
    <!-- 火焰尾巴 -->
    <path d="M98 86 Q114 78 112 62 Q105 68 103 55 Q95 66 96 80 Z" fill="#ef4444" stroke="#1e293b" stroke-width="2.5"/>
    <path d="M102 80 Q110 74 107 65 Q102 70 100 76 Z" fill="#fde047"/>
    <!-- 方塊身體 -->
    <rect x="20" y="24" width="80" height="82" rx="24" fill="url(#chBg)" stroke="#1e293b" stroke-width="4"/>
    <!-- 淺黃肚皮 -->
    <path d="M36 106 Q60 78 84 106 Z" fill="#fef08a"/>
    <!-- 眼睛 -->
    <ellipse cx="44" cy="56" rx="6.5" ry="8" fill="#1e293b"/><circle cx="46" cy="53" r="2.5" fill="#fff"/><circle cx="44" cy="60" r="2.2" fill="#38bdf8"/>
    <ellipse cx="76" cy="56" rx="6.5" ry="8" fill="#1e293b"/><circle cx="78" cy="53" r="2.5" fill="#fff"/><circle cx="76" cy="60" r="2.2" fill="#38bdf8"/>
    <!-- 笑容 -->
    <path d="M47 72 Q60 83 73 72" fill="#fca5a5" stroke="#1e293b" stroke-width="3" stroke-linecap="round"/>
    <circle cx="53" cy="64" r="1.5" fill="#1e293b"/><circle cx="67" cy="64" r="1.5" fill="#1e293b"/>
  </svg>`,

  squirtle: `<svg viewBox="0 0 120 120" class="poke-svg" aria-label="傑尼龜">
    <defs><linearGradient id="sqBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#60a5fa"/><stop offset="100%" stop-color="#38bdf8"/></linearGradient></defs>
    <!-- 龜殼邊緣 -->
    <rect x="14" y="34" width="92" height="64" rx="22" fill="#b45309" stroke="#1e293b" stroke-width="3.5"/>
    <rect x="17" y="38" width="86" height="58" rx="19" fill="#fef3c7"/>
    <!-- 方塊臉部 -->
    <rect x="22" y="22" width="76" height="82" rx="24" fill="url(#sqBg)" stroke="#1e293b" stroke-width="4"/>
    <!-- 淺黃腹甲 -->
    <path d="M34 104 Q60 82 86 104 Z" fill="#fde68a" stroke="#1e293b" stroke-width="2.5"/>
    <!-- 眼睛 -->
    <ellipse cx="44" cy="54" rx="6" ry="7.5" fill="#7c2d12"/><circle cx="46" cy="51" r="2.5" fill="#fff"/>
    <ellipse cx="76" cy="54" rx="6" ry="7.5" fill="#7c2d12"/><circle cx="78" cy="51" r="2.5" fill="#fff"/>
    <!-- 可愛笑嘴 -->
    <path d="M46 69 Q60 80 74 69" fill="none" stroke="#1e293b" stroke-width="3.2" stroke-linecap="round"/>
    <circle cx="33" cy="66" r="5" fill="#f472b6" opacity="0.45"/>
    <circle cx="87" cy="66" r="5" fill="#f472b6" opacity="0.45"/>
  </svg>`,

  bulbasaur: `<svg viewBox="0 0 120 120" class="poke-svg" aria-label="妙蛙種子">
    <defs><linearGradient id="buBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#5eead4"/><stop offset="100%" stop-color="#2dd4bf"/></linearGradient></defs>
    <!-- 背後種子洋蔥 -->
    <path d="M30 34 Q60 -2 90 34 Z" fill="#22c55e" stroke="#1e293b" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M48 28 Q60 8 72 28" fill="none" stroke="#15803d" stroke-width="3"/>
    <!-- 小耳朵 -->
    <polygon points="24,36 18,22 36,28" fill="#2dd4bf" stroke="#1e293b" stroke-width="3" stroke-linejoin="round"/>
    <polygon points="96,36 102,22 84,28" fill="#2dd4bf" stroke="#1e293b" stroke-width="3" stroke-linejoin="round"/>
    <!-- 方塊身體 -->
    <rect x="20" y="28" width="80" height="78" rx="22" fill="url(#buBg)" stroke="#1e293b" stroke-width="4"/>
    <!-- 斑紋 -->
    <polygon points="52,35 66,35 61,44" fill="#0f766e" opacity="0.7"/>
    <circle cx="33" cy="86" r="5" fill="#0f766e" opacity="0.5"/>
    <circle cx="87" cy="84" r="6" fill="#0f766e" opacity="0.5"/>
    <!-- 紅眼 -->
    <rect x="36" y="52" width="13" height="14" rx="5" fill="#dc2626" stroke="#1e293b" stroke-width="2.5"/><circle cx="44" cy="56" r="2.5" fill="#fff"/>
    <rect x="71" y="52" width="13" height="14" rx="5" fill="#dc2626" stroke="#1e293b" stroke-width="2.5"/><circle cx="79" cy="56" r="2.5" fill="#fff"/>
    <!-- 寬笑臉 -->
    <path d="M42 75 Q60 85 78 75" fill="none" stroke="#1e293b" stroke-width="3.2" stroke-linecap="round"/>
  </svg>`,

  eevee: `<svg viewBox="0 0 120 120" class="poke-svg" aria-label="伊布">
    <defs><linearGradient id="eeBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#d97706"/><stop offset="100%" stop-color="#b45309"/></linearGradient></defs>
    <!-- 長耳朵 -->
    <path d="M28 40 L10 6 L48 26 Z" fill="#b45309" stroke="#1e293b" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M25 32 L17 14 L38 26 Z" fill="#78350f"/>
    <path d="M92 40 L110 6 L72 26 Z" fill="#b45309" stroke="#1e293b" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M95 32 L103 14 L82 26 Z" fill="#78350f"/>
    <!-- 方塊身體 -->
    <rect x="22" y="26" width="76" height="78" rx="24" fill="url(#eeBg)" stroke="#1e293b" stroke-width="4"/>
    <!-- 蓬鬆奶油圍巾 -->
    <path d="M22 84 Q36 74 48 86 Q60 72 72 86 Q84 74 98 84 L96 104 Q60 112 24 104 Z" fill="#fef3c7" stroke="#1e293b" stroke-width="3"/>
    <!-- 大眼睛 -->
    <ellipse cx="44" cy="56" rx="6.5" ry="8" fill="#451a03"/><circle cx="46" cy="53" r="2.8" fill="#fff"/>
    <ellipse cx="76" cy="56" rx="6.5" ry="8" fill="#451a03"/><circle cx="78" cy="53" r="2.8" fill="#fff"/>
    <!-- 鼻子與笑嘴 -->
    <circle cx="60" cy="64" r="2.2" fill="#1e293b"/>
    <path d="M51 70 Q55.5 75 60 70 Q64.5 75 69 70" fill="none" stroke="#1e293b" stroke-width="2.8" stroke-linecap="round"/>
  </svg>`,

  jigglypuff: `<svg viewBox="0 0 120 120" class="poke-svg" aria-label="胖丁">
    <defs><linearGradient id="jpBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fbcfe8"/><stop offset="100%" stop-color="#f9a8d4"/></linearGradient></defs>
    <!-- 三角耳朵 -->
    <polygon points="24,38 18,12 46,24" fill="#f9a8d4" stroke="#1e293b" stroke-width="3.5" stroke-linejoin="round"/>
    <polygon points="26,32 23,18 39,25" fill="#1e293b"/>
    <polygon points="96,38 102,12 74,24" fill="#f9a8d4" stroke="#1e293b" stroke-width="3.5" stroke-linejoin="round"/>
    <polygon points="94,32 97,18 81,25" fill="#1e293b"/>
    <!-- 圓潤方塊身體 -->
    <rect x="18" y="22" width="84" height="84" rx="34" fill="url(#jpBg)" stroke="#1e293b" stroke-width="4"/>
    <!-- 招牌捲毛 -->
    <path d="M50 24 Q60 12 70 24 Q74 36 62 36 Q55 36 58 29" fill="#fbcfe8" stroke="#1e293b" stroke-width="3" stroke-linecap="round"/>
    <!-- 超大亮藍眼睛 -->
    <circle cx="42" cy="60" r="11" fill="#fff" stroke="#1e293b" stroke-width="2.5"/>
    <circle cx="43" cy="60" r="7.5" fill="#0ea5e9"/><circle cx="46" cy="56" r="3" fill="#fff"/>
    <circle cx="78" cy="60" r="11" fill="#fff" stroke="#1e293b" stroke-width="2.5"/>
    <circle cx="77" cy="60" r="7.5" fill="#0ea5e9"/><circle cx="80" cy="56" r="3" fill="#fff"/>
    <!-- 甜美微笑 -->
    <path d="M53 76 Q60 82 67 76" fill="none" stroke="#1e293b" stroke-width="3" stroke-linecap="round"/>
  </svg>`,

  mew: `<svg viewBox="0 0 120 120" class="poke-svg" aria-label="夢幻">
    <defs><linearGradient id="mwBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fbcfe8"/><stop offset="100%" stop-color="#f472b6"/></linearGradient></defs>
    <!-- 細長可愛尾巴 -->
    <path d="M96 84 Q116 70 108 42 Q104 32 112 24" fill="none" stroke="#f472b6" stroke-width="5.5" stroke-linecap="round"/>
    <circle cx="112" cy="24" r="5" fill="#f472b6" stroke="#1e293b" stroke-width="2.2"/>
    <!-- 貓咪小耳 -->
    <polygon points="24,38 18,16 44,26" fill="#f9a8d4" stroke="#1e293b" stroke-width="3.5" stroke-linejoin="round"/>
    <polygon points="96,38 102,16 76,26" fill="#f9a8d4" stroke="#1e293b" stroke-width="3.5" stroke-linejoin="round"/>
    <!-- 方塊身體 -->
    <rect x="20" y="24" width="80" height="80" rx="28" fill="url(#mwBg)" stroke="#1e293b" stroke-width="4"/>
    <!-- 水藍大眼睛 -->
    <ellipse cx="44" cy="58" rx="7" ry="10" fill="#fff" stroke="#1e293b" stroke-width="2.5"/>
    <ellipse cx="45" cy="60" rx="4.5" ry="7" fill="#0ea5e9"/><circle cx="47" cy="56" r="2.2" fill="#fff"/>
    <ellipse cx="76" cy="58" rx="7" ry="10" fill="#fff" stroke="#1e293b" stroke-width="2.5"/>
    <ellipse cx="75" cy="60" rx="4.5" ry="7" fill="#0ea5e9"/><circle cx="77" cy="56" r="2.2" fill="#fff"/>
    <path d="M54 76 Q60 81 66 76" fill="none" stroke="#1e293b" stroke-width="2.8" stroke-linecap="round"/>
  </svg>`,

  gengar: `<svg viewBox="0 0 120 120" class="poke-svg" aria-label="耿鬼">
    <defs><linearGradient id="gnBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#8b5cf6"/><stop offset="100%" stop-color="#5b21b6"/></linearGradient></defs>
    <!-- 尖耳與頭頂刺毛 -->
    <polygon points="22,42 10,8 46,26" fill="#6d28d9" stroke="#1e293b" stroke-width="3.5" stroke-linejoin="round"/>
    <polygon points="98,42 110,8 74,26" fill="#6d28d9" stroke="#1e293b" stroke-width="3.5" stroke-linejoin="round"/>
    <polygon points="48,26 55,14 60,24 66,14 72,26" fill="#6d28d9" stroke="#1e293b" stroke-width="3" stroke-linejoin="round"/>
    <!-- 方塊身體 -->
    <rect x="18" y="24" width="84" height="82" rx="24" fill="url(#gnBg)" stroke="#1e293b" stroke-width="4"/>
    <!-- 頑皮斜紅眼 -->
    <path d="M32 48 L52 58 L38 66 Z" fill="#ef4444" stroke="#1e293b" stroke-width="2.5" stroke-linejoin="round"/>
    <circle cx="43" cy="58" r="2.2" fill="#fff"/>
    <path d="M88 48 L68 58 L82 66 Z" fill="#ef4444" stroke="#1e293b" stroke-width="2.5" stroke-linejoin="round"/>
    <circle cx="77" cy="58" r="2.2" fill="#fff"/>
    <!-- 招牌露齒大笑 -->
    <path d="M34 74 Q60 96 86 74 Q60 82 34 74 Z" fill="#fff" stroke="#1e293b" stroke-width="3" stroke-linejoin="round"/>
    <line x1="48" y1="78" x2="48" y2="86" stroke="#1e293b" stroke-width="2"/>
    <line x1="60" y1="80" x2="60" y2="88" stroke="#1e293b" stroke-width="2"/>
    <line x1="72" y1="78" x2="72" y2="86" stroke="#1e293b" stroke-width="2"/>
  </svg>`,

  metagross: `<svg viewBox="0 0 120 120" class="poke-svg" aria-label="巨金怪">
    <defs><linearGradient id="mtBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#60a5fa"/><stop offset="100%" stop-color="#2563eb"/></linearGradient></defs>
    <!-- 側邊機械爪角 -->
    <polygon points="10,48 22,38 22,64" fill="#cbd5e1" stroke="#1e293b" stroke-width="3"/>
    <polygon points="110,48 98,38 98,64" fill="#cbd5e1" stroke="#1e293b" stroke-width="3"/>
    <!-- 厚實鋼鐵方塊 -->
    <rect x="20" y="24" width="80" height="80" rx="18" fill="url(#mtBg)" stroke="#1e293b" stroke-width="4"/>
    <!-- 招牌銀色 X 鐵甲 -->
    <path d="M26 32 L40 32 L60 54 L80 32 L94 32 L69 62 L94 94 L80 94 L60 72 L40 94 L26 94 L51 62 Z"
      fill="#e2e8f0" stroke="#1e293b" stroke-width="3" stroke-linejoin="round"/>
    <!-- 酷炫紅眼 -->
    <rect x="33" y="56" width="14" height="8" rx="3" fill="#ef4444" stroke="#1e293b" stroke-width="2.2"/>
    <rect x="73" y="56" width="14" height="8" rx="3" fill="#ef4444" stroke="#1e293b" stroke-width="2.2"/>
  </svg>`,

  lucario: `<svg viewBox="0 0 120 120" class="poke-svg" aria-label="路卡利歐">
    <defs><linearGradient id="luBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#0284c7"/></linearGradient></defs>
    <!-- 高聳尖耳 -->
    <path d="M26 34 L22 4 L48 26 Z" fill="#0284c7" stroke="#1e293b" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M94 34 L98 4 L72 26 Z" fill="#0284c7" stroke="#1e293b" stroke-width="3.5" stroke-linejoin="round"/>
    <!-- 方塊身體 -->
    <rect x="20" y="24" width="80" height="82" rx="22" fill="url(#luBg)" stroke="#1e293b" stroke-width="4"/>
    <!-- 黑色英雄面罩 -->
    <path d="M22 46 L98 46 L94 68 L60 74 L26 68 Z" fill="#1e293b"/>
    <!-- 胸口奶油色毛與銀刺 -->
    <path d="M32 104 Q60 78 88 104 Z" fill="#fef08a" stroke="#1e293b" stroke-width="2.5"/>
    <polygon points="60,84 54,96 66,96" fill="#e2e8f0" stroke="#1e293b" stroke-width="2"/>
    <!-- 正義紅眼 -->
    <ellipse cx="42" cy="57" rx="6" ry="5" fill="#ef4444"/><circle cx="44" cy="56" r="2" fill="#fff"/>
    <ellipse cx="78" cy="57" rx="6" ry="5" fill="#ef4444"/><circle cx="80" cy="56" r="2" fill="#fff"/>
  </svg>`,

  chansey: `<svg viewBox="0 0 120 120" class="poke-svg" aria-label="吉利蛋">
    <defs><linearGradient id="csBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fbcfe8"/><stop offset="100%" stop-color="#f9a8d4"/></linearGradient></defs>
    <!-- 兩側可愛毛耳 -->
    <ellipse cx="16" cy="48" rx="9" ry="5" transform="rotate(-25 16 48)" fill="#f472b6" stroke="#1e293b" stroke-width="3"/>
    <ellipse cx="14" cy="62" rx="9" ry="5" fill="#f472b6" stroke="#1e293b" stroke-width="3"/>
    <ellipse cx="104" cy="48" rx="9" ry="5" transform="rotate(25 104 48)" fill="#f472b6" stroke="#1e293b" stroke-width="3"/>
    <ellipse cx="106" cy="62" rx="9" ry="5" fill="#f472b6" stroke="#1e293b" stroke-width="3"/>
    <!-- 圓潤蛋形方塊 -->
    <rect x="20" y="22" width="80" height="84" rx="34" fill="url(#csBg)" stroke="#1e293b" stroke-width="4"/>
    <!-- 肚皮口袋＋白蛋 -->
    <path d="M38 104 Q60 76 82 104 Z" fill="#f472b6" stroke="#1e293b" stroke-width="2.5"/>
    <ellipse cx="60" cy="92" rx="13" ry="11" fill="#fffbeb" stroke="#1e293b" stroke-width="2.5"/>
    <!-- 溫柔笑眼 -->
    <circle cx="44" cy="54" r="5" fill="#1e293b"/><circle cx="46" cy="52" r="1.8" fill="#fff"/>
    <circle cx="76" cy="54" r="5" fill="#1e293b"/><circle cx="78" cy="52" r="1.8" fill="#fff"/>
    <path d="M51 64 Q60 72 69 64" fill="none" stroke="#1e293b" stroke-width="3" stroke-linecap="round"/>
  </svg>`,

  dragonite: `<svg viewBox="0 0 120 120" class="poke-svg" aria-label="快龍">
    <defs><linearGradient id="drBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fcd34d"/><stop offset="100%" stop-color="#f59e0b"/></linearGradient></defs>
    <!-- 可愛觸角與小翅膀 -->
    <path d="M40 28 Q30 8 20 12" fill="none" stroke="#f59e0b" stroke-width="5" stroke-linecap="round"/>
    <path d="M80 28 Q90 8 100 12" fill="none" stroke="#f59e0b" stroke-width="5" stroke-linecap="round"/>
    <polygon points="60,12 53,26 67,26" fill="#fef08a" stroke="#1e293b" stroke-width="3" stroke-linejoin="round"/>
    <path d="M18 54 L6 42 L18 74 Z" fill="#0d9488" stroke="#1e293b" stroke-width="3" stroke-linejoin="round"/>
    <path d="M102 54 L114 42 L102 74 Z" fill="#0d9488" stroke="#1e293b" stroke-width="3" stroke-linejoin="round"/>
    <!-- 圓胖橘黃方塊 -->
    <rect x="20" y="24" width="80" height="82" rx="26" fill="url(#drBg)" stroke="#1e293b" stroke-width="4"/>
    <!-- 條紋奶油肚皮 -->
    <path d="M32 104 Q60 80 88 104 Z" fill="#fef3c7" stroke="#1e293b" stroke-width="2.5"/>
    <!-- 溫和大眼 -->
    <ellipse cx="43" cy="54" rx="6" ry="7.5" fill="#fff" stroke="#1e293b" stroke-width="2.5"/>
    <circle cx="44" cy="55" r="3.8" fill="#1e293b"/><circle cx="45" cy="53" r="1.5" fill="#fff"/>
    <ellipse cx="77" cy="54" rx="6" ry="7.5" fill="#fff" stroke="#1e293b" stroke-width="2.5"/>
    <circle cx="76" cy="55" r="3.8" fill="#1e293b"/><circle cx="77" cy="53" r="1.5" fill="#fff"/>
    <!-- 圓圓大鼻笑臉 -->
    <path d="M44 70 Q60 82 76 70" fill="none" stroke="#1e293b" stroke-width="3" stroke-linecap="round"/>
  </svg>`,

  rayquaza: `<svg viewBox="0 0 120 120" class="poke-svg" aria-label="烈空坐">
    <defs><linearGradient id="rqBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#22c55e"/><stop offset="100%" stop-color="#15803d"/></linearGradient></defs>
    <!-- 霸氣頭冠雙角 -->
    <path d="M26 32 L10 8 L46 24 Z" fill="#16a34a" stroke="#1e293b" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M94 32 L110 8 L74 24 Z" fill="#16a34a" stroke="#1e293b" stroke-width="3.5" stroke-linejoin="round"/>
    <!-- 翠綠龍身方塊 -->
    <rect x="20" y="24" width="80" height="82" rx="20" fill="url(#rqBg)" stroke="#1e293b" stroke-width="4"/>
    <!-- 招牌金色紋路 -->
    <circle cx="60" cy="38" r="7" fill="none" stroke="#facc15" stroke-width="4"/>
    <line x1="22" y1="88" x2="98" y2="88" stroke="#facc15" stroke-width="5"/>
    <!-- 威風黃眼 -->
    <path d="M30 50 L52 58 L36 66 Z" fill="#fde047" stroke="#1e293b" stroke-width="2.5" stroke-linejoin="round"/>
    <circle cx="42" cy="58" r="2.2" fill="#1e293b"/>
    <path d="M90 50 L68 58 L84 66 Z" fill="#fde047" stroke="#1e293b" stroke-width="2.5" stroke-linejoin="round"/>
    <circle cx="78" cy="58" r="2.2" fill="#1e293b"/>
    <!-- 紅唇龍嘴與小牙 -->
    <path d="M36 76 Q60 84 84 76" fill="none" stroke="#ef4444" stroke-width="4.5" stroke-linecap="round"/>
    <polygon points="44,77 48,84 52,78" fill="#fff" stroke="#1e293b" stroke-width="1.5"/>
    <polygon points="68,78 72,84 76,77" fill="#fff" stroke="#1e293b" stroke-width="1.5"/>
  </svg>`,

  greninja: `<svg viewBox="0 0 120 120" class="poke-svg" aria-label="甲賀忍蛙">
    <defs><linearGradient id="grBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#3b82f6"/><stop offset="100%" stop-color="#1d4ed8"/></linearGradient></defs>
    <!-- 忍者耳鰭 -->
    <path d="M24 42 L8 18 L44 26 Z" fill="#1d4ed8" stroke="#1e293b" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M96 42 L112 18 L76 26 Z" fill="#1d4ed8" stroke="#1e293b" stroke-width="3.5" stroke-linejoin="round"/>
    <!-- 寶藍忍者方塊 -->
    <rect x="20" y="24" width="80" height="82" rx="22" fill="url(#grBg)" stroke="#1e293b" stroke-width="4"/>
    <!-- 額頭淺黃頭冠 -->
    <path d="M38 26 L60 44 L82 26 Z" fill="#fef08a" stroke="#1e293b" stroke-width="2.5" stroke-linejoin="round"/>
    <!-- 招牌粉紅忍者圍巾 -->
    <path d="M20 74 Q60 66 100 74 L98 102 Q60 110 22 102 Z" fill="#f472b6" stroke="#1e293b" stroke-width="3"/>
    <path d="M30 86 Q60 92 90 86" fill="none" stroke="#db2777" stroke-width="2.5" stroke-linecap="round"/>
    <!-- 銳利忍者紅眼 -->
    <path d="M30 50 L52 56 L36 64 Z" fill="#fff" stroke="#1e293b" stroke-width="2.5" stroke-linejoin="round"/>
    <circle cx="43" cy="57" r="3" fill="#dc2626"/>
    <path d="M90 50 L68 56 L84 64 Z" fill="#fff" stroke="#1e293b" stroke-width="2.5" stroke-linejoin="round"/>
    <circle cx="77" cy="57" r="3" fill="#dc2626"/>
  </svg>`
};

window.PLAKORO_DATA.renderPokemonImg = function (id, opts) {
  const flipX = opts && opts.flipX;
  const extraClass = (opts && opts.extraClass) || '';
  const poke = (window.PLAKORO_DATA.POKEMON || []).find((p) => p.id === id);
  const alt = poke ? poke.name : id;
  return `<img src="assets/pokemon/${id}.png?v=40" alt="${alt}" class="poke-sprite ${flipX ? 'flip-x' : ''} ${extraClass}" loading="eager" />`;
};

window.PLAKORO_DATA.POKEMON = [
  {
    id: 'pikachu',
    name: '皮卡丘',
    jpName: 'ピカチュウ',
    type: '雷',
    weakness: '格鬥',
    accent: '#eab308',
    bgGrad: 'linear-gradient(135deg, #fef9c3 0%, #fde047 100%)',
    tagline: '閃電速度・電光麻痺',
    moves: [
      {
        id: 'pika-1', name: '電擊', jp: 'でんきショック', type: '雷', tier: 1, defaultSelected: true,
        baseDamage: 15,
        baseDesc: '造成 15 傷害',
        bonusDesc: '✨ 追加 ＋15 傷害（共 30）',
        baseEffect: {},
        bonusEffect: { extraDamage: 15 }
      },
      {
        id: 'pika-2', name: '電磁波', jp: 'でんじは', type: '雷', tier: 1, defaultSelected: true,
        baseDamage: 10,
        baseDesc: '造成 10 傷害＋微弱電擊',
        bonusDesc: '✨ 麻痺：1P 讓電腦停 1 回合／2P 對手下回 －10 傷',
        baseEffect: {},
        bonusEffect: { control: 'paralyze', pvpDebuff: 10 }
      },
      {
        id: 'pika-3', name: '鐵尾', jp: 'アイアンテール', type: '鋼', tier: 2, defaultSelected: true,
        baseDamage: 20,
        baseDesc: '鋼屬性攻擊，造成 20 傷害',
        bonusDesc: '✨ 鋼鐵護盾：下回合自己受擊 －10 傷害',
        baseEffect: {},
        bonusEffect: { selfShield: 10 }
      },
      {
        id: 'pika-4', name: '十萬伏特', jp: '10まんボルト', type: '雷', tier: 3, defaultSelected: true,
        baseDamage: 30,
        baseDesc: '強力雷擊，造成 30 傷害',
        bonusDesc: '✨ 爆發雷電：追加 ＋20 傷害（共 50）',
        baseEffect: {},
        bonusEffect: { extraDamage: 20 }
      },
      {
        id: 'pika-5', name: '電光一閃', jp: 'でんこうせっか', type: '無色', tier: 1, defaultSelected: false,
        baseDamage: 15,
        baseDesc: '快速衝撞，造成 15 傷害',
        bonusDesc: '✨ 閃電加速：下回合自己的傷害 ＋10',
        baseEffect: {},
        bonusEffect: { nextAtkBuff: 10 }
      },
      {
        id: 'pika-6', name: '打雷', jp: 'かみなり', type: '雷', tier: 3, defaultSelected: false,
        baseDamage: 35,
        baseDesc: '超級落雷，造成 35 傷害',
        bonusDesc: '✨ 終極雷爆：追加 ＋25 傷害（共 60）',
        baseEffect: {},
        bonusEffect: { extraDamage: 25 }
      }
    ]
  },
  {
    id: 'charmander',
    name: '小火龍',
    jpName: 'ヒトカゲ',
    type: '火',
    weakness: '水',
    accent: '#f97316',
    bgGrad: 'linear-gradient(135deg, #ffedd5 0%, #fdba74 100%)',
    tagline: '高溫蓄力・熾熱火力',
    moves: [
      {
        id: 'char-1', name: '火花', jp: 'ひのこ', type: '火', tier: 1, defaultSelected: true,
        baseDamage: 20,
        baseDesc: '噴出小火花，造成 20 傷害',
        bonusDesc: '✨ 追加 ＋15 傷害（共 35）',
        baseEffect: {},
        bonusEffect: { extraDamage: 15 }
      },
      {
        id: 'char-2', name: '高溫蓄力', jp: 'ヒートアップ', type: '火', tier: 1, defaultSelected: true,
        baseDamage: 0,
        baseDesc: '【純輔助】下回合自己傷害 ＋10',
        bonusDesc: '✨ 超級燃燒：下回合傷害改為 ＋20 且減傷 5',
        baseEffect: { nextAtkBuff: 10 },
        bonusEffect: { nextAtkBuff: 20, selfShield: 5 }
      },
      {
        id: 'char-3', name: '火焰牙', jp: 'ほのおのキバ', type: '火', tier: 2, defaultSelected: true,
        baseDamage: 25,
        baseDesc: '火焰啃咬，造成 25 傷害',
        bonusDesc: '✨ 追加 ＋15 傷害（共 40）',
        baseEffect: {},
        bonusEffect: { extraDamage: 15 }
      },
      {
        id: 'char-4', name: '噴射火焰', jp: 'かえんほうしゃ', type: '火', tier: 3, defaultSelected: true,
        baseDamage: 35,
        baseDesc: '熾熱火柱，造成 35 傷害',
        bonusDesc: '✨ 猛烈火焰：追加 ＋20 傷害（共 55）',
        baseEffect: {},
        bonusEffect: { extraDamage: 20 }
      },
      {
        id: 'char-5', name: '抓', jp: 'ひっかく', type: '無色', tier: 1, defaultSelected: false,
        baseDamage: 15,
        baseDesc: '銳利一抓，造成 15 傷害',
        bonusDesc: '✨ 追加 ＋10 傷害（共 25）',
        baseEffect: {},
        bonusEffect: { extraDamage: 10 }
      },
      {
        id: 'char-6', name: '閃焰風暴', jp: 'フレアストーム', type: '火', tier: 3, defaultSelected: false,
        baseDamage: 30,
        baseDesc: '火焰漩渦，造成 30 傷害',
        bonusDesc: '✨ 爆發火焰：追加 ＋25 傷害（共 55）',
        baseEffect: {},
        bonusEffect: { extraDamage: 25 }
      }
    ]
  },
  {
    id: 'squirtle',
    name: '傑尼龜',
    jpName: 'ゼニガメ',
    type: '水',
    weakness: '雷',
    accent: '#0ea5e9',
    bgGrad: 'linear-gradient(135deg, #e0f2fe 0%, #7dd3fc 100%)',
    tagline: '堅硬龜殼・穩健水柱',
    moves: [
      {
        id: 'squi-1', name: '水槍', jp: 'みずでっぽう', type: '水', tier: 1, defaultSelected: true,
        baseDamage: 15,
        baseDesc: '發射水柱，造成 15 傷害',
        bonusDesc: '✨ 追加 ＋15 傷害（共 30）',
        baseEffect: {},
        bonusEffect: { extraDamage: 15 }
      },
      {
        id: 'squi-2', name: '縮入殼中', jp: 'からにこもる', type: '水', tier: 1, defaultSelected: true,
        baseDamage: 0,
        baseDesc: '【純輔助】下回合受擊 －15 傷害',
        bonusDesc: '✨ 鐵壁龜殼：下回合 －20 傷害並回復 15 HP',
        baseEffect: { selfShield: 15 },
        bonusEffect: { selfShield: 20, heal: 15 }
      },
      {
        id: 'squi-3', name: '水之波動', jp: 'みずのはどう', type: '水', tier: 2, defaultSelected: true,
        baseDamage: 20,
        baseDesc: '水波震盪，造成 20 傷害',
        bonusDesc: '✨ 波浪衝擊：追加 ＋15 傷害（共 35）',
        baseEffect: {},
        bonusEffect: { extraDamage: 15 }
      },
      {
        id: 'squi-4', name: '泡沫光線', jp: 'バブルこうせん', type: '水', tier: 3, defaultSelected: true,
        baseDamage: 30,
        baseDesc: '強力泡泡，造成 30 傷害',
        bonusDesc: '✨ 泡沫牽制：1P 讓電腦停 1 回合／2P 對手下回 －10 傷',
        baseEffect: {},
        bonusEffect: { control: 'bubble', pvpDebuff: 10 }
      },
      {
        id: 'squi-5', name: '咬住', jp: 'かみつく', type: '惡', tier: 2, defaultSelected: false,
        baseDamage: 20,
        baseDesc: '惡屬性咬擊，造成 20 傷害',
        bonusDesc: '✨ 追加 ＋15 傷害（共 35）',
        baseEffect: {},
        bonusEffect: { extraDamage: 15 }
      },
      {
        id: 'squi-6', name: '求雨', jp: 'あまごい', type: '水', tier: 1, defaultSelected: false,
        baseDamage: 0,
        baseDesc: '【純輔助】下回合自己傷害 ＋15',
        bonusDesc: '✨ 大雨加持：下回合傷害 ＋20 並回復 10 HP',
        baseEffect: { nextAtkBuff: 15 },
        bonusEffect: { nextAtkBuff: 20, heal: 10 }
      }
    ]
  },
  {
    id: 'bulbasaur',
    name: '妙蛙種子',
    jpName: 'フシギダネ',
    type: '草',
    weakness: '火',
    accent: '#10b981',
    bgGrad: 'linear-gradient(135deg, #dcfce7 0%, #6ee7b7 100%)',
    tagline: '陽光回復・自然續戰',
    moves: [
      {
        id: 'bulb-1', name: '藤鞭', jp: 'つるのむち', type: '草', tier: 1, defaultSelected: true,
        baseDamage: 15,
        baseDesc: '抽打藤蔓，造成 15 傷害',
        bonusDesc: '✨ 追加 ＋15 傷害（共 30）',
        baseEffect: {},
        bonusEffect: { extraDamage: 15 }
      },
      {
        id: 'bulb-2', name: '生長', jp: 'せいちょう', type: '草', tier: 1, defaultSelected: true,
        baseDamage: 0,
        baseDesc: '【純輔助】下回合自己傷害 ＋15',
        bonusDesc: '✨ 滿滿陽光：下回合傷害 ＋20 並回復 10 HP',
        baseEffect: { nextAtkBuff: 15 },
        bonusEffect: { nextAtkBuff: 20, heal: 10 }
      },
      {
        id: 'bulb-3', name: '飛葉快刀', jp: 'はっぱカッター', type: '草', tier: 2, defaultSelected: true,
        baseDamage: 25,
        baseDesc: '飛舞葉片，造成 25 傷害',
        bonusDesc: '✨ 追加 ＋15 傷害（共 40）',
        baseEffect: {},
        bonusEffect: { extraDamage: 15 }
      },
      {
        id: 'bulb-4', name: '終極吸取', jp: 'ギガドレイン', type: '草', tier: 3, defaultSelected: true,
        baseDamage: 30,
        baseDesc: '造成 30 傷害並回復 10 HP',
        bonusDesc: '✨ 生命吸收：回復量提升至 20 HP！',
        baseEffect: { heal: 10 },
        bonusEffect: { heal: 20 }
      },
      {
        id: 'bulb-5', name: '寄生種子', jp: 'やどりぎのタネ', type: '草', tier: 2, defaultSelected: false,
        baseDamage: 15,
        baseDesc: '造成 15 傷害並回復 10 HP',
        bonusDesc: '✨ 種子汲取：回復 15 HP 且對手下回傷害 －10',
        baseEffect: { heal: 10 },
        bonusEffect: { heal: 15, oppDebuff: 10 }
      },
      {
        id: 'bulb-6', name: '打草結', jp: 'くさむすび', type: '草', tier: 3, defaultSelected: false,
        baseDamage: 30,
        baseDesc: '草蔓絆倒對手，造成 30 傷害',
        bonusDesc: '✨ 纏繞牽制：追加 ＋15 傷害（共 45）',
        baseEffect: {},
        bonusEffect: { extraDamage: 15 }
      }
    ]
  },
  {
    id: 'eevee',
    name: '伊布',
    jpName: 'イーブイ',
    type: '無色',
    weakness: '格鬥',
    accent: '#d97706',
    bgGrad: 'linear-gradient(135deg, #fef3c7 0%, #fcd34d 100%)',
    tagline: '百搭全能・靈活衝刺',
    moves: [
      {
        id: 'eeve-1', name: '撞擊', jp: 'たいあたり', type: '無色', tier: 1, defaultSelected: true,
        baseDamage: 15,
        baseDesc: '元氣撞擊，造成 15 傷害',
        bonusDesc: '✨ 追加 ＋15 傷害（共 30）',
        baseEffect: {},
        bonusEffect: { extraDamage: 15 }
      },
      {
        id: 'eeve-2', name: '撒嬌', jp: 'あまえる', type: '超', tier: 1, defaultSelected: true,
        baseDamage: 10,
        baseDesc: '造成 10 傷害＋對手下回傷害 －10',
        bonusDesc: '✨ 萌萌減攻：對手下回傷害改為 －15',
        baseEffect: { oppDebuff: 10 },
        bonusEffect: { oppDebuff: 15 }
      },
      {
        id: 'eeve-3', name: '歡快跳躍', jp: 'はねまわる', type: '無色', tier: 2, defaultSelected: true,
        baseDamage: 20,
        baseDesc: '彈跳攻擊，造成 20 傷害',
        bonusDesc: '✨ 活力爆發：追加 ＋25 傷害（共 45）',
        baseEffect: {},
        bonusEffect: { extraDamage: 25 }
      },
      {
        id: 'eeve-4', name: '全力衝刺', jp: 'ぜんりょくダッシュ', type: '無色', tier: 3, defaultSelected: true,
        baseDamage: 35,
        baseDesc: '全力飛撲，造成 35 傷害',
        bonusDesc: '✨ 極速衝擊：追加 ＋20 傷害（共 55）',
        baseEffect: {},
        bonusEffect: { extraDamage: 20 }
      },
      {
        id: 'eeve-5', name: '搖尾巴拍打', jp: 'しっぽではたく', type: '無色', tier: 1, defaultSelected: false,
        baseDamage: 15,
        baseDesc: '尾巴輕拍，造成 15 傷害',
        bonusDesc: '✨ 追加 ＋10 傷害（共 25）',
        baseEffect: {},
        bonusEffect: { extraDamage: 10 }
      },
      {
        id: 'eeve-6', name: '咬住', jp: 'かみつく', type: '惡', tier: 2, defaultSelected: false,
        baseDamage: 20,
        baseDesc: '惡屬性咬擊，造成 20 傷害',
        bonusDesc: '✨ 追加 ＋15 傷害（共 35）',
        baseEffect: {},
        bonusEffect: { extraDamage: 15 }
      }
    ]
  },
  {
    id: 'jigglypuff',
    name: '胖丁',
    jpName: 'プリン',
    type: '無色',
    weakness: '鋼',
    accent: '#ec4899',
    bgGrad: 'linear-gradient(135deg, #fce7f3 0%, #f9a8d4 100%)',
    tagline: '甜美歌聲・彈彈防禦',
    moves: [
      {
        id: 'jigg-1', name: '連環巴掌', jp: 'おうふくビンタ', type: '無色', tier: 1, defaultSelected: true,
        baseDamage: 15,
        baseDesc: '連續拍打，造成 15 傷害',
        bonusDesc: '✨ 連續拍拍：追加 ＋15 傷害（共 30）',
        baseEffect: {},
        bonusEffect: { extraDamage: 15 }
      },
      {
        id: 'jigg-2', name: '唱歌', jp: 'うたう', type: '無色', tier: 1, defaultSelected: true,
        baseDamage: 0,
        baseDesc: '【純控制】對手下回合傷害 －10',
        bonusDesc: '✨ 甜美催眠：1P 讓電腦睡著停 1 回合／2P 對手下回 －15 傷',
        baseEffect: { oppDebuff: 10 },
        bonusEffect: { control: 'sleep', pvpDebuff: 15 }
      },
      {
        id: 'jigg-3', name: '變圓', jp: 'まるくなる', type: '無色', tier: 1, defaultSelected: true,
        baseDamage: 0,
        baseDesc: '【純輔助】下回合自己受擊 －15 傷害',
        bonusDesc: '✨ 彈彈護盾：下回合 －20 傷害並回復 10 HP',
        baseEffect: { selfShield: 15 },
        bonusEffect: { selfShield: 20, heal: 10 }
      },
      {
        id: 'jigg-4', name: '泰山壓頂', jp: 'のしかかり', type: '無色', tier: 3, defaultSelected: true,
        baseDamage: 30,
        baseDesc: '圓滾滾重壓，造成 30 傷害',
        bonusDesc: '✨ 重磅壓制：追加 ＋20 傷害（共 50）',
        baseEffect: {},
        bonusEffect: { extraDamage: 20 }
      },
      {
        id: 'jigg-5', name: '拍擊', jp: 'はたく', type: '無色', tier: 1, defaultSelected: false,
        baseDamage: 15,
        baseDesc: '輕快拍擊，造成 15 傷害',
        bonusDesc: '✨ 追加 ＋10 傷害（共 25）',
        baseEffect: {},
        bonusEffect: { extraDamage: 10 }
      },
      {
        id: 'jigg-6', name: '魅惑之聲', jp: 'チャームボイス', type: '超', tier: 2, defaultSelected: false,
        baseDamage: 20,
        baseDesc: '甜美歌聲波，造成 20 傷害',
        bonusDesc: '✨ 溫柔治癒：同時回復自己 15 HP',
        baseEffect: {},
        bonusEffect: { heal: 15 }
      }
    ]
  },

  // ==================== 新增 8 隻 PLAKORO 圖鑑角色 ====================
  {
    id: 'mew',
    name: '夢幻',
    jpName: 'ミュウ',
    type: '超',
    weakness: '惡',
    accent: '#ec4899',
    bgGrad: 'linear-gradient(135deg, #fce7f3 0%, #f472b6 100%)',
    tagline: '幻之超能・靈活輔助',
    moves: [
      {
        id: 'mew-1', name: '念力', jp: 'ねんりき', type: '超', tier: 1, defaultSelected: true,
        baseDamage: 15,
        baseDesc: '超能微光攻擊，造成 15 傷害',
        bonusDesc: '✨ 追加 ＋15 傷害（共 30）',
        baseEffect: {},
        bonusEffect: { extraDamage: 15 }
      },
      {
        id: 'mew-2', name: '冥想', jp: 'めいそう', type: '超', tier: 1, defaultSelected: true,
        baseDamage: 0,
        baseDesc: '【純輔助】下回合自己傷害 ＋15',
        bonusDesc: '✨ 靜心蓄力：下回合傷害 ＋20 並回復 10 HP',
        baseEffect: { nextAtkBuff: 15 },
        bonusEffect: { nextAtkBuff: 20, heal: 10 }
      },
      {
        id: 'mew-3', name: '精神強念', jp: 'サイコキネシス', type: '超', tier: 2, defaultSelected: true,
        baseDamage: 25,
        baseDesc: '強力念動波，造成 25 傷害',
        bonusDesc: '✨ 心靈壓制：對手下回合傷害 －10',
        baseEffect: {},
        bonusEffect: { oppDebuff: 10 }
      },
      {
        id: 'mew-4', name: '幻象光線', jp: 'サイケこうせん', type: '超', tier: 3, defaultSelected: true,
        baseDamage: 30,
        baseDesc: '七彩超能光束，造成 30 傷害',
        bonusDesc: '✨ 幻象爆發：追加 ＋20 傷害（共 50）',
        baseEffect: {},
        bonusEffect: { extraDamage: 20 }
      },
      {
        id: 'mew-5', name: '自我再生', jp: 'じこさいせい', type: '超', tier: 1, defaultSelected: false,
        baseDamage: 0,
        baseDesc: '【純補血】回復自己 15 HP',
        bonusDesc: '✨ 完美再生：回復 25 HP 並下回受擊 －10',
        baseEffect: { heal: 15 },
        bonusEffect: { heal: 25, selfShield: 10 }
      },
      {
        id: 'mew-6', name: '波導彈', jp: 'はどうだん', type: '格鬥', tier: 2, defaultSelected: false,
        baseDamage: 20,
        baseDesc: '格鬥屬性波導，造成 20 傷害',
        bonusDesc: '✨ 追加 ＋15 傷害（共 35）',
        baseEffect: {},
        bonusEffect: { extraDamage: 15 }
      }
    ]
  },
  {
    id: 'gengar',
    name: '耿鬼',
    jpName: 'ゲンガー',
    type: '惡',
    weakness: '超',
    accent: '#7c3aed',
    bgGrad: 'linear-gradient(135deg, #ede9fe 0%, #a78bfa 100%)',
    tagline: '頑皮暗影・催眠干擾',
    moves: [
      {
        id: 'gen-1', name: '暗影球', jp: 'シャドーボール', type: '惡', tier: 1, defaultSelected: true,
        baseDamage: 20,
        baseDesc: '投擲黑影能量球，造成 20 傷害',
        bonusDesc: '✨ 追加 ＋15 傷害（共 35）',
        baseEffect: {},
        bonusEffect: { extraDamage: 15 }
      },
      {
        id: 'gen-2', name: '催眠術', jp: 'さいみんじゅつ', type: '超', tier: 1, defaultSelected: true,
        baseDamage: 0,
        baseDesc: '【純控制】對手下回合傷害 －10',
        bonusDesc: '✨ 深沉催眠：1P 讓電腦睡著停 1 回合／2P 對手下回 －15 傷',
        baseEffect: { oppDebuff: 10 },
        bonusEffect: { control: 'sleep', pvpDebuff: 15 }
      },
      {
        id: 'gen-3', name: '咬碎', jp: 'かみくだく', type: '惡', tier: 2, defaultSelected: true,
        baseDamage: 25,
        baseDesc: '暗黑巨顎啃咬，造成 25 傷害',
        bonusDesc: '✨ 追加 ＋15 傷害（共 40）',
        baseEffect: {},
        bonusEffect: { extraDamage: 15 }
      },
      {
        id: 'gen-4', name: '暗黑波動', jp: 'あくのはどう', type: '惡', tier: 3, defaultSelected: true,
        baseDamage: 35,
        baseDesc: '暗影衝擊波，造成 35 傷害',
        bonusDesc: '✨ 闇夜爆發：追加 ＋20 傷害（共 55）',
        baseEffect: {},
        bonusEffect: { extraDamage: 20 }
      },
      {
        id: 'gen-5', name: '食夢', jp: 'ゆめくい', type: '超', tier: 2, defaultSelected: false,
        baseDamage: 20,
        baseDesc: '造成 20 傷害並回復 10 HP',
        bonusDesc: '✨ 甜蜜美夢：回復量提升至 20 HP！',
        baseEffect: { heal: 10 },
        bonusEffect: { heal: 20 }
      },
      {
        id: 'gen-6', name: '詭計', jp: 'わるだくみ', type: '惡', tier: 1, defaultSelected: false,
        baseDamage: 0,
        baseDesc: '【純輔助】下回合自己傷害 ＋15',
        bonusDesc: '✨ 頑皮蓄力：下回合傷害提升至 ＋25！',
        baseEffect: { nextAtkBuff: 15 },
        bonusEffect: { nextAtkBuff: 25 }
      }
    ]
  },
  {
    id: 'metagross',
    name: '巨金怪',
    jpName: 'メタグロス',
    type: '鋼',
    weakness: '火',
    accent: '#2563eb',
    bgGrad: 'linear-gradient(135deg, #dbeafe 0%, #93c5fd 100%)',
    tagline: '重裝鋼鐵・鐵壁彗星',
    moves: [
      {
        id: 'meta-1', name: '金屬爪', jp: 'メタルクロー', type: '鋼', tier: 1, defaultSelected: true,
        baseDamage: 20,
        baseDesc: '鋼爪揮擊，造成 20 傷害',
        bonusDesc: '✨ 銳利強化：下回合自己傷害 ＋10',
        baseEffect: {},
        bonusEffect: { nextAtkBuff: 10 }
      },
      {
        id: 'meta-2', name: '鐵壁', jp: 'てっぺき', type: '鋼', tier: 1, defaultSelected: true,
        baseDamage: 0,
        baseDesc: '【純防禦】下回合自己受擊 －15 傷害',
        bonusDesc: '✨ 鋼鐵堡壘：下回合受擊 －20 並回復 10 HP',
        baseEffect: { selfShield: 15 },
        bonusEffect: { selfShield: 20, heal: 10 }
      },
      {
        id: 'meta-3', name: '意念頭錘', jp: 'しねんのずつき', type: '超', tier: 2, defaultSelected: true,
        baseDamage: 25,
        baseDesc: '超能鐵頭撞擊，造成 25 傷害',
        bonusDesc: '✨ 震盪暈眩：1P 讓電腦停 1 回合／2P 對手下回 －10 傷',
        baseEffect: {},
        bonusEffect: { control: 'paralyze', pvpDebuff: 10 }
      },
      {
        id: 'meta-4', name: '彗星拳', jp: 'コメットパンチ', type: '鋼', tier: 3, defaultSelected: true,
        baseDamage: 35,
        baseDesc: '重裝流星鐵拳，造成 35 傷害',
        bonusDesc: '✨ 彗星爆破：追加 ＋20 傷害（共 55）',
        baseEffect: {},
        bonusEffect: { extraDamage: 20 }
      },
      {
        id: 'meta-5', name: '子彈拳', jp: 'バレットパンチ', type: '鋼', tier: 1, defaultSelected: false,
        baseDamage: 15,
        baseDesc: '光速鋼拳，造成 15 傷害',
        bonusDesc: '✨ 追加 ＋15 傷害（共 30）',
        baseEffect: {},
        bonusEffect: { extraDamage: 15 }
      },
      {
        id: 'meta-6', name: '加農光炮', jp: 'ラスターカノン', type: '鋼', tier: 3, defaultSelected: false,
        baseDamage: 30,
        baseDesc: '銀白光束炮，造成 30 傷害',
        bonusDesc: '✨ 光炮護體：追加 ＋20 傷並下回受擊 －10',
        baseEffect: {},
        bonusEffect: { extraDamage: 20, selfShield: 10 }
      }
    ]
  },
  {
    id: 'lucario',
    name: '路卡利歐',
    jpName: 'ルカリオ',
    type: '格鬥',
    weakness: '火',
    accent: '#0284c7',
    bgGrad: 'linear-gradient(135deg, #bae6fd 0%, #38bdf8 100%)',
    tagline: '波導英雄・劍舞連擊',
    moves: [
      {
        id: 'luca-1', name: '發勁', jp: 'はっけい', type: '格鬥', tier: 1, defaultSelected: true,
        baseDamage: 15,
        baseDesc: '疾速掌擊，造成 15 傷害',
        bonusDesc: '✨ 追加 ＋15 傷害（共 30）',
        baseEffect: {},
        bonusEffect: { extraDamage: 15 }
      },
      {
        id: 'luca-2', name: '劍舞', jp: 'つるぎのまい', type: '無色', tier: 1, defaultSelected: true,
        baseDamage: 0,
        baseDesc: '【純輔助】下回合自己傷害 ＋15',
        bonusDesc: '✨ 波導覺醒：下回合傷害大增 ＋25！',
        baseEffect: { nextAtkBuff: 15 },
        bonusEffect: { nextAtkBuff: 25 }
      },
      {
        id: 'luca-3', name: '波導彈', jp: 'はどうだん', type: '格鬥', tier: 2, defaultSelected: true,
        baseDamage: 25,
        baseDesc: '必中波導光球，造成 25 傷害',
        bonusDesc: '✨ 波導爆發：追加 ＋15 傷害（共 40）',
        baseEffect: {},
        bonusEffect: { extraDamage: 15 }
      },
      {
        id: 'luca-4', name: '近身戰', jp: 'インファイト', type: '格鬥', tier: 3, defaultSelected: true,
        baseDamage: 35,
        baseDesc: '全力連打重拳，造成 35 傷害',
        bonusDesc: '✨ 英雄連擊：追加 ＋20 傷害（共 55）',
        baseEffect: {},
        bonusEffect: { extraDamage: 20 }
      },
      {
        id: 'luca-5', name: '金屬音', jp: 'きんぞくおん', type: '鋼', tier: 1, defaultSelected: false,
        baseDamage: 10,
        baseDesc: '造成 10 傷害＋對手下回傷害 －10',
        bonusDesc: '✨ 震耳音波：對手下回 －15 且自己下回 ＋10',
        baseEffect: { oppDebuff: 10 },
        bonusEffect: { oppDebuff: 15, nextAtkBuff: 10 }
      },
      {
        id: 'luca-6', name: '吸取拳', jp: 'ドレインパンチ', type: '格鬥', tier: 2, defaultSelected: false,
        baseDamage: 20,
        baseDesc: '造成 20 傷害並回復 10 HP',
        bonusDesc: '✨ 活力吸取：回復量提升至 20 HP！',
        baseEffect: { heal: 10 },
        bonusEffect: { heal: 20 }
      }
    ]
  },
  {
    id: 'chansey',
    name: '吉利蛋',
    jpName: 'ラッキー',
    type: '無色',
    weakness: '格鬥',
    accent: '#f472b6',
    bgGrad: 'linear-gradient(135deg, #fdf2f8 0%, #fbcfe8 100%)',
    tagline: '溫柔天使・超級補血',
    moves: [
      {
        id: 'chan-1', name: '拍擊', jp: 'はたく', type: '無色', tier: 1, defaultSelected: true,
        baseDamage: 15,
        baseDesc: '輕快拍擊，造成 15 傷害',
        bonusDesc: '✨ 追加 ＋10 傷害（共 25）',
        baseEffect: {},
        bonusEffect: { extraDamage: 10 }
      },
      {
        id: 'chan-2', name: '生蛋', jp: 'タマゴうみ', type: '無色', tier: 1, defaultSelected: true,
        baseDamage: 0,
        baseDesc: '【純補血】回復自己 20 HP',
        bonusDesc: '✨ 滿滿元氣蛋：回復量提升至 30 HP！',
        baseEffect: { heal: 20 },
        bonusEffect: { heal: 30 }
      },
      {
        id: 'chan-3', name: '變小', jp: 'ちいさくなる', type: '無色', tier: 1, defaultSelected: true,
        baseDamage: 0,
        baseDesc: '【純防禦】下回合自己受擊 －15 傷害',
        bonusDesc: '✨ 靈巧閃避：下回合受擊 －20 並回復 10 HP',
        baseEffect: { selfShield: 15 },
        bonusEffect: { selfShield: 20, heal: 10 }
      },
      {
        id: 'chan-4', name: '捨身衝撞', jp: 'すてみタックル', type: '無色', tier: 3, defaultSelected: true,
        baseDamage: 30,
        baseDesc: '全力圓滾撞擊，造成 30 傷害',
        bonusDesc: '✨ 愛心重擊：追加 ＋20 傷害（共 50）',
        baseEffect: {},
        bonusEffect: { extraDamage: 20 }
      },
      {
        id: 'chan-5', name: '唱歌', jp: 'うたう', type: '無色', tier: 1, defaultSelected: false,
        baseDamage: 0,
        baseDesc: '【純控制】對手下回合傷害 －10',
        bonusDesc: '✨ 搖籃曲：1P 讓電腦睡著停 1 回合／2P 對手下回 －15 傷',
        baseEffect: { oppDebuff: 10 },
        bonusEffect: { control: 'sleep', pvpDebuff: 15 }
      },
      {
        id: 'chan-6', name: '治癒波動', jp: 'いやしのはどう', type: '超', tier: 2, defaultSelected: false,
        baseDamage: 15,
        baseDesc: '造成 15 傷害並回復 15 HP',
        bonusDesc: '✨ 溫柔光波：回復量提升至 25 HP！',
        baseEffect: { heal: 15 },
        bonusEffect: { heal: 25 }
      }
    ]
  },
  {
    id: 'dragonite',
    name: '快龍',
    jpName: 'カイリュー',
    type: '龍',
    weakness: '超',
    accent: '#f59e0b',
    bgGrad: 'linear-gradient(135deg, #fef3c7 0%, #fbbf24 100%)',
    tagline: '天空萌龍・全能重擊',
    moves: [
      {
        id: 'drag-1', name: '龍之怒', jp: 'りゅうのいかり', type: '龍', tier: 1, defaultSelected: true,
        baseDamage: 20,
        baseDesc: '噴出藍色龍息，造成 20 傷害',
        bonusDesc: '✨ 追加 ＋15 傷害（共 35）',
        baseEffect: {},
        bonusEffect: { extraDamage: 15 }
      },
      {
        id: 'drag-2', name: '龍之舞', jp: 'りゅうのまい', type: '龍', tier: 1, defaultSelected: true,
        baseDamage: 0,
        baseDesc: '【純輔助】下回合自己傷害 ＋15',
        bonusDesc: '✨ 翔龍之舞：下回合傷害 ＋20 並受擊 －10',
        baseEffect: { nextAtkBuff: 15 },
        bonusEffect: { nextAtkBuff: 20, selfShield: 10 }
      },
      {
        id: 'drag-3', name: '雷電拳', jp: 'かみなりパンチ', type: '雷', tier: 2, defaultSelected: true,
        baseDamage: 25,
        baseDesc: '雷電重拳，造成 25 傷害',
        bonusDesc: '✨ 麻痺拳擊：1P 讓電腦停 1 回合／2P 對手下回 －10 傷',
        baseEffect: {},
        bonusEffect: { control: 'paralyze', pvpDebuff: 10 }
      },
      {
        id: 'drag-4', name: '天之怒', jp: 'てんのいかり', type: '龍', tier: 3, defaultSelected: true,
        baseDamage: 35,
        baseDesc: 'PLAKORO 招牌大招，造成 35 傷害',
        bonusDesc: '✨ 龍魂爆發：追加 ＋20 傷害（共 55）',
        baseEffect: {},
        bonusEffect: { extraDamage: 20 }
      },
      {
        id: 'drag-5', name: '火焰拳', jp: 'ほのおのパンチ', type: '火', tier: 2, defaultSelected: false,
        baseDamage: 25,
        baseDesc: '熾熱火拳，造成 25 傷害',
        bonusDesc: '✨ 追加 ＋15 傷害（共 40）',
        baseEffect: {},
        bonusEffect: { extraDamage: 15 }
      },
      {
        id: 'drag-6', name: '睡覺', jp: 'ねむる', type: '無色', tier: 1, defaultSelected: false,
        baseDamage: 0,
        baseDesc: '【純補血】回復自己 20 HP',
        bonusDesc: '✨ 飽足午睡：回復 30 HP 並下回受擊 －10',
        baseEffect: { heal: 20 },
        bonusEffect: { heal: 30, selfShield: 10 }
      }
    ]
  },
  {
    id: 'rayquaza',
    name: '烈空坐',
    jpName: 'レックウザ',
    type: '龍',
    weakness: '龍',
    accent: '#16a34a',
    bgGrad: 'linear-gradient(135deg, #bbf7d0 0%, #22c55e 100%)',
    tagline: '傳說天龍・超高爆發',
    moves: [
      {
        id: 'ray-1', name: '龍爪', jp: 'ドラゴンクロー', type: '龍', tier: 1, defaultSelected: true,
        baseDamage: 20,
        baseDesc: '翠綠龍爪揮斬，造成 20 傷害',
        bonusDesc: '✨ 追加 ＋15 傷害（共 35）',
        baseEffect: {},
        bonusEffect: { extraDamage: 15 }
      },
      {
        id: 'ray-2', name: '龍之波動', jp: 'りゅうのはどう', type: '龍', tier: 2, defaultSelected: true,
        baseDamage: 25,
        baseDesc: '衝擊龍波，造成 25 傷害',
        bonusDesc: '✨ 追加 ＋15 傷害（共 40）',
        baseEffect: {},
        bonusEffect: { extraDamage: 15 }
      },
      {
        id: 'ray-3', name: '巨龍烈焰', jp: 'ドラゴンフレイム', type: '火', tier: 2, defaultSelected: true,
        baseDamage: 25,
        baseDesc: 'PLAKORO 專屬火龍技，造成 25 傷害',
        bonusDesc: '✨ 烈焰轟炸：追加 ＋20 傷害（共 45）',
        baseEffect: {},
        bonusEffect: { extraDamage: 20 }
      },
      {
        id: 'ray-4', name: '畫龍點睛', jp: 'ガリョウテンセイ', type: '龍', tier: 3, defaultSelected: true,
        baseDamage: 35,
        baseDesc: '傳說必殺俯衝，造成 35 傷害',
        bonusDesc: '✨ 天空霸者：追加 ＋25 傷害（共 60）',
        baseEffect: {},
        bonusEffect: { extraDamage: 25 }
      },
      {
        id: 'ray-5', name: '龍之舞', jp: 'りゅうのまい', type: '龍', tier: 1, defaultSelected: false,
        baseDamage: 0,
        baseDesc: '【純輔助】下回合自己傷害 ＋15',
        bonusDesc: '✨ 傳說覺醒：下回合傷害大增 ＋25！',
        baseEffect: { nextAtkBuff: 15 },
        bonusEffect: { nextAtkBuff: 25 }
      },
      {
        id: 'ray-6', name: '神速', jp: 'しんそく', type: '無色', tier: 1, defaultSelected: false,
        baseDamage: 20,
        baseDesc: '超高速突擊，造成 20 傷害',
        bonusDesc: '✨ 疾風加速：下回合自己傷害 ＋15',
        baseEffect: {},
        bonusEffect: { nextAtkBuff: 15 }
      }
    ]
  },
  {
    id: 'greninja',
    name: '甲賀忍蛙',
    jpName: 'ゲッコウガ',
    type: '水',
    weakness: '雷',
    accent: '#1d4ed8',
    bgGrad: 'linear-gradient(135deg, #bfdbfe 0%, #3b82f6 100%)',
    tagline: '水影忍者・手裏劍連擊',
    moves: [
      {
        id: 'gren-1', name: '水手裏劍', jp: 'みずしゅりけん', type: '水', tier: 1, defaultSelected: true,
        baseDamage: 20,
        baseDesc: '飛射水之手裏劍，造成 20 傷害',
        bonusDesc: '✨ 連發手裏劍：追加 ＋15 傷害（共 35）',
        baseEffect: {},
        bonusEffect: { extraDamage: 15 }
      },
      {
        id: 'gren-2', name: '影子分身', jp: 'かげぶんしん', type: '無色', tier: 1, defaultSelected: true,
        baseDamage: 0,
        baseDesc: '【純防禦】下回合自己受擊 －15 傷害',
        bonusDesc: '✨ 忍術幻影：下回合受擊 －20 且傷害 ＋10',
        baseEffect: { selfShield: 15 },
        bonusEffect: { selfShield: 20, nextAtkBuff: 10 }
      },
      {
        id: 'gren-3', name: '暗襲要害', jp: 'つじぎり', type: '惡', tier: 2, defaultSelected: true,
        baseDamage: 25,
        baseDesc: '暗影瞬斬，造成 25 傷害',
        bonusDesc: '✨ 忍刀急襲：追加 ＋15 傷害（共 40）',
        baseEffect: {},
        bonusEffect: { extraDamage: 15 }
      },
      {
        id: 'gren-4', name: '加農水炮', jp: 'ハイドロカノン', type: '水', tier: 3, defaultSelected: true,
        baseDamage: 35,
        baseDesc: '究極高壓水柱，造成 35 傷害',
        bonusDesc: '✨ 忍蛙大浪：追加 ＋20 傷害（共 55）',
        baseEffect: {},
        bonusEffect: { extraDamage: 20 }
      },
      {
        id: 'gren-5', name: '水之波動', jp: 'みずのはどう', type: '水', tier: 2, defaultSelected: false,
        baseDamage: 20,
        baseDesc: '水波震盪，造成 20 傷害',
        bonusDesc: '✨ 水波牽制：1P 讓電腦停 1 回合／2P 對手下回 －10 傷',
        baseEffect: {},
        bonusEffect: { control: 'bubble', pvpDebuff: 10 }
      },
      {
        id: 'gren-6', name: '變幻斬', jp: 'へんげぎり', type: '惡', tier: 3, defaultSelected: false,
        baseDamage: 30,
        baseDesc: 'PLAKORO 專屬忍技，造成 30 傷害',
        bonusDesc: '✨ 變幻連斬：追加 ＋20 傷害（共 50）',
        baseEffect: {},
        bonusEffect: { extraDamage: 20 }
      }
    ]
  }
];
