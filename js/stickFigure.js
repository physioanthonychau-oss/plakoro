// 可愛火柴人向量動畫渲染器（支援全部站／跪／俯臥／仰臥／側臥動作 + 自訂照片整合）
window.PLAKORO_STICK = (function () {
  // 繪製單一姿勢骨架（head: [x,y], neck, hip, lElbow, lHand, rElbow, rHand, lKnee, lFoot, rKnee, rFoot）
  function drawPose(p, opts) {
    const stroke = (opts && opts.stroke) || '#1e293b';
    const armAccent = (opts && opts.armAccent) || '#0284c7';
    const legAccent = (opts && opts.legAccent) || '#ea580c';
    const r = p.headR || 15;
    const hx = p.head[0], hy = p.head[1];
    const [nx, ny] = p.neck;
    const [px, py] = p.hip;
    const [leX, leY] = p.lElbow, [lhX, lhY] = p.lHand;
    const [reX, reY] = p.rElbow, [rhX, rhY] = p.rHand;
    const [lkX, lkY] = p.lKnee, [lfX, lfY] = p.lFoot;
    const [rkX, rkY] = p.rKnee, [rfX, rfY] = p.rFoot;

    const faceDir = p.faceDir || 'front'; // front | right | left | up | down
    let faceSvg = '';
    if (faceDir === 'front') {
      faceSvg = `
        <circle cx="${hx - 5}" cy="${hy - 2}" r="2.2" fill="#1e293b"/>
        <circle cx="${hx + 5}" cy="${hy - 2}" r="2.2" fill="#1e293b"/>
        <circle cx="${hx - 8.5}" cy="${hy + 2.5}" r="2.8" fill="#fb7185" opacity="0.7"/>
        <circle cx="${hx + 8.5}" cy="${hy + 2.5}" r="2.8" fill="#fb7185" opacity="0.7"/>
        <path d="M${hx - 4.5} ${hy + 4} Q${hx} ${hy + 8.5} ${hx + 4.5} ${hy + 4}" fill="none" stroke="#1e293b" stroke-width="2.2" stroke-linecap="round"/>
      `;
    } else if (faceDir === 'right') {
      faceSvg = `
        <circle cx="${hx + 5}" cy="${hy - 2}" r="2.2" fill="#1e293b"/>
        <circle cx="${hx + 7}" cy="${hy + 2.5}" r="2.6" fill="#fb7185" opacity="0.7"/>
        <path d="M${hx + 2} ${hy + 5} Q${hx + 6} ${hy + 7.5} ${hx + 9} ${hy + 4}" fill="none" stroke="#1e293b" stroke-width="2" stroke-linecap="round"/>
      `;
    } else if (faceDir === 'left') {
      faceSvg = `
        <circle cx="${hx - 5}" cy="${hy - 2}" r="2.2" fill="#1e293b"/>
        <circle cx="${hx - 7}" cy="${hy + 2.5}" r="2.6" fill="#fb7185" opacity="0.7"/>
        <path d="M${hx - 9} ${hy + 4} Q${hx - 6} ${hy + 7.5} ${hx - 2} ${hy + 5}" fill="none" stroke="#1e293b" stroke-width="2" stroke-linecap="round"/>
      `;
    } else {
      faceSvg = `
        <circle cx="${hx - 3}" cy="${hy - 4}" r="2" fill="#1e293b"/>
        <circle cx="${hx + 3}" cy="${hy - 4}" r="2" fill="#1e293b"/>
        <path d="M${hx - 3} ${hy + 2} Q${hx} ${hy + 5} ${hx + 3} ${hy + 2}" fill="none" stroke="#1e293b" stroke-width="2" stroke-linecap="round"/>
      `;
    }

    return `
      <!-- 後腿與後臂 -->
      <polyline points="${px},${py} ${lkX},${lkY} ${lfX},${lfY}" fill="none" stroke="${stroke}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="${lfX}" cy="${lfY}" r="5.5" fill="${legAccent}" stroke="${stroke}" stroke-width="2"/>
      <polyline points="${nx},${ny} ${leX},${leY} ${lhX},${lhY}" fill="none" stroke="${stroke}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="${lhX}" cy="${lhY}" r="5" fill="${armAccent}" stroke="${stroke}" stroke-width="2"/>
      <!-- 可愛軀幹（圓潤小背心） -->
      <line x1="${nx}" y1="${ny}" x2="${px}" y2="${py}" stroke="#38bdf8" stroke-width="14" stroke-linecap="round"/>
      <line x1="${nx}" y1="${ny}" x2="${px}" y2="${py}" stroke="${stroke}" stroke-width="3.5" stroke-linecap="round" opacity="0.25"/>
      <!-- 前腿與前臂 -->
      <polyline points="${px},${py} ${rkX},${rkY} ${rfX},${rfY}" fill="none" stroke="${stroke}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="${rfX}" cy="${rfY}" r="5.5" fill="#facc15" stroke="${stroke}" stroke-width="2"/>
      <polyline points="${nx},${ny} ${reX},${reY} ${rhX},${rhY}" fill="none" stroke="${stroke}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="${rhX}" cy="${rhY}" r="5" fill="#fb7185" stroke="${stroke}" stroke-width="2"/>
      <!-- 可愛圓頭 -->
      <circle cx="${hx}" cy="${hy}" r="${r}" fill="#fef3c7" stroke="${stroke}" stroke-width="3.5"/>
      ${faceSvg}
      ${p.arrows || ''}
    `;
  }

  // 全部動作的 2 格動態（frameA & frameB）或靜態微幅呼吸姿
  const POSES = {
    stand_tree: {
      a: { head:[100,42], neck:[100,62], hip:[100,104], lElbow:[84,82], lHand:[84,100], rElbow:[116,82], rHand:[116,100], lKnee:[94,132], lFoot:[94,160], rKnee:[106,132], rFoot:[106,160], arrows:'<path d="M72 45 Q100 22 128 45" fill="none" stroke="#22c55e" stroke-width="3" stroke-dasharray="5,4"/>' },
      b: { head:[100,40], neck:[100,60], hip:[100,102], lElbow:[78,56], lHand:[84,32], rElbow:[122,56], rHand:[116,32], lKnee:[94,132], lFoot:[94,160], rKnee:[106,132], rFoot:[106,160], arrows:'<text x="140" y="45" font-size="18">🌳</text>' }
    },
    stand_tiptoe: {
      a: { head:[100,46], neck:[100,66], hip:[100,108], lElbow:[80,82], lHand:[76,102], rElbow:[120,82], rHand:[124,102], lKnee:[92,134], lFoot:[92,160], rKnee:[108,134], rFoot:[108,160] },
      b: { head:[100,32], neck:[100,52], hip:[100,94], lElbow:[82,42], lHand:[88,18], rElbow:[118,42], rHand:[112,18], lKnee:[94,126], lFoot:[94,156], rKnee:[106,126], rFoot:[106,156], arrows:'<path d="M55 152 L55 128 M50 134 L55 126 L60 134" fill="none" stroke="#f59e0b" stroke-width="3.5" stroke-linecap="round"/>' }
    },
    stand_oneleg: {
      a: { head:[100,42], neck:[100,62], hip:[100,104], lElbow:[74,64], lHand:[54,60], rElbow:[126,64], rHand:[146,60], lKnee:[94,134], lFoot:[94,160], rKnee:[122,118], rFoot:[112,136], arrows:'<path d="M132 146 Q142 132 132 118" fill="none" stroke="#f59e0b" stroke-width="3" stroke-linecap="round"/>' },
      b: { head:[100,40], neck:[100,60], hip:[100,102], lElbow:[74,60], lHand:[54,54], rElbow:[126,60], rHand:[146,54], lKnee:[94,132], lFoot:[94,160], rKnee:[124,114], rFoot:[114,132], arrows:'<text x="142" y="128" font-size="16">🦩</text>' }
    },
    stand_airplane: {
      a: { head:[66,76], neck:[84,82], hip:[114,96], lElbow:[84,64], lHand:[72,44], rElbow:[92,102], rHand:[82,120], lKnee:[112,128], lFoot:[110,160], rKnee:[144,92], rFoot:[170,86], faceDir:'left', arrows:'<text x="32" y="60" font-size="18">✈️</text>' },
      b: { head:[64,74], neck:[82,80], hip:[114,96], lElbow:[82,60], lHand:[68,40], rElbow:[90,100], rHand:[80,118], lKnee:[112,128], lFoot:[110,160], rKnee:[146,88], rFoot:[172,80], faceDir:'left', arrows:'<text x="32" y="56" font-size="18">✈️</text>' }
    },
    stand_march: {
      a: { head:[100,42], neck:[100,62], hip:[100,104], lElbow:[78,76], lHand:[66,62], rElbow:[122,80], rHand:[130,96], lKnee:[94,134], lFoot:[94,160], rKnee:[124,108], rFoot:[124,132] },
      b: { head:[100,42], neck:[100,62], hip:[100,104], lElbow:[78,80], lHand:[70,96], rElbow:[122,76], rHand:[134,62], lKnee:[76,108], lFoot:[76,132], rKnee:[106,134], rFoot:[106,160] }
    },
    stand_run: {
      a: { head:[104,42], neck:[102,62], hip:[96,104], lElbow:[76,72], lHand:[66,56], rElbow:[122,74], rHand:[138,66], lKnee:[76,130], lFoot:[62,150], rKnee:[122,110], rFoot:[118,136], faceDir:'right' },
      b: { head:[104,40], neck:[102,60], hip:[96,102], lElbow:[122,72], lHand:[136,58], rElbow:[78,76], rHand:[66,86], lKnee:[124,112], lFoot:[120,136], rKnee:[76,132], rFoot:[60,152], faceDir:'right' }
    },
    stand_squat: {
      a: { head:[100,42], neck:[100,62], hip:[100,104], lElbow:[78,52], lHand:[76,26], rElbow:[122,52], rHand:[124,26], lKnee:[92,134], lFoot:[90,160], rKnee:[108,134], rFoot:[110,160] },
      b: { head:[100,76], neck:[100,94], hip:[100,128], lElbow:[78,108], lHand:[84,126], rElbow:[122,108], rHand:[116,126], lKnee:[78,134], lFoot:[86,160], rKnee:[122,134], rFoot:[114,160], arrows:'<path d="M150 90 L150 124 M144 118 L150 126 L156 118" fill="none" stroke="#f59e0b" stroke-width="3.5" stroke-linecap="round"/>' }
    },
    stand_sway: {
      a: { head:[86,44], neck:[90,64], hip:[94,106], lElbow:[64,68], lHand:[48,74], rElbow:[116,66], rHand:[134,62], lKnee:[88,134], lFoot:[88,160], rKnee:[114,130], rFoot:[122,150] },
      b: { head:[114,44], neck:[110,64], hip:[106,106], lElbow:[84,66], lHand:[66,62], rElbow:[136,68], rHand:[152,74], lKnee:[86,130], lFoot:[78,150], rKnee:[112,134], rFoot:[112,160] }
    },
    stand_jump: {
      a: { head:[100,56], neck:[100,74], hip:[100,114], lElbow:[78,94], lHand:[70,110], rElbow:[122,94], rHand:[130,110], lKnee:[88,138], lFoot:[92,160], rKnee:[112,138], rFoot:[108,160] },
      b: { head:[100,26], neck:[100,44], hip:[100,84], lElbow:[76,34], lHand:[68,16], rElbow:[124,34], rHand:[132,16], lKnee:[92,112], lFoot:[92,134], rKnee:[108,112], rFoot:[108,134], arrows:'<path d="M52 132 L52 96 M46 104 L52 94 L58 104" fill="none" stroke="#f59e0b" stroke-width="3.5" stroke-linecap="round"/>' }
    },
    stand_hop: {
      a: { head:[100,52], neck:[100,70], hip:[100,110], lElbow:[76,82], lHand:[64,76], rElbow:[124,82], rHand:[136,76], lKnee:[94,136], lFoot:[94,160], rKnee:[124,122], rFoot:[114,140] },
      b: { head:[100,28], neck:[100,46], hip:[100,86], lElbow:[74,52], lHand:[60,40], rElbow:[126,52], rHand:[140,40], lKnee:[94,114], lFoot:[94,136], rKnee:[124,98], rFoot:[114,116], arrows:'<path d="M54 134 L54 100 M48 108 L54 98 L60 108" fill="none" stroke="#f59e0b" stroke-width="3.5" stroke-linecap="round"/>' }
    },
    stand_frog: {
      a: { head:[100,92], neck:[100,108], hip:[100,136], lElbow:[80,130], lHand:[84,158], rElbow:[120,130], rHand:[116,158], lKnee:[72,134], lFoot:[82,160], rKnee:[128,134], rFoot:[118,160] },
      b: { head:[100,26], neck:[100,44], hip:[100,84], lElbow:[76,30], lHand:[72,12], rElbow:[124,30], rHand:[128,12], lKnee:[90,110], lFoot:[90,132], rKnee:[110,110], rFoot:[110,132], arrows:'<text x="142" y="54" font-size="18">🐸</text>' }
    },
    stand_duck: {
      a: { head:[100,88], neck:[100,106], hip:[100,134], lElbow:[74,108], lHand:[86,118], rElbow:[126,108], rHand:[114,118], lKnee:[78,136], lFoot:[84,160], rKnee:[124,134], rFoot:[118,154] },
      b: { head:[104,88], neck:[104,106], hip:[104,134], lElbow:[78,108], lHand:[90,118], rElbow:[130,108], rHand:[118,118], lKnee:[80,134], lFoot:[86,154], rKnee:[126,136], rFoot:[122,160] }
    },
    stand_jack: {
      a: { head:[100,42], neck:[100,62], hip:[100,104], lElbow:[84,82], lHand:[84,104], rElbow:[116,82], rHand:[116,104], lKnee:[94,132], lFoot:[94,160], rKnee:[106,132], rFoot:[106,160] },
      b: { head:[100,32], neck:[100,52], hip:[100,94], lElbow:[74,38], lHand:[88,16], rElbow:[126,38], rHand:[112,16], lKnee:[78,124], lFoot:[68,152], rKnee:[122,124], rFoot:[132,152], arrows:'<text x="144" y="42" font-size="18">⭐</text>' }
    },
    stand_starjump: {
      a: { head:[100,88], neck:[100,106], hip:[100,134], lElbow:[82,118], lHand:[90,132], rElbow:[118,118], rHand:[110,132], lKnee:[82,138], lFoot:[88,160], rKnee:[118,138], rFoot:[112,160] },
      b: { head:[100,28], neck:[100,48], hip:[100,88], lElbow:[68,40], lHand:[44,24], rElbow:[132,40], rHand:[156,24], lKnee:[72,112], lFoot:[54,134], rKnee:[128,112], rFoot:[146,134], arrows:'<text x="148" y="64" font-size="18">💥</text>' }
    },
    stand_sidejump: {
      a: { head:[72,42], neck:[72,62], hip:[72,104], lElbow:[54,78], lHand:[50,96], rElbow:[90,78], rHand:[94,96], lKnee:[66,132], lFoot:[66,160], rKnee:[78,132], rFoot:[78,160], arrows:'<line x1="100" y1="145" x2="100" y2="168" stroke="#f43f5e" stroke-width="3" stroke-dasharray="4,3"/>' },
      b: { head:[128,34], neck:[128,54], hip:[128,96], lElbow:[110,66], lHand:[102,80], rElbow:[146,66], rHand:[154,80], lKnee:[122,124], lFoot:[122,148], rKnee:[134,124], rFoot:[134,148], arrows:'<path d="M80 76 Q100 54 120 76" fill="none" stroke="#f59e0b" stroke-width="3" stroke-linecap="round"/><line x1="100" y1="145" x2="100" y2="168" stroke="#f43f5e" stroke-width="3" stroke-dasharray="4,3"/>' }
    },
    stand_scissor: {
      a: { head:[100,40], neck:[100,60], hip:[100,102], lElbow:[76,72], lHand:[62,62], rElbow:[124,78], rHand:[136,92], lKnee:[82,130], lFoot:[72,160], rKnee:[118,130], rFoot:[128,160], faceDir:'right' },
      b: { head:[100,34], neck:[100,54], hip:[100,96], lElbow:[124,72], lHand:[138,62], rElbow:[76,78], rHand:[64,92], lKnee:[118,126], lFoot:[128,154], rKnee:[82,126], rFoot:[72,154], faceDir:'right' }
    },
    stand_tandem: {
      a: { head:[100,42], neck:[100,62], hip:[100,104], lElbow:[70,66], lHand:[48,66], rElbow:[130,66], rHand:[152,66], lKnee:[92,132], lFoot:[86,160], rKnee:[108,132], rFoot:[114,160], arrows:'<line x1="40" y1="165" x2="160" y2="165" stroke="#f59e0b" stroke-width="4" stroke-linecap="round"/>' },
      b: { head:[104,42], neck:[104,62], hip:[104,104], lElbow:[74,62], lHand:[52,58], rElbow:[134,68], rHand:[156,70], lKnee:[96,132], lFoot:[94,160], rKnee:[118,128], rFoot:[124,156], arrows:'<line x1="40" y1="165" x2="160" y2="165" stroke="#f59e0b" stroke-width="4" stroke-linecap="round"/>' }
    },
    stand_clap_high: {
      a: { head:[100,44], neck:[100,64], hip:[100,106], lElbow:[72,72], lHand:[56,56], rElbow:[128,72], rHand:[144,56], lKnee:[92,134], lFoot:[92,160], rKnee:[108,134], rFoot:[108,160] },
      b: { head:[100,44], neck:[100,64], hip:[100,106], lElbow:[80,44], lHand:[96,20], rElbow:[120,44], rHand:[104,20], lKnee:[92,134], lFoot:[92,160], rKnee:[108,134], rFoot:[108,160], arrows:'<text x="90" y="16" font-size="16">👏</text>' }
    },
    stand_flap: {
      a: { head:[100,44], neck:[100,64], hip:[100,106], lElbow:[72,84], lHand:[52,96], rElbow:[128,84], rHand:[148,96], lKnee:[92,134], lFoot:[92,160], rKnee:[108,134], rFoot:[108,160] },
      b: { head:[100,42], neck:[100,62], hip:[100,104], lElbow:[72,48], lHand:[52,32], rElbow:[128,48], rHand:[148,32], lKnee:[92,134], lFoot:[92,160], rKnee:[108,134], rFoot:[108,160], arrows:'<text x="148" y="42" font-size="18">🦋</text>' }
    },
    stand_wiper: {
      a: { head:[96,44], neck:[98,64], hip:[100,106], lElbow:[78,42], lHand:[64,22], rElbow:[102,42], rHand:[86,20], lKnee:[90,134], lFoot:[88,160], rKnee:[110,134], rFoot:[112,160] },
      b: { head:[104,44], neck:[102,64], hip:[100,106], lElbow:[98,42], lHand:[114,20], rElbow:[122,42], rHand:[136,22], lKnee:[90,134], lFoot:[88,160], rKnee:[110,134], rFoot:[112,160], arrows:'<path d="M64 16 Q100 4 136 16" fill="none" stroke="#f59e0b" stroke-width="3" stroke-linecap="round"/>' }
    },
    stand_cross_knee: {
      a: { head:[100,42], neck:[100,62], hip:[100,104], lElbow:[86,86], lHand:[114,108], rElbow:[126,64], rHand:[140,50], lKnee:[92,134], lFoot:[92,160], rKnee:[118,110], rFoot:[118,136] },
      b: { head:[100,42], neck:[100,62], hip:[100,104], lElbow:[74,64], lHand:[60,50], rElbow:[114,86], rHand:[86,108], lKnee:[82,110], lFoot:[82,136], rKnee:[108,134], rFoot:[108,160] }
    },
    stand_cross_ankle: {
      a: { head:[106,74], neck:[104,90], hip:[98,108], lElbow:[94,122], lHand:[112,150], rElbow:[128,74], rHand:[146,56], lKnee:[86,134], lFoot:[80,160], rKnee:[112,134], rFoot:[118,160] },
      b: { head:[94,74], neck:[96,90], hip:[102,108], lElbow:[72,74], lHand:[54,56], rElbow:[106,122], rHand:[88,150], lKnee:[86,134], lFoot:[80,160], rKnee:[112,134], rFoot:[118,160] }
    },
    stand_punch: {
      a: { head:[100,44], neck:[100,64], hip:[100,106], lElbow:[84,78], lHand:[92,76], rElbow:[128,68], rHand:[156,64], lKnee:[90,134], lFoot:[86,160], rKnee:[110,134], rFoot:[114,160], faceDir:'right', arrows:'<text x="158" y="68" font-size="16">👊</text>' },
      b: { head:[100,44], neck:[100,64], hip:[100,106], lElbow:[128,68], lHand:[156,64], rElbow:[84,78], rHand:[92,76], lKnee:[90,134], lFoot:[86,160], rKnee:[110,134], rFoot:[114,160], faceDir:'right' }
    },
    stand_gorilla: {
      a: { head:[100,46], neck:[100,66], hip:[100,108], lElbow:[76,78], lHand:[92,80], rElbow:[124,78], rHand:[108,80], lKnee:[88,134], lFoot:[84,160], rKnee:[112,134], rFoot:[116,160] },
      b: { head:[100,38], neck:[100,58], hip:[100,100], lElbow:[72,42], lHand:[64,18], rElbow:[128,42], rHand:[136,18], lKnee:[90,130], lFoot:[86,154], rKnee:[110,130], rFoot:[114,154], arrows:'<text x="142" y="34" font-size="18">🦍</text>' }
    },

    // ==================== 跪姿類 ====================
    quadruped_hold: {
      a: { head:[144,98], neck:[128,108], hip:[78,108], lElbow:[126,134], lHand:[126,160], rElbow:[134,134], rHand:[134,160], lKnee:[76,158], lFoot:[50,158], rKnee:[84,158], rFoot:[58,158], faceDir:'right' },
      b: { head:[144,96], neck:[128,106], hip:[78,106], lElbow:[126,134], lHand:[126,160], rElbow:[134,134], rHand:[134,160], lKnee:[76,158], lFoot:[50,158], rKnee:[84,158], rFoot:[58,158], faceDir:'right', arrows:'<text x="154" y="84" font-size="16">🐶</text>' }
    },
    quadruped_tap: {
      a: { head:[144,98], neck:[128,108], hip:[78,108], lElbow:[126,134], lHand:[126,160], rElbow:[142,126], rHand:[150,144], lKnee:[76,158], lFoot:[50,158], rKnee:[84,158], rFoot:[58,158], faceDir:'right' },
      b: { head:[144,98], neck:[128,108], hip:[78,108], lElbow:[126,134], lHand:[126,160], rElbow:[136,136], rHand:[142,160], lKnee:[76,158], lFoot:[50,158], rKnee:[84,158], rFoot:[58,158], faceDir:'right', arrows:'<text x="142" y="156" font-size="14">💥</text>' }
    },
    quadruped_crawl: {
      a: { head:[144,98], neck:[128,108], hip:[78,108], lElbow:[118,134], lHand:[116,160], rElbow:[138,132], rHand:[146,158], lKnee:[84,158], lFoot:[58,158], rKnee:[68,158], rFoot:[44,158], faceDir:'right' },
      b: { head:[148,98], neck:[132,108], hip:[82,108], lElbow:[140,132], lHand:[148,158], rElbow:[122,134], rHand:[120,160], lKnee:[72,158], lFoot:[48,158], rKnee:[88,158], rFoot:[62,158], faceDir:'right' }
    },
    quadruped_wave: {
      a: { head:[140,96], neck:[124,106], hip:[74,106], lElbow:[122,134], lHand:[122,160], rElbow:[146,96], rHand:[168,86], lKnee:[72,158], lFoot:[46,158], rKnee:[80,158], rFoot:[54,158], faceDir:'right' },
      b: { head:[140,96], neck:[124,106], hip:[74,106], lElbow:[122,134], lHand:[122,160], rElbow:[146,88], rHand:[166,72], lKnee:[72,158], lFoot:[46,158], rKnee:[80,158], rFoot:[54,158], faceDir:'right', arrows:'<text x="166" y="66" font-size="16">👋</text>' }
    },
    quadruped_birddog: {
      a: { head:[136,96], neck:[120,106], hip:[76,106], lElbow:[118,134], lHand:[118,160], rElbow:[144,102], rHand:[170,98], lKnee:[76,158], lFoot:[52,158], rKnee:[48,104], rFoot:[22,102], faceDir:'right' },
      b: { head:[136,94], neck:[120,104], hip:[76,104], lElbow:[118,134], lHand:[118,160], rElbow:[146,98], rHand:[172,94], lKnee:[76,158], lFoot:[52,158], rKnee:[48,100], rFoot:[22,96], faceDir:'right', arrows:'<text x="86" y="84" font-size="16">✨</text>' }
    },
    kneel_hug: {
      a: { head:[100,64], neck:[100,82], hip:[100,124], lElbow:[80,98], lHand:[108,88], rElbow:[120,98], rHand:[92,88], lKnee:[92,158], lFoot:[72,158], rKnee:[108,158], rFoot:[128,158] },
      b: { head:[100,62], neck:[100,80], hip:[100,122], lElbow:[82,96], lHand:[110,86], rElbow:[118,96], rHand:[90,86], lKnee:[92,158], lFoot:[72,158], rKnee:[108,158], rFoot:[128,158], arrows:'<text x="132" y="76" font-size="18">🤗</text>' }
    },
    kneel_drum: {
      a: { head:[100,64], neck:[100,82], hip:[100,124], lElbow:[76,94], lHand:[84,114], rElbow:[124,94], rHand:[116,114], lKnee:[90,158], lFoot:[72,158], rKnee:[110,158], rFoot:[128,158] },
      b: { head:[100,64], neck:[100,82], hip:[100,124], lElbow:[74,104], lHand:[88,130], rElbow:[126,104], rHand:[112,130], lKnee:[90,158], lFoot:[72,158], rKnee:[110,158], rFoot:[128,158], arrows:'<text x="134" y="130" font-size="16">🥁</text>' }
    },
    kneel_airplane: {
      a: { head:[100,62], neck:[100,80], hip:[100,124], lElbow:[70,82], lHand:[44,82], rElbow:[130,82], rHand:[156,82], lKnee:[92,158], lFoot:[74,158], rKnee:[108,158], rFoot:[126,158] },
      b: { head:[100,60], neck:[100,78], hip:[100,122], lElbow:[70,74], lHand:[44,68], rElbow:[130,88], rHand:[156,94], lKnee:[92,158], lFoot:[74,158], rKnee:[108,158], rFoot:[126,158] }
    },
    kneel_twist: {
      a: { head:[92,64], neck:[96,82], hip:[100,124], lElbow:[74,84], lHand:[54,74], rElbow:[86,88], rHand:[66,76], lKnee:[92,158], lFoot:[74,158], rKnee:[112,140], rFoot:[122,160] },
      b: { head:[108,64], neck:[104,82], hip:[100,124], lElbow:[114,88], lHand:[134,76], rElbow:[126,84], rHand:[146,74], lKnee:[92,158], lFoot:[74,158], rKnee:[112,140], rFoot:[122,160] }
    },
    kneel_half_stand: {
      a: { head:[100,66], neck:[100,84], hip:[96,124], lElbow:[78,98], lHand:[76,116], rElbow:[120,98], rHand:[122,116], lKnee:[86,158], lFoot:[62,158], rKnee:[122,130], rFoot:[122,160], faceDir:'right' },
      b: { head:[100,42], neck:[100,62], hip:[100,104], lElbow:[78,76], lHand:[76,94], rElbow:[122,76], rHand:[124,94], lKnee:[92,132], lFoot:[92,160], rKnee:[110,132], rFoot:[110,160], faceDir:'right' }
    },
    kneel_childpose: {
      a: { head:[116,134], neck:[102,132], hip:[64,136], lElbow:[136,150], lHand:[166,158], rElbow:[134,156], rHand:[164,160], lKnee:[84,158], lFoot:[54,158], rKnee:[88,158], rFoot:[58,158], faceDir:'right' },
      b: { head:[118,136], neck:[104,134], hip:[62,138], lElbow:[140,152], lHand:[174,158], rElbow:[138,156], rHand:[172,160], lKnee:[84,158], lFoot:[54,158], rKnee:[88,158], rFoot:[58,158], faceDir:'right', arrows:'<text x="150" y="138" font-size="16">🐱</text>' }
    },
    kneel_pushup: {
      a: { head:[148,96], neck:[132,106], hip:[84,126], lElbow:[132,134], lHand:[134,160], rElbow:[140,134], rHand:[142,160], lKnee:[66,158], lFoot:[42,148], rKnee:[72,158], rFoot:[48,148], faceDir:'right' },
      b: { head:[152,116], neck:[136,124], hip:[86,134], lElbow:[122,144], lHand:[134,160], rElbow:[128,144], rHand:[142,160], lKnee:[66,158], lFoot:[42,148], rKnee:[72,158], rFoot:[48,148], faceDir:'right' }
    },

    // ==================== 俯臥類 ====================
    prone_cobra: {
      a: { head:[144,108], neck:[128,124], hip:[82,152], lElbow:[132,158], lHand:[152,158], rElbow:[138,158], rHand:[158,158], lKnee:[56,156], lFoot:[30,158], rKnee:[60,158], rFoot:[34,158], faceDir:'right' },
      b: { head:[146,102], neck:[130,118], hip:[82,152], lElbow:[132,158], lHand:[152,158], rElbow:[138,158], rHand:[158,158], lKnee:[56,156], lFoot:[30,158], rKnee:[60,158], rFoot:[34,158], faceDir:'right', arrows:'<text x="154" y="92" font-size="16">🦭</text>' }
    },
    prone_reach: {
      a: { head:[136,118], neck:[120,134], hip:[78,152], lElbow:[124,158], lHand:[142,158], rElbow:[148,148], rHand:[174,156], lKnee:[54,156], lFoot:[28,158], rKnee:[58,158], rFoot:[32,158], faceDir:'right' },
      b: { head:[136,118], neck:[120,134], hip:[78,152], lElbow:[146,148], lHand:[172,156], rElbow:[126,158], rHand:[144,158], lKnee:[54,156], lFoot:[28,158], rKnee:[58,158], rFoot:[32,158], faceDir:'right', arrows:'<text x="168" y="144" font-size="14">⭐</text>' }
    },
    prone_superman: {
      a: { head:[138,118], neck:[122,134], hip:[84,150], lElbow:[146,122], lHand:[172,114], rElbow:[144,132], rHand:[170,124], lKnee:[56,142], lFoot:[28,132], rKnee:[60,148], rFoot:[32,140], faceDir:'right' },
      b: { head:[140,112], neck:[124,128], hip:[84,150], lElbow:[148,114], lHand:[174,104], rElbow:[146,124], rHand:[172,116], lKnee:[56,136], lFoot:[26,122], rKnee:[60,142], rFoot:[30,132], faceDir:'right', arrows:'<text x="86" y="106" font-size="18">🦸</text>' }
    },
    prone_swim: {
      a: { head:[138,118], neck:[122,134], hip:[82,152], lElbow:[148,128], lHand:[172,126], rElbow:[146,136], rHand:[170,136], lKnee:[56,156], lFoot:[30,158], rKnee:[60,158], rFoot:[34,158], faceDir:'right' },
      b: { head:[138,116], neck:[122,132], hip:[82,152], lElbow:[118,116], lHand:[102,132], rElbow:[122,144], rHand:[108,154], lKnee:[56,156], lFoot:[30,158], rKnee:[60,158], rFoot:[34,158], faceDir:'right' }
    },
    prone_bear: {
      a: { head:[146,96], neck:[130,104], hip:[84,96], lElbow:[128,132], lHand:[126,160], rElbow:[140,132], rHand:[144,158], lKnee:[66,128], lFoot:[58,160], rKnee:[80,126], rFoot:[74,156], faceDir:'right' },
      b: { head:[150,96], neck:[134,104], hip:[88,96], lElbow:[142,132], lHand:[146,158], rElbow:[130,132], rHand:[128,160], lKnee:[82,126], lFoot:[76,156], rKnee:[68,128], rFoot:[60,160], faceDir:'right' }
    },
    prone_downdog: {
      a: { head:[124,116], neck:[116,102], hip:[94,70], lElbow:[134,132], lHand:[150,160], rElbow:[138,132], rHand:[154,160], lKnee:[70,116], lFoot:[48,160], rKnee:[74,116], rFoot:[54,160], faceDir:'down' },
      b: { head:[124,114], neck:[116,100], hip:[94,66], lElbow:[134,130], lHand:[150,160], rElbow:[138,130], rHand:[154,160], lKnee:[70,114], lFoot:[48,160], rKnee:[74,114], rFoot:[54,160], faceDir:'down', arrows:'<text x="86" y="54" font-size="16">⛺</text>' }
    },
    prone_downdog_leg: {
      a: { head:[124,116], neck:[116,102], hip:[94,70], lElbow:[134,132], lHand:[150,160], rElbow:[138,132], rHand:[154,160], lKnee:[72,116], lFoot:[52,160], rKnee:[66,54], rFoot:[38,38], faceDir:'down' },
      b: { head:[124,116], neck:[116,102], hip:[94,70], lElbow:[134,132], lHand:[150,160], rElbow:[138,132], rHand:[154,160], lKnee:[72,116], lFoot:[52,160], rKnee:[64,48], rFoot:[34,28], faceDir:'down' }
    },
    prone_plank: {
      a: { head:[154,106], neck:[138,114], hip:[88,128], lElbow:[138,138], lHand:[138,160], rElbow:[144,138], rHand:[144,160], lKnee:[62,142], lFoot:[36,158], rKnee:[66,144], rFoot:[40,158], faceDir:'right' },
      b: { head:[154,106], neck:[138,114], hip:[88,128], lElbow:[138,138], lHand:[138,160], rElbow:[130,132], rHand:[138,116], lKnee:[62,142], lFoot:[36,158], rKnee:[66,144], rFoot:[40,158], faceDir:'right' }
    },
    prone_climber: {
      a: { head:[154,106], neck:[138,114], hip:[88,126], lElbow:[138,138], lHand:[138,160], rElbow:[144,138], rHand:[144,160], lKnee:[62,142], lFoot:[36,158], rKnee:[112,136], rFoot:[96,156], faceDir:'right' },
      b: { head:[154,106], neck:[138,114], hip:[88,126], lElbow:[138,138], lHand:[138,160], rElbow:[144,138], rHand:[144,160], lKnee:[112,136], lFoot:[96,156], rKnee:[62,142], rFoot:[36,158], faceDir:'right' }
    },
    prone_burpee: {
      a: { head:[152,108], neck:[136,116], hip:[86,128], lElbow:[136,138], lHand:[136,160], rElbow:[142,138], rHand:[142,160], lKnee:[60,144], lFoot:[36,158], rKnee:[64,144], rFoot:[40,158], faceDir:'right' },
      b: { head:[100,26], neck:[100,44], hip:[100,84], lElbow:[76,30], lHand:[72,12], rElbow:[124,30], rHand:[128,12], lKnee:[92,110], lFoot:[92,132], rKnee:[108,110], rFoot:[108,132], arrows:'<text x="142" y="42" font-size="18">🚀</text>' }
    },

    // ==================== 仰臥類 ====================
    supine_tuck: {
      a: { head:[54,144], neck:[72,150], hip:[110,152], lElbow:[94,134], lHand:[112,118], rElbow:[96,138], rHand:[116,122], lKnee:[110,114], lFoot:[130,136], rKnee:[116,118], rFoot:[136,140], faceDir:'up' },
      b: { head:[58,136], neck:[74,146], hip:[110,152], lElbow:[96,130], lHand:[110,114], rElbow:[98,134], rHand:[114,118], lKnee:[108,110], lFoot:[128,132], rKnee:[114,114], rFoot:[134,136], faceDir:'up', arrows:'<text x="140" y="114" font-size="16">🦔</text>' }
    },
    supine_kick: {
      a: { head:[48,144], neck:[66,152], hip:[108,154], lElbow:[72,156], lHand:[94,158], rElbow:[74,158], rHand:[96,158], lKnee:[134,154], lFoot:[164,156], rKnee:[136,134], rFoot:[164,116], faceDir:'up' },
      b: { head:[48,144], neck:[66,152], hip:[108,154], lElbow:[72,156], lHand:[94,158], rElbow:[74,158], rHand:[96,158], lKnee:[136,134], lFoot:[164,116], rKnee:[134,154], rFoot:[164,156], faceDir:'up' }
    },
    supine_reach: {
      a: { head:[50,144], neck:[68,152], hip:[112,154], lElbow:[72,126], lHand:[76,100], rElbow:[80,144], rHand:[94,144], lKnee:[138,154], lFoot:[166,156], rKnee:[140,156], rFoot:[168,158], faceDir:'up', arrows:'<text x="68" y="92" font-size="16">⭐</text>' },
      b: { head:[50,144], neck:[68,152], hip:[112,154], lElbow:[80,144], lHand:[94,144], rElbow:[76,126], rHand:[80,100], lKnee:[138,154], lFoot:[166,156], rKnee:[140,156], rFoot:[168,158], faceDir:'up', arrows:'<text x="72" y="92" font-size="16">⭐</text>' }
    },
    supine_bridge: {
      a: { head:[48,146], neck:[66,152], hip:[110,122], lElbow:[82,156], lHand:[106,158], rElbow:[84,158], rHand:[108,158], lKnee:[138,120], lFoot:[146,160], rKnee:[144,122], rFoot:[152,160], faceDir:'up', arrows:'<text x="104" y="154" font-size="16">🚗</text>' },
      b: { head:[48,146], neck:[66,152], hip:[110,116], lElbow:[82,156], lHand:[106,158], rElbow:[84,158], rHand:[108,158], lKnee:[138,116], lFoot:[146,160], rKnee:[144,118], rFoot:[152,160], faceDir:'up', arrows:'<text x="104" y="154" font-size="16">🚗</text>' }
    },
    supine_bike: {
      a: { head:[48,144], neck:[66,152], hip:[108,154], lElbow:[74,156], lHand:[94,158], rElbow:[76,158], rHand:[96,158], lKnee:[116,122], lFoot:[138,128], rKnee:[138,136], rFoot:[166,130], faceDir:'up' },
      b: { head:[48,144], neck:[66,152], hip:[108,154], lElbow:[74,156], lHand:[94,158], rElbow:[76,158], rHand:[96,158], lKnee:[138,136], lFoot:[166,130], rKnee:[116,122], rFoot:[138,128], faceDir:'up', arrows:'<text x="148" y="108" font-size="16">🚲</text>' }
    },
    supine_crab: {
      a: { head:[52,96], neck:[66,110], hip:[114,110], lElbow:[64,134], lHand:[64,160], rElbow:[72,134], rHand:[72,160], lKnee:[142,116], lFoot:[142,160], rKnee:[150,116], rFoot:[150,160], faceDir:'left' },
      b: { head:[56,96], neck:[70,110], hip:[118,108], lElbow:[68,134], lHand:[68,160], rElbow:[76,134], rHand:[76,160], lKnee:[146,116], lFoot:[146,160], rKnee:[154,116], rFoot:[154,160], faceDir:'left', arrows:'<text x="90" y="92" font-size="16">🦀</text>' }
    },
    supine_roll: {
      a: { head:[52,144], neck:[70,150], hip:[114,152], lElbow:[78,136], lHand:[92,142], rElbow:[80,140], rHand:[94,146], lKnee:[140,152], lFoot:[168,154], rKnee:[142,154], rFoot:[170,156], faceDir:'up' },
      b: { head:[52,140], neck:[70,146], hip:[114,148], lElbow:[80,136], lHand:[92,140], rElbow:[82,142], rHand:[94,146], lKnee:[140,148], lFoot:[168,150], rKnee:[142,152], rFoot:[170,154], faceDir:'front', arrows:'<path d="M92 126 Q106 112 120 126" fill="none" stroke="#f59e0b" stroke-width="3" stroke-linecap="round"/>' }
    },
    supine_hollow: {
      a: { head:[54,126], neck:[72,140], hip:[108,152], lElbow:[94,132], lHand:[120,126], rElbow:[96,138], rHand:[122,132], lKnee:[136,142], lFoot:[166,130], rKnee:[138,146], rFoot:[168,136], faceDir:'right' },
      b: { head:[52,122], neck:[70,138], hip:[108,152], lElbow:[92,128], lHand:[118,120], rElbow:[94,134], rHand:[120,128], lKnee:[136,138], lFoot:[166,124], rKnee:[138,142], rFoot:[168,130], faceDir:'right', arrows:'<text x="98" y="114" font-size="16">🍌</text>' }
    },
    supine_deadbug: {
      a: { head:[50,144], neck:[68,152], hip:[112,154], lElbow:[68,126], lHand:[68,100], rElbow:[48,138], rHand:[28,132], lKnee:[112,122], lFoot:[134,122], rKnee:[142,146], rFoot:[170,144], faceDir:'up' },
      b: { head:[50,144], neck:[68,152], hip:[112,154], lElbow:[48,138], lHand:[28,132], rElbow:[68,126], rHand:[68,100], lKnee:[142,146], lFoot:[170,144], rKnee:[112,122], rFoot:[134,122], faceDir:'up' }
    },

    // ==================== 側臥類 ====================
    side_clam_arm: {
      a: { head:[54,144], neck:[72,148], hip:[114,150], lElbow:[76,158], lHand:[98,158], rElbow:[92,152], rHand:[112,156], lKnee:[140,146], lFoot:[166,154], rKnee:[142,152], rFoot:[168,158], faceDir:'front' },
      b: { head:[54,144], neck:[72,148], hip:[114,150], lElbow:[76,158], lHand:[98,158], rElbow:[74,120], rHand:[74,94], lKnee:[140,146], lFoot:[166,154], rKnee:[142,152], rFoot:[168,158], faceDir:'front', arrows:'<path d="M108 144 Q104 114 82 98" fill="none" stroke="#f59e0b" stroke-width="3" stroke-linecap="round"/>' }
    },
    side_leglift: {
      a: { head:[54,140], neck:[72,148], hip:[114,150], lElbow:[64,158], lHand:[84,158], rElbow:[92,154], rHand:[108,158], lKnee:[142,154], lFoot:[170,156], rKnee:[140,136], rFoot:[166,118], faceDir:'front' },
      b: { head:[54,140], neck:[72,148], hip:[114,150], lElbow:[64,158], lHand:[84,158], rElbow:[92,154], rHand:[108,158], lKnee:[142,154], lFoot:[170,156], rKnee:[138,128], rFoot:[162,102], faceDir:'front', arrows:'<text x="158" y="96" font-size="16">🧜</text>' }
    },
    side_plank: {
      a: { head:[56,102], neck:[70,114], hip:[114,132], lElbow:[66,144], lHand:[88,158], rElbow:[74,88], rHand:[74,64], lKnee:[142,146], lFoot:[168,158], rKnee:[144,142], rFoot:[170,154], faceDir:'front' },
      b: { head:[56,98], neck:[70,110], hip:[114,128], lElbow:[66,144], lHand:[88,158], rElbow:[74,84], rHand:[74,58], lKnee:[142,144], lFoot:[168,158], rKnee:[144,140], rFoot:[170,154], faceDir:'front', arrows:'<text x="86" y="72" font-size="16">⚡</text>' }
    },
    side_prop: {
      a: { head:[60,112], neck:[76,124], hip:[114,150], lElbow:[68,148], lHand:[88,158], rElbow:[92,138], rHand:[110,148], lKnee:[142,152], lFoot:[168,158], rKnee:[144,148], rFoot:[170,156], faceDir:'front' },
      b: { head:[60,110], neck:[76,122], hip:[114,150], lElbow:[68,148], lHand:[88,158], rElbow:[86,102], rHand:[92,78], lKnee:[142,152], lFoot:[168,158], rKnee:[144,148], rFoot:[170,156], faceDir:'front', arrows:'<text x="96" y="76" font-size="16">✌️</text>' }
    },

    // ==================== 坐姿類（新增） ====================
    sit_boat: {
      a: { head:[72,82], neck:[76,100], hip:[84,144], lElbow:[96,106], lHand:[122,102], rElbow:[102,110], rHand:[128,108], lKnee:[120,152], lFoot:[154,158], rKnee:[124,154], rFoot:[158,158], faceDir:'right' },
      b: { head:[72,80], neck:[76,98], hip:[84,144], lElbow:[86,74], lHand:[98,48], rElbow:[92,76], rHand:[104,52], lKnee:[120,152], lFoot:[154,158], rKnee:[124,154], rFoot:[158,158], faceDir:'right', arrows:'<text x="134" y="92" font-size="16">⛵</text>' }
    },
    sit_vboat: {
      a: { head:[64,88], neck:[74,106], hip:[94,146], lElbow:[100,114], lHand:[126,112], rElbow:[104,118], rHand:[130,116], lKnee:[126,128], lFoot:[154,112], rKnee:[130,132], rFoot:[158,118], faceDir:'right' },
      b: { head:[62,86], neck:[72,104], hip:[94,146], lElbow:[94,94], lHand:[118,74], rElbow:[98,98], rHand:[122,78], lKnee:[126,122], lFoot:[156,102], rKnee:[130,126], rFoot:[160,108], faceDir:'right', arrows:'<text x="132" y="74" font-size="16">🚤</text>' }
    },
    sit_reach: {
      a: { head:[76,84], neck:[80,102], hip:[86,146], lElbow:[102,108], lHand:[128,112], rElbow:[106,112], rHand:[132,116], lKnee:[122,152], lFoot:[156,158], rKnee:[126,154], rFoot:[160,158], faceDir:'right' },
      b: { head:[104,102], neck:[98,118], hip:[86,146], lElbow:[122,130], lHand:[152,148], rElbow:[126,134], rHand:[156,152], lKnee:[122,152], lFoot:[156,158], rKnee:[126,154], rFoot:[160,158], faceDir:'right' }
    },
    sit_stomp: {
      a: { head:[78,86], neck:[82,104], hip:[88,146], lElbow:[68,128], lHand:[62,154], rElbow:[74,130], rHand:[68,156], lKnee:[120,122], lFoot:[134,158], rKnee:[122,112], rFoot:[140,138], faceDir:'right' },
      b: { head:[78,86], neck:[82,104], hip:[88,146], lElbow:[68,128], lHand:[62,154], rElbow:[74,130], rHand:[68,156], lKnee:[122,112], lFoot:[140,138], rKnee:[120,122], rFoot:[134,158], faceDir:'right' }
    },
    sit_hug: {
      a: { head:[100,82], neck:[100,100], hip:[100,144], lElbow:[80,116], lHand:[108,106], rElbow:[120,116], rHand:[92,106], lKnee:[72,148], lFoot:[96,158], rKnee:[128,148], rFoot:[104,158] },
      b: { head:[100,80], neck:[100,98], hip:[100,144], lElbow:[82,114], lHand:[110,104], rElbow:[118,114], rHand:[90,104], lKnee:[72,148], lFoot:[96,158], rKnee:[128,148], rFoot:[104,158], arrows:'<text x="134" y="90" font-size="16">🤗</text>' }
    },
    sit_twist: {
      a: { head:[92,82], neck:[96,100], hip:[100,144], lElbow:[72,108], lHand:[54,122], rElbow:[86,112], rHand:[66,126], lKnee:[72,148], lFoot:[96,158], rKnee:[128,148], rFoot:[104,158] },
      b: { head:[108,82], neck:[104,100], hip:[100,144], lElbow:[114,112], lHand:[134,126], rElbow:[128,108], rHand:[146,122], lKnee:[72,148], lFoot:[96,158], rKnee:[128,148], rFoot:[104,158] }
    },
    sit_prop: {
      a: { head:[86,88], neck:[84,106], hip:[94,146], lElbow:[66,128], lHand:[54,158], rElbow:[72,130], rHand:[60,158], lKnee:[128,124], lFoot:[142,158], rKnee:[134,126], rFoot:[148,158], faceDir:'right' },
      b: { head:[86,82], neck:[84,100], hip:[94,132], lElbow:[66,126], lHand:[54,158], rElbow:[72,128], rHand:[60,158], lKnee:[128,120], lFoot:[142,158], rKnee:[134,122], rFoot:[148,158], faceDir:'right' }
    },

    // ==================== 敏捷與轉換類（新增） ====================
    agility_freeze: {
      a: { head:[100,42], neck:[100,62], hip:[100,104], lElbow:[74,56], lHand:[54,38], rElbow:[126,56], rHand:[146,38], lKnee:[88,132], lFoot:[82,160], rKnee:[112,132], rFoot:[118,160], arrows:'<text x="144" y="34" font-size="16">🛑</text>' },
      b: { head:[100,42], neck:[100,62], hip:[100,104], lElbow:[74,56], lHand:[54,38], rElbow:[126,56], rHand:[146,38], lKnee:[88,132], lFoot:[82,160], rKnee:[112,132], rFoot:[118,160], arrows:'<text x="142" y="32" font-size="18">⭐</text>' }
    },
    agility_ready: {
      a: { head:[106,58], neck:[102,76], hip:[94,116], lElbow:[76,94], lHand:[86,108], rElbow:[122,90], rHand:[138,84], lKnee:[84,138], lFoot:[76,160], rKnee:[118,136], rFoot:[124,160], faceDir:'right' },
      b: { head:[108,56], neck:[104,74], hip:[94,114], lElbow:[78,92], lHand:[88,104], rElbow:[124,88], rHand:[140,80], lKnee:[84,136], lFoot:[76,160], rKnee:[118,134], rFoot:[124,160], faceDir:'right', arrows:'<text x="142" y="72" font-size="16">⚡</text>' }
    },
    agility_turn: {
      a: { head:[100,42], neck:[100,62], hip:[100,104], lElbow:[74,74], lHand:[58,64], rElbow:[126,74], rHand:[142,84], lKnee:[92,132], lFoot:[90,160], rKnee:[108,132], rFoot:[110,160], faceDir:'right', arrows:'<path d="M64 26 Q100 8 136 26" fill="none" stroke="#f59e0b" stroke-width="3.5" stroke-linecap="round"/>' },
      b: { head:[100,32], neck:[100,52], hip:[100,94], lElbow:[74,64], lHand:[58,74], rElbow:[126,64], rHand:[142,54], lKnee:[92,124], lFoot:[90,148], rKnee:[108,124], rFoot:[110,148], faceDir:'left', arrows:'<text x="142" y="34" font-size="16">🔄</text>' }
    },
    agility_shuffle: {
      a: { head:[74,54], neck:[74,72], hip:[74,112], lElbow:[52,86], lHand:[44,74], rElbow:[96,86], rHand:[104,74], lKnee:[58,136], lFoot:[50,160], rKnee:[90,136], rFoot:[98,160] },
      b: { head:[126,54], neck:[126,72], hip:[126,112], lElbow:[104,86], lHand:[96,74], rElbow:[148,86], rHand:[156,74], lKnee:[110,136], lFoot:[102,160], rKnee:[142,136], rFoot:[150,160], arrows:'<path d="M78 44 L118 44" stroke="#f59e0b" stroke-width="3.5" stroke-linecap="round"/>' }
    },
    stand_star_hold: {
      a: { head:[100,42], neck:[100,62], hip:[100,104], lElbow:[70,50], lHand:[46,32], rElbow:[130,50], rHand:[154,32], lKnee:[80,132], lFoot:[64,160], rKnee:[120,132], rFoot:[136,160], arrows:'<text x="148" y="30" font-size="16">⭐</text>' },
      b: { head:[100,40], neck:[100,60], hip:[100,102], lElbow:[68,46], lHand:[42,26], rElbow:[132,46], rHand:[158,26], lKnee:[80,132], lFoot:[64,160], rKnee:[120,132], rFoot:[136,160], arrows:'<text x="148" y="26" font-size="18">✨</text>' }
    },
    stand_chair: {
      a: { head:[96,64], neck:[94,82], hip:[86,120], lElbow:[116,84], lHand:[144,82], rElbow:[118,88], rHand:[146,86], lKnee:[118,124], lFoot:[116,160], rKnee:[124,126], rFoot:[122,160], faceDir:'right' },
      b: { head:[96,66], neck:[94,84], hip:[86,124], lElbow:[116,86], lHand:[144,84], rElbow:[118,90], rHand:[146,88], lKnee:[118,126], lFoot:[116,160], rKnee:[124,128], rFoot:[122,160], faceDir:'right', arrows:'<text x="48" y="138" font-size="16">🪑</text>' }
    },
    trans_kneel_up: {
      a: { head:[100,90], neck:[100,108], hip:[100,142], lElbow:[80,122], lHand:[84,138], rElbow:[120,122], rHand:[116,138], lKnee:[92,158], lFoot:[72,158], rKnee:[108,158], rFoot:[128,158] },
      b: { head:[100,60], neck:[100,78], hip:[100,120], lElbow:[76,58], lHand:[68,34], rElbow:[124,58], rHand:[132,34], lKnee:[92,158], lFoot:[72,158], rKnee:[108,158], rFoot:[128,158], arrows:'<text x="138" y="42" font-size="16">🌱</text>' }
    },
    trans_sit_stand: {
      a: { head:[100,84], neck:[100,102], hip:[100,144], lElbow:[80,116], lHand:[108,108], rElbow:[120,116], rHand:[92,108], lKnee:[72,148], lFoot:[96,158], rKnee:[128,148], rFoot:[104,158] },
      b: { head:[100,42], neck:[100,62], hip:[100,104], lElbow:[78,54], lHand:[72,28], rElbow:[122,54], rHand:[128,28], lKnee:[92,132], lFoot:[92,160], rKnee:[108,132], rFoot:[108,160], arrows:'<path d="M54 134 L54 90 M48 98 L54 88 L60 98" fill="none" stroke="#f59e0b" stroke-width="3.5" stroke-linecap="round"/>' }
    },

    // ==================== 學校／中心器材動作（6 類器材專屬動畫） ====================
    eq_ball_roll: {
      a: { head:[66,86], neck:[70,104], hip:[76,144], lElbow:[94,120], lHand:[114,136], rElbow:[92,126], rHand:[112,142], lKnee:[102,150], lFoot:[124,156], rKnee:[96,154], rFoot:[116,158], faceDir:'right', arrows:'<circle cx="136" cy="142" r="15" fill="#fb923c" stroke="#c2410c" stroke-width="3"/><path d="M126 142 Q136 132 146 142" fill="none" stroke="#fff" stroke-width="2"/>' },
      b: { head:[72,88], neck:[78,104], hip:[76,144], lElbow:[106,122], lHand:[130,136], rElbow:[104,128], rHand:[128,142], lKnee:[102,150], lFoot:[124,156], rKnee:[96,154], rFoot:[116,158], faceDir:'right', arrows:'<circle cx="164" cy="142" r="15" fill="#fb923c" stroke="#c2410c" stroke-width="3"/><path d="M138 122 L162 122 M156 117 L164 122 L156 127" fill="none" stroke="#ea580c" stroke-width="3" stroke-linecap="round"/>' }
    },
    eq_ball_bounce: {
      a: { head:[92,42], neck:[92,62], hip:[92,104], lElbow:[74,80], lHand:[72,100], rElbow:[114,76], rHand:[130,90], lKnee:[86,134], lFoot:[86,160], rKnee:[100,134], rFoot:[100,160], faceDir:'right', arrows:'<circle cx="140" cy="108" r="14" fill="#fb923c" stroke="#c2410c" stroke-width="3"/>' },
      b: { head:[92,46], neck:[92,66], hip:[92,108], lElbow:[74,84], lHand:[72,102], rElbow:[116,86], rHand:[132,104], lKnee:[86,134], lFoot:[86,160], rKnee:[100,134], rFoot:[100,160], faceDir:'right', arrows:'<circle cx="140" cy="144" r="14" fill="#fb923c" stroke="#c2410c" stroke-width="3"/><path d="M162 112 L162 140 M157 134 L162 142 L167 134" fill="none" stroke="#ea580c" stroke-width="3" stroke-linecap="round"/>' }
    },
    eq_ball_overhead: {
      a: { head:[100,52], neck:[100,70], hip:[100,112], lElbow:[78,86], lHand:[88,82], rElbow:[122,86], rHand:[112,82], lKnee:[92,136], lFoot:[92,160], rKnee:[108,136], rFoot:[108,160], arrows:'<circle cx="100" cy="80" r="13" fill="#fb923c" stroke="#c2410c" stroke-width="3"/>' },
      b: { head:[100,52], neck:[100,70], hip:[100,112], lElbow:[80,46], lHand:[88,26], rElbow:[120,46], rHand:[112,26], lKnee:[92,136], lFoot:[92,160], rKnee:[108,136], rFoot:[108,160], arrows:'<circle cx="100" cy="22" r="14" fill="#fb923c" stroke="#c2410c" stroke-width="3"/><text x="134" y="34" font-size="16">✨</text>' }
    },
    eq_ball_kick: {
      a: { head:[86,44], neck:[86,64], hip:[86,106], lElbow:[66,76], lHand:[54,90], rElbow:[106,76], rHand:[116,90], lKnee:[82,134], lFoot:[82,160], rKnee:[74,132], rFoot:[62,150], faceDir:'right', arrows:'<circle cx="130" cy="144" r="14" fill="#fb923c" stroke="#c2410c" stroke-width="3"/>' },
      b: { head:[86,44], neck:[86,64], hip:[86,106], lElbow:[64,74], lHand:[52,84], rElbow:[106,74], rHand:[118,84], lKnee:[82,134], lFoot:[82,160], rKnee:[108,128], rFoot:[124,142], faceDir:'right', arrows:'<circle cx="162" cy="130" r="14" fill="#fb923c" stroke="#c2410c" stroke-width="3"/><path d="M132 136 L146 132" stroke="#f59e0b" stroke-width="3.5" stroke-dasharray="4,3"/>' }
    },
    eq_ball_feet: {
      a: { head:[48,144], neck:[68,148], hip:[112,150], lElbow:[76,158], lHand:[96,158], rElbow:[80,154], rHand:[102,156], lKnee:[134,134], lFoot:[150,126], rKnee:[136,138], rFoot:[152,130], faceDir:'up', arrows:'<circle cx="158" cy="120" r="13" fill="#fb923c" stroke="#c2410c" stroke-width="3"/>' },
      b: { head:[48,144], neck:[68,148], hip:[112,150], lElbow:[76,158], lHand:[96,158], rElbow:[80,154], rHand:[102,156], lKnee:[122,114], lFoot:[130,86], rKnee:[126,118], rFoot:[134,90], faceDir:'up', arrows:'<circle cx="132" cy="76" r="13" fill="#fb923c" stroke="#c2410c" stroke-width="3"/>' }
    },
    eq_beanbag_head: {
      a: { head:[100,48], neck:[100,66], hip:[100,108], lElbow:[74,68], lHand:[52,66], rElbow:[126,68], rHand:[148,66], lKnee:[94,134], lFoot:[94,160], rKnee:[106,134], rFoot:[106,160], arrows:'<rect x="86" y="24" width="28" height="11" rx="5" fill="#ef4444" stroke="#991b1b" stroke-width="2.5"/>' },
      b: { head:[100,46], neck:[100,64], hip:[100,106], lElbow:[72,62], lHand:[50,58], rElbow:[128,62], rHand:[150,58], lKnee:[94,134], lFoot:[94,160], rKnee:[122,120], rFoot:[114,138], arrows:'<rect x="86" y="22" width="28" height="11" rx="5" fill="#ef4444" stroke="#991b1b" stroke-width="2.5"/><text x="134" y="34" font-size="15">👑</text>' }
    },
    eq_beanbag_toss: {
      a: { head:[76,46], neck:[76,66], hip:[76,108], lElbow:[62,84], lHand:[58,100], rElbow:[92,88], rHand:[104,104], lKnee:[70,134], lFoot:[70,160], rKnee:[84,134], rFoot:[84,160], faceDir:'right', arrows:'<rect x="98" y="100" width="18" height="10" rx="4" fill="#ef4444" stroke="#991b1b" stroke-width="2"/><ellipse cx="158" cy="156" rx="22" ry="7" fill="none" stroke="#db2777" stroke-width="4"/>' },
      b: { head:[78,44], neck:[78,64], hip:[78,106], lElbow:[62,84], lHand:[58,100], rElbow:[100,66], rHand:[116,52], lKnee:[70,134], lFoot:[70,160], rKnee:[86,134], rFoot:[88,160], faceDir:'right', arrows:'<path d="M118 52 Q144 40 158 144" fill="none" stroke="#f59e0b" stroke-width="2.5" stroke-dasharray="4,4"/><rect x="138" y="68" width="18" height="10" rx="4" fill="#ef4444" stroke="#991b1b" stroke-width="2"/><ellipse cx="158" cy="156" rx="22" ry="7" fill="none" stroke="#db2777" stroke-width="4"/>' }
    },
    eq_hoop_step: {
      a: { head:[82,44], neck:[82,64], hip:[82,106], lElbow:[64,78], lHand:[54,90], rElbow:[100,78], rHand:[110,90], lKnee:[76,134], lFoot:[74,160], rKnee:[104,118], rFoot:[114,144], faceDir:'right', arrows:'<ellipse cx="122" cy="158" rx="34" ry="9" fill="none" stroke="#ec4899" stroke-width="5"/>' },
      b: { head:[118,44], neck:[118,64], hip:[118,106], lElbow:[100,78], lHand:[90,90], rElbow:[136,78], rHand:[146,90], lKnee:[112,134], lFoot:[112,160], rKnee:[124,134], rFoot:[124,160], arrows:'<ellipse cx="122" cy="158" rx="34" ry="9" fill="none" stroke="#ec4899" stroke-width="5"/>' }
    },
    eq_hoop_jump: {
      a: { head:[76,60], neck:[76,78], hip:[76,118], lElbow:[58,94], lHand:[52,110], rElbow:[94,94], rHand:[102,110], lKnee:[68,140], lFoot:[70,160], rKnee:[84,140], rFoot:[82,160], faceDir:'right', arrows:'<ellipse cx="134" cy="158" rx="32" ry="9" fill="none" stroke="#ec4899" stroke-width="5"/>' },
      b: { head:[122,28], neck:[122,46], hip:[122,86], lElbow:[100,38], lHand:[92,20], rElbow:[144,38], rHand:[152,20], lKnee:[114,112], lFoot:[116,134], rKnee:[130,112], rFoot:[128,134], arrows:'<ellipse cx="134" cy="158" rx="32" ry="9" fill="none" stroke="#ec4899" stroke-width="5"/><path d="M84 128 Q106 86 126 116" fill="none" stroke="#f59e0b" stroke-width="3" stroke-dasharray="4,3"/>' }
    },
    eq_hoop_oneleg: {
      a: { head:[100,42], neck:[100,62], hip:[100,104], lElbow:[74,64], lHand:[54,60], rElbow:[126,64], rHand:[146,60], lKnee:[96,134], lFoot:[96,158], rKnee:[122,120], rFoot:[114,138], arrows:'<ellipse cx="100" cy="158" rx="38" ry="9" fill="none" stroke="#ec4899" stroke-width="5"/>' },
      b: { head:[100,32], neck:[100,52], hip:[100,94], lElbow:[74,48], lHand:[58,34], rElbow:[126,48], rHand:[142,34], lKnee:[96,120], lFoot:[96,144], rKnee:[122,108], rFoot:[114,126], arrows:'<ellipse cx="100" cy="158" rx="38" ry="9" fill="none" stroke="#ec4899" stroke-width="5"/>' }
    },
    eq_cone_touch: {
      a: { head:[76,46], neck:[76,66], hip:[76,108], lElbow:[58,84], lHand:[54,102], rElbow:[94,82], rHand:[108,94], lKnee:[70,134], lFoot:[68,160], rKnee:[84,134], rFoot:[86,160], faceDir:'right', arrows:'<polygon points="146,126 132,160 160,160" fill="#f97316" stroke="#c2410c" stroke-width="2.5"/><line x1="138" y1="146" x2="154" y2="146" stroke="#fff" stroke-width="3"/>' },
      b: { head:[106,62], neck:[102,80], hip:[92,116], lElbow:[74,94], lHand:[66,110], rElbow:[120,104], rHand:[142,124], lKnee:[82,138], lFoot:[76,160], rKnee:[104,138], rFoot:[108,160], faceDir:'right', arrows:'<polygon points="146,126 132,160 160,160" fill="#f97316" stroke="#c2410c" stroke-width="2.5"/><line x1="138" y1="146" x2="154" y2="146" stroke="#fff" stroke-width="3"/>' }
    },
    eq_cone_weave: {
      a: { head:[72,44], neck:[74,64], hip:[78,104], lElbow:[56,74], lHand:[48,60], rElbow:[96,76], rHand:[108,88], lKnee:[66,130], lFoot:[56,154], rKnee:[94,120], rFoot:[96,144], faceDir:'right', arrows:'<polygon points="118,132 108,160 128,160" fill="#f97316" stroke="#c2410c" stroke-width="2"/><polygon points="164,132 154,160 174,160" fill="#f97316" stroke="#c2410c" stroke-width="2"/>' },
      b: { head:[138,44], neck:[138,64], hip:[136,104], lElbow:[118,76], lHand:[108,88], rElbow:[156,74], rHand:[166,60], lKnee:[122,122], lFoot:[118,146], rKnee:[148,132], rFoot:[154,156], faceDir:'right', arrows:'<polygon points="118,132 108,160 128,160" fill="#f97316" stroke="#c2410c" stroke-width="2"/><polygon points="164,132 154,160 174,160" fill="#f97316" stroke="#c2410c" stroke-width="2"/>' }
    },
    eq_line_walk: {
      a: { head:[86,42], neck:[86,62], hip:[86,104], lElbow:[62,64], lHand:[42,62], rElbow:[110,64], rHand:[130,62], lKnee:[78,132], lFoot:[72,158], rKnee:[96,132], rFoot:[102,158], faceDir:'right', arrows:'<line x1="22" y1="160" x2="178" y2="160" stroke="#f59e0b" stroke-width="6" stroke-linecap="round"/>' },
      b: { head:[114,42], neck:[114,62], hip:[114,104], lElbow:[90,64], lHand:[70,62], rElbow:[138,64], rHand:[158,62], lKnee:[106,132], lFoot:[102,158], rKnee:[124,132], rFoot:[130,158], faceDir:'right', arrows:'<line x1="22" y1="160" x2="178" y2="160" stroke="#f59e0b" stroke-width="6" stroke-linecap="round"/>' }
    },
    eq_line_hold: {
      a: { head:[100,40], neck:[100,60], hip:[100,102], lElbow:[72,62], lHand:[48,60], rElbow:[128,62], rHand:[152,60], lKnee:[92,132], lFoot:[88,158], rKnee:[108,132], rFoot:[112,158], arrows:'<line x1="24" y1="160" x2="176" y2="160" stroke="#f59e0b" stroke-width="6" stroke-linecap="round"/>' },
      b: { head:[100,32], neck:[100,52], hip:[100,94], lElbow:[72,56], lHand:[48,54], rElbow:[128,56], rHand:[152,54], lKnee:[94,126], lFoot:[92,156], rKnee:[106,126], rFoot:[108,156], arrows:'<line x1="24" y1="160" x2="176" y2="160" stroke="#f59e0b" stroke-width="6" stroke-linecap="round"/><text x="148" y="42" font-size="16">⭐</text>' }
    },
    eq_line_jump: {
      a: { head:[76,46], neck:[76,66], hip:[76,108], lElbow:[58,82], lHand:[52,98], rElbow:[94,82], rHand:[100,98], lKnee:[70,134], lFoot:[70,160], rKnee:[82,134], rFoot:[82,160], arrows:'<line x1="100" y1="146" x2="100" y2="166" stroke="#f59e0b" stroke-width="6" stroke-linecap="round"/>' },
      b: { head:[124,34], neck:[124,54], hip:[124,96], lElbow:[104,54], lHand:[96,38], rElbow:[144,54], rHand:[152,38], lKnee:[118,124], lFoot:[118,148], rKnee:[130,124], rFoot:[130,148], arrows:'<line x1="100" y1="146" x2="100" y2="166" stroke="#f59e0b" stroke-width="6" stroke-linecap="round"/><path d="M78 122 Q100 94 122 122" fill="none" stroke="#0284c7" stroke-width="3" stroke-dasharray="4,3"/>' }
    },
    eq_bench_tap: {
      a: { head:[82,42], neck:[82,62], hip:[82,104], lElbow:[64,76], lHand:[56,92], rElbow:[100,76], rHand:[108,92], lKnee:[76,134], lFoot:[76,160], rKnee:[104,116], rFoot:[118,134], faceDir:'right', arrows:'<rect x="114" y="136" width="52" height="24" rx="5" fill="#c084fc" stroke="#6b21a8" stroke-width="3"/>' },
      b: { head:[82,42], neck:[82,62], hip:[82,104], lElbow:[64,76], lHand:[56,92], rElbow:[100,76], rHand:[108,92], lKnee:[104,116], lFoot:[118,134], rKnee:[86,134], rFoot:[86,160], faceDir:'right', arrows:'<rect x="114" y="136" width="52" height="24" rx="5" fill="#c084fc" stroke="#6b21a8" stroke-width="3"/>' }
    },
    eq_bench_step: {
      a: { head:[78,44], neck:[78,64], hip:[78,106], lElbow:[60,78], lHand:[52,92], rElbow:[96,78], rHand:[104,92], lKnee:[74,134], lFoot:[74,160], rKnee:[104,118], rFoot:[124,134], faceDir:'right', arrows:'<rect x="112" y="136" width="56" height="24" rx="5" fill="#c084fc" stroke="#6b21a8" stroke-width="3"/>' },
      b: { head:[136,24], neck:[136,44], hip:[136,84], lElbow:[114,50], lHand:[104,36], rElbow:[158,50], rHand:[168,36], lKnee:[130,110], lFoot:[130,134], rKnee:[142,110], rFoot:[142,134], arrows:'<rect x="112" y="136" width="56" height="24" rx="5" fill="#c084fc" stroke="#6b21a8" stroke-width="3"/>' }
    },
    eq_bench_sitstand: {
      a: { head:[96,68], neck:[96,86], hip:[94,124], lElbow:[76,102], lHand:[90,108], rElbow:[114,102], rHand:[100,108], lKnee:[116,126], lFoot:[118,160], rKnee:[124,126], rFoot:[126,160], faceDir:'right', arrows:'<rect x="64" y="128" width="48" height="32" rx="5" fill="#c084fc" stroke="#6b21a8" stroke-width="3"/>' },
      b: { head:[116,38], neck:[116,58], hip:[116,100], lElbow:[96,48], lHand:[92,24], rElbow:[136,48], rHand:[140,24], lKnee:[112,130], lFoot:[114,160], rKnee:[122,130], rFoot:[124,160], arrows:'<rect x="64" y="128" width="48" height="32" rx="5" fill="#c084fc" stroke="#6b21a8" stroke-width="3"/>' }
    },
    eq_bench_plank: {
      a: { head:[136,84], neck:[122,94], hip:[80,114], lElbow:[128,116], lHand:[130,134], rElbow:[136,116], rHand:[138,134], lKnee:[56,136], lFoot:[36,158], rKnee:[60,138], rFoot:[40,158], faceDir:'right', arrows:'<rect x="122" y="136" width="48" height="24" rx="5" fill="#c084fc" stroke="#6b21a8" stroke-width="3"/>' },
      b: { head:[136,82], neck:[122,92], hip:[80,112], lElbow:[128,114], lHand:[130,134], rElbow:[140,104], rHand:[126,96], lKnee:[56,136], lFoot:[36,158], rKnee:[60,138], rFoot:[40,158], faceDir:'right', arrows:'<rect x="122" y="136" width="48" height="24" rx="5" fill="#c084fc" stroke="#6b21a8" stroke-width="3"/>' }
    }
  };

  // ==================== 多人合作雙人火柴人專屬場景（2 格動態） ====================
  function drawPartner(p, shirtColor) {
    return drawPose(p, { stroke: '#1e293b', armAccent: shirtColor, legAccent: '#f97316' })
      .replace(/stroke="#38bdf8"/g, `stroke="${shirtColor}"`);
  }

  const COOP_SCENES = {
    coop_highfive: {
      a: () =>
        drawPartner({ head:[62,64], neck:[62,82], hip:[62,120], lElbow:[46,96], lHand:[42,110], rElbow:[78,96], rHand:[88,104], lKnee:[54,140], lFoot:[54,160], rKnee:[70,140], rFoot:[70,160], faceDir:'right', headR:13 }, '#38bdf8') +
        drawPartner({ head:[138,64], neck:[138,82], hip:[138,120], lElbow:[122,96], lHand:[112,104], rElbow:[154,96], rHand:[158,110], lKnee:[130,140], lFoot:[130,160], rKnee:[146,140], rFoot:[146,160], faceDir:'left', headR:13 }, '#fb7185'),
      b: () =>
        drawPartner({ head:[64,34], neck:[64,52], hip:[64,92], lElbow:[46,54], lHand:[40,38], rElbow:[82,42], rHand:[98,28], lKnee:[56,118], lFoot:[56,140], rKnee:[72,118], rFoot:[72,140], faceDir:'right', headR:13 }, '#38bdf8') +
        drawPartner({ head:[136,34], neck:[136,52], hip:[136,92], lElbow:[118,42], lHand:[102,28], rElbow:[154,54], rHand:[160,38], lKnee:[128,118], lFoot:[128,140], rKnee:[144,118], rFoot:[144,140], faceDir:'left', headR:13 }, '#fb7185') +
        '<text x="90" y="24" font-size="18">✨</text>'
    },
    coop_rowboat: {
      a: () =>
        drawPartner({ head:[56,92], neck:[60,108], hip:[66,144], lElbow:[80,118], lHand:[98,118], rElbow:[82,122], rHand:[100,122], lKnee:[88,150], lFoot:[102,158], rKnee:[84,154], rFoot:[98,158], faceDir:'right', headR:13 }, '#38bdf8') +
        drawPartner({ head:[152,98], neck:[146,112], hip:[134,144], lElbow:[122,122], lHand:[102,122], rElbow:[120,118], rHand:[100,118], lKnee:[112,150], lFoot:[102,158], rKnee:[116,154], rFoot:[104,158], faceDir:'left', headR:13 }, '#fb7185'),
      b: () =>
        drawPartner({ head:[46,98], neck:[54,112], hip:[66,144], lElbow:[76,120], lHand:[98,120], rElbow:[78,124], rHand:[100,124], lKnee:[88,150], lFoot:[102,158], rKnee:[84,154], rFoot:[98,158], faceDir:'right', headR:13 }, '#38bdf8') +
        drawPartner({ head:[142,90], neck:[138,106], hip:[134,144], lElbow:[118,120], lHand:[100,120], rElbow:[120,124], rHand:[102,124], lKnee:[112,150], lFoot:[102,158], rKnee:[116,154], rFoot:[104,158], faceDir:'left', headR:13 }, '#fb7185') +
        '<text x="90" y="96" font-size="16">🚣</text>'
    },
    coop_circle_hold: {
      a: () =>
        drawPartner({ head:[62,48], neck:[62,66], hip:[62,108], lElbow:[46,78], lHand:[36,88], rElbow:[80,76], rHand:[100,76], lKnee:[56,134], lFoot:[56,160], rKnee:[68,134], rFoot:[68,160], headR:13 }, '#38bdf8') +
        drawPartner({ head:[138,48], neck:[138,66], hip:[138,108], lElbow:[120,76], lHand:[100,76], rElbow:[154,78], rHand:[164,88], lKnee:[132,134], lFoot:[132,160], rKnee:[144,134], rFoot:[144,160], headR:13 }, '#fb7185'),
      b: () =>
        drawPartner({ head:[62,38], neck:[62,56], hip:[62,98], lElbow:[44,48], lHand:[36,28], rElbow:[80,44], rHand:[100,32], lKnee:[56,128], lFoot:[56,156], rKnee:[68,128], rFoot:[68,156], headR:13 }, '#38bdf8') +
        drawPartner({ head:[138,38], neck:[138,56], hip:[138,98], lElbow:[120,44], lHand:[100,32], rElbow:[156,48], rHand:[164,28], lKnee:[132,128], lFoot:[132,156], rKnee:[144,128], rFoot:[144,156], headR:13 }, '#fb7185') +
        '<text x="90" y="24" font-size="16">💛</text>'
    },
    coop_mirror_balance: {
      a: () =>
        drawPartner({ head:[64,46], neck:[64,64], hip:[64,106], lElbow:[44,68], lHand:[26,64], rElbow:[82,72], rHand:[100,74], lKnee:[60,134], lFoot:[60,160], rKnee:[46,122], rFoot:[52,140], headR:13 }, '#38bdf8') +
        drawPartner({ head:[136,46], neck:[136,64], hip:[136,106], lElbow:[118,72], lHand:[100,74], rElbow:[156,68], rHand:[174,64], lKnee:[140,134], lFoot:[140,160], rKnee:[154,122], rFoot:[148,140], headR:13 }, '#fb7185'),
      b: () =>
        drawPartner({ head:[62,44], neck:[62,62], hip:[64,104], lElbow:[42,60], lHand:[24,54], rElbow:[82,70], rHand:[100,72], lKnee:[60,134], lFoot:[60,160], rKnee:[42,116], rFoot:[48,136], headR:13 }, '#38bdf8') +
        drawPartner({ head:[138,44], neck:[138,62], hip:[136,104], lElbow:[118,70], lHand:[100,72], rElbow:[158,60], rHand:[176,54], lKnee:[140,134], lFoot:[140,160], rKnee:[158,116], rFoot:[152,136], headR:13 }, '#fb7185') +
        '<text x="91" y="42" font-size="16">⭐</text>'
    },
    coop_superman: {
      a: () =>
        drawPartner({ head:[44,98], neck:[58,104], hip:[90,114], lElbow:[32,102], lHand:[20,96], rElbow:[36,108], rHand:[24,104], lKnee:[108,116], lFoot:[122,112], rKnee:[106,120], rFoot:[120,118], faceDir:'left', headR:11 }, '#38bdf8') +
        drawPartner({ head:[156,126], neck:[142,132], hip:[110,142], lElbow:[168,130], lHand:[180,124], rElbow:[164,136], rHand:[176,132], lKnee:[92,144], lFoot:[78,140], rKnee:[94,148], rFoot:[80,146], faceDir:'right', headR:11 }, '#fb7185'),
      b: () =>
        drawPartner({ head:[44,90], neck:[58,98], hip:[90,114], lElbow:[30,86], lHand:[18,78], rElbow:[34,92], rHand:[22,86], lKnee:[108,108], lFoot:[122,100], rKnee:[106,112], rFoot:[120,106], faceDir:'left', headR:11 }, '#38bdf8') +
        drawPartner({ head:[156,118], neck:[142,126], hip:[110,142], lElbow:[170,114], lHand:[182,106], rElbow:[166,120], rHand:[178,114], lKnee:[92,136], lFoot:[78,128], rKnee:[94,140], rFoot:[80,134], faceDir:'right', headR:11 }, '#fb7185') +
        '<text x="90" y="68" font-size="18">🦸</text>'
    },
    coop_back_stand: {
      a: () =>
        drawPartner({ head:[84,90], neck:[86,106], hip:[88,144], lElbow:[96,118], lHand:[100,126], rElbow:[74,122], rHand:[68,136], lKnee:[68,146], lFoot:[58,160], rKnee:[72,150], rFoot:[62,160], faceDir:'left', headR:13 }, '#38bdf8') +
        drawPartner({ head:[116,90], neck:[114,106], hip:[112,144], lElbow:[104,118], lHand:[100,126], rElbow:[126,122], rHand:[132,136], lKnee:[132,146], lFoot:[142,160], rKnee:[128,150], rFoot:[138,160], faceDir:'right', headR:13 }, '#fb7185'),
      b: () =>
        drawPartner({ head:[84,46], neck:[86,64], hip:[88,106], lElbow:[96,80], lHand:[100,90], rElbow:[72,82], rHand:[66,98], lKnee:[82,134], lFoot:[80,160], rKnee:[88,134], rFoot:[86,160], faceDir:'left', headR:13 }, '#38bdf8') +
        drawPartner({ head:[116,46], neck:[114,64], hip:[112,106], lElbow:[104,80], lHand:[100,90], rElbow:[128,82], rHand:[134,98], lKnee:[118,134], lFoot:[120,160], rKnee:[112,134], rFoot:[114,160], faceDir:'right', headR:13 }, '#fb7185')
    },
    coop_plank_clap: {
      a: () =>
        drawPartner({ head:[82,100], neck:[70,108], hip:[42,126], lElbow:[74,132], lHand:[76,158], rElbow:[78,132], rHand:[80,158], lKnee:[30,142], lFoot:[20,158], rKnee:[34,144], rFoot:[24,158], faceDir:'right', headR:11 }, '#38bdf8') +
        drawPartner({ head:[118,100], neck:[130,108], hip:[158,126], lElbow:[126,132], lHand:[124,158], rElbow:[122,132], rHand:[120,158], lKnee:[170,142], lFoot:[180,158], rKnee:[166,144], rFoot:[176,158], faceDir:'left', headR:11 }, '#fb7185'),
      b: () =>
        drawPartner({ head:[82,98], neck:[70,106], hip:[42,124], lElbow:[74,132], lHand:[76,158], rElbow:[88,118], rHand:[100,114], lKnee:[30,142], lFoot:[20,158], rKnee:[34,144], rFoot:[24,158], faceDir:'right', headR:11 }, '#38bdf8') +
        drawPartner({ head:[118,98], neck:[130,106], hip:[158,124], lElbow:[126,132], lHand:[124,158], rElbow:[112,118], rHand:[100,114], lKnee:[170,142], lFoot:[180,158], rKnee:[166,144], rFoot:[176,158], faceDir:'left', headR:11 }, '#fb7185') +
        '<text x="90" y="90" font-size="16">👏</text>'
    },
    coop_tunnel: {
      a: () =>
        drawPartner({ head:[136,102], neck:[124,96], hip:[84,90], lElbow:[128,126], lHand:[130,158], rElbow:[136,126], rHand:[138,158], lKnee:[68,124], lFoot:[54,158], rKnee:[72,124], rFoot:[60,158], faceDir:'right', headR:12 }, '#fb7185') +
        drawPartner({ head:[44,132], neck:[34,138], hip:[18,144], lElbow:[40,150], lHand:[44,158], rElbow:[36,152], rHand:[40,158], lKnee:[22,154], lFoot:[12,158], rKnee:[20,156], rFoot:[10,158], faceDir:'right', headR:10 }, '#38bdf8'),
      b: () =>
        drawPartner({ head:[136,102], neck:[124,96], hip:[84,90], lElbow:[128,126], lHand:[130,158], rElbow:[136,126], rHand:[138,158], lKnee:[68,124], lFoot:[54,158], rKnee:[72,124], rFoot:[60,158], faceDir:'right', headR:12 }, '#fb7185') +
        drawPartner({ head:[108,132], neck:[96,138], hip:[78,144], lElbow:[104,150], lHand:[108,158], rElbow:[100,152], rHand:[104,158], lKnee:[82,154], lFoot:[72,158], rKnee:[80,156], rFoot:[70,158], faceDir:'right', headR:10 }, '#38bdf8')
    },
    coop_ball_pass: {
      a: () =>
        drawPartner({ head:[50,52], neck:[50,70], hip:[50,110], lElbow:[64,84], lHand:[78,86], rElbow:[62,90], rHand:[76,92], lKnee:[44,134], lFoot:[44,160], rKnee:[56,134], rFoot:[56,160], faceDir:'right', headR:13 }, '#38bdf8') +
        drawPartner({ head:[150,52], neck:[150,70], hip:[150,110], lElbow:[136,84], lHand:[122,86], rElbow:[138,90], rHand:[124,92], lKnee:[144,134], lFoot:[144,160], rKnee:[156,134], rFoot:[156,160], faceDir:'left', headR:13 }, '#fb7185') +
        '<circle cx="88" cy="88" r="12" fill="#fb923c" stroke="#c2410c" stroke-width="2.5"/>',
      b: () =>
        drawPartner({ head:[50,52], neck:[50,70], hip:[50,110], lElbow:[66,82], lHand:[82,80], rElbow:[64,88], rHand:[80,86], lKnee:[44,134], lFoot:[44,160], rKnee:[56,134], rFoot:[56,160], faceDir:'right', headR:13 }, '#38bdf8') +
        drawPartner({ head:[150,52], neck:[150,70], hip:[150,110], lElbow:[134,82], lHand:[118,80], rElbow:[136,88], rHand:[120,86], lKnee:[144,134], lFoot:[144,160], rKnee:[156,134], rFoot:[156,160], faceDir:'left', headR:13 }, '#fb7185') +
        '<circle cx="114" cy="86" r="12" fill="#fb923c" stroke="#c2410c" stroke-width="2.5"/><path d="M88 70 Q100 60 112 70" fill="none" stroke="#f59e0b" stroke-width="2.5"/>'
    }
  };

  function getStickFigureSvg(poseKey, compact) {
    const cls = compact ? 'stick-svg stick-compact' : 'stick-svg';
    if (COOP_SCENES[poseKey]) {
      const sc = COOP_SCENES[poseKey];
      return `
        <svg viewBox="0 0 200 180" class="${cls}" role="img" aria-label="多人合作動作示範">
          <rect x="10" y="158" width="180" height="14" rx="7" fill="#fde68a" opacity="0.85"/>
          <line x1="16" y1="164" x2="184" y2="164" stroke="#f59e0b" stroke-width="2" stroke-dasharray="6,6" opacity="0.7"/>
          <g class="stick-frame-a">${sc.a()}</g>
          <g class="stick-frame-b">${sc.b()}</g>
        </svg>
      `;
    }
    const def = POSES[poseKey] || POSES.stand_tree;
    return `
      <svg viewBox="0 0 200 180" class="${cls}" role="img" aria-label="可愛火柴人動作示範">
        <!-- 柔軟地墊背景 -->
        <rect x="10" y="158" width="180" height="14" rx="7" fill="#bae6fd" opacity="0.8"/>
        <line x1="16" y1="164" x2="184" y2="164" stroke="#38bdf8" stroke-width="2" stroke-dasharray="6,6" opacity="0.7"/>
        <g class="stick-frame-a">${drawPose(def.a)}</g>
        <g class="stick-frame-b">${drawPose(def.b)}</g>
      </svg>
    `;
  }

  // 統一渲染介面（三層自動接軌）：診所自訂上傳照（IndexedDB）→ 標準化兒科PT插畫（男/女）→ 可愛火柴人 2 格動態
  function renderExerciseVisual(exercise, opts) {
    const compact = opts && opts.compact;
    const forceStick = opts && opts.forceStick;
    const gender = (opts && opts.gender) || (typeof window !== 'undefined' && window.PLAKORO_DEMO_GENDER) || 'boy';
    const customPhoto = !forceStick && window.PLAKORO_STORAGE ? window.PLAKORO_STORAGE.getPhotoSync(exercise.id) : null;
    if (customPhoto) {
      return `
        <div class="custom-photo-wrap ${compact ? 'compact' : ''}">
          <img src="${customPhoto}" alt="${exercise.name}" class="custom-photo-img"/>
          <span class="photo-tag">📷 診所示範照</span>
        </div>
      `;
    }
    const art = !forceStick && window.PLAKORO_DATA && window.PLAKORO_DATA.getExerciseArt
      ? window.PLAKORO_DATA.getExerciseArt(exercise.id, gender)
      : null;
    if (art && art.url) {
      const wideCls = art.layout === 'wide' ? 'is-wide' : '';
      const badgeLabel = art.gender === 'coop'
        ? '🤝 雙人合作示範'
        : (art.gender === 'girl' ? '👧 女孩示範' : '👦 男孩示範');
      return `
        <div class="exercise-art-wrap ${compact ? 'compact' : ''} ${wideCls}">
          <img src="${art.url}" alt="${exercise.name}" class="exercise-art-img" loading="lazy"/>
          <span class="photo-tag art-badge">${badgeLabel}</span>
        </div>
      `;
    }
    return getStickFigureSvg(exercise.poseKey, compact);
  }

  return {
    getStickFigureSvg,
    renderExerciseVisual
  };
})();
