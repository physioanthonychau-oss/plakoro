// 兒科大肌肉擴充運動資料庫：學校與中心常見器材動作（48 項）＋ 多人合作大肌肉動作（16 項）
// 與原始 120 項無道具動作完全相容，開局可依現場器材自由勾選啟用
window.PLAKORO_DATA = window.PLAKORO_DATA || {};

window.PLAKORO_DATA.EQUIPMENT = {
  ball:    { id: 'ball',    label: '軟球／皮球',     short: '軟球',   icon: '⚽', color: '#ea580c', bg: '#ffedd5' },
  beanbag: { id: 'beanbag', label: '豆袋',           short: '豆袋',   icon: '🫘', color: '#b45309', bg: '#fef3c7' },
  hoop:    { id: 'hoop',    label: '呼拉圈',         short: '呼拉圈', icon: '⭕', color: '#db2777', bg: '#fce7f3' },
  cone:    { id: 'cone',    label: '雪糕筒／標誌盤', short: '雪糕筒', icon: '🚧', color: '#d97706', bg: '#fef9c3' },
  line:    { id: 'line',    label: '平衡線／膠帶線', short: '平衡線', icon: '📏', color: '#0284c7', bg: '#e0f2fe' },
  bench:   { id: 'bench',   label: '矮凳／踏板',     short: '矮凳',   icon: '🪑', color: '#7c3aed', bg: '#f3e8ff' }
};

