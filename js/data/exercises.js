// 兒科大肌肉運動資料庫（v4・100% 無道具・共 120 項）
// 結構：4 難度（L1 輕 / L2 中 / L3 高 / L4 困難）× 5 領域 × 6 項 ＝ 120 項
// 每難度 30 項均勻配置：強度 1（基礎・10 項）、強度 2（標準・10 項）、強度 3（挑戰・10 項）
// 每難度皆含 12 項靜態姿勢模仿（每強度各 4 項，供防禦姿勢對應招式難度抽取）與 18 項動態重複動作
window.PLAKORO_DATA = window.PLAKORO_DATA || {};

window.PLAKORO_DATA.DIFFICULTIES = {
  L1: { id: 'L1', label: '輕（L1）', short: '輕', age: '約 2–3 歲', color: '#4ade80', bg: '#ecfdf5', border: '#86efac' },
  L2: { id: 'L2', label: '中（L2）', short: '中', age: '約 3–4 歲', color: '#38bdf8', bg: '#f0f9ff', border: '#7dd3fc' },
  L3: { id: 'L3', label: '高（L3）', short: '高', age: '約 4–5 歲', color: '#fb923c', bg: '#fff7ed', border: '#fdba74' },
  L4: { id: 'L4', label: '困難（L4）', short: '困難', age: '約 5–6 歲＋', color: '#f43f5e', bg: '#fff1f2', border: '#fda4af' }
};

window.PLAKORO_DATA.INTENSITIES = {
  1: { id: 1, label: '基礎強度', badge: '⭐ 輕招對應', color: '#16a34a', bg: '#dcfce7' },
  2: { id: 2, label: '標準強度', badge: '⭐⭐ 中招對應', color: '#0284c7', bg: '#e0f2fe' },
  3: { id: 3, label: '進階挑戰', badge: '⭐⭐⭐ 大招對應', color: '#ea580c', bg: '#ffedd5' }
};

window.PLAKORO_DATA.DOMAINS = {
  balance: { id: 'balance', label: '平衡與核心穩定', icon: '⚖️', color: '#6366f1' },
  lower: { id: 'lower', label: '下肢肌力與跳躍', icon: '🦵', color: '#f59e0b' },
  bilateral: { id: 'bilateral', label: '雙側協調與跨中線', icon: '🤸', color: '#10b981' },
  upper: { id: 'upper', label: '上肢肌力與手眼協調', icon: '💪', color: '#ec4899' },
  agility: { id: 'agility', label: '敏捷反應與動作轉換', icon: '🏃', color: '#8b5cf6' }
};

window.PLAKORO_DATA.POSTURES = {
  站姿: { label: '站姿', icon: '🧍', color: '#2563eb' },
  跪姿: { label: '跪姿', icon: '🧎', color: '#9333ea' },
  坐姿: { label: '坐姿', icon: '🪑', color: '#0284c7' },
  俯臥: { label: '俯臥', icon: '🐊', color: '#ea580c' },
  仰臥: { label: '仰臥', icon: '🐢', color: '#0d9488' },
  側臥: { label: '側臥', icon: '🧜', color: '#db2777' },
  轉換: { label: '轉換', icon: '🔄', color: '#7c3aed' }
};

window.PLAKORO_DATA.EXERCISES = [
  // ========================================================================
  // 等級一：輕（L1・約 2–3 歲基準・30 項｜強度 1:10 / 強度 2:10 / 強度 3:10）
  // ========================================================================
  // 1. 平衡與核心穩定（6 項：全靜態姿勢，強度 1/1/2/2/3/3）
  { id: 'L1-01', difficulty: 'L1', intensity: 1, domain: 'balance', posture: '坐姿', type: 'posture', name: '小船坐直（長坐挺胸舉手）', baseNum: 5, bonusNum: 8, unit: '秒', baseText: '維持 5 秒', bonusText: '雙手舉高過頭坐直維持 8 秒', cue: '屁股坐穩不彎腰，雙手伸直開小船！', poseKey: 'sit_boat' },
  { id: 'L1-02', difficulty: 'L1', intensity: 1, domain: 'balance', posture: '站姿', type: 'posture', name: '大樹站好（雙腳併攏站立）', baseNum: 5, bonusNum: 8, unit: '秒', baseText: '維持 5 秒', bonusText: '雙手高舉頭頂維持 8 秒', cue: '雙腳黏在一起，變成不會動的大樹！', poseKey: 'stand_tree' },
  { id: 'L1-03', difficulty: 'L1', intensity: 2, domain: 'balance', posture: '俯臥', type: 'posture', name: '小海狗趴撐（手肘撐地抬頭）', baseNum: 5, bonusNum: 7, unit: '秒', baseText: '維持 5 秒', bonusText: '改用手掌撐高微伸直維持 7 秒', cue: '肚子貼地板，用手肘把頭撐起來看前面！', poseKey: 'prone_cobra' },
  { id: 'L1-04', difficulty: 'L1', intensity: 2, domain: 'balance', posture: '跪姿', type: 'posture', name: '四點小狗狗（四足跪姿維持）', baseNum: 5, bonusNum: 8, unit: '秒', baseText: '維持 5 秒', bonusText: '維持 8 秒（身體不左右搖晃）', cue: '兩手兩膝蓋踩軟墊，學小狗乖乖站好！', poseKey: 'quadruped_hold' },
  { id: 'L1-05', difficulty: 'L1', intensity: 3, domain: 'balance', posture: '站姿', type: 'posture', name: '小長頸鹿墊腳尖', baseNum: 3, bonusNum: 5, unit: '秒', baseText: '維持 3 秒', bonusText: '雙手伸向天空墊腳維持 5 秒', cue: '腳跟抬高高，伸長脖子吃樹葉！', poseKey: 'stand_tiptoe' },
  { id: 'L1-06', difficulty: 'L1', intensity: 3, domain: 'balance', posture: '仰臥', type: 'posture', name: '小小刺蝟捲球（仰臥抱膝）', baseNum: 4, bonusNum: 6, unit: '秒', baseText: '維持 4 秒', bonusText: '抱緊膝蓋微微抬頭看肚子維持 6 秒', cue: '躺好把膝蓋抱起來，變成圓圓小刺蝟！', poseKey: 'supine_tuck' },

  // 2. 下肢肌力與跳躍（6 項：含 1 姿勢 + 5 重複，強度 1/1/2/2/3/3）
  { id: 'L1-07', difficulty: 'L1', intensity: 1, domain: 'lower', posture: '仰臥', type: 'repeat', name: '仰躺踢踢水（輪流抬腳踢）', baseNum: 6, bonusNum: 10, unit: '下', baseText: '共 6 下', bonusText: '雙腳抬更高連續踢 10 下', cue: '躺在軟墊上，兩隻腳像在踢水一樣！', poseKey: 'supine_kick' },
  { id: 'L1-08', difficulty: 'L1', intensity: 1, domain: 'lower', posture: '坐姿', type: 'repeat', name: '坐姿雙腳踏踏鼓（屈膝輪流踩地）', baseNum: 6, bonusNum: 10, unit: '下', baseText: '共 6 下', bonusText: '加快節奏用力踩 10 下', cue: '坐好雙腳輪流用力踏地板咚咚響！', poseKey: 'sit_stomp' },
  { id: 'L1-09', difficulty: 'L1', intensity: 2, domain: 'lower', posture: '站姿', type: 'repeat', name: '大象原地踏步', baseNum: 8, bonusNum: 12, unit: '步', baseText: '共 8 步', bonusText: '膝蓋抬更高（近腰部）踏 12 步', cue: '膝蓋抬高高，像大象一樣用力踏地！', poseKey: 'stand_march' },
  { id: 'L1-10', difficulty: 'L1', intensity: 2, domain: 'lower', posture: '站姿', type: 'repeat', name: '小企鵝搖擺踏腳', baseNum: 6, bonusNum: 10, unit: '下', baseText: '共 6 下', bonusText: '單腳停留多 1 秒再換腳，共 10 下', cue: '雙手打開，像企鵝左右搖擺踏踏腳！', poseKey: 'stand_sway' },
  { id: 'L1-11', difficulty: 'L1', intensity: 3, domain: 'lower', posture: '站姿', type: 'repeat', name: '小蘑菇蹲下站起來', baseNum: 4, bonusNum: 6, unit: '次', baseText: '4 次', bonusText: '做 6 次（站起來時雙手舉高）', cue: '蹲下來變小小蘑菇，再站起來長大！', poseKey: 'stand_squat' },
  { id: 'L1-12', difficulty: 'L1', intensity: 3, domain: 'lower', posture: '站姿', type: 'repeat', name: '小兔子微蹲彈跳', baseNum: 5, bonusNum: 8, unit: '下', baseText: '5 下', bonusText: '連續彈跳 8 下（嘗試雙腳離地）', cue: '像彈簧一樣上下彈，試著讓腳離地！', poseKey: 'stand_jump' },

  // 3. 雙側協調與跨中線（6 項：含 2 姿勢 + 4 重複，強度 1/1/2/2/3/3）
  { id: 'L1-13', difficulty: 'L1', intensity: 1, domain: 'bilateral', posture: '坐姿', type: 'posture', name: '盤坐抱抱大樹（坐姿交叉抱肩）', baseNum: 5, bonusNum: 8, unit: '秒', baseText: '維持 5 秒', bonusText: '抱緊肩膀左右微搖不倒維持 8 秒', cue: '盤腿坐好，雙手交叉緊緊抱住肩膀！', poseKey: 'sit_hug' },
  { id: 'L1-14', difficulty: 'L1', intensity: 1, domain: 'bilateral', posture: '站姿', type: 'repeat', name: '頭頂拍拍手（高舉擊掌）', baseNum: 5, bonusNum: 8, unit: '下', baseText: '5 下', bonusText: '拍 8 下（每次手放回大腿再舉高拍）', cue: '雙手舉到頭頂上方，用力拍拍手！', poseKey: 'stand_clap_high' },
  { id: 'L1-15', difficulty: 'L1', intensity: 2, domain: 'bilateral', posture: '跪姿', type: 'posture', name: '高跪擁抱自己（雙手交叉抱肩）', baseNum: 4, bonusNum: 7, unit: '秒', baseText: '維持 4 秒', bonusText: '屁股離腳跟跪直維持 7 秒', cue: '膝蓋跪好挺直，雙手交叉抱肩膀！', poseKey: 'kneel_hug' },
  { id: 'L1-16', difficulty: 'L1', intensity: 2, domain: 'bilateral', posture: '側臥', type: 'repeat', name: '側躺小貝殼（上方手臂大開合）', baseNum: 4, bonusNum: 6, unit: '下', baseText: '4 下', bonusText: '做 6 下（眼神跟著看張開的手）', cue: '側躺好，上面的手像貝殼打開關起來！', poseKey: 'side_clam_arm' },
  { id: 'L1-17', difficulty: 'L1', intensity: 3, domain: 'bilateral', posture: '跪姿', type: 'repeat', name: '高跪打大鼓（雙手拍大腿）', baseNum: 6, bonusNum: 10, unit: '下', baseText: '6 下', bonusText: '加快節奏拍 10 下（屁股不坐下）', cue: '跪好挺直身體，兩隻手一起拍大腿！', poseKey: 'kneel_drum' },
  { id: 'L1-18', difficulty: 'L1', intensity: 3, domain: 'bilateral', posture: '站姿', type: 'repeat', name: '蝴蝶飛飛（雙臂揮動＋踏步）', baseNum: 6, bonusNum: 10, unit: '下', baseText: '6 下', bonusText: '大幅度揮動 10 下並搭配原地踏步', cue: '雙手像蝴蝶翅膀一樣一起上下飛！', poseKey: 'stand_flap' },

  // 4. 上肢肌力與手眼協調（6 項：含 2 姿勢 + 4 重複，強度 1/1/2/2/3/3）
  { id: 'L1-19', difficulty: 'L1', intensity: 1, domain: 'upper', posture: '仰臥', type: 'repeat', name: '仰躺摘星星（輪流上伸抓握）', baseNum: 6, bonusNum: 10, unit: '下', baseText: '共 6 下', bonusText: '雙手輪流抓握 10 下（肩膀微離地）', cue: '躺著看天空，兩隻手輪流往上摘星星！', poseKey: 'supine_reach' },
  { id: 'L1-20', difficulty: 'L1', intensity: 1, domain: 'upper', posture: '跪姿', type: 'posture', name: '小貓咪伸懶腰（跪坐前滑伸）', baseNum: 5, bonusNum: 8, unit: '秒', baseText: '維持 5 秒', bonusText: '手指往前爬更遠維持 8 秒', cue: '屁股坐腳跟，雙手往前伸長長伸懶腰！', poseKey: 'kneel_childpose' },
  { id: 'L1-21', difficulty: 'L1', intensity: 2, domain: 'upper', posture: '俯臥', type: 'repeat', name: '趴趴點星星（俯臥輪流點地）', baseNum: 6, bonusNum: 10, unit: '下', baseText: '共 6 下', bonusText: '伸手點更遠處共 10 下', cue: '趴好手肘撐著，輪流伸手往前點一點！', poseKey: 'prone_reach' },
  { id: 'L1-22', difficulty: 'L1', intensity: 2, domain: 'upper', posture: '站姿', type: 'repeat', name: '雙手大出拳（站姿向前揮拳）', baseNum: 6, bonusNum: 10, unit: '下', baseText: '共 6 下', bonusText: '雙腳微蹲站穩、用力輪流揮拳 10 下', cue: '看著前面，左右手輪流用力向前出拳！', poseKey: 'stand_punch' },
  { id: 'L1-23', difficulty: 'L1', intensity: 3, domain: 'upper', posture: '跪姿', type: 'repeat', name: '小熊拍地板（四足輪流拍墊）', baseNum: 6, bonusNum: 10, unit: '下', baseText: '共 6 下', bonusText: '手掌抬高再拍下共 10 下', cue: '跪在地上，眼睛看手，左手右手輪流拍！', poseKey: 'quadruped_tap' },
  { id: 'L1-24', difficulty: 'L1', intensity: 3, domain: 'upper', posture: '側臥', type: 'posture', name: '側躺小海豹撐頭（側臥手肘撐）', baseNum: 4, bonusNum: 7, unit: '秒', baseText: '維持 4 秒', bonusText: '上方手舉起來比耶維持 7 秒', cue: '側躺用手肘撐起上半身看前面！', poseKey: 'side_prop' },

  // 5. 敏捷反應與動作轉換（6 項：含 2 姿勢 + 4 重複，強度 1/1/2/2/3/3）
  { id: 'L1-25', difficulty: 'L1', intensity: 1, domain: 'agility', posture: '站姿', type: 'posture', name: '一二三木頭人（雙手舉高定格）', baseNum: 4, bonusNum: 7, unit: '秒', baseText: '定格 4 秒', bonusText: '像超人舉手定格不動維持 7 秒', cue: '聽到停就馬上變木頭人不能動喔！', poseKey: 'agility_freeze' },
  { id: 'L1-26', difficulty: 'L1', intensity: 1, domain: 'agility', posture: '坐姿', type: 'repeat', name: '小不倒翁搖搖（坐姿左右輕晃回正）', baseNum: 4, bonusNum: 7, unit: '次', baseText: '左右各 2 次', bonusText: '雙手平舉不撐地左右搖 7 次', cue: '像可愛不倒翁左搖右搖再坐正！', poseKey: 'sit_twist' },
  { id: 'L1-27', difficulty: 'L1', intensity: 2, domain: 'agility', posture: '轉換', type: 'repeat', name: '小毛蟲翻身（仰臥翻到側臥回正）', baseNum: 4, bonusNum: 6, unit: '次', baseText: '左右各 2 次', bonusText: '順暢翻到趴姿再翻回仰躺共 6 次', cue: '像小毛蟲一樣左右翻身轉一轉！', poseKey: 'supine_roll' },
  { id: 'L1-28', difficulty: 'L1', intensity: 2, domain: 'agility', posture: '轉換', type: 'posture', name: '小小準備起跑（站姿微蹲預備定格）', baseNum: 4, bonusNum: 7, unit: '秒', baseText: '維持 4 秒', bonusText: '蹲低一點雙手擺在身旁維持 7 秒', cue: '膝蓋彎彎像小獵豹準備衝刺！', poseKey: 'agility_ready' },
  { id: 'L1-29', difficulty: 'L1', intensity: 3, domain: 'agility', posture: '轉換', type: 'repeat', name: '小種子發芽（跪坐起來變高跪舉手）', baseNum: 4, bonusNum: 6, unit: '次', baseText: '4 次', bonusText: '連續流暢做 6 次不扶地', cue: '屁股坐腳跟縮起來，再跪高高發芽！', poseKey: 'trans_kneel_up' },
  { id: 'L1-30', difficulty: 'L1', intensity: 3, domain: 'agility', posture: '轉換', type: 'posture', name: '小青蛙蹲定格（全蹲雙手摸地維持）', baseNum: 4, bonusNum: 7, unit: '秒', baseText: '維持 4 秒', bonusText: '雙手離地放胸前蹲穩維持 7 秒', cue: '蹲低低變小青蛙穩穩停在荷葉上！', poseKey: 'stand_duck' },

  // ========================================================================
  // 等級二：中（L2・約 3–4 歲基準・30 項｜強度 1:10 / 強度 2:10 / 強度 3:10）
  // ========================================================================
  // 1. 平衡與核心穩定（6 項：全靜態姿勢，強度 1/1/2/2/3/3）
  { id: 'L2-01', difficulty: 'L2', intensity: 1, domain: 'balance', posture: '坐姿', type: 'posture', name: '坐姿雙手摸腳尖（長坐前伸核心）', baseNum: 5, bonusNum: 8, unit: '秒', baseText: '維持 5 秒', bonusText: '膝蓋伸直摸到腳尖維持 8 秒', cue: '坐好腿伸直，雙手往前摸摸小腳丫！', poseKey: 'sit_reach' },
  { id: 'L2-02', difficulty: 'L2', intensity: 1, domain: 'balance', posture: '跪姿', type: 'posture', name: '高跪小飛機（高跪雙手平舉）', baseNum: 5, bonusNum: 8, unit: '秒', baseText: '維持 5 秒', bonusText: '身體微微左右傾斜不倒維持 8 秒', cue: '膝蓋跪好屁股不坐下，雙手打開變飛機！', poseKey: 'kneel_airplane' },
  { id: 'L2-03', difficulty: 'L2', intensity: 2, domain: 'balance', posture: '仰臥', type: 'posture', name: '小汽車過橋（仰臥標準橋式）', baseNum: 4, bonusNum: 7, unit: '秒', baseText: '維持 4 秒', bonusText: '屁股頂高不掉下維持 7 秒', cue: '躺好腳踩地，把屁股抬高讓車子開過去！', poseKey: 'supine_bridge' },
  { id: 'L2-04', difficulty: 'L2', intensity: 2, domain: 'balance', posture: '俯臥', type: 'posture', name: '小超人抬胸（俯臥雙手離地）', baseNum: 4, bonusNum: 6, unit: '秒', baseText: '維持 4 秒', bonusText: '雙手往前伸直飛起維持 6 秒', cue: '趴在地上，雙手抬起來像超人起飛！', poseKey: 'prone_superman' },
  { id: 'L2-05', difficulty: 'L2', intensity: 3, domain: 'balance', posture: '站姿', type: 'posture', name: '小小紅鶴（單腳微抬站立）', baseNum: 3, bonusNum: 5, unit: '秒', baseText: '維持 3 秒', bonusText: '單腳站維持 5 秒（或雙腳各站 3 秒）', cue: '雙手打開飛起來，把一隻腳抬離地板！', poseKey: 'stand_oneleg' },
  { id: 'L2-06', difficulty: 'L2', intensity: 3, domain: 'balance', posture: '側臥', type: 'posture', name: '側躺小美人魚（側臥抬上方腳）', baseNum: 3, bonusNum: 6, unit: '秒', baseText: '維持 3 秒', bonusText: '腳抬高不彎膝蓋維持 6 秒', cue: '側躺好，把上面的腳像魚尾巴抬高高！', poseKey: 'side_leglift' },

  // 2. 下肢肌力與跳躍（6 項：強度 1/1/2/2/3/3）
  { id: 'L2-07', difficulty: 'L2', intensity: 1, domain: 'lower', posture: '站姿', type: 'repeat', name: '小馬原地快跑', baseNum: 6, bonusNum: 10, unit: '秒', baseText: '持續 6 秒', bonusText: '膝蓋抬更高快跑 10 秒', cue: '原地快速跑起來，像小馬噠噠噠！', poseKey: 'stand_run' },
  { id: 'L2-08', difficulty: 'L2', intensity: 1, domain: 'lower', posture: '站姿', type: 'repeat', name: '小兔子深蹲摸地舉高', baseNum: 4, bonusNum: 6, unit: '次', baseText: '4 次', bonusText: '做 6 次（舉高時順便墊腳尖）', cue: '蹲下來摸地板，再站起來雙手碰天空！', poseKey: 'stand_squat' },
  { id: 'L2-09', difficulty: 'L2', intensity: 2, domain: 'lower', posture: '站姿', type: 'repeat', name: '小袋鼠原地雙腳跳', baseNum: 5, bonusNum: 8, unit: '下', baseText: '5 下', bonusText: '雙腳併攏連續高跳 8 下', cue: '兩隻腳併攏一起跳起來，像小袋鼠！', poseKey: 'stand_jump' },
  { id: 'L2-10', difficulty: 'L2', intensity: 2, domain: 'lower', posture: '轉換', type: 'repeat', name: '騎士站起來（半跪撐起回跪）', baseNum: 4, bonusNum: 6, unit: '次', baseText: '共 4 次', bonusText: '手不撐膝蓋自行起立回跪共 6 次', cue: '單腳踩地板變成小騎士，站起來再跪下！', poseKey: 'kneel_half_stand' },
  { id: 'L2-11', difficulty: 'L2', intensity: 3, domain: 'lower', posture: '站姿', type: 'repeat', name: '小青蛙往前跳一步', baseNum: 3, bonusNum: 5, unit: '次', baseText: '3 次', bonusText: '蹲更低連續往前跳 5 次', cue: '蹲低低，雙腳用力往前跳一小步！', poseKey: 'stand_frog' },
  { id: 'L2-12', difficulty: 'L2', intensity: 3, domain: 'lower', posture: '站姿', type: 'repeat', name: '小小弓箭步（單腳前跨微蹲收回）', baseNum: 4, bonusNum: 8, unit: '下', baseText: '左右各 2 下', bonusText: '雙手叉腰穩穩跨出共 8 下', cue: '像大巨人往前跨出大大一步再收回！', poseKey: 'stand_scissor' },

  // 3. 雙側協調與跨中線（6 項：含 2 姿勢 + 4 重複，強度 1/1/2/2/3/3）
  { id: 'L2-13', difficulty: 'L2', intensity: 1, domain: 'bilateral', posture: '站姿', type: 'repeat', name: '雨刷搖搖（高舉雙手左右擺）', baseNum: 6, bonusNum: 10, unit: '下', baseText: '共 6 下', bonusText: '擺動幅度更大共 10 下（腳不移動）', cue: '雙手舉高變雨刷，左邊刷、右邊刷！', poseKey: 'stand_wiper' },
  { id: 'L2-14', difficulty: 'L2', intensity: 1, domain: 'bilateral', posture: '坐姿', type: 'repeat', name: '坐姿小轉盤（盤坐雙手拍身體兩側墊）', baseNum: 6, bonusNum: 10, unit: '下', baseText: '共 6 下', bonusText: '雙手一起轉到左邊拍、右邊拍 10 下', cue: '盤腿坐穩，雙手一起轉左拍拍、轉右拍拍！', poseKey: 'sit_twist' },
  { id: 'L2-15', difficulty: 'L2', intensity: 2, domain: 'bilateral', posture: '跪姿', type: 'repeat', name: '高跪方向盤（高跪左右轉腰）', baseNum: 6, bonusNum: 10, unit: '下', baseText: '共 6 下', bonusText: '轉到最旁邊停留 1 秒共 10 下', cue: '跪直抓著方向盤，大大轉左邊、轉右邊！', poseKey: 'kneel_twist' },
  { id: 'L2-16', difficulty: 'L2', intensity: 2, domain: 'bilateral', posture: '站姿', type: 'repeat', name: '交叉摸膝蓋（對側手摸膝）', baseNum: 6, bonusNum: 10, unit: '下', baseText: '共 6 下', bonusText: '同時抬起膝蓋配合拍手共 10 下', cue: '右手跨過去摸左膝蓋，換左手摸右膝蓋！', poseKey: 'stand_cross_knee' },
  { id: 'L2-17', difficulty: 'L2', intensity: 3, domain: 'bilateral', posture: '站姿', type: 'repeat', name: '小小開合步（跨步開合＋拍手）', baseNum: 5, bonusNum: 8, unit: '次', baseText: '5 次', bonusText: '節奏加快順暢完成 8 次', cue: '腳打開手拍上面，腳關起來手放旁邊！', poseKey: 'stand_jack' },
  { id: 'L2-18', difficulty: 'L2', intensity: 3, domain: 'bilateral', posture: '仰臥', type: 'repeat', name: '仰躺腳踏車（空中輪流畫圈）', baseNum: 6, bonusNum: 10, unit: '圈', baseText: '踩 6 圈', bonusText: '畫更大圈連續踩 10 圈（腳不碰地）', cue: '躺在墊子上，雙腳舉起來用力踩腳踏車！', poseKey: 'supine_bike' },

  // 4. 上肢肌力與手眼協調（6 項：含 2 姿勢 + 4 重複，強度 1/1/2/2/3/3）
  { id: 'L2-19', difficulty: 'L2', intensity: 1, domain: 'upper', posture: '站姿', type: 'repeat', name: '大猩猩捶胸舉高', baseNum: 5, bonusNum: 8, unit: '次', baseText: '5 次', bonusText: '做 8 次（舉高時搭配小跳一下）', cue: '雙手輕拍胸口兩下，再高舉雙手變巨人！', poseKey: 'stand_gorilla' },
  { id: 'L2-20', difficulty: 'L2', intensity: 1, domain: 'upper', posture: '坐姿', type: 'posture', name: '坐姿小螃蟹手撐（雙手後撐挺胸）', baseNum: 5, bonusNum: 8, unit: '秒', baseText: '維持 5 秒', bonusText: '嘗試微微抬起屁股離地維持 6 秒', cue: '兩隻手撐在身體後面，把胸口挺高高！', poseKey: 'sit_prop' },
  { id: 'L2-21', difficulty: 'L2', intensity: 2, domain: 'upper', posture: '跪姿', type: 'posture', name: '四足舉手說哈囉（抬單手維持）', baseNum: 3, bonusNum: 5, unit: '秒', baseText: '左右各 3 秒', bonusText: '舉高揮手且屁股不歪，左右各 5 秒', cue: '像小狗站好，舉起一隻手用力揮揮手！', poseKey: 'quadruped_wave' },
  { id: 'L2-22', difficulty: 'L2', intensity: 2, domain: 'upper', posture: '俯臥', type: 'repeat', name: '趴趴學蛙泳（俯臥蛙式划水）', baseNum: 4, bonusNum: 7, unit: '次', baseText: '4 次', bonusText: '胸口微抬離地划水 7 次', cue: '趴在地板上，雙手像青蛙游泳一樣划水！', poseKey: 'prone_swim' },
  { id: 'L2-23', difficulty: 'L2', intensity: 3, domain: 'upper', posture: '跪姿', type: 'repeat', name: '小狗狗爬爬（四足手膝爬行）', baseNum: 6, bonusNum: 10, unit: '步', baseText: '爬 6 步', bonusText: '穩定對側手腳交替爬 10 步', cue: '像小狗一樣，手腳輪流穩穩往前爬！', poseKey: 'quadruped_crawl' },
  { id: 'L2-24', difficulty: 'L2', intensity: 3, domain: 'upper', posture: '跪姿', type: 'repeat', name: '跪姿小伏地挺身（手肘微彎推起）', baseNum: 4, bonusNum: 7, unit: '次', baseText: '4 次', bonusText: '手肘彎更低並推起 7 次', cue: '膝蓋跪著，手肘彎彎親地板再推起來！', poseKey: 'kneel_pushup' },

  // 5. 敏捷反應與動作轉換（6 項：含 4 姿勢 + 2 重複，強度 1/1/2/2/3/3）
  { id: 'L2-25', difficulty: 'L2', intensity: 1, domain: 'agility', posture: '站姿', type: 'posture', name: '星星大定格（站姿手腳大字張開）', baseNum: 5, bonusNum: 8, unit: '秒', baseText: '定格 5 秒', bonusText: '跳一下變成大星星定格維持 8 秒', cue: '手腳大大張開變成發亮的大星星！', poseKey: 'stand_star_hold' },
  { id: 'L2-26', difficulty: 'L2', intensity: 1, domain: 'agility', posture: '俯臥', type: 'posture', name: '小火箭俯臥瞄準（趴撐直臂看前方）', baseNum: 4, bonusNum: 7, unit: '秒', baseText: '維持 4 秒', bonusText: '手掌推直撐高不垂肩維持 7 秒', cue: '雙手撐地板挺起來，像火箭準備發射！', poseKey: 'prone_cobra' },
  { id: 'L2-27', difficulty: 'L2', intensity: 2, domain: 'agility', posture: '跪姿', type: 'posture', name: '小騎士單膝跪定格（半跪舉雙手）', baseNum: 4, bonusNum: 7, unit: '秒', baseText: '維持 4 秒', bonusText: '雙手高舉過頭半跪維持 7 秒', cue: '一隻腳踩地板一隻腳跪著，雙手舉高定格！', poseKey: 'kneel_half_stand' },
  { id: 'L2-28', difficulty: 'L2', intensity: 2, domain: 'agility', posture: '轉換', type: 'repeat', name: '紅綠燈原地跑停（跑 3 步馬上定格）', baseNum: 3, bonusNum: 5, unit: '回', baseText: '3 回', bonusText: '連續完成 5 回（停住時不晃動）', cue: '綠燈快快跑，紅燈馬上停住不動！', poseKey: 'agility_freeze' },
  { id: 'L2-29', difficulty: 'L2', intensity: 3, domain: 'agility', posture: '轉換', type: 'posture', name: '小帳篷山丘定格（簡易下犬式）', baseNum: 4, bonusNum: 7, unit: '秒', baseText: '維持 4 秒', bonusText: '膝蓋盡量伸直屁股頂高維持 7 秒', cue: '手和腳踩地板，屁股頂高高變小帳篷！', poseKey: 'prone_downdog' },
  { id: 'L2-30', difficulty: 'L2', intensity: 3, domain: 'agility', posture: '轉換', type: 'repeat', name: '小旋風原地轉半圈（雙腳小跳轉身）', baseNum: 4, bonusNum: 6, unit: '次', baseText: '左右各 2 次', bonusText: '雙腳跳起穩穩轉半圈共 6 次', cue: '像小旋風輕輕跳起轉半圈穩穩站好！', poseKey: 'agility_turn' },

  // ========================================================================
  // 等級三：高（L3・約 4–5 歲基準・30 項｜強度 1:10 / 強度 2:10 / 強度 3:10）
  // ========================================================================
  // 1. 平衡與核心穩定（6 項：5 靜態 + 1 動態，強度 1/1/2/2/3/3）
  { id: 'L3-01', difficulty: 'L3', intensity: 1, domain: 'balance', posture: '坐姿', type: 'posture', name: '小小 V 字船（坐姿微後傾抬起雙腳）', baseNum: 4, bonusNum: 7, unit: '秒', baseText: '維持 4 秒', bonusText: '雙手放開向前平舉維持 7 秒', cue: '屁股坐穩把兩隻腳抬起來變小船！', poseKey: 'sit_vboat' },
  { id: 'L3-02', difficulty: 'L3', intensity: 1, domain: 'balance', posture: '站姿', type: 'posture', name: '穩穩紅鶴（單腳站雙手叉腰）', baseNum: 5, bonusNum: 8, unit: '秒', baseText: '維持 5 秒', bonusText: '單腳維持 8 秒（或雙手舉高過頭 5 秒）', cue: '雙手叉腰，一隻腳抬高穩穩站住不動！', poseKey: 'stand_oneleg' },
  { id: 'L3-03', difficulty: 'L3', intensity: 2, domain: 'balance', posture: '俯臥', type: 'posture', name: '超級英雄飛翔（俯臥手腳同時離地）', baseNum: 5, bonusNum: 8, unit: '秒', baseText: '維持 5 秒', bonusText: '手腳同時離地維持 8 秒', cue: '趴好，手和腳一起飛離地板變超人！', poseKey: 'prone_superman' },
  { id: 'L3-04', difficulty: 'L3', intensity: 2, domain: 'balance', posture: '仰臥', type: 'posture', name: '小螃蟹桌子（仰姿手腳撐抬臀）', baseNum: 5, bonusNum: 8, unit: '秒', baseText: '維持 5 秒', bonusText: '撐穩維持 8 秒（或輪流輕抬腳尖）', cue: '手和腳踩好，肚子朝天變成平平小桌子！', poseKey: 'supine_crab' },
  { id: 'L3-05', difficulty: 'L3', intensity: 3, domain: 'balance', posture: '側臥', type: 'posture', name: '側邊小閃電（屈膝側棒式）', baseNum: 4, bonusNum: 7, unit: '秒', baseText: '維持 4 秒', bonusText: '上方手舉向天空撐住 7 秒', cue: '側躺手肘撐地，把屁股抬離軟墊！', poseKey: 'side_plank' },
  { id: 'L3-06', difficulty: 'L3', intensity: 3, domain: 'balance', posture: '站姿', type: 'repeat', name: '走獨木橋（腳跟接腳尖直線走）', baseNum: 6, bonusNum: 10, unit: '步', baseText: '走 6 步', bonusText: '雙手叉腰走 10 步（不晃出線）', cue: '腳跟黏住前面腳尖，小心走過獨木橋！', poseKey: 'stand_tandem' },

  // 2. 下肢肌力與跳躍（6 項：強度 1/1/2/2/3/3）
  { id: 'L3-07', difficulty: 'L3', intensity: 1, domain: 'lower', posture: '站姿', type: 'repeat', name: '左右跨線跳（想像線雙腳左右跳）', baseNum: 4, bonusNum: 7, unit: '次', baseText: '來回 4 次', bonusText: '雙腳緊併不落地停頓來回 7 次', cue: '想像地上有一條線，雙腳跳左邊、跳右邊！', poseKey: 'stand_sidejump' },
  { id: 'L3-08', difficulty: 'L3', intensity: 1, domain: 'lower', posture: '站姿', type: 'repeat', name: '前後剪刀跳（雙腳前後交換）', baseNum: 4, bonusNum: 8, unit: '下', baseText: '4 下', bonusText: '搭配雙手前後擺動連跳 8 下', cue: '一腳在前一腳在後，跳起來交換位置！', poseKey: 'stand_scissor' },
  { id: 'L3-09', difficulty: 'L3', intensity: 2, domain: 'lower', posture: '站姿', type: 'repeat', name: '星星開合跳（Jumping Jacks）', baseNum: 5, bonusNum: 8, unit: '下', baseText: '5 下', bonusText: '動作流暢連續跳 8 下', cue: '跳起來變大星星，再跳起來變小鉛筆！', poseKey: 'stand_jack' },
  { id: 'L3-10', difficulty: 'L3', intensity: 2, domain: 'lower', posture: '站姿', type: 'repeat', name: '青蛙連續高跳', baseNum: 4, bonusNum: 7, unit: '下', baseText: '4 下', bonusText: '雙手摸地後全力跳高 7 下', cue: '手摸地板蹲低，像大青蛙用力往上跳！', poseKey: 'stand_frog' },
  { id: 'L3-11', difficulty: 'L3', intensity: 3, domain: 'lower', posture: '站姿', type: 'repeat', name: '單腳連跳三下（原地單腳跳）', baseNum: 3, bonusNum: 5, unit: '下', baseText: '連跳 3 下', bonusText: '同一腳連跳 5 下（不放腳）', cue: '舉起一隻腳，用另一隻腳跳三下！', poseKey: 'stand_hop' },
  { id: 'L3-12', difficulty: 'L3', intensity: 3, domain: 'lower', posture: '站姿', type: 'posture', name: '隱形小椅子（微深蹲靠自己撐住）', baseNum: 5, bonusNum: 8, unit: '秒', baseText: '維持 5 秒', bonusText: '雙手往前平舉蹲穩維持 8 秒', cue: '假裝後面有小椅子，穩穩坐住不動！', poseKey: 'stand_chair' },

  // 3. 雙側協調與跨中線（6 項：強度 1/1/2/2/3/3）
  { id: 'L3-13', difficulty: 'L3', intensity: 1, domain: 'bilateral', posture: '坐姿', type: 'repeat', name: '坐姿交叉碰腳尖（分腿長坐跨中線）', baseNum: 6, bonusNum: 10, unit: '下', baseText: '共 6 下', bonusText: '腰打直左右輪流碰腳尖共 10 下', cue: '坐好雙腳打開，右手碰左腳、左手碰右腳！', poseKey: 'sit_reach' },
  { id: 'L3-14', difficulty: 'L3', intensity: 1, domain: 'bilateral', posture: '跪姿', type: 'repeat', name: '半跪斜角擊掌', baseNum: 6, bonusNum: 10, unit: '下', baseText: '共 6 下', bonusText: '換腳半跪再做一組共 10 下', cue: '單腳跪穩，雙手一起往左上、右上用力拍！', poseKey: 'kneel_twist' },
  { id: 'L3-15', difficulty: 'L3', intensity: 2, domain: 'bilateral', posture: '站姿', type: 'repeat', name: '手肘碰對側膝蓋', baseNum: 6, bonusNum: 10, unit: '下', baseText: '共 6 下', bonusText: '穩定不晃動連做 10 下', cue: '膝蓋抬高，用另一邊的手肘碰碰它！', poseKey: 'stand_cross_knee' },
  { id: 'L3-16', difficulty: 'L3', intensity: 2, domain: 'bilateral', posture: '跪姿', type: 'repeat', name: '四足交替伸手（核心穩定）', baseNum: 6, bonusNum: 8, unit: '下', baseText: '共 6 下', bonusText: '伸手時停住 2 秒再換手共 8 下', cue: '跪好別搖晃，左手向前指、換右手向前指！', poseKey: 'quadruped_wave' },
  { id: 'L3-17', difficulty: 'L3', intensity: 3, domain: 'bilateral', posture: '站姿', type: 'repeat', name: '交叉拍腳踝（手跨中線碰腳）', baseNum: 6, bonusNum: 10, unit: '下', baseText: '共 6 下', bonusText: '加快節奏共 10 下（中間挺直一次）', cue: '彎腰用右手碰左腳，換左手碰右腳！', poseKey: 'stand_cross_ankle' },
  { id: 'L3-18', difficulty: 'L3', intensity: 3, domain: 'bilateral', posture: '仰臥', type: 'repeat', name: '毛毛蟲翻滾（仰臥抱胸滾翻）', baseNum: 2, bonusNum: 4, unit: '次', baseText: '左右各 1 次', bonusText: '雙腳併攏不借手撐地左右各 2 次', cue: '身體縮成毛毛蟲，慢慢翻到另一邊！', poseKey: 'supine_roll' },

  // 4. 上肢肌力與手眼協調（6 項：含 2 姿勢 + 4 重複，強度 1/1/2/2/3/3）
  { id: 'L3-19', difficulty: 'L3', intensity: 1, domain: 'upper', posture: '站姿', type: 'repeat', name: '節奏三連拍（腿→胸→頭頂）', baseNum: 4, bonusNum: 6, unit: '組', baseText: '4 組', bonusText: '加快節奏零失誤做 6 組（最後跳起）', cue: '跟著節奏：拍大腿、拍拍手、頭頂拍一下！', poseKey: 'stand_clap_high' },
  { id: 'L3-20', difficulty: 'L3', intensity: 1, domain: 'upper', posture: '俯臥', type: 'posture', name: '小山丘帳篷（下犬式倒 V）', baseNum: 5, bonusNum: 8, unit: '秒', baseText: '維持 5 秒', bonusText: '腳跟盡量貼地撐住維持 8 秒', cue: '手和腳踩地板，屁股頂高高變三角形山丘！', poseKey: 'prone_downdog' },
  { id: 'L3-21', difficulty: 'L3', intensity: 2, domain: 'upper', posture: '跪姿', type: 'repeat', name: '跪姿點肩膀（斜平板點肩）', baseNum: 6, bonusNum: 10, unit: '下', baseText: '共 6 下', bonusText: '身體拉更直、屁股不晃動共 10 下', cue: '跪姿手撐前面，左手拍右肩、右手拍左肩！', poseKey: 'kneel_pushup' },
  { id: 'L3-22', difficulty: 'L3', intensity: 2, domain: 'upper', posture: '俯臥', type: 'posture', name: '小木板高平板（手掌腳尖撐直）', baseNum: 5, bonusNum: 8, unit: '秒', baseText: '維持 5 秒', bonusText: '身體保持一直線不塌腰維持 8 秒', cue: '撐住像一塊硬硬的小木板，不掉下來！', poseKey: 'prone_plank' },
  { id: 'L3-23', difficulty: 'L3', intensity: 3, domain: 'upper', posture: '轉換', type: 'repeat', name: '大黑熊走路（膝蓋離地熊爬）', baseNum: 6, bonusNum: 10, unit: '步', baseText: '走 6 步', bonusText: '穩健走 10 步（或倒退走 2 步）', cue: '膝蓋不要碰地，像大黑熊手腳並用走！', poseKey: 'prone_bear' },
  { id: 'L3-24', difficulty: 'L3', intensity: 3, domain: 'upper', posture: '轉換', type: 'repeat', name: '螃蟹橫著走（桌子姿橫移）', baseNum: 4, bonusNum: 8, unit: '步', baseText: '橫走 4 步', bonusText: '屁股不掉下，往左 4 步＋往右 4 步', cue: '屁股抬高當螃蟹，橫著往旁邊走走看！', poseKey: 'supine_crab' },

  // 5. 敏捷反應與動作轉換（6 項：含 4 姿勢 + 2 重複，強度 1/1/2/2/3/3）
  { id: 'L3-25', difficulty: 'L3', intensity: 1, domain: 'agility', posture: '站姿', type: 'posture', name: '直線平衡木定格（腳跟接腳尖站）', baseNum: 5, bonusNum: 8, unit: '秒', baseText: '維持 5 秒', bonusText: '雙手叉腰不搖晃維持 8 秒', cue: '一隻腳緊貼另一隻腳前面，穩穩站直！', poseKey: 'stand_tandem' },
  { id: 'L3-26', difficulty: 'L3', intensity: 1, domain: 'agility', posture: '跪姿', type: 'posture', name: '高跪單腳點地平衡（半跪叉腰）', baseNum: 5, bonusNum: 8, unit: '秒', baseText: '維持 5 秒', bonusText: '換腳各維持 5 秒（身體筆直）', cue: '雙手叉腰半跪穩穩不動，像小衛兵！', poseKey: 'kneel_half_stand' },
  { id: 'L3-27', difficulty: 'L3', intensity: 2, domain: 'agility', posture: '轉換', type: 'repeat', name: '寶可夢閃躲滑步（左右橫向併步）', baseNum: 6, bonusNum: 10, unit: '步', baseText: '左右來回 6 步', bonusText: '壓低重心快速橫移 10 步', cue: '像寶可夢閃躲攻擊，左右快速滑步！', poseKey: 'agility_shuffle' },
  { id: 'L3-28', difficulty: 'L3', intensity: 2, domain: 'agility', posture: '仰臥', type: 'posture', name: '仰躺小拱橋抬腳尖（單腳微抬橋式）', baseNum: 4, bonusNum: 6, unit: '秒', baseText: '維持 4 秒', bonusText: '屁股不歪掉，換腳各維持 5 秒', cue: '屁股頂高成小橋，試著輕輕翹起一隻腳尖！', poseKey: 'supine_bridge' },
  { id: 'L3-29', difficulty: 'L3', intensity: 3, domain: 'agility', posture: '站姿', type: 'posture', name: '閃電跳躍急煞（跳起落地單腳定格）', baseNum: 4, bonusNum: 7, unit: '秒', baseText: '落地定格 4 秒', bonusText: '落地穩穩單腳定格 7 秒不放腳', cue: '輕輕一跳再用一隻腳穩穩煞車定格！', poseKey: 'stand_oneleg' },
  { id: 'L3-30', difficulty: 'L3', intensity: 3, domain: 'agility', posture: '轉換', type: 'repeat', name: '坐姿快起立（盤坐不扶手站起來）', baseNum: 3, bonusNum: 5, unit: '次', baseText: '3 次', bonusText: '雙手抱胸不撐地站起來 5 次', cue: '盤腿坐著不用手撐地，一口氣站起來！', poseKey: 'trans_sit_stand' },

  // ========================================================================
  // 等級四：困難（L4・約 5–6 歲＋・30 項｜強度 1:10 / 強度 2:10 / 強度 3:10）
  // ========================================================================
  // 1. 平衡與核心穩定（6 項：全靜態姿勢，強度 1/1/2/2/3/3）
  { id: 'L4-01', difficulty: 'L4', intensity: 1, domain: 'balance', posture: '跪姿', type: 'posture', name: '鳥狗超人（四足舉左手＋右腳）', baseNum: 4, bonusNum: 6, unit: '秒', baseText: '左右各 4 秒', bonusText: '延伸拉直不動，左右各維持 6 秒', cue: '舉起左手和右腳，身體像超人保持平衡！', poseKey: 'quadruped_birddog' },
  { id: 'L4-02', difficulty: 'L4', intensity: 1, domain: 'balance', posture: '坐姿', type: 'posture', name: '高階 V 字船（坐姿雙腳伸直離地）', baseNum: 5, bonusNum: 8, unit: '秒', baseText: '維持 5 秒', bonusText: '雙手高舉保持 V 字維持 8 秒', cue: '背打直、兩隻腳併攏抬離地板變大 V 船！', poseKey: 'sit_vboat' },
  { id: 'L4-03', difficulty: 'L4', intensity: 2, domain: 'balance', posture: '仰臥', type: 'posture', name: '香蕉小船（仰臥頭肩與雙腳微離地）', baseNum: 5, bonusNum: 8, unit: '秒', baseText: '維持 5 秒', bonusText: '雙手往前伸直維持 8 秒', cue: '躺好把頭和腳都微微抬起來，變香蕉船！', poseKey: 'supine_hollow' },
  { id: 'L4-04', difficulty: 'L4', intensity: 2, domain: 'balance', posture: '站姿', type: 'posture', name: '閉眼大樹（閉眼單腳／直線站）', baseNum: 5, bonusNum: 8, unit: '秒', baseText: '維持 5 秒', bonusText: '閉眼單腳站立維持 8 秒', cue: '站穩之後閉上眼睛，挑戰不被風吹倒！', poseKey: 'stand_oneleg' },
  { id: 'L4-05', difficulty: 'L4', intensity: 3, domain: 'balance', posture: '站姿', type: 'posture', name: '飛翔小飛機（單腳前傾 T 字）', baseNum: 5, bonusNum: 8, unit: '秒', baseText: '維持 5 秒', bonusText: '身體更水平維持 8 秒（或雙腳各 5 秒）', cue: '雙手張開，身體前傾、一腳往後伸直飛！', poseKey: 'stand_airplane' },
  { id: 'L4-06', difficulty: 'L4', intensity: 3, domain: 'balance', posture: '側臥', type: 'posture', name: '閃電直腿側棒（直腿舉手）', baseNum: 5, bonusNum: 8, unit: '秒', baseText: '維持 5 秒', bonusText: '撐直維持 8 秒（或微抬上方一腳）', cue: '側邊撐直起來，上面的手高舉天空變閃電！', poseKey: 'side_plank' },

  // 2. 下肢肌力與跳躍（6 項：強度 1/1/2/2/3/3）
  { id: 'L4-07', difficulty: 'L4', intensity: 1, domain: 'lower', posture: '站姿', type: 'repeat', name: '小鴨子走路（全蹲姿前行）', baseNum: 6, bonusNum: 10, unit: '步', baseText: '走 6 步', bonusText: '屁股不抬高連續走 10 步', cue: '屁股蹲低低，像小鴨子一步一步往前走！', poseKey: 'stand_duck' },
  { id: 'L4-08', difficulty: 'L4', intensity: 1, domain: 'lower', posture: '站姿', type: 'repeat', name: '超級單腳跳（原地單腳連跳）', baseNum: 6, bonusNum: 10, unit: '下', baseText: '連跳 6 下', bonusText: '連跳 10 下（或雙腳各連跳 5 下）', cue: '用單腳連續跳六下，不能放下另一隻腳！', poseKey: 'stand_hop' },
  { id: 'L4-09', difficulty: 'L4', intensity: 2, domain: 'lower', posture: '站姿', type: 'repeat', name: '火箭深蹲跳（深蹲全力上跳）', baseNum: 5, bonusNum: 8, unit: '下', baseText: '5 下', bonusText: '連續落地馬上再跳 8 下', cue: '蹲低倒數三二一，像火箭衝上天空！', poseKey: 'stand_frog' },
  { id: 'L4-10', difficulty: 'L4', intensity: 2, domain: 'lower', posture: '站姿', type: 'repeat', name: '單腳側跳（單腳左右跨線跳）', baseNum: 4, bonusNum: 6, unit: '次', baseText: '來回 4 次', bonusText: '單腳連續來回 6 次（不放另一腳）', cue: '用一隻腳往左跳、再往右跳，穩穩落地！', poseKey: 'stand_sidejump' },
  { id: 'L4-11', difficulty: 'L4', intensity: 3, domain: 'lower', posture: '站姿', type: 'repeat', name: '大爆炸星形跳（空中大字張開）', baseNum: 4, bonusNum: 7, unit: '下', baseText: '4 下', bonusText: '空中張開更明顯、連做 7 下', cue: '跳到空中手腳張大大，落地時縮成小球！', poseKey: 'stand_starjump' },
  { id: 'L4-12', difficulty: 'L4', intensity: 3, domain: 'lower', posture: '站姿', type: 'repeat', name: '弓箭步交換跳（原地分腿跳換腳）', baseNum: 4, bonusNum: 8, unit: '下', baseText: '4 下', bonusText: '落地屈膝緩衝連續換腳 8 下', cue: '大步前後跳起交換腳，像超級英雄落地！', poseKey: 'stand_scissor' },

  // 3. 雙側協調與跨中線（6 項：強度 1/1/2/2/3/3）
  { id: 'L4-13', difficulty: 'L4', intensity: 1, domain: 'bilateral', posture: '跪姿', type: 'repeat', name: '騎士跨中線扭轉（半跪肘碰膝）', baseNum: 6, bonusNum: 10, unit: '下', baseText: '共 6 下', bonusText: '換腳半跪兩邊都做共 10 下', cue: '單膝跪穩，轉動身體用手肘碰對側膝蓋！', poseKey: 'kneel_twist' },
  { id: 'L4-14', difficulty: 'L4', intensity: 1, domain: 'bilateral', posture: '坐姿', type: 'repeat', name: '坐姿俄式轉體（微抬腳左右點墊）', baseNum: 6, bonusNum: 10, unit: '下', baseText: '共 6 下', bonusText: '雙腳保持離地左右點墊共 10 下', cue: '坐成小船姿，雙手合十左邊點、右邊點！', poseKey: 'sit_twist' },
  { id: 'L4-15', difficulty: 'L4', intensity: 2, domain: 'bilateral', posture: '仰臥', type: 'repeat', name: '反手死蟲（仰臥對側手腳伸直）', baseNum: 6, bonusNum: 10, unit: '下', baseText: '共 6 下', bonusText: '慢速控制腰不拱起共 10 下', cue: '像翻肚小甲蟲，左手配右腳一起往外伸！', poseKey: 'supine_deadbug' },
  { id: 'L4-16', difficulty: 'L4', intensity: 2, domain: 'bilateral', posture: '站姿', type: 'repeat', name: '交叉開合跳（收回手腳打叉）', baseNum: 5, bonusNum: 8, unit: '下', baseText: '5 下', bonusText: '節奏流暢不亂拍連跳 8 下', cue: '打開像星星，收回來時手腳打叉叉！', poseKey: 'stand_jack' },
  { id: 'L4-17', difficulty: 'L4', intensity: 3, domain: 'bilateral', posture: '站姿', type: 'repeat', name: '原地墊步跳（Skipping）', baseNum: 6, bonusNum: 10, unit: '下', baseText: '6 下', bonusText: '膝蓋抬更高搭配擺臂連做 10 下', cue: '像快樂小精靈，墊步抬膝輕輕跳起來！', poseKey: 'stand_run' },
  { id: 'L4-18', difficulty: 'L4', intensity: 3, domain: 'bilateral', posture: '俯臥', type: 'repeat', name: '快腳登山者（高平板提膝跑）', baseNum: 8, bonusNum: 12, unit: '下', baseText: '共 8 下', bonusText: '屁股不翹高加快跑 12 下', cue: '雙手撐地，兩隻腳像在爬山快速跑！', poseKey: 'prone_climber' },

  // 4. 上肢肌力與手眼協調（6 項：含 2 姿勢 + 4 重複，強度 1/1/2/2/3/3）
  { id: 'L4-19', difficulty: 'L4', intensity: 1, domain: 'upper', posture: '跪姿', type: 'repeat', name: '四足平衡畫大圈（舉腳＋手畫圈）', baseNum: 6, bonusNum: 10, unit: '圈', baseText: '左右各 3 圈', bonusText: '身體不歪，左右各畫 5 大圈', cue: '抬起一隻腳穩住，另一隻手在前面畫大圈！', poseKey: 'quadruped_birddog' },
  { id: 'L4-20', difficulty: 'L4', intensity: 1, domain: 'upper', posture: '俯臥', type: 'posture', name: '倒三角舉尾巴（下犬式舉單腳）', baseNum: 3, bonusNum: 5, unit: '秒', baseText: '左右各 3 秒', bonusText: '腳舉更高伸直，左右各維持 5 秒', cue: '做出大三角山丘，把一隻腳像尾巴舉高！', poseKey: 'prone_downdog_leg' },
  { id: 'L4-21', difficulty: 'L4', intensity: 2, domain: 'upper', posture: '俯臥', type: 'repeat', name: '木板點肩膀（高平板摸對側肩）', baseNum: 6, bonusNum: 10, unit: '下', baseText: '共 6 下', bonusText: '身體穩定不搖晃共 10 下', cue: '撐住像硬木板，輪流用一隻手輕輕摸肩膀！', poseKey: 'prone_plank' },
  { id: 'L4-22', difficulty: 'L4', intensity: 2, domain: 'upper', posture: '俯臥', type: 'posture', name: '超人棒式抬單腳（平板舉一腳）', baseNum: 4, bonusNum: 6, unit: '秒', baseText: '左右各 4 秒', bonusText: '保持腰部平穩，左右各撐 6 秒', cue: '撐好平板木板，把一隻腳往後輕輕抬高！', poseKey: 'prone_plank' },
  { id: 'L4-23', difficulty: 'L4', intensity: 3, domain: 'upper', posture: '轉換', type: 'repeat', name: '毛毛蟲爬行（站姿前爬平板收回）', baseNum: 3, bonusNum: 5, unit: '次', baseText: '3 次', bonusText: '做 5 次（變平板時停留 2 秒）', cue: '手摸地板往前爬變木板，再爬回來站好！', poseKey: 'prone_plank' },
  { id: 'L4-24', difficulty: 'L4', intensity: 3, domain: 'upper', posture: '轉換', type: 'repeat', name: '簡易小波比（蹲→平板→衝天跳）', baseNum: 3, bonusNum: 5, unit: '次', baseText: '3 次', bonusText: '流暢連續完成 5 次', cue: '蹲下撐地腳往後跳，收回來衝天跳起來！', poseKey: 'prone_burpee' },

  // 5. 敏捷反應與動作轉換（6 項：含 4 姿勢 + 2 重複，強度 1/1/2/2/3/3）
  { id: 'L4-25', difficulty: 'L4', intensity: 1, domain: 'agility', posture: '仰臥', type: 'posture', name: '單腳螃蟹桌（桌子姿伸直一腳）', baseNum: 4, bonusNum: 7, unit: '秒', baseText: '維持 4 秒', bonusText: '左右腳各伸直維持 5 秒不塌臀', cue: '變身小桌子，再把一隻腳往前伸直！', poseKey: 'supine_crab' },
  { id: 'L4-26', difficulty: 'L4', intensity: 1, domain: 'agility', posture: '站姿', type: 'posture', name: '單腳踮腳尖小樹（高階單側穩定）', baseNum: 4, bonusNum: 7, unit: '秒', baseText: '維持 4 秒', bonusText: '雙手叉腰穩穩墊腳維持 7 秒', cue: '雙腳併攏墊腳尖，像芭蕾舞者站穩不動！', poseKey: 'stand_tiptoe' },
  { id: 'L4-27', difficulty: 'L4', intensity: 2, domain: 'agility', posture: '轉換', type: 'repeat', name: '閃電 180 度轉身跳', baseNum: 4, bonusNum: 6, unit: '次', baseText: '4 次', bonusText: '左右方向各跳轉 3 次（落地穩住）', cue: '雙腳用力跳起轉半圈向後看，穩穩落地！', poseKey: 'agility_turn' },
  { id: 'L4-28', difficulty: 'L4', intensity: 2, domain: 'agility', posture: '側臥', type: 'posture', name: '側臥海星平衡（側撐同時抬手腳）', baseNum: 4, bonusNum: 7, unit: '秒', baseText: '維持 4 秒', bonusText: '身體成一條直線維持 7 秒', cue: '側撐起來把手腳打開變成閃亮大海星！', poseKey: 'side_plank' },
  { id: 'L4-29', difficulty: 'L4', intensity: 3, domain: 'agility', posture: '站姿', type: 'posture', name: '弓箭步英雄定格（低弓箭步舉雙手）', baseNum: 5, bonusNum: 8, unit: '秒', baseText: '維持 5 秒', bonusText: '換腳各維持 6 秒（膝蓋不晃動）', cue: '跨出大弓箭步，雙手高舉變身超級英雄！', poseKey: 'stand_chair' },
  { id: 'L4-30', difficulty: 'L4', intensity: 3, domain: 'agility', posture: '轉換', type: 'repeat', name: '俯臥快起衝刺（趴地→快速站起跳）', baseNum: 3, bonusNum: 5, unit: '次', baseText: '3 次', bonusText: '流暢完成 5 次（站起拍頭頂一下）', cue: '趴在軟墊上，聽到口令馬上爬起來衝天跳！', poseKey: 'prone_burpee' }
];