// ============================================================================
// 學校及治療中心常見器材大肌肉動作（48 項：L1–L4 各 12 項，每級強度 1/2/3 各 4 項）
// ============================================================================
window.PLAKORO_DATA.EQUIPMENT_EXERCISES = [
  // -------------------- L1 輕（2–3 歲・12 項） --------------------
  { id: 'EQ1-01', difficulty: 'L1', intensity: 1, domain: 'upper',     posture: '坐姿', type: 'repeat',  equipment: 'ball',    name: '雙手滾大球（坐姿前推接回）', baseNum: 5, bonusNum: 8, unit: '次', baseText: '推接 5 次', bonusText: '雙手用力穩穩滾出接住 8 次', cue: '兩隻手一起把球往前滾出去，再接回來！', poseKey: 'eq_ball_roll' },
  { id: 'EQ1-02', difficulty: 'L1', intensity: 1, domain: 'balance',   posture: '站姿', type: 'posture', equipment: 'beanbag', name: '頭頂小豆袋站好（靜態平衡）', baseNum: 4, bonusNum: 7, unit: '秒', baseText: '維持 4 秒', bonusText: '雙手打開不讓豆袋掉下來維持 7 秒', cue: '把豆袋放在頭頂上，像國王戴皇冠站好！', poseKey: 'eq_beanbag_head' },
  { id: 'EQ1-03', difficulty: 'L1', intensity: 1, domain: 'lower',     posture: '站姿', type: 'repeat',  equipment: 'hoop',    name: '呼拉圈踏進踏出（雙腳輪流跨）', baseNum: 6, bonusNum: 10, unit: '次', baseText: '進出 6 次', bonusText: '連續流暢進出 10 次不踩到圈圈', cue: '抬起腳跨進呼拉圈的家，再跨出來！', poseKey: 'eq_hoop_step' },
  { id: 'EQ1-04', difficulty: 'L1', intensity: 1, domain: 'agility',   posture: '站姿', type: 'repeat',  equipment: 'cone',    name: '摸摸雪糕筒折返走（短距來回）', baseNum: 4, bonusNum: 6, unit: '趟', baseText: '來回 4 趟', bonusText: '快步走摸到雪糕筒頂端來回 6 趟', cue: '走過去拍拍雪糕筒的頭，再走回來！', poseKey: 'eq_cone_touch' },
  { id: 'EQ1-05', difficulty: 'L1', intensity: 2, domain: 'upper',     posture: '站姿', type: 'repeat',  equipment: 'beanbag', name: '雙手拋豆袋進圈（近距投擲）', baseNum: 4, bonusNum: 7, unit: '次', baseText: '投 4 次', bonusText: '退後一小步準準投進 7 次', cue: '眼睛看著目標，用力把豆袋丟進去！', poseKey: 'eq_beanbag_toss' },
  { id: 'EQ1-06', difficulty: 'L1', intensity: 2, domain: 'balance',   posture: '站姿', type: 'repeat',  equipment: 'line',    name: '走直線小火車（踩膠帶線前進）', baseNum: 6, bonusNum: 10, unit: '步', baseText: '走 6 步', bonusText: '雙手平舉走直直 10 步不踩歪', cue: '兩隻腳踩在彩色線上，像小火車開直線！', poseKey: 'eq_line_walk' },
  { id: 'EQ1-07', difficulty: 'L1', intensity: 2, domain: 'lower',     posture: '站姿', type: 'repeat',  equipment: 'bench',   name: '小矮凳踏上去（輪流踩踏板）', baseNum: 6, bonusNum: 10, unit: '下', baseText: '左右共 6 下', bonusText: '身體站直輪流輕踩 10 下不扶物', cue: '左腳踩矮凳、右腳踩矮凳，咚咚咚！', poseKey: 'eq_bench_tap' },
  { id: 'EQ1-08', difficulty: 'L1', intensity: 2, domain: 'bilateral', posture: '跪姿', type: 'posture', equipment: 'ball',    name: '高跪抱球舉高高（核心穩定）', baseNum: 4, bonusNum: 7, unit: '秒', baseText: '維持 4 秒', bonusText: '雙手抱球舉過頭屁股不坐下維持 7 秒', cue: '跪好把球高高舉過頭，變成小小大力士！', poseKey: 'eq_ball_overhead' },
  { id: 'EQ1-09', difficulty: 'L1', intensity: 3, domain: 'lower',     posture: '站姿', type: 'repeat',  equipment: 'hoop',    name: '小青蛙跳進呼拉圈（雙腳跳入）', baseNum: 4, bonusNum: 6, unit: '次', baseText: '跳 4 次', bonusText: '連續往前跳進兩個呼拉圈共 6 次', cue: '雙腳一起用力跳進呼拉圈荷葉裡！', poseKey: 'eq_hoop_jump' },
  { id: 'EQ1-10', difficulty: 'L1', intensity: 3, domain: 'lower',     posture: '站姿', type: 'repeat',  equipment: 'ball',    name: '踢踢大皮球（原地抬腳踢靜止球）', baseNum: 4, bonusNum: 7, unit: '次', baseText: '踢 4 次', bonusText: '左右腳交替向前踢出共 7 次', cue: '腳往後拉一下，把球用力往前踢出去！', poseKey: 'eq_ball_kick' },
  { id: 'EQ1-11', difficulty: 'L1', intensity: 3, domain: 'agility',   posture: '轉換', type: 'repeat',  equipment: 'bench',   name: '矮凳坐下站起來（下肢起立）', baseNum: 4, bonusNum: 7, unit: '次', baseText: '起立 4 次', bonusText: '雙手抱胸不扶膝蓋起立 7 次', cue: '屁股輕輕碰矮凳，再馬上站起來舉高！', poseKey: 'eq_bench_sitstand' },
  { id: 'EQ1-12', difficulty: 'L1', intensity: 3, domain: 'balance',   posture: '站姿', type: 'posture', equipment: 'line',    name: '線上定格小飛機（雙腳踩線張手）', baseNum: 4, bonusNum: 7, unit: '秒', baseText: '維持 4 秒', bonusText: '前後腳踩在線上張開手臂維持 7 秒', cue: '兩隻腳踩好在線上，雙手打開定格！', poseKey: 'eq_line_hold' },

  // -------------------- L2 中（3–4 歲・12 項） --------------------
  { id: 'EQ2-01', difficulty: 'L2', intensity: 1, domain: 'upper',     posture: '站姿', type: 'repeat',  equipment: 'ball',    name: '雙手拍接彈地球（拍一下接住）', baseNum: 5, bonusNum: 8, unit: '次', baseText: '拍接 5 次', bonusText: '連續穩定拍地再雙手接住 8 次', cue: '把球往下拍彈起來，雙手馬上抱住球！', poseKey: 'eq_ball_bounce' },
  { id: 'EQ2-02', difficulty: 'L2', intensity: 1, domain: 'balance',   posture: '站姿', type: 'posture', equipment: 'beanbag', name: '豆袋放肩上平衡（頭不歪站穩）', baseNum: 5, bonusNum: 8, unit: '秒', baseText: '維持 5 秒', bonusText: '把豆袋放頭頂並原地踏步 6 步不掉', cue: '豆袋穩穩停在肩膀上，身體站直不歪斜！', poseKey: 'eq_beanbag_head' },
  { id: 'EQ2-03', difficulty: 'L2', intensity: 1, domain: 'bilateral', posture: '跪姿', type: 'repeat',  equipment: 'cone',    name: '高跪左右碰雪糕筒（跨中線）', baseNum: 6, bonusNum: 10, unit: '下', baseText: '左右共 6 下', bonusText: '用對側手跨過去拍雪糕筒共 10 下', cue: '跪好不坐下，手伸長輪流拍左右雪糕筒！', poseKey: 'eq_cone_touch' },
  { id: 'EQ2-04', difficulty: 'L2', intensity: 1, domain: 'balance',   posture: '站姿', type: 'posture', equipment: 'bench',   name: '單腳踩矮凳定格（單腳重心移轉）', baseNum: 4, bonusNum: 7, unit: '秒', baseText: '左右各 4 秒', bonusText: '雙手叉腰踩在矮凳上穩穩維持 7 秒', cue: '一隻腳輕輕踩上矮凳，身體挺直不能搖！', poseKey: 'eq_bench_tap' },
  { id: 'EQ2-05', difficulty: 'L2', intensity: 2, domain: 'lower',     posture: '站姿', type: 'repeat',  equipment: 'hoop',    name: '呼拉圈連環蛙跳（連續雙腳跳）', baseNum: 5, bonusNum: 8, unit: '跳', baseText: '連跳 5 下', bonusText: '雙腳併攏跳進跳出連續 8 下不停頓', cue: '像小青蛙一樣，一圈接一圈跳過去！', poseKey: 'eq_hoop_jump' },
  { id: 'EQ2-06', difficulty: 'L2', intensity: 2, domain: 'balance',   posture: '站姿', type: 'repeat',  equipment: 'line',    name: '腳跟接腳尖走平衡線', baseNum: 6, bonusNum: 10, unit: '步', baseText: '走 6 步', bonusText: '腳尖貼腳跟穩穩走完 10 步不掉落', cue: '前面腳跟貼後面腳尖，走鋼索過河囉！', poseKey: 'eq_line_walk' },
  { id: 'EQ2-07', difficulty: 'L2', intensity: 2, domain: 'upper',     posture: '站姿', type: 'repeat',  equipment: 'beanbag', name: '單手低拋豆袋進呼拉圈', baseNum: 5, bonusNum: 8, unit: '次', baseText: '投 5 次', bonusText: '左右手輪流投擲並命中目標 8 次', cue: '手往下擺再往前拋，把豆袋送進圈圈！', poseKey: 'eq_beanbag_toss' },
  { id: 'EQ2-08', difficulty: 'L2', intensity: 2, domain: 'agility',   posture: '站姿', type: 'repeat',  equipment: 'cone',    name: '雪糕筒 S 型小蛇繞行', baseNum: 4, bonusNum: 6, unit: '趟', baseText: '繞行 4 趟', bonusText: '小跑步繞過全部雪糕筒來回 6 趟不撞倒', cue: '像小蛇彎來彎去，小心不要撞倒雪糕筒！', poseKey: 'eq_cone_weave' },
  { id: 'EQ2-09', difficulty: 'L2', intensity: 3, domain: 'lower',     posture: '站姿', type: 'repeat',  equipment: 'bench',   name: '登階上下小矮凳（交替上下）', baseNum: 6, bonusNum: 10, unit: '次', baseText: '上下 6 次', bonusText: '左右腳輪流先踩上去流暢上下 10 次', cue: '雙腳踩上小山丘站直，再慢慢走下來！', poseKey: 'eq_bench_step' },
  { id: 'EQ2-10', difficulty: 'L2', intensity: 3, domain: 'bilateral', posture: '仰臥', type: 'posture', equipment: 'ball',    name: '仰臥雙腳夾球舉高（核心控制）', baseNum: 4, bonusNum: 7, unit: '秒', baseText: '維持 4 秒', bonusText: '雙腳夾緊皮球舉高不掉落維持 7 秒', cue: '躺好用兩隻腳把球夾緊舉起來，不讓球掉！', poseKey: 'eq_ball_feet' },
  { id: 'EQ2-11', difficulty: 'L2', intensity: 3, domain: 'upper',     posture: '站姿', type: 'repeat',  equipment: 'ball',    name: '拋球拍手接住（手眼協調）', baseNum: 4, bonusNum: 7, unit: '次', baseText: '接 4 次', bonusText: '往上輕拋後先拍手 1 下再穩穩接住 7 次', cue: '把球輕輕往上拋，眼睛盯緊球雙手接住！', poseKey: 'eq_ball_overhead' },
  { id: 'EQ2-12', difficulty: 'L2', intensity: 3, domain: 'balance',   posture: '站姿', type: 'posture', equipment: 'hoop',    name: '呼拉圈內單腳站定格', baseNum: 4, bonusNum: 7, unit: '秒', baseText: '維持 4 秒', bonusText: '在圈內單腳站且雙手舉高維持 7 秒', cue: '站在圈圈正中間抬起一隻腳，像紅鶴定格！', poseKey: 'eq_hoop_oneleg' },

  // -------------------- L3 高（4–5 歲・12 項） --------------------
  { id: 'EQ3-01', difficulty: 'L3', intensity: 1, domain: 'balance',   posture: '站姿', type: 'posture', equipment: 'beanbag', name: '頭頂豆袋單腳站（高階平衡）', baseNum: 4, bonusNum: 7, unit: '秒', baseText: '維持 4 秒', bonusText: '頭頂豆袋單腳站穩不掉維持 7 秒', cue: '頭頂豆袋不掉落，把一隻腳輕輕抬起來！', poseKey: 'eq_beanbag_head' },
  { id: 'EQ3-02', difficulty: 'L3', intensity: 1, domain: 'upper',     posture: '站姿', type: 'repeat',  equipment: 'ball',    name: '連續原地單手拍球（運球）', baseNum: 6, bonusNum: 12, unit: '下', baseText: '拍 6 下', bonusText: '連續運球 12 下不掉球（嘗試換手）', cue: '用手掌輕壓球往下拍，像小小籃球員！', poseKey: 'eq_ball_bounce' },
  { id: 'EQ3-03', difficulty: 'L3', intensity: 1, domain: 'agility',   posture: '站姿', type: 'repeat',  equipment: 'line',    name: '平衡線左右跨跳（雙腳併攏跳線）', baseNum: 6, bonusNum: 10, unit: '下', baseText: '跳 6 下', bonusText: '節奏加快雙腳併攏左右跳過線 10 下', cue: '雙腳併攏左邊跳、右邊跳，不要踩到線！', poseKey: 'eq_line_jump' },
  { id: 'EQ3-04', difficulty: 'L3', intensity: 1, domain: 'bilateral', posture: '站姿', type: 'repeat',  equipment: 'hoop',    name: '雙手舉呼拉圈鑽過身體（全身協調）', baseNum: 3, bonusNum: 5, unit: '次', baseText: '鑽過 3 次', bonusText: '從頭套下跨出再反向拉上共 5 次', cue: '把呼拉圈從頭頂套下來，兩腳跨出去！', poseKey: 'eq_hoop_step' },
  { id: 'EQ3-05', difficulty: 'L3', intensity: 2, domain: 'lower',     posture: '站姿', type: 'repeat',  equipment: 'hoop',    name: '單腳跳進呼拉圈（跳房子）', baseNum: 5, bonusNum: 8, unit: '跳', baseText: '單腳跳 5 下', bonusText: '左右腳輪流單腳跳進圈圈共 8 下', cue: '用單腳跳進圈圈裡，像玩跳房子一樣！', poseKey: 'eq_hoop_oneleg' },
  { id: 'EQ3-06', difficulty: 'L3', intensity: 2, domain: 'lower',     posture: '站姿', type: 'repeat',  equipment: 'bench',   name: '矮凳雙腳跳下穩穩落地（深蹲緩衝）', baseNum: 4, bonusNum: 6, unit: '次', baseText: '跳下 4 次', bonusText: '雙腳同時輕輕落地膝蓋微彎定格 2 秒，共 6 次', cue: '站上矮凳預備，雙腳一起跳下來變成忍者定格！', poseKey: 'eq_bench_step' },
  { id: 'EQ3-07', difficulty: 'L3', intensity: 2, domain: 'upper',     posture: '跪姿', type: 'repeat',  equipment: 'beanbag', name: '高跪肩上投擲豆袋進標靶', baseNum: 5, bonusNum: 8, unit: '次', baseText: '投 5 次', bonusText: '高跪不坐下肩上準確投擲 8 次', cue: '跪直身體，舉高手從肩膀旁往前丟豆袋！', poseKey: 'eq_beanbag_toss' },
  { id: 'EQ3-08', difficulty: 'L3', intensity: 2, domain: 'agility',   posture: '站姿', type: 'repeat',  equipment: 'cone',    name: '雪糕筒折返快跑搬豆袋', baseNum: 4, bonusNum: 6, unit: '趟', baseText: '來回 4 趟', bonusText: '快跑彎腰拿起豆袋放回對面雪糕筒共 6 趟', cue: '快跑去把豆袋搬到另一個雪糕筒旁！', poseKey: 'eq_cone_weave' },
  { id: 'EQ3-09', difficulty: 'L3', intensity: 3, domain: 'balance',   posture: '俯臥', type: 'posture', equipment: 'ball',    name: '俯臥雙手推球超人（雙手壓球抬胸）', baseNum: 5, bonusNum: 8, unit: '秒', baseText: '維持 5 秒', bonusText: '俯臥雙手抱球往前伸離地維持 8 秒', cue: '趴好把球往前方高高舉起來，變身球球超人！', poseKey: 'eq_ball_roll' },
  { id: 'EQ3-10', difficulty: 'L3', intensity: 3, domain: 'balance',   posture: '站姿', type: 'repeat',  equipment: 'line',    name: '倒退走平衡線（本體覺挑戰）', baseNum: 6, bonusNum: 10, unit: '步', baseText: '倒退 6 步', bonusText: '雙手打開穩穩沿線倒退 10 步不偏離', cue: '小心往後退步踩在線上，像倒車的小汽車！', poseKey: 'eq_line_walk' },
  { id: 'EQ3-11', difficulty: 'L3', intensity: 3, domain: 'lower',     posture: '站姿', type: 'repeat',  equipment: 'ball',    name: '助跑踢球射門（進階下肢協調）', baseNum: 4, bonusNum: 7, unit: '次', baseText: '射門 4 次', bonusText: '往前跑兩步準確把球踢進兩個雪糕筒球門 7 次', cue: '向前跑兩步，瞄準球門大力踢出好球！', poseKey: 'eq_ball_kick' },
  { id: 'EQ3-12', difficulty: 'L3', intensity: 3, domain: 'balance',   posture: '站姿', type: 'posture', equipment: 'bench',   name: '矮凳單腳站立大飛機', baseNum: 4, bonusNum: 7, unit: '秒', baseText: '維持 4 秒', bonusText: '站矮凳上單腳抬起雙手平舉維持 7 秒', cue: '安全站上矮凳，抬起一隻腳打開雙手飛高高！', poseKey: 'eq_bench_step' },

  // -------------------- L4 困難（5–6 歲＋・12 項） --------------------
  { id: 'EQ4-01', difficulty: 'L4', intensity: 1, domain: 'bilateral', posture: '站姿', type: 'repeat',  equipment: 'beanbag', name: '單腳站拋接豆袋（雙重任務）', baseNum: 5, bonusNum: 8, unit: '次', baseText: '拋接 5 次', bonusText: '單腳不落地連續自拋自接豆袋 8 次', cue: '單腳站穩像木樁，眼睛盯著豆袋輕拋接住！', poseKey: 'eq_beanbag_toss' },
  { id: 'EQ4-02', difficulty: 'L4', intensity: 1, domain: 'upper',     posture: '站姿', type: 'repeat',  equipment: 'ball',    name: '左右手交替運球（雙側協調）', baseNum: 8, bonusNum: 14, unit: '下', baseText: '交替 8 下', bonusText: '邊原地踏步邊左右手換手拍球 14 下', cue: '左手拍一下、換右手拍一下，穩穩控球！', poseKey: 'eq_ball_bounce' },
  { id: 'EQ4-03', difficulty: 'L4', intensity: 1, domain: 'balance',   posture: '站姿', type: 'posture', equipment: 'line',    name: '平衡線單腳閉眼／墊腳挑戰', baseNum: 5, bonusNum: 8, unit: '秒', baseText: '維持 5 秒', bonusText: '前後腳踩線墊腳尖或微閉眼維持 8 秒', cue: '腳踩在線上踮高高，啟動超級核心穩住身體！', poseKey: 'eq_line_hold' },
  { id: 'EQ4-04', difficulty: 'L4', intensity: 1, domain: 'agility',   posture: '站姿', type: 'repeat',  equipment: 'hoop',    name: '呼拉圈開合跳進出（敏捷協調）', baseNum: 6, bonusNum: 10, unit: '次', baseText: '進出 6 次', bonusText: '雙腳併攏跳進圈、開腳跳跨圈外連續 10 次', cue: '雙腳跳進圈圈、打開跳到圈外，節奏加速！', poseKey: 'eq_hoop_jump' },
  { id: 'EQ4-05', difficulty: 'L4', intensity: 2, domain: 'agility',   posture: '站姿', type: 'repeat',  equipment: 'cone',    name: '雪糕筒側併步急速穿梭', baseNum: 5, bonusNum: 8, unit: '趟', baseText: '側移 5 趟', bonusText: '全程低重心側併步繞過雪糕筒 8 趟不交叉腳', cue: '像大螃蟹快速橫著穿梭雪糕筒！', poseKey: 'eq_cone_weave' },
  { id: 'EQ4-06', difficulty: 'L4', intensity: 2, domain: 'lower',     posture: '站姿', type: 'repeat',  equipment: 'bench',   name: '快速交替輕點矮凳（心肺敏捷）', baseNum: 10, bonusNum: 16, unit: '下', baseText: '快點 10 下', bonusText: '小跳躍節奏交替輕點踏板 16 下不晃動', cue: '腳尖快快輪流輕點矮凳，像閃電俠一樣快！', poseKey: 'eq_bench_tap' },
  { id: 'EQ4-07', difficulty: 'L4', intensity: 2, domain: 'bilateral', posture: '仰臥', type: 'repeat',  equipment: 'ball',    name: '仰臥手腳傳球（核心捲腹傳遞）', baseNum: 4, bonusNum: 7, unit: '次', baseText: '傳遞 4 次', bonusText: '手腳交替把皮球舉起傳接 7 次不落地', cue: '躺好用雙手把球傳給雙腳夾住，再傳回雙手！', poseKey: 'eq_ball_feet' },
  { id: 'EQ4-08', difficulty: 'L4', intensity: 2, domain: 'balance',   posture: '跪姿', type: 'posture', equipment: 'beanbag', name: '四足背頂豆袋抬手抬腳（鳥狗式）', baseNum: 4, bonusNum: 7, unit: '秒', baseText: '維持 4 秒', bonusText: '豆袋穩放背部不掉落、對側手腳伸直維持 7 秒', cue: '把豆袋放在背上像小烏龜殼，手腳伸直不翻車！', poseKey: 'eq_beanbag_head' },
  { id: 'EQ4-09', difficulty: 'L4', intensity: 3, domain: 'lower',     posture: '站姿', type: 'repeat',  equipment: 'line',    name: '單腳左右跳過平衡線（單足敏捷）', baseNum: 6, bonusNum: 10, unit: '下', baseText: '單腳跳 6 下', bonusText: '左右腳各完成單腳連續跨線跳 5 下（共 10 下）', cue: '一隻腳站好，像閃電左右跳過平衡線！', poseKey: 'eq_line_jump' },
  { id: 'EQ4-10', difficulty: 'L4', intensity: 3, domain: 'upper',     posture: '俯臥', type: 'posture', equipment: 'bench',   name: '雙手撐矮凳平板撐（核心肌耐力）', baseNum: 6, bonusNum: 10, unit: '秒', baseText: '維持 6 秒', bonusText: '身體成一直線並輪流輕拍對側肩維持 10 秒', cue: '雙手穩撐在矮凳邊緣，身體繃直變超級鐵橋！', poseKey: 'eq_bench_plank' },
  { id: 'EQ4-11', difficulty: 'L4', intensity: 3, domain: 'agility',   posture: '轉換', type: 'repeat',  equipment: 'hoop',    name: '呼拉圈內外波比跳（低衝擊版）', baseNum: 4, bonusNum: 6, unit: '次', baseText: '完成 4 次', bonusText: '蹲撐踩出圈外再跳回圈內舉高跳躍 6 次', cue: '雙手撐圈內、雙腳往後跳出，再跳回來大跳躍！', poseKey: 'eq_hoop_jump' },
  { id: 'EQ4-12', difficulty: 'L4', intensity: 3, domain: 'upper',     posture: '站姿', type: 'repeat',  equipment: 'ball',    name: '拋球轉身半圈再接住（高階反應）', baseNum: 4, bonusNum: 6, unit: '次', baseText: '成功 4 次', bonusText: '高拋後快速拍手兩下（或微轉身）穩接 6 次', cue: '把球往上拋高，快速拍拍手馬上轉回來接住！', poseKey: 'eq_ball_overhead' }
];

// ============================================================================
// 多人合作大肌肉動作庫（16 項：L1–L4 各 4 項，供 2v2 / 3v3 友情合體技與團體練習）
// ============================================================================
window.PLAKORO_DATA.COOP_EXERCISES = [
  // L1 輕（2–3 歲合作）
  { id: 'CO1-01', difficulty: 'L1', intensity: 1, domain: 'bilateral', posture: '坐姿', type: 'repeat',  coop: true, equipment: null,   name: '好朋友划小船（對坐拉手前後搖）', baseNum: 6, bonusNum: 10, unit: '下', baseText: '一起搖 6 下', bonusText: '邊唱節奏邊大幅度前後搖 10 下', cue: '面對面牽好雙手，一起前後划大船出發！', poseKey: 'coop_rowboat' },
  { id: 'CO1-02', difficulty: 'L1', intensity: 2, domain: 'lower',     posture: '站姿', type: 'repeat',  coop: true, equipment: null,   name: '好朋友擊掌小跳躍（同步跳擊掌）', baseNum: 5, bonusNum: 8, unit: '下', baseText: '同步跳 5 下', bonusText: '數一二三一起跳高高雙手擊掌 8 下', cue: '看隊友眼睛，一二三一起跳起來擊掌！', poseKey: 'coop_highfive' },
  { id: 'CO1-03', difficulty: 'L1', intensity: 2, domain: 'balance',   posture: '站姿', type: 'posture', coop: true, equipment: null,   name: '同心圓大樹圍圈（手牽手定格）', baseNum: 5, bonusNum: 8, unit: '秒', baseText: '一起定格 5 秒', bonusText: '手牽手一起墊腳尖舉高高維持 8 秒', cue: '大家手牽手圍成圈，一起舉高變超大愛心樹！', poseKey: 'coop_circle_hold' },
  { id: 'CO1-04', difficulty: 'L1', intensity: 2, domain: 'upper',     posture: '坐姿', type: 'repeat',  coop: true, equipment: 'ball', name: '好朋友滾球傳遞（圍坐互相滾球）', baseNum: 6, bonusNum: 10, unit: '次', baseText: '互滾 6 次', bonusText: '喊出隊友名字再準確滾給他共 10 次', cue: '看著隊友把球滾過去，喊「接球囉」！', poseKey: 'coop_ball_pass' },

  // L2 中（3–4 歲合作）
  { id: 'CO2-01', difficulty: 'L2', intensity: 2, domain: 'lower',     posture: '站姿', type: 'repeat',  coop: true, equipment: null,   name: '雙人擊掌深蹲（蹲下起立對拍掌）', baseNum: 5, bonusNum: 8, unit: '次', baseText: '一起蹲 5 次', bonusText: '同步蹲低起立並交叉擊掌 8 次', cue: '一起蹲下來變小蘑菇，站起來用力拍拍手！', poseKey: 'coop_highfive' },
  { id: 'CO2-02', difficulty: 'L2', intensity: 2, domain: 'balance',   posture: '站姿', type: 'posture', coop: true, equipment: null,   name: '好朋友鏡子單腳站（牽手抬腳平衡）', baseNum: 4, bonusNum: 7, unit: '秒', baseText: '一起維持 4 秒', bonusText: '牽著隊友的手輪流換腳單腳站 7 秒', cue: '輕輕牽著隊友的手，兩個人一起當紅鶴！', poseKey: 'coop_mirror_balance' },
  { id: 'CO2-03', difficulty: 'L2', intensity: 2, domain: 'upper',     posture: '俯臥', type: 'posture', coop: true, equipment: null,   name: '超級英雄同步起飛（全隊趴姿超人）', baseNum: 5, bonusNum: 8, unit: '秒', baseText: '一起飛 5 秒', bonusText: '全隊抬胸舉手喊出合體口號維持 8 秒', cue: '全隊一起趴下變超人，數一二三一起起飛！', poseKey: 'coop_superman' },
  { id: 'CO2-04', difficulty: 'L2', intensity: 2, domain: 'bilateral', posture: '站姿', type: 'repeat',  coop: true, equipment: 'beanbag', name: '好朋友豆袋傳遞接力（轉身背傳）', baseNum: 6, bonusNum: 10, unit: '次', baseText: '傳遞 6 次', bonusText: '站成一排由頭頂或側身傳豆袋共 10 次', cue: '雙手接好豆袋，轉身交給下一位好隊友！', poseKey: 'coop_ball_pass' },

  // L3 高（4–5 歲合作）
  { id: 'CO3-01', difficulty: 'L3', intensity: 3, domain: 'lower',     posture: '轉換', type: 'repeat',  coop: true, equipment: null,   name: '背對背小螃蟹起立（雙人靠背站起）', baseNum: 3, bonusNum: 5, unit: '次', baseText: '一起站起 3 次', bonusText: '手勾手背靠背互相用力撐起坐下 5 次', cue: '背靠著隊友的背，一起數一二三推起來站好！', poseKey: 'coop_back_stand' },
  { id: 'CO3-02', difficulty: 'L3', intensity: 3, domain: 'upper',     posture: '跪姿', type: 'repeat',  coop: true, equipment: null,   name: '四足小狗對拍手（面對面高跪／四足擊掌）', baseNum: 6, bonusNum: 10, unit: '下', baseText: '輪流拍 6 下', bonusText: '四足撐穩不歪斜、左右手輪流和隊友擊掌 10 下', cue: '像小狗面對面撐好，抬起一隻手和隊友擊掌！', poseKey: 'coop_plank_clap' },
  { id: 'CO3-03', difficulty: 'L3', intensity: 3, domain: 'agility',   posture: '轉換', type: 'repeat',  coop: true, equipment: null,   name: '小火車鑽山洞（一人拱橋一人爬過）', baseNum: 4, bonusNum: 6, unit: '次', baseText: '輪流鑽 4 次', bonusText: '全隊輪流當橋樑與火車完成 6 次不倒塌', cue: '隊友搭起穩穩山洞，換你當小火車鑽過去！', poseKey: 'coop_tunnel' },
  { id: 'CO3-04', difficulty: 'L3', intensity: 3, domain: 'upper',     posture: '站姿', type: 'repeat',  coop: true, equipment: 'ball', name: '雙人傳接反彈球（互傳彈地球）', baseNum: 6, bonusNum: 10, unit: '次', baseText: '互傳 6 次', bonusText: '兩人退後一步連續彈地傳接 10 次不漏接', cue: '把球拍在兩人中間地板彈給隊友接住！', poseKey: 'coop_ball_pass' },

  // L4 困難（5–6 歲＋合作）
  { id: 'CO4-01', difficulty: 'L4', intensity: 3, domain: 'upper',     posture: '俯臥', type: 'repeat',  coop: true, equipment: null,   name: '雙人平板撐擊掌（面對面直臂撐擊掌）', baseNum: 6, bonusNum: 10, unit: '下', baseText: '擊掌 6 下', bonusText: '身體成一直線不塌腰、左右交替擊掌 10 下', cue: '兩人面對面撐起平板橋，輪流伸手擊掌！', poseKey: 'coop_plank_clap' },
  { id: 'CO4-02', difficulty: 'L4', intensity: 3, domain: 'balance',   posture: '站姿', type: 'posture', coop: true, equipment: null,   name: '雙人星光平衡樹（牽手外傾單腳站）', baseNum: 5, bonusNum: 8, unit: '秒', baseText: '一起定格 5 秒', bonusText: '牽手單腳站並張開另一手維持 8 秒不落地', cue: '手牽穩、單腳抬起來，一起當最穩雙子星！', poseKey: 'coop_mirror_balance' },
  { id: 'CO4-03', difficulty: 'L4', intensity: 3, domain: 'bilateral', posture: '站姿', type: 'repeat',  coop: true, equipment: null,   name: '同步開合跳合體陣（全隊同節奏開合跳）', baseNum: 8, bonusNum: 12, unit: '下', baseText: '同步跳 8 下', bonusText: '大家一起喊口號同步開合跳 12 下不停頓', cue: '看隊友節奏，全隊一起同步開合跳集氣！', poseKey: 'coop_highfive' },
  { id: 'CO4-04', difficulty: 'L4', intensity: 3, domain: 'lower',     posture: '站姿', type: 'repeat',  coop: true, equipment: 'hoop', name: '全隊牽手呼拉圈大冒險（不放手傳圈）', baseNum: 2, bonusNum: 4, unit: '輪', baseText: '傳過全隊 2 輪', bonusText: '全程手不放開把呼拉圈連續傳過全員 4 輪', cue: '手不可以放開喔！一起扭扭身體把呼拉圈傳過去！', poseKey: 'coop_circle_hold' }
];