// 標準化兒科物理治療動作插畫清單（支援 👦 男孩 / 👧 女孩雙套切換，存於 assets/exercises/boy/ 與 girl/）
window.PLAKORO_DATA.EXERCISE_ART_VERSION = '53';
window.PLAKORO_DATA.EXERCISE_ART_MANIFEST = {
  'L1-01': { boy: true , girl: true , layout: 'square' },
  'L1-02': { boy: true , girl: true , layout: 'square' },
  'L1-03': { boy: true , girl: true , layout: 'square' },
  'L1-04': { boy: true , girl: true , layout: 'square' },
  'L1-05': { boy: true , girl: true , layout: 'square' },
  'L1-06': { boy: true , girl: true , layout: 'square' },
  'L1-07': { boy: true , girl: true , layout: 'square' },
  'L1-08': { boy: true , girl: true , layout: 'square' },
  'L1-09': { boy: true , girl: true , layout: 'square' },
  'L1-10': { boy: true , girl: true , layout: 'square' },
  'L1-11': { boy: true , girl: true , layout: 'wide' },
  'L1-12': { boy: true , girl: true , layout: 'square' },
  'L1-13': { boy: true , girl: true , layout: 'square' },
  'L1-14': { boy: true , girl: true , layout: 'square' },
  'L1-15': { boy: true , girl: true , layout: 'square' },
  'L1-16': { boy: true , girl: true , layout: 'square' },
  'L1-17': { boy: true , girl: true , layout: 'square' },
  'L1-18': { boy: true , girl: true , layout: 'square' },
  'L1-19': { boy: true , girl: true , layout: 'square' },
  'L1-20': { boy: true , girl: true , layout: 'square' },
  'L1-21': { boy: true , girl: true , layout: 'square' },
  'L1-22': { boy: true , girl: true , layout: 'square' },
  'L1-23': { boy: true , girl: true , layout: 'square' },
  'L1-24': { boy: true , girl: true , layout: 'square' },
  'L1-25': { boy: true , girl: true , layout: 'square' },
  'L1-26': { boy: true , girl: true , layout: 'square' },
  'L1-27': { boy: true , girl: true , layout: 'wide' },
  'L1-28': { boy: true , girl: true , layout: 'square' },
  'L1-29': { boy: true , girl: true , layout: 'wide' },
  'L1-30': { boy: true , girl: true , layout: 'square' },
  'L2-01': { boy: true , girl: true , layout: 'square' },
  'L2-02': { boy: true , girl: true , layout: 'square' },
  'L2-03': { boy: true , girl: true , layout: 'square' },
  'L2-04': { boy: true , girl: true , layout: 'square' },
  'L2-05': { boy: true , girl: true , layout: 'square' },
  'L2-06': { boy: true , girl: true , layout: 'square' },
  'L2-07': { boy: true , girl: true , layout: 'square' },
  'L2-08': { boy: true , girl: true , layout: 'wide' },
  'L2-09': { boy: true , girl: true , layout: 'square' },
  'L2-10': { boy: true , girl: true , layout: 'wide' },
  'L2-11': { boy: true , girl: true , layout: 'wide' },
  'L2-12': { boy: true , girl: true , layout: 'square' },
  'L2-13': { boy: true , girl: true , layout: 'square' },
  'L2-14': { boy: true , girl: true , layout: 'square' },
  'L2-15': { boy: true , girl: true , layout: 'square' },
  'L2-16': { boy: true , girl: true , layout: 'square' },
  'L2-17': { boy: true , girl: true , layout: 'wide' },
  'L2-18': { boy: true , girl: true , layout: 'square' },
  'L2-19': { boy: true , girl: true , layout: 'wide' },
  'L2-20': { boy: true , girl: true , layout: 'square' },
  'L2-21': { boy: true , girl: true , layout: 'square' },
  'L2-22': { boy: true , girl: true , layout: 'square' },
  'L2-23': { boy: true , girl: true , layout: 'square' },
  'L2-24': { boy: true , girl: true , layout: 'square' },
  'L2-25': { boy: true , girl: true , layout: 'square' },
  'L2-26': { boy: true , girl: true , layout: 'square' },
  'L2-27': { boy: true , girl: true , layout: 'square' },
  'L2-28': { boy: true , girl: true , layout: 'wide' },
  'L2-29': { boy: true , girl: true , layout: 'square' },
  'L2-30': { boy: true , girl: true , layout: 'wide' },
  'L3-01': { boy: true , girl: true , layout: 'square' },
  'L3-02': { boy: true , girl: true , layout: 'square' },
  'L3-03': { boy: true , girl: true , layout: 'square' },
  'L3-04': { boy: true , girl: true , layout: 'square' },
  'L3-05': { boy: true , girl: true , layout: 'square' },
  'L3-06': { boy: true , girl: true , layout: 'square' },
  'L3-07': { boy: true , girl: true , layout: 'square' },
  'L3-08': { boy: true , girl: true , layout: 'square' },
  'L3-09': { boy: true , girl: true , layout: 'wide' },
  'L3-10': { boy: true , girl: true , layout: 'wide' },
  'L3-11': { boy: true , girl: true , layout: 'square' },
  'L3-12': { boy: true , girl: true , layout: 'square' },
  'L3-13': { boy: true , girl: true , layout: 'square' },
  'L3-14': { boy: true , girl: true , layout: 'square' },
  'L3-15': { boy: true , girl: true , layout: 'square' },
  'L3-16': { boy: true , girl: true , layout: 'square' },
  'L3-17': { boy: true , girl: true , layout: 'square' },
  'L3-18': { boy: true , girl: true , layout: 'wide' },
  'L3-19': { boy: true , girl: true , layout: 'square' },
  'L3-20': { boy: true , girl: true , layout: 'square' },
  'L3-21': { boy: true , girl: true , layout: 'square' },
  'L3-22': { boy: true , girl: true , layout: 'square' },
  'L3-23': { boy: true , girl: true , layout: 'square' },
  'L3-24': { boy: true , girl: true , layout: 'square' },
  'L3-25': { boy: true , girl: true , layout: 'square' },
  'L3-26': { boy: true , girl: true , layout: 'square' },
  'L3-27': { boy: true , girl: true , layout: 'square' },
  'L3-28': { boy: true , girl: true , layout: 'square' },
  'L3-29': { boy: true , girl: true , layout: 'wide' },
  'L3-30': { boy: true , girl: true , layout: 'wide' },
  'L4-01': { boy: true , girl: true , layout: 'square' },
  'L4-02': { boy: true , girl: true , layout: 'square' },
  'L4-03': { boy: true , girl: true , layout: 'square' },
  'L4-04': { boy: true , girl: true , layout: 'square' },
  'L4-05': { boy: true , girl: true , layout: 'square' },
  'L4-06': { boy: true , girl: true , layout: 'square' },
  'L4-07': { boy: true , girl: true , layout: 'square' },
  'L4-08': { boy: true , girl: true , layout: 'square' },
  'L4-09': { boy: true , girl: true , layout: 'wide' },
  'L4-10': { boy: true , girl: true , layout: 'square' },
  'L4-11': { boy: true , girl: true , layout: 'wide' },
  'L4-12': { boy: true , girl: true , layout: 'wide' },
  'L4-13': { boy: true , girl: true , layout: 'square' },
  'L4-14': { boy: true , girl: true , layout: 'square' },
  'L4-15': { boy: true , girl: true , layout: 'square' },
  'L4-16': { boy: true , girl: true , layout: 'wide' },
  'L4-17': { boy: true , girl: true , layout: 'square' },
  'L4-18': { boy: true , girl: true , layout: 'square' },
  'L4-19': { boy: true , girl: true , layout: 'square' },
  'L4-20': { boy: true , girl: true , layout: 'square' },
  'L4-21': { boy: true , girl: true , layout: 'square' },
  'L4-22': { boy: true , girl: true , layout: 'square' },
  'L4-23': { boy: true , girl: true , layout: 'wide' },
  'L4-24': { boy: true , girl: true , layout: 'wide' },
  'L4-25': { boy: true , girl: true , layout: 'square' },
  'L4-26': { boy: true , girl: true , layout: 'square' },
  'L4-27': { boy: true , girl: true , layout: 'wide' },
  'L4-28': { boy: true , girl: true , layout: 'square' },
  'L4-29': { boy: true , girl: true , layout: 'square' },
  'L4-30': { boy: true , girl: true , layout: 'wide' }
};