// 取得所有動作（含 120 無道具 + 48 器材 + 16 多人合作 ＝ 共 184 項，供資料庫瀏覽與照片管理）
window.PLAKORO_DATA.getAllExercises = function () {
  return []
    .concat(window.PLAKORO_DATA.EXERCISES || [])
    .concat(window.PLAKORO_DATA.EQUIPMENT_EXERCISES || [])
    .concat(window.PLAKORO_DATA.COOP_EXERCISES || []);
};

// 依勾選的器材列表，取得可參與對戰抽籤的個人動作池（無道具 120 項 ＋ 已啟用器材動作）
window.PLAKORO_DATA.getActiveExercisePool = function (enabledEquipment) {
  const base = window.PLAKORO_DATA.EXERCISES || [];
  if (!enabledEquipment || !enabledEquipment.length) return base;
  const set = new Set(enabledEquipment);
  const eq = (window.PLAKORO_DATA.EQUIPMENT_EXERCISES || []).filter((e) => set.has(e.equipment));
  return base.concat(eq);
};

// 依隊伍難度與器材設定，取得合體大招可用的多人合作動作池
window.PLAKORO_DATA.getCoopExercisePool = function (difficulty, enabledEquipment) {
  const set = new Set(enabledEquipment || []);
  const all = (window.PLAKORO_DATA.COOP_EXERCISES || []).filter(
    (e) => !e.equipment || set.has(e.equipment)
  );
  const matched = all.filter((e) => e.difficulty === difficulty);
  return matched.length ? matched : all;
};

// 擴充運動（多人合作 CO* ＋ 學校器材 EQ*）標準化插畫清單（由 extra_art_autopilot.py 自動同步）
window.PLAKORO_DATA.EXTRA_ART_MANIFEST = {
  'CO1-01': { coop: true, layout: 'square' },
  'CO1-02': { coop: true, layout: 'square' },
  'CO1-03': { coop: true, layout: 'square' },
  'CO1-04': { coop: true, layout: 'square' },
  'CO2-01': { coop: true, layout: 'wide' },
  'CO2-02': { coop: true, layout: 'square' },
  'CO2-03': { coop: true, layout: 'square' },
  'CO2-04': { coop: true, layout: 'square' },
  'CO3-01': { coop: true, layout: 'wide' },
  'CO3-02': { coop: true, layout: 'square' },
  'CO3-03': { coop: true, layout: 'square' },
  'CO3-04': { coop: true, layout: 'square' },
  'CO4-01': { coop: true, layout: 'square' },
  'CO4-02': { coop: true, layout: 'square' },
  'CO4-03': { coop: true, layout: 'wide' },
  'CO4-04': { coop: true, layout: 'square' },
  'EQ1-01': { boy: true , girl: true , layout: 'square' },
  'EQ1-02': { boy: true , girl: true , layout: 'square' },
  'EQ1-03': { boy: true , girl: true , layout: 'square' },
  'EQ1-04': { boy: true , girl: true , layout: 'square' },
  'EQ1-05': { boy: true , girl: true , layout: 'square' },
  'EQ1-06': { boy: true , girl: true , layout: 'square' },
  'EQ1-07': { boy: true , girl: true , layout: 'square' },
  'EQ1-08': { boy: true , girl: true , layout: 'square' },
  'EQ1-09': { boy: true , girl: true , layout: 'square' },
  'EQ1-10': { boy: true , girl: true , layout: 'square' },
  'EQ1-11': { boy: true , girl: true , layout: 'wide' },
  'EQ1-12': { boy: true , girl: true , layout: 'square' },
  'EQ2-01': { boy: true , girl: true , layout: 'square' },
  'EQ2-02': { boy: true , girl: true , layout: 'square' },
  'EQ2-03': { boy: true , girl: true , layout: 'square' },
  'EQ2-04': { boy: true , girl: true , layout: 'square' },
  'EQ2-05': { boy: true , girl: true , layout: 'square' },
  'EQ2-06': { boy: true , girl: true , layout: 'square' },
  'EQ2-07': { boy: true , girl: true , layout: 'square' },
  'EQ2-08': { boy: true , girl: true , layout: 'square' },
  'EQ2-09': { boy: true , girl: true , layout: 'wide' },
  'EQ2-10': { boy: true , girl: true , layout: 'square' },
  'EQ2-11': { boy: true , girl: true , layout: 'square' },
  'EQ2-12': { boy: true , girl: true , layout: 'square' },
  'EQ3-01': { boy: true , girl: true , layout: 'square' },
  'EQ3-02': { boy: true , girl: true , layout: 'square' },
  'EQ3-03': { boy: true , girl: true , layout: 'square' },
  'EQ3-04': { boy: true , girl: true , layout: 'wide' },
  'EQ3-05': { boy: true , girl: true , layout: 'square' },
  'EQ3-06': { boy: true , girl: true , layout: 'wide' },
  'EQ3-07': { boy: true , girl: true , layout: 'square' },
  'EQ3-08': { boy: true , girl: true , layout: 'square' },
  'EQ3-09': { boy: true , girl: true , layout: 'square' },
  'EQ3-10': { boy: true , girl: true , layout: 'square' },
  'EQ3-11': { boy: true , girl: true , layout: 'square' },
  'EQ3-12': { boy: true , girl: true , layout: 'square' },
  'EQ4-01': { boy: true , girl: true , layout: 'square' },
  'EQ4-02': { boy: true , girl: true , layout: 'square' },
  'EQ4-03': { boy: true , girl: true , layout: 'square' },
  'EQ4-04': { boy: true , girl: true , layout: 'wide' },
  'EQ4-05': { boy: true , girl: true , layout: 'square' },
  'EQ4-06': { boy: true , girl: true , layout: 'square' },
  'EQ4-07': { boy: true , girl: true , layout: 'wide' },
  'EQ4-08': { boy: true , girl: true , layout: 'square' },
  'EQ4-09': { boy: true , girl: true , layout: 'square' },
  'EQ4-10': { boy: true , girl: true , layout: 'square' },
  'EQ4-11': { boy: true , girl: true , layout: 'wide' },
  'EQ4-12': { boy: true , girl: true , layout: 'square' }
};