window.PLAKORO_DATA.getExerciseArt = function (exerciseId, preferredGender) {
  const manifest = window.PLAKORO_DATA.EXERCISE_ART_MANIFEST || {};
  const extraManifest = window.PLAKORO_DATA.EXTRA_ART_MANIFEST || {};
  const entry = manifest[exerciseId] || extraManifest[exerciseId];
  if (!entry) return null;
  const v = window.PLAKORO_DATA.EXERCISE_ART_VERSION || '53';
  if (entry.coop) {
    return {
      url: `assets/exercises/coop/${exerciseId}.jpg?v=${v}`,
      layout: entry.layout || 'square',
      gender: 'coop'
    };
  }
  const pref = preferredGender === 'girl' ? 'girl' : 'boy';
  const alt = pref === 'girl' ? 'boy' : 'girl';
  const chosen = entry[pref] ? pref : (entry[alt] ? alt : null);
  if (!chosen) return null;
  return {
    url: `assets/exercises/${chosen}/${exerciseId}.jpg?v=${v}`,
    layout: entry.layout || 'square',
    gender: chosen
  };
};

window.PLAKORO_DATA.getArtCoverageCount = function (preferredGender) {
  const manifest = window.PLAKORO_DATA.EXERCISE_ART_MANIFEST || {};
  const extraManifest = window.PLAKORO_DATA.EXTRA_ART_MANIFEST || {};
  const pref = preferredGender === 'girl' ? 'girl' : 'boy';
  const allEntries = Object.values(manifest).concat(Object.values(extraManifest));
  return allEntries.filter((e) => e && (e.coop || e[pref])).length;
};

// 依招式分階（tier 1/2/3）建立顯示標籤與建議劑量（動作本身已依招式強度精準抽取對應 intensity 1/2/3！）
window.PLAKORO_DATA.getScaledExercise = function (exercise, moveTier) {
  const tier = moveTier || exercise.intensity || 1;
  const intObj = window.PLAKORO_DATA.INTENSITIES[exercise.intensity || tier] || window.PLAKORO_DATA.INTENSITIES[1];
  const tierBadge = tier === 3
    ? `⭐⭐⭐ 大招・${intObj.label}`
    : (tier === 2 ? `⭐⭐ 中招・${intObj.label}` : `⭐ 輕招・${intObj.label}`);
  const gender = (typeof window !== 'undefined' && window.PLAKORO_DEMO_GENDER) || 'boy';
  const art = window.PLAKORO_DATA.getExerciseArt(exercise.id, gender);

  return {
    ...exercise,
    imageUrl: art ? art.url : null,
    artLayout: art ? art.layout : null,
    scaledBase: exercise.baseNum,
    scaledBonus: exercise.bonusNum,
    baseDisplay: exercise.baseText,
    bonusDisplay: exercise.bonusText,
    tierBadge,
    timerSeconds: exercise.unit === '秒' ? exercise.baseNum : 0
  };
};
