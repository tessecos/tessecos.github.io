/**
- Burn Notes PWA — Default Freehand Ink Drawing / Handwriting Mode (with Keyboard Typing in Settings),
- Procedural Antique Parchment, 3-Match Vintage Matchbox, Red-Phosphorus Striker & 3x Slower Calm Burn.
 */
(function () {
  const I18N = {
    en: {
      pageTitle: 'Burn Notes · Write it down, burn it away',
      brandTitle: 'Burn Notes',
      privacyLabel: 'Zero-Trace',
      privacyTitle: 'Everything stays on this device and is wiped from memory once burned. The burn video is kept only in this tab until you download it or take another sheet. Nothing is ever uploaded.',
      langSwitch: '中文',
      installLabel: 'Install',
      doneWriting: 'Done',
      drawPlaceholder:
        'Write or draw anything with your finger or mouse…<br/><br/>Then take a match below and burn it to ash.',
      typePlaceholder:
        'Write down what weighs on you — an unsent apology, a 3 AM spiral, a worry, or a secret...\n\nTake a match below, strike it, and watch it all turn to ash.',
      charEmptyDraw: 'Write or draw freely · Gone once burned',
      charEmptyType: 'Write freely · Gone forever once burned',
      charCount: (n) => `${n} chars · Wiped once burned`,
      drawReadyStatus: 'Ready to burn',
      undoBtn: 'Undo',
      clearBtn: 'Clear',
      tuckBtn: 'Fold & Save',
      releaseQuotes: [
        'Gone to ashes, carried away by the wind.',
        'The weight is gone. Only quiet remains.',
        'Where the embers fade, your mind rests.',
        'Every word is dust now, leaving zero trace.',
        'Letting go isn’t forgetting — it’s choosing peace.'
      ],
      releaseSub: 'Wiped completely from memory. Nothing was saved or uploaded.',
      releaseSubVideo: 'Nothing was saved or uploaded. The burn video lives only in this tab until you download it.',
      newNote: 'Take Another Sheet',
      recLabel: 'REC',
      videoDownload: 'Download the video',
      videoShare: 'Save / share the video',
      videoMaking: 'Making your video…',
      videoNoRec: 'This browser can\u2019t record video. Try a recent Chrome or Safari.',
      videoFail: 'The video couldn\u2019t be recorded.',
      videoInfo: (sec, mb, fmt) => `Video ${sec} s · ${mb} MB · ${fmt} · stays on this device`,
      shareVideo: 'Share video',
      shareLink: 'Share link',
      copyLink: 'Copy link',
      copied: 'Link copied',
      copyFail: 'Couldn’t copy the link',
      shareFail: 'Sharing didn’t work. Download the video instead.',
      appHint: 'Douyin, TikTok, Xiaohongshu, Instagram, WeChat: download the video, then post it in the app.',
      shareText: 'I wrote it down and burned it to ash. Try Burn Notes:',
      sleeveText: 'MATCH',
      strikerWatermark: 'STRIKE HERE',
      hintIdle: (n) => `Take a match (${n} left) and strike on the right`,
      hintHoldingUnlit: 'Swipe fast across the red striker strip on the right',
      hintSlowScrape: 'Swipe a bit faster across the red striker to light it',
      hintPickFirst: 'Pick a match from the matchbox on the left first',
      hintLit: 'Match lit · Bring the flame to the parchment to ignite',
      hintDying: 'Parchment ignited · Match flame is slowly dying out',
      hintOutHold: 'Match out · Release to drop the spent stick',
      hintBurningMore: (n) => `Turning to ash · ${n} match${n === 1 ? '' : 'es'} left if you want another corner`,
      hintBurningDone: 'Turning to ash · Watching it fade away',
      toastRestock: '3 fresh matches added to the matchbox',
      toastTucked: 'Folded into local notes — unfold anytime to burn',
      toastUnfolded: 'Note unfolded — take a match below to burn it',
      toastClearedAll: 'All saved notes permanently erased',
      toastInstalled: 'Burn Notes installed for offline use',
      soundTapHint: 'Tap anywhere once to turn on sound',
      installFailed: 'Install did not start. Use the browser menu → Install app / Add to Home screen.',
      settingsBtnTitle: 'Settings',
      settingsTitle: 'Settings',
      installSettingLabel: 'Install to Home Screen',
      installSettingDesc: 'Use Burn Notes like an app, even offline',
      installSettingBtn: 'Install',
      installedBtn: 'Installed',
      installedDesc: 'Already installed. Open it from your home screen.',
      installIOS: 'In Safari, tap the Share button, then choose “Add to Home Screen”.',
      installIOSOther: 'Open this page in Safari, tap Share, then choose “Add to Home Screen”.',
      installManual: 'Open the browser menu (⋮) and choose “Install app” or “Add to Home screen”.',
      soundLabel: 'Fire & Match Sound',
      soundDesc: 'Crackling embers, match strike & pen whisper',
      modeLabel: 'Writing Mode',
      modeDesc: 'Handwrite or sketch directly, or switch to keyboard typing',
      modeDraw: 'Draw / Write',
      modeType: 'Keyboard Type',
      speedLabel: 'Burn Speed',
      speedDesc: 'How quickly flames consume the parchment',
      speedSlow: 'Lingering',
      speedDefault: 'Calm',
      speedSteady: 'Steady',
      speedFast: 'Brisk',
      drawerTitle: 'Folded Notes',
      drawerSubtitle: 'Stored only in this browser — erased forever once burned',
      drawerEmpty: 'No folded notes.<br/>Every burned sheet is gone forever without a trace.',
      savedDrawingLabel: 'Handwritten / Sketch Note',
      savedAtPrefix: (t) => `Saved ${t}`,
      unfoldBtn: 'Unfold',
      destroyAllBtn: 'Destroy All Saved Notes',
      periods: { lateNight: 'Late Night', morning: 'Morning', day: 'Day', dusk: 'Dusk', night: 'Night' }
    },
    zh: {
      pageTitle: '焚笺 · Burn Notes',
      brandTitle: '焚笺',
      privacyLabel: '本地无痕',
      privacyTitle: '所有内容只留在本机，焚毁后彻底清零；焚烧视频只保存在当前页面，下载或再取一张纸后即清除，无任何网络上传',
      langSwitch: 'EN',
      installLabel: '安装',
      doneWriting: '完成',
      drawPlaceholder:
        '用手指或鼠标直接写下心事，或随意涂画……<br/><br/>完成后从下方取火柴划燃，亲手烧成灰烬。',
      typePlaceholder:
        '在这张古旧羊皮纸上，写下你想放下的心事、执念或秘密……\n\n写完后，从火柴盒取出一根火柴划燃，亲手将它烧成灰烬。',
      charEmptyDraw: '随意手写或涂画 · 焚后彻底归零',
      charEmptyType: '落笔无悔 · 焚后归零',
      charCount: (n) => `已写 ${n} 字 · 焚后彻底抹除`,
      drawReadyStatus: '已落墨',
      undoBtn: '撤销',
      clearBtn: '重写',
      tuckBtn: '折好暂存',
      releaseQuotes: [
        '已化为灰烬，随风散去。',
        '一切已成过往，此刻只剩轻盈。',
        '火光熄灭之处，心事归于沉静。',
        '字句皆成微尘，不再留存痕迹。',
        '放下即是释然，今夜无事挂心头。'
      ],
      releaseSub: '羊皮残笺与墨迹已彻底焚毁抹除，未留任何痕迹。',
      releaseSubVideo: '没有保存或上传任何内容，焚烧视频只留在当前页面，下载与否由你决定。',
      newNote: '再取一张羊皮笺',
      recLabel: '录制中',
      videoDownload: '下载焚烧视频',
      videoShare: '保存 / 分享视频',
      videoMaking: '视频生成中……',
      videoNoRec: '这个浏览器不支持录制视频，换用新版 Chrome 或 Safari 试试。',
      videoFail: '视频没有录制成功。',
      videoInfo: (sec, mb, fmt) => `视频 ${sec} 秒 · ${mb} MB · ${fmt} · 仅保存在本机`,
      shareVideo: '分享视频',
      shareLink: '分享链接',
      copyLink: '复制链接',
      copied: '链接已复制',
      copyFail: '没能复制链接',
      shareFail: '分享没有成功，可以先下载视频。',
      appHint: '抖音、小红书、Instagram、TikTok、微信：下载视频后在 App 里发布即可。',
      shareText: '把心事写下来，亲手烧成了灰烬。试试「焚笺」：',
      sleeveText: '火柴',
      strikerWatermark: '擦火磷面',
      hintIdle: (n) => `从火柴盒取火柴（剩 ${n} 根），在右侧红磷面划燃`,
      hintHoldingUnlit: '持火柴在右侧红磷擦火面上快速划过点着',
      hintSlowScrape: '稍微用力在右侧红磷面上快速划过，即可擦燃火柴',
      hintPickFirst: '请先从左侧火柴盒里取出一根火柴，再移到红磷面上划燃',
      hintLit: '火柴已点着 · 移动火柴靠近羊皮笺即可引燃',
      hintDying: '羊皮笺已引燃 · 火柴即将慢慢燃尽',
      hintOutHold: '火柴已熄灭 · 松开鼠标丢弃火柴梗',
      hintBurningMore: (n) => `火苗蔓延中 · 盒内还剩 ${n} 根火柴可取用助燃`,
      hintBurningDone: '火苗蔓延中 · 静待残笺化为灰烬',
      toastRestock: '已往火柴盒里添入三根新火柴',
      toastTucked: '已折好收进暂存夹，随时可取出焚毁',
      toastUnfolded: '已取出羊皮笺，从火柴盒取火柴划燃即可烧掉',
      toastClearedAll: '全部暂存羊皮笺已彻底清除',
      toastInstalled: '已安装「焚笺」到桌面，随时离线可用',
      soundTapHint: '轻点一下屏幕，开启声音',
      installFailed: '没能弹出安装窗口，请用浏览器菜单里的「安装应用 / 添加到主屏幕」。',
      settingsBtnTitle: '设置',
      settingsTitle: '设置',
      installSettingLabel: '安装到桌面',
      installSettingDesc: '像 App 一样从桌面打开，断网也能用',
      installSettingBtn: '安装',
      installedBtn: '已安装',
      installedDesc: '已经安装好了，可以从桌面直接打开。',
      installIOS: '在 Safari 里点底部的「分享」按钮，再选「添加到主屏幕」。',
      installIOSOther: '请用 Safari 打开本页，点「分享」，再选「添加到主屏幕」。',
      installManual: '打开浏览器菜单（⋮），选择「安装应用」或「添加到主屏幕」。',
      soundLabel: '火焰与火柴音效',
      soundDesc: '擦火柴、火焰噼啪与落笔纸声',
      modeLabel: '书写方式',
      modeDesc: '默认直接手写或绘画，也可切换为键盘打字',
      modeDraw: '手写 / 绘画',
      modeType: '键盘打字',
      speedLabel: '燃烧速度',
      speedDesc: '火苗在羊皮纸上蔓延的快慢',
      speedSlow: '极慢',
      speedDefault: '舒缓',
      speedSteady: '适中',
      speedFast: '较快',
      drawerTitle: '暂存的羊皮笺',
      drawerSubtitle: '仅保存在本机浏览器，取出焚毁后即永久消失',
      drawerEmpty: '暂存夹是空的。<br/>所有烧掉的羊皮残笺均已彻底化灰消失。',
      savedDrawingLabel: '手绘 / 手写残笺',
      savedAtPrefix: (t) => `暂存于 ${t}`,
      unfoldBtn: '取出铺平',
      destroyAllBtn: '清空并销毁全部暂存纸条',
      periods: { lateNight: '深夜', morning: '晨', day: '昼', dusk: '傍晚', night: '夜' }
    }
  };

  const STORAGE_SLIPS_KEY = 'burn_notes_saved_slips_v1';
  const STORAGE_LANG_KEY = 'burn_notes_lang_v1';
  const STORAGE_SPEED_KEY = 'burn_notes_speed_v4';
  const STORAGE_MODE_KEY = 'burn_notes_mode_v1';

  let lang = 'en';
  try {
    const savedLang = localStorage.getItem(STORAGE_LANG_KEY);
    if (savedLang === 'zh' || savedLang === 'en') lang = savedLang;
  } catch (_) {}

  // Default strictly to Freehand Draw / Handwrite mode ('draw'); keyboard typing ('type') is inside Settings
  let inputMode = 'draw';
  try {
    const savedMode = localStorage.getItem(STORAGE_MODE_KEY);
    if (savedMode === 'type' || savedMode === 'draw') inputMode = savedMode;
  } catch (_) {}

  function t() {
    return I18N[lang] || I18N.en;
  }

  // DOM Elements
  const root = document.documentElement;
  const brandTitleEl = document.getElementById('brand-title');
  const privacyPillEl = document.getElementById('privacy-pill');
  const privacyLabelEl = document.getElementById('privacy-label');
  const langBtn = document.getElementById('lang-btn');
  const keyboardDoneBtn = document.getElementById('keyboard-done-btn');
  const installBtn = document.getElementById('install-btn');
  const installLabelEl = document.getElementById('install-label');
  const settingsInstallBtn = document.getElementById('settings-install-btn');
  const installSettingLabelEl = document.getElementById('install-setting-label');
  const installSettingDescEl = document.getElementById('install-setting-desc');

  const noteCard = document.getElementById('note-card');
  const parchmentCanvas = document.getElementById('parchment-canvas');
  const drawStage = document.getElementById('draw-stage');
  const drawCanvas = document.getElementById('draw-canvas');
  const drawCtx = drawCanvas.getContext('2d');
  const drawPlaceholder = document.getElementById('draw-placeholder');
  const noteInput = document.getElementById('note-input');
  const noteDate = document.getElementById('note-date');
  const charInfo = document.getElementById('char-info');
  const undoBtn = document.getElementById('undo-btn');
  const clearDrawBtn = document.getElementById('clear-draw-btn');
  const tuckBtn = document.getElementById('tuck-btn');

  const burnCanvas = document.getElementById('burn-canvas');
  const fxCanvas = document.getElementById('fx-canvas');
  const matchStation = document.getElementById('match-station');
  const matchboxEl = document.getElementById('matchbox');
  const sleeveTextEl = document.getElementById('sleeve-text');
  const trayInnerEl = document.getElementById('tray-inner');
  const strikerBox = document.getElementById('striker-box');
  const strikerStrip = document.getElementById('striker-strip');
  const strikerMarks = document.getElementById('striker-marks');
  const strikerWatermarkEl = document.getElementById('striker-watermark');
  const matchHint = document.getElementById('match-hint');

  const afterBurn = document.getElementById('after-burn');
  const releaseQuote = document.getElementById('release-quote');
  const releaseSub = document.getElementById('release-sub');
  const newNoteBtn = document.getElementById('new-note-btn');
  const newNoteLabel = document.getElementById('new-note-label');
  const videoBtn = document.getElementById('video-btn');
  const videoLabel = document.getElementById('video-label');
  const videoNote = document.getElementById('video-note');
  const recPill = document.getElementById('rec-pill');
  const recLabelEl = document.getElementById('rec-label');

  const soundToggle = document.getElementById('sound-toggle');
  const settingsBtn = document.getElementById('settings-btn');
  const settingsBackdrop = document.getElementById('settings-backdrop');
  const settingsClose = document.getElementById('settings-close');
  const settingsTitleEl = document.getElementById('settings-title');
  const soundSettingLabelEl = document.getElementById('sound-setting-label');
  const soundSettingDescEl = document.getElementById('sound-setting-desc');
  const modeSettingLabelEl = document.getElementById('mode-setting-label');
  const modeSettingDescEl = document.getElementById('mode-setting-desc');
  const modeDrawBtn = document.getElementById('mode-draw');
  const modeTypeBtn = document.getElementById('mode-type');
  const modeOpts = document.querySelectorAll('.mode-opt');
  const speedSettingLabelEl = document.getElementById('speed-setting-label');
  const speedSettingDescEl = document.getElementById('speed-setting-desc');
  const speedSlowBtn = document.getElementById('speed-slow');
  const speedDefaultBtn = document.getElementById('speed-default');
  const speedSteadyBtn = document.getElementById('speed-steady');
  const speedFastBtn = document.getElementById('speed-fast');
  const speedOpts = document.querySelectorAll('.speed-opt');

  const drawerBtn = document.getElementById('drawer-btn');
  const drawerCount = document.getElementById('drawer-count');
  const drawerBackdrop = document.getElementById('drawer-backdrop');
  const drawerTitleEl = document.getElementById('drawer-title');
  const drawerSubtitleEl = document.getElementById('drawer-subtitle');
  const drawerClose = document.getElementById('drawer-close');
  const drawerList = document.getElementById('drawer-list');
  const drawerFooter = document.getElementById('drawer-footer');
  const burnAllSavedBtn = document.getElementById('burn-all-saved-btn');

  const toastEl = document.getElementById('toast');

  const parchmentGen = new window.ParchmentGenerator();
  const audio = new window.BurnAudio();
  const burner = new window.PaperBurner(burnCanvas, fxCanvas, audio);
  const marksCtx = strikerMarks.getContext('2d');

  // Register global first-touch silent audio unlock BEFORE any other window/canvas pointer listeners
  // so it always fires first (prior to any preventDefault()) on iOS Safari & Android Chrome.
  const UNLOCK_EVENTS = ['touchstart', 'pointerdown', 'mousedown', 'touchend', 'click', 'keydown'];
  let audioUnlockArmed = false;
  function armAudioUnlock() {
    if (audioUnlockArmed) return;
    audioUnlockArmed = true;
    UNLOCK_EVENTS.forEach((ev) =>
      window.addEventListener(ev, unlockAudioOnFirstGesture, { capture: true, passive: true })
    );
  }
  function disarmAudioUnlock() {
    if (!audioUnlockArmed) return;
    audioUnlockArmed = false;
    UNLOCK_EVENTS.forEach((ev) => window.removeEventListener(ev, unlockAudioOnFirstGesture, true));
  }
  function unlockAudioOnFirstGesture() {
    const p = audio.unlock();
    if (audio.ctx && audio.ctx.state === 'running' && audio.htmlPrimed) {
      disarmAudioUnlock();
    } else if (p && typeof p.then === 'function') {
      p.then(() => {
        if (audio.ctx && audio.ctx.state === 'running' && audio.htmlPrimed) {
          disarmAudioUnlock();
        }
      });
    }
  }
  armAudioUnlock();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && (!audio.ctx || audio.ctx.state !== 'running')) {
      armAudioUnlock();
    }
  });

  let state = 'writing'; // 'writing' | 'burning' | 'released'
  let activeSlipId = null;
  let currentParchmentSeed = (Date.now() & 0xffffff) || 4242;
  let deferredInstallPrompt = null;
  let toastTimer = 0;
  let paperFireIntensity = 0;
  let lastQuoteIdx = 0;

  // Freehand Ink Drawing State (normalized coordinates [0..1] for lossless resize & undo)
  let strokeHistory = []; // Array of strokes; each stroke = [{ nx, ny, w }]
  let restoredImageObj = null; // Optional unfolded raster drawing from saved slips
  let currentStroke = null;
  let drawingPointerId = null;
  let drawCssW = 1;
  let drawCssH = 1;
  let drawDpr = 1;
  let lastDrawX = 0;
  let lastDrawY = 0;
  let lastDrawT = 0;
  let lastDrawW = 3.0;

  const TRAY_SLOTS = [
    { yRatio: 0.25, headXRatio: 0.84, angle: Math.PI + 0.025 },
    { yRatio: 0.50, headXRatio: 0.88, angle: Math.PI - 0.018 },
    { yRatio: 0.75, headXRatio: 0.82, angle: Math.PI + 0.012 }
  ];
  let trayMatches = [true, true, true];

  const activeMatch = {
    active: false,
    slotIndex: -1,
    dragging: false,
    falling: false,
    fallLife: 0,
    fallMaxLife: 0.78,
    vAngle: 0,
    alpha: 1,
    pointerId: null,
    pointerType: 'mouse',
    headX: 0,
    headY: 0,
    targetX: 0,
    targetY: 0,
    vx: 0,
    vy: 0,
    angle: 0.55,
    lit: false,
    litDuration: 0,
    flare: 0,
    flameScale: 1,
    headGlow: 0,
    charAmount: 0,
    usedToIgnite: false,
    postIgniteTime: 0,
    strikeRun: 0,
    scrapedOnStrip: false,
    paperDwell: 0,
    lastIgniteX: -1,
    lastIgniteY: -1,
    lastIgniteAt: 0
  };

  // --- Freehand Ink Drawing Engine ---
  function hasDrawnContent() {
    return strokeHistory.length > 0 || restoredImageObj !== null || currentStroke !== null;
  }

  function resizeDrawCanvas() {
    const r = drawStage.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return;
    drawDpr = Math.min(window.devicePixelRatio || 1, 2);
    drawCssW = r.width;
    drawCssH = r.height;
    const targetW = Math.round(drawCssW * drawDpr);
    const targetH = Math.round(drawCssH * drawDpr);
    if (drawCanvas.width !== targetW || drawCanvas.height !== targetH) {
      drawCanvas.width = targetW;
      drawCanvas.height = targetH;
    }
    redrawAllStrokes();
  }

  function configureInkContext() {
    drawCtx.setTransform(drawDpr, 0, 0, drawDpr, 0, 0);
    drawCtx.strokeStyle = 'rgba(38, 21, 8, 0.90)';
    drawCtx.fillStyle = 'rgba(38, 21, 8, 0.90)';
    drawCtx.lineCap = 'round';
    drawCtx.lineJoin = 'round';
  }

  function drawStrokePoints(pts) {
    if (!pts || pts.length === 0) return;
    configureInkContext();

    if (pts.length === 1) {
      const p = pts[0];
      drawCtx.beginPath();
      drawCtx.arc(p.nx * drawCssW, p.ny * drawCssH, Math.max(1.4, p.w * 0.52), 0, Math.PI * 2);
      drawCtx.fill();
      return;
    }

    for (let i = 1; i < pts.length; i++) {
      const p0 = pts[i - 1];
      const p1 = pts[i];
      const x0 = p0.nx * drawCssW;
      const y0 = p0.ny * drawCssH;
      const x1 = p1.nx * drawCssW;
      const y1 = p1.ny * drawCssH;

      drawCtx.lineWidth = p1.w;
      drawCtx.beginPath();
      if (i === 1) {
        drawCtx.moveTo(x0, y0);
        drawCtx.lineTo((x0 + x1) * 0.5, (y0 + y1) * 0.5);
      } else {
        const pm = pts[i - 2];
        const xm = pm.nx * drawCssW;
        const ym = pm.ny * drawCssH;
        drawCtx.moveTo((xm + x0) * 0.5, (ym + y0) * 0.5);
        drawCtx.quadraticCurveTo(x0, y0, (x0 + x1) * 0.5, (y0 + y1) * 0.5);
      }
      drawCtx.stroke();
    }

    // Final tip segment
    const last = pts[pts.length - 1];
    const prev = pts[pts.length - 2];
    drawCtx.lineWidth = last.w;
    drawCtx.beginPath();
    drawCtx.moveTo((prev.nx + last.nx) * 0.5 * drawCssW, (prev.ny + last.ny) * 0.5 * drawCssH);
    drawCtx.lineTo(last.nx * drawCssW, last.ny * drawCssH);
    drawCtx.stroke();
  }

  function redrawAllStrokes() {
    drawCtx.setTransform(1, 0, 0, 1, 0, 0);
    drawCtx.clearRect(0, 0, drawCanvas.width, drawCanvas.height);

    if (restoredImageObj) {
      drawCtx.setTransform(drawDpr, 0, 0, drawDpr, 0, 0);
      drawCtx.drawImage(restoredImageObj, 0, 0, drawCssW, drawCssH);
    }

    for (let i = 0; i < strokeHistory.length; i++) {
      drawStrokePoints(strokeHistory[i]);
    }
    if (currentStroke) {
      drawStrokePoints(currentStroke);
    }
  }

  function clearDrawingBoard() {
    strokeHistory = [];
    restoredImageObj = null;
    currentStroke = null;
    drawingPointerId = null;
    drawCtx.setTransform(1, 0, 0, 1, 0, 0);
    drawCtx.clearRect(0, 0, drawCanvas.width, drawCanvas.height);
    updateCharStatus();
  }

  drawCanvas.addEventListener('pointerdown', (e) => {
    if (state !== 'writing' || inputMode !== 'draw') return;
    if (!drawerBackdrop.hidden || !settingsBackdrop.hidden) return;
    if (e.button !== undefined && e.button !== 0) return;
    if (activeMatch.dragging || (activeMatch.active && isPointNearActiveMatch(e.clientX, e.clientY))) return;

    audio.unlock();
    e.preventDefault();
    e.stopPropagation();

    const r = drawCanvas.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return;
    if (Math.abs(r.width - drawCssW) > 2 || Math.abs(r.height - drawCssH) > 2) {
      resizeDrawCanvas();
    }

    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const nx = x / r.width;
    const ny = y / r.height;

    drawingPointerId = e.pointerId;
    try { drawCanvas.setPointerCapture(e.pointerId); } catch (_) {}

    const baseWidth = e.pointerType === 'touch' ? 3.5 : 3.0;
    lastDrawX = x;
    lastDrawY = y;
    lastDrawT = performance.now();
    lastDrawW = baseWidth;

    currentStroke = [{ nx, ny, w: baseWidth }];
    configureInkContext();
    drawCtx.beginPath();
    drawCtx.arc(x, y, baseWidth * 0.52, 0, Math.PI * 2);
    drawCtx.fill();

    drawPlaceholder.classList.add('faded');
    updateCharStatus();
  }, { passive: false });

  drawCanvas.addEventListener('pointermove', (e) => {
    if (drawingPointerId === null || e.pointerId !== drawingPointerId || !currentStroke) return;
    e.preventDefault();

    const r = drawCanvas.getBoundingClientRect();
    const x = Math.max(0, Math.min(r.width, e.clientX - r.left));
    const y = Math.max(0, Math.min(r.height, e.clientY - r.top));
    const dist = Math.hypot(x - lastDrawX, y - lastDrawY);
    if (dist < 1.3) return;

    const now = performance.now();
    const dtMs = Math.max(4, now - lastDrawT);
    const speed = dist / dtMs; // px per ms

    // Velocity-sensitive calligraphy dip-pen taper: slower = bolder, faster = finer
    const minW = e.pointerType === 'touch' ? 2.1 : 1.8;
    const maxW = e.pointerType === 'touch' ? 4.8 : 4.2;
    const targetW = Math.max(minW, Math.min(maxW, maxW - speed * 1.45));
    const smoothW = lastDrawW * 0.65 + targetW * 0.35;

    const pt = { nx: x / r.width, ny: y / r.height, w: smoothW };
    const len = currentStroke.length;
    currentStroke.push(pt);

    configureInkContext();
    drawCtx.lineWidth = smoothW;
    drawCtx.beginPath();
    if (len === 1) {
      drawCtx.moveTo(lastDrawX, lastDrawY);
      drawCtx.lineTo((lastDrawX + x) * 0.5, (lastDrawY + y) * 0.5);
    } else {
      const pPrev2 = currentStroke[len - 2];
      const x2 = pPrev2.nx * drawCssW;
      const y2 = pPrev2.ny * drawCssH;
      drawCtx.moveTo((x2 + lastDrawX) * 0.5, (y2 + lastDrawY) * 0.5);
      drawCtx.quadraticCurveTo(lastDrawX, lastDrawY, (lastDrawX + x) * 0.5, (lastDrawY + y) * 0.5);
    }
    drawCtx.stroke();

    audio.playPenScratch(Math.min(1, speed / 1.4));

    lastDrawX = x;
    lastDrawY = y;
    lastDrawT = now;
    lastDrawW = smoothW;
  }, { passive: false });

  function finishDrawingStroke(e) {
    if (drawingPointerId === null || (e && e.pointerId !== drawingPointerId)) return;
    if (currentStroke && currentStroke.length > 0) {
      if (currentStroke.length >= 2) {
        const last = currentStroke[currentStroke.length - 1];
        const prev = currentStroke[currentStroke.length - 2];
        configureInkContext();
        drawCtx.lineWidth = last.w;
        drawCtx.beginPath();
        drawCtx.moveTo((prev.nx + last.nx) * 0.5 * drawCssW, (prev.ny + last.ny) * 0.5 * drawCssH);
        drawCtx.lineTo(last.nx * drawCssW, last.ny * drawCssH);
        drawCtx.stroke();
      }
      strokeHistory.push(currentStroke);
    }
    currentStroke = null;
    drawingPointerId = null;
    updateCharStatus();
  }

  drawCanvas.addEventListener('pointerup', finishDrawingStroke);
  drawCanvas.addEventListener('pointercancel', finishDrawingStroke);

  // --- Mode Switching (Draw Default vs Keyboard Type in Settings) ---
  function setInputMode(mode, persist = true) {
    inputMode = mode === 'type' ? 'type' : 'draw';
    const isDraw = inputMode === 'draw';

    drawStage.hidden = !isDraw;
    noteInput.hidden = isDraw;

    if (isDraw) {
      noteInput.blur();
      document.body.classList.remove('keyboard-open');
      keyboardDoneBtn.hidden = true;
      requestAnimationFrame(() => resizeDrawCanvas());
    }

    modeOpts.forEach((btn) => {
      const match = btn.dataset.mode === inputMode;
      btn.classList.toggle('active', match);
      btn.setAttribute('aria-checked', String(match));
    });

    if (persist) {
      try { localStorage.setItem(STORAGE_MODE_KEY, inputMode); } catch (_) {}
    }
    updateCharStatus();
  }

  function applyLanguage() {
    const dict = t();
    root.lang = lang === 'zh' ? 'zh-Hans' : 'en';
    document.title = dict.pageTitle;
    brandTitleEl.textContent = dict.brandTitle;
    privacyLabelEl.textContent = dict.privacyLabel;
    privacyPillEl.title = dict.privacyTitle;
    langBtn.textContent = dict.langSwitch;
    keyboardDoneBtn.textContent = dict.doneWriting;
    installLabelEl.textContent = dict.installLabel;
    drawPlaceholder.innerHTML = dict.drawPlaceholder;
    noteInput.placeholder = dict.typePlaceholder;
    undoBtn.textContent = dict.undoBtn;
    clearDrawBtn.textContent = dict.clearBtn;
    tuckBtn.textContent = dict.tuckBtn;
    releaseSub.textContent = Rec.supported() ? dict.releaseSubVideo : dict.releaseSub;
    newNoteLabel.textContent = dict.newNote;
    recLabelEl.textContent = dict.recLabel;
    sleeveTextEl.textContent = dict.sleeveText;
    strikerWatermarkEl.textContent = dict.strikerWatermark;
    drawerTitleEl.textContent = dict.drawerTitle;
    drawerSubtitleEl.textContent = dict.drawerSubtitle;
    burnAllSavedBtn.textContent = dict.destroyAllBtn;
    settingsBtn.title = dict.settingsBtnTitle;
    settingsTitleEl.textContent = dict.settingsTitle;
    syncInstallUI();
    soundSettingLabelEl.textContent = dict.soundLabel;
    soundSettingDescEl.textContent = dict.soundDesc;
    modeSettingLabelEl.textContent = dict.modeLabel;
    modeSettingDescEl.textContent = dict.modeDesc;
    modeDrawBtn.textContent = dict.modeDraw;
    modeTypeBtn.textContent = dict.modeType;
    speedSettingLabelEl.textContent = dict.speedLabel;
    speedSettingDescEl.textContent = dict.speedDesc;
    speedSlowBtn.textContent = dict.speedSlow;
    speedDefaultBtn.textContent = dict.speedDefault;
    speedSteadyBtn.textContent = dict.speedSteady;
    speedFastBtn.textContent = dict.speedFast;

    if (state === 'released') {
      releaseQuote.textContent = dict.releaseQuotes[lastQuoteIdx % dict.releaseQuotes.length];
    }

    updateNoteHeader();
    updateCharStatus();
    syncSoundUI();
    updateMatchHint();
    updateVideoUI();
  }

  function renderCurrentParchment(newSeed = false) {
    if (newSeed) {
      currentParchmentSeed = ((Date.now() ^ Math.floor(Math.random() * 0xffffff)) >>> 0) || 7777;
    }
    const rect = noteCard.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      parchmentGen.render(parchmentCanvas, rect.width, rect.height, currentParchmentSeed);
    }
  }

  function resizeStrikerMarks() {
    const r = strikerStrip.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (r.width > 0 && r.height > 0) {
      strikerMarks.width = Math.round((r.width / uiScale) * dpr);
      strikerMarks.height = Math.round((r.height / uiScale) * dpr);
      marksCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  // Desktop/tablet: the matchbox + striker are scaled up with the window height (CSS transform), so the
  // canvas-drawn matches, flames and hit areas scale with it. Phones stay at 1.
  let uiScale = 1;
  const bottomDockEl = document.getElementById('bottom-dock');
  const noteWrapperEl = document.getElementById('note-wrapper');
  function syncUiScale() {
    const vw = window.innerWidth;
    const vh = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    const naturalH = matchStation.offsetHeight;
    const naturalW = matchStation.offsetWidth;
    if (!naturalH || !naturalW) return;
    // Desktop/tablet: make the matchbox + striker row about as wide as the sheet above it.
    const paperW = noteWrapperEl.offsetWidth;
    const rowW = matchboxEl.offsetWidth + strikerBox.offsetWidth + 12;
    let sc = 1;
    if (vw > 520 && paperW > 0 && rowW > 0) {
      sc = Math.max(0.8, Math.min(2.4, paperW / rowW));
      sc = Math.min(sc, (vw * 0.92) / naturalW);
    }
    uiScale = Math.round(sc * 100) / 100;
    root.style.setProperty('--ui-scale', String(uiScale));
    bottomDockEl.style.height = `${Math.round(naturalH * uiScale)}px`;
  }

  function getTraySlotGeometry(slotIdx) {
    const r = trayInnerEl.getBoundingClientRect();
    const cfg = TRAY_SLOTS[slotIdx];
    // Drawn inside a scaled context: lengths here are in unscaled units.
    const stickLen = Math.min(92, Math.max(68, (r.width / uiScale) * 0.78));
    return {
      headX: r.left + r.width * cfg.headXRatio,
      headY: r.top + r.height * cfg.yRatio,
      angle: cfg.angle,
      stickLen
    };
  }

  function restockMatchbox(clearScratches = false) {
    trayMatches = [true, true, true];
    clearActiveMatch();
    if (clearScratches) {
      marksCtx.clearRect(0, 0, strikerMarks.width, strikerMarks.height);
    }
    updateMatchHint();
  }

  function clearActiveMatch() {
    if (activeMatch.lit) {
      audio.stopMatchFlame();
    }
    activeMatch.active = false;
    activeMatch.slotIndex = -1;
    activeMatch.dragging = false;
    activeMatch.falling = false;
    activeMatch.fallLife = 0;
    activeMatch.vAngle = 0;
    activeMatch.alpha = 1;
    activeMatch.pointerId = null;
    activeMatch.lit = false;
    activeMatch.litDuration = 0;
    activeMatch.flare = 0;
    activeMatch.flameScale = 1;
    activeMatch.headGlow = 0;
    activeMatch.charAmount = 0;
    activeMatch.usedToIgnite = false;
    activeMatch.postIgniteTime = 0;
    activeMatch.strikeRun = 0;
    activeMatch.scrapedOnStrip = false;
    activeMatch.paperDwell = 0;
    activeMatch.lastIgniteX = -1;
    activeMatch.lastIgniteY = -1;
    activeMatch.lastIgniteAt = 0;
  }

  // A real match burns out in roughly 8-12 seconds.
  const MATCH_BURN_SECONDS = 10;

  function extinguishMatchFlameInHand(forceDrop) {
    if (!activeMatch.lit) return;
    burner.spawnSmokePuff(activeMatch.headX, activeMatch.headY - 8, 22);
    burner.spawnSmokePuff(activeMatch.headX + 2, activeMatch.headY - 16, 14);
    audio.stopMatchFlame();
    activeMatch.lit = false;
    activeMatch.flare = 0;
    activeMatch.flameScale = 0;
    activeMatch.headGlow = 1.0;
    activeMatch.charAmount = Math.max(activeMatch.charAmount, 0.9);
    updateMatchHint();

    if (forceDrop || !activeMatch.dragging) {
      startMatchDrop();
    }
  }

  function startMatchDrop() {
    if (!activeMatch.active || activeMatch.falling) return;
    activeMatch.dragging = false;
    activeMatch.pointerId = null;
    activeMatch.falling = true;
    activeMatch.fallLife = 0;
    activeMatch.fallMaxLife = 0.78;
    activeMatch.vx = activeMatch.vx * 0.18 + (Math.random() - 0.5) * 34;
    activeMatch.vy = 24;
    activeMatch.vAngle = (Math.random() < 0.5 ? 1 : -1) * (1.5 + Math.random() * 1.4);
    activeMatch.alpha = 1;
    updateMatchHint();
  }

  function finalizeSpentMatch() {
    clearActiveMatch();

    const remaining = trayMatches.filter(Boolean).length;
    if (remaining === 0 && state === 'writing') {
      setTimeout(() => {
        if (state === 'writing' && trayMatches.filter(Boolean).length === 0 && !activeMatch.active) {
          trayMatches = [true, true, true];
          audio.playPickMatch();
          showToast(t().toastRestock);
          updateMatchHint();
        }
      }, 500);
    }
    updateMatchHint();
  }

  function returnUnlitMatchToTray() {
    if (activeMatch.slotIndex >= 0 && activeMatch.slotIndex < 3) {
      trayMatches[activeMatch.slotIndex] = true;
    }
    clearActiveMatch();
    updateMatchHint();
  }

  function updateMatchHint(customText) {
    const dict = t();
    if (customText) {
      matchHint.textContent = customText;
      matchHint.classList.toggle('lit', activeMatch.lit);
      return;
    }
    matchHint.classList.toggle('lit', activeMatch.lit);
    const remaining = trayMatches.filter(Boolean).length;

    if (state === 'burning') {
      if (activeMatch.lit && !activeMatch.falling) {
        matchHint.textContent = dict.hintDying;
      } else if (activeMatch.active && activeMatch.dragging && !activeMatch.lit) {
        matchHint.textContent = dict.hintOutHold;
      } else if (remaining > 0) {
        matchHint.textContent = dict.hintBurningMore(remaining);
      } else {
        matchHint.textContent = dict.hintBurningDone;
      }
    } else if (activeMatch.lit) {
      matchHint.textContent = dict.hintLit;
    } else if (activeMatch.active && activeMatch.dragging && activeMatch.charAmount >= 0.2) {
      matchHint.textContent = dict.hintOutHold;
    } else if (activeMatch.active && activeMatch.dragging) {
      matchHint.textContent = dict.hintHoldingUnlit;
    } else {
      matchHint.textContent = dict.hintIdle(remaining);
    }
  }

  function computeDesiredHead(clientX, clientY, pointerType) {
    const stripRect = strikerBox.getBoundingClientRect();
    const u = uiScale;
    if (pointerType === 'touch') {
      const liftProgress = Math.max(0, Math.min(1, (stripRect.top - clientY) / (80 * u)));
      return {
        x: clientX - 14 * u * liftProgress,
        y: clientY - (2 + 36 * liftProgress) * u
      };
    }
    const liftMouse = Math.max(0, Math.min(1, (stripRect.top - clientY) / (60 * u)));
    return {
      x: clientX - 8 * u * liftMouse,
      y: clientY - (2 + 10 * liftMouse) * u
    };
  }

  function isPointNearActiveMatch(clientX, clientY) {
    if (!activeMatch.active || activeMatch.falling) return false;
    const len = 98 * uiScale;
    const tailX = activeMatch.headX + Math.cos(activeMatch.angle) * len;
    const tailY = activeMatch.headY + Math.sin(activeMatch.angle) * len;
    const dHead = Math.hypot(clientX - activeMatch.headX, clientY - activeMatch.headY);
    const dMid = Math.hypot(clientX - (activeMatch.headX + tailX) * 0.5, clientY - (activeMatch.headY + tailY) * 0.5);
    const dTail = Math.hypot(clientX - tailX, clientY - tailY);
    return Math.min(dHead, dMid, dTail) < 42 * uiScale;
  }

  function findClosestAvailableSlot(clientX, clientY) {
    const boxRect = matchboxEl.getBoundingClientRect();
    if (
      clientX < boxRect.left - 10 ||
      clientX > boxRect.right + 14 ||
      clientY < boxRect.top - 12 ||
      clientY > boxRect.bottom + 12
    ) {
      return -1;
    }

    let bestSlot = -1;
    let bestDist = Infinity;
    for (let i = 0; i < 3; i++) {
      if (!trayMatches[i]) continue;
      const g = getTraySlotGeometry(i);
      const d = Math.abs(clientY - g.headY);
      if (d < bestDist) {
        bestDist = d;
        bestSlot = i;
      }
    }
    return bestSlot;
  }

  function isPointOnStrikerBox(clientX, clientY) {
    const r = strikerBox.getBoundingClientRect();
    return (
      clientX >= r.left - 6 &&
      clientX <= r.right + 6 &&
      clientY >= r.top - 6 &&
      clientY <= r.bottom + 6
    );
  }

  window.addEventListener('pointerdown', (e) => {
    if (state === 'released' || !drawerBackdrop.hidden || !settingsBackdrop.hidden) return;
    if (e.button !== undefined && e.button !== 0) return;

    if (isPointNearActiveMatch(e.clientX, e.clientY)) {
      audio.unlock();
      e.preventDefault();
      activeMatch.dragging = true;
      activeMatch.pointerId = e.pointerId;
      activeMatch.pointerType = e.pointerType || 'mouse';
      const desired = computeDesiredHead(e.clientX, e.clientY, activeMatch.pointerType);
      activeMatch.targetX = desired.x;
      activeMatch.targetY = desired.y;
      updateMatchHint();
      return;
    }

    const slot = findClosestAvailableSlot(e.clientX, e.clientY);
    if (slot !== -1) {
      audio.unlock();
      e.preventDefault();
      audio.playPickMatch();

      if (activeMatch.active) {
        finalizeSpentMatch();
      }

      const geom = getTraySlotGeometry(slot);
      trayMatches[slot] = false;

      const desired = computeDesiredHead(e.clientX, e.clientY, e.pointerType || 'mouse');
      activeMatch.active = true;
      activeMatch.slotIndex = slot;
      activeMatch.dragging = true;
      activeMatch.falling = false;
      activeMatch.fallLife = 0;
      activeMatch.alpha = 1;
      activeMatch.pointerId = e.pointerId;
      activeMatch.pointerType = e.pointerType || 'mouse';
      activeMatch.headX = geom.headX;
      activeMatch.headY = geom.headY;
      activeMatch.targetX = desired.x;
      activeMatch.targetY = desired.y;
      activeMatch.vx = 0;
      activeMatch.vy = 0;
      activeMatch.angle = 0.62;
      activeMatch.lit = false;
      activeMatch.litDuration = 0;
      activeMatch.flare = 0;
      activeMatch.flameScale = 1;
      activeMatch.headGlow = 0;
      activeMatch.charAmount = 0;
      activeMatch.usedToIgnite = false;
      activeMatch.postIgniteTime = 0;
      activeMatch.strikeRun = 0;
      activeMatch.scrapedOnStrip = false;
      activeMatch.paperDwell = 0;
      activeMatch.lastIgniteX = -1;
      activeMatch.lastIgniteY = -1;
      activeMatch.lastIgniteAt = 0;

      updateMatchHint();
      return;
    }

    if (!activeMatch.active && isPointOnStrikerBox(e.clientX, e.clientY)) {
      matchboxEl.classList.remove('pulse-nudge');
      void matchboxEl.offsetWidth;
      matchboxEl.classList.add('pulse-nudge');
      updateMatchHint(t().hintPickFirst);
    }
  }, { passive: false });

  window.addEventListener('pointermove', (e) => {
    if (!activeMatch.active || !activeMatch.dragging || e.pointerId !== activeMatch.pointerId) return;
    e.preventDefault();
    const desired = computeDesiredHead(e.clientX, e.clientY, activeMatch.pointerType);
    activeMatch.targetX = desired.x;
    activeMatch.targetY = desired.y;
  }, { passive: false });

  function handlePointerRelease(e) {
    if (!activeMatch.active || !activeMatch.dragging || (e && e.pointerId !== activeMatch.pointerId)) return;
    activeMatch.dragging = false;
    activeMatch.pointerId = null;

    if (!activeMatch.lit && !activeMatch.usedToIgnite && activeMatch.charAmount < 0.2) {
      const scraped = activeMatch.scrapedOnStrip;
      returnUnlitMatchToTray();
      if (scraped) {
        updateMatchHint(t().hintSlowScrape);
      }
    } else if (activeMatch.usedToIgnite || !activeMatch.lit) {
      startMatchDrop();
    } else {
      updateMatchHint(t().hintLit);
    }
  }

  window.addEventListener('pointerup', handlePointerRelease);
  window.addEventListener('pointercancel', handlePointerRelease);

  function updateAndRenderMatches(ctx, dt, nowMs) {
    if (state === 'released') {
      updateAmbientGlow(0);
      return;
    }

    if (!matchStation.hidden && !document.body.classList.contains('keyboard-open')) {
      const trayRect = trayInnerEl.getBoundingClientRect();
      if (trayRect.width > 0 && trayRect.height > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(trayRect.left, trayRect.top, trayRect.width, trayRect.height);
        ctx.clip();

        for (let i = 0; i < 3; i++) {
          if (!trayMatches[i]) continue;
          const g = getTraySlotGeometry(i);
          drawSingleMatchstick(ctx, g.headX, g.headY, g.angle, g.stickLen, 0, 0, false);
        }
        ctx.restore();
      }
    }

    if (!activeMatch.active) {
      updateAmbientGlow(0);
      return;
    }

    if (activeMatch.falling) {
      activeMatch.fallLife += dt;
      const prog = Math.min(1, activeMatch.fallLife / activeMatch.fallMaxLife);
      if (prog >= 1) {
        finalizeSpentMatch();
        updateAmbientGlow(0);
        return;
      }
      activeMatch.vy += 680 * dt;
      activeMatch.headX += activeMatch.vx * dt;
      activeMatch.headY += activeMatch.vy * dt;
      activeMatch.angle += activeMatch.vAngle * dt;
      activeMatch.alpha = 1 - prog * prog;
      activeMatch.headGlow = Math.max(0, activeMatch.headGlow - dt * 1.8);

      if (activeMatch.lit) {
        activeMatch.flameScale = Math.max(0, activeMatch.flameScale - dt * 3.2);
        if (Math.random() < dt * 14) {
          burner.spawnSmokePuff(activeMatch.headX, activeMatch.headY - 6, 15);
        }
        if (activeMatch.flameScale <= 0.02) {
          activeMatch.lit = false;
          activeMatch.headGlow = 0.85;
          audio.stopMatchFlame();
        }
      }

      updateAmbientGlow(activeMatch.lit ? 0.14 * activeMatch.flameScale : 0);
      ctx.save();
      ctx.globalAlpha = Math.max(0, activeMatch.alpha);
      drawSingleMatchstick(
        ctx,
        activeMatch.headX,
        activeMatch.headY,
        activeMatch.angle,
        98,
        activeMatch.lit ? 1 : activeMatch.headGlow,
        activeMatch.charAmount,
        false
      );
      if (activeMatch.lit && activeMatch.flameScale > 0.02) {
        drawMatchFlame(ctx, activeMatch, nowMs);
      }
      ctx.restore();
      return;
    }

    if (activeMatch.dragging) {
      const prevX = activeMatch.headX;
      const prevY = activeMatch.headY;
      const follow = Math.min(1, dt * 34);
      activeMatch.headX += (activeMatch.targetX - activeMatch.headX) * follow;
      activeMatch.headY += (activeMatch.targetY - activeMatch.headY) * follow;

      const instVx = (activeMatch.headX - prevX) / Math.max(0.004, dt);
      const instVy = (activeMatch.headY - prevY) / Math.max(0.004, dt);
      activeMatch.vx = activeMatch.vx * 0.55 + instVx * 0.45;
      activeMatch.vy = activeMatch.vy * 0.55 + instVy * 0.45;

      const targetAngle = 0.68 - Math.max(-0.28, Math.min(0.28, activeMatch.vx * 0.00035));
      activeMatch.angle += (targetAngle - activeMatch.angle) * Math.min(1, dt * 12);

      const stepDist = Math.hypot(activeMatch.headX - prevX, activeMatch.headY - prevY);
      const speed = Math.hypot(activeMatch.vx, activeMatch.vy);

      if (!activeMatch.lit && stepDist > 0.5) {
        const sRect = strikerStrip.getBoundingClientRect();
        const isTouch = activeMatch.pointerType === 'touch';
        const padX = isTouch ? 16 : 10;
        const padY = isTouch ? 24 : 14;
        const onStrip =
          activeMatch.headX >= sRect.left - padX &&
          activeMatch.headX <= sRect.right + padX &&
          activeMatch.headY >= sRect.top - padY &&
          activeMatch.headY <= sRect.bottom + padY;

        if (onStrip) {
          activeMatch.scrapedOnStrip = true;
          drawStrikerScratch(
            (prevX - sRect.left) / uiScale,
            (prevY - sRect.top) / uiScale,
            (activeMatch.headX - sRect.left) / uiScale,
            (activeMatch.headY - sRect.top) / uiScale
          );

          const normSpeed = Math.min(1, speed / 550);
          audio.playStrikerScrape(normSpeed);

          if (Math.random() < 0.48 + normSpeed * 0.5) {
            burner.spawnSparkBurst(activeMatch.headX, activeMatch.headY, speed > 180 ? 3 : 1, 0.55);
          }

          const minSpeed = isTouch ? 110 : 135;
          const minRun = isTouch ? 28 : 36;
          if (speed >= minSpeed) {
            activeMatch.strikeRun += stepDist;
          } else {
            activeMatch.strikeRun = Math.max(0, activeMatch.strikeRun - stepDist * 0.35);
          }

          if (activeMatch.strikeRun >= minRun) {
            igniteActiveMatch();
          }
        } else {
          activeMatch.strikeRun = Math.max(0, activeMatch.strikeRun - stepDist * 0.45);
        }
      }
    } else if (activeMatch.lit) {
      activeMatch.vx *= 0.88;
      activeMatch.vy *= 0.88;
      activeMatch.headY += Math.sin(nowMs * 0.004) * 0.12;
    }

    if (activeMatch.lit) {
      activeMatch.litDuration += dt;
      activeMatch.flare = Math.max(0, activeMatch.flare - dt * 2.6);
      activeMatch.charAmount = Math.min(1, activeMatch.charAmount + dt * 0.32);

      if (Math.random() < dt * 3.2) {
        burner.spawnSmokePuff(activeMatch.headX - activeMatch.vx * 0.015, activeMatch.headY - 18, 16);
      }

      if (activeMatch.usedToIgnite) {
        activeMatch.postIgniteTime += dt;
        const holdBeforeFade = 1.1;
        const fadeDuration = 1.05;
        if (activeMatch.postIgniteTime > holdBeforeFade) {
          const p = Math.min(1, (activeMatch.postIgniteTime - holdBeforeFade) / fadeDuration);
          const flutter = 0.9 + 0.1 * Math.sin(nowMs * 0.042);
          activeMatch.flameScale = Math.max(0, (1 - p) * flutter);
          if (p > 0.55 && Math.random() < dt * 9) {
            burner.spawnSmokePuff(activeMatch.headX, activeMatch.headY - 10, 14);
          }
          if (p >= 1) {
            extinguishMatchFlameInHand();
            if (!activeMatch.active || activeMatch.falling) return;
          }
        }
      } else if (activeMatch.litDuration > MATCH_BURN_SECONDS) {
        const p = Math.min(1, (activeMatch.litDuration - MATCH_BURN_SECONDS) / 1.5);
        activeMatch.flameScale = Math.max(0, 1 - p);
        if (p >= 1) {
          extinguishMatchFlameInHand(true);
          if (!activeMatch.active || activeMatch.falling) return;
        }
      }

      if (activeMatch.lit) {
        checkPaperIgnitionContact(dt);
      }
    } else {
      activeMatch.headGlow = Math.max(0, activeMatch.headGlow - dt * 0.85);
    }

    const glowStrength = activeMatch.lit
      ? (0.22 * activeMatch.flameScale) + activeMatch.flare * 0.25
      : 0;
    updateAmbientGlow(glowStrength);

    if (activeMatch.lit && activeMatch.flameScale > 0.02) {
      drawMatchLightPool(ctx, activeMatch.headX, activeMatch.headY, nowMs, activeMatch.flare, activeMatch.flameScale);
    }

    drawSingleMatchstick(
      ctx,
      activeMatch.headX,
      activeMatch.headY,
      activeMatch.angle,
      98,
      activeMatch.lit ? 1 : activeMatch.headGlow,
      activeMatch.charAmount,
      activeMatch.dragging
    );

    if (activeMatch.lit && activeMatch.flameScale > 0.02) {
      drawMatchFlame(ctx, activeMatch, nowMs);
    }
  }

  function drawSingleMatchstick(ctx, hx, hy, ang, stickLen, emberGlow, charAmt, isHeld) {
    const scaledLen = isHeld ? Math.min(stickLen, Math.max(76, window.innerWidth * 0.22)) : stickLen;
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(ang);
    ctx.scale(uiScale, uiScale);

    ctx.shadowColor = 'rgba(0, 0, 0, 0.7)';
    ctx.shadowBlur = isHeld ? 14 : 4;
    ctx.shadowOffsetX = 1;
    ctx.shadowOffsetY = isHeld ? 8 : 2;

    const woodGrad = ctx.createLinearGradient(0, -2.9, 0, 2.9);
    woodGrad.addColorStop(0, '#e7cc9e');
    woodGrad.addColorStop(0.55, '#cfa974');
    woodGrad.addColorStop(1, '#9b7444');
    ctx.fillStyle = woodGrad;
    ctx.beginPath();
    ctx.roundRect(4, -2.8, scaledLen, 5.6, 1.4);
    ctx.fill();

    ctx.shadowColor = 'transparent';

    if (charAmt > 0.02) {
      const charLen = 10 + charAmt * 14;
      const charGrad = ctx.createLinearGradient(3, 0, 3 + charLen, 0);
      charGrad.addColorStop(0, `rgba(24, 16, 12, ${Math.min(0.95, charAmt)})`);
      charGrad.addColorStop(1, 'rgba(42, 24, 12, 0)');
      ctx.fillStyle = charGrad;
      ctx.fillRect(4, -2.8, charLen, 5.6);
    }

    ctx.beginPath();
    ctx.ellipse(3.2, 0, 6.8, 4.3, 0, 0, Math.PI * 2);
    if (emberGlow <= 0 && charAmt < 0.2) {
      const headGrad = ctx.createRadialGradient(1.5, -1.3, 0.8, 3.2, 0, 7.2);
      headGrad.addColorStop(0, '#c64330');
      headGrad.addColorStop(0.62, '#842115');
      headGrad.addColorStop(1, '#4f110a');
      ctx.fillStyle = headGrad;
    } else {
      const gAmt = Math.max(0, Math.min(1, emberGlow));
      const r0 = Math.round(42 + 213 * gAmt);
      const g0 = Math.round(28 + 92 * gAmt);
      const b0 = Math.round(24 + 10 * gAmt);
      const charHead = ctx.createRadialGradient(2, -1, 0.8, 3.2, 0, 7.2);
      charHead.addColorStop(0, `rgb(${r0}, ${g0}, ${b0})`);
      charHead.addColorStop(0.5, '#2d1a13');
      charHead.addColorStop(1, '#18110e');
      ctx.fillStyle = charHead;
    }
    ctx.fill();
    ctx.restore();
  }

  function drawMatchLightPool(ctx, hx, hy, nowMs, flare, flameScale = 1) {
    ctx.save();
    ctx.translate(hx, hy);
    ctx.scale(uiScale, uiScale);
    ctx.translate(-hx, -hy);
    ctx.globalCompositeOperation = 'lighter';
    const flickerR = (95 + Math.sin(nowMs * 0.023) * 8 + flare * 55) * (0.35 + 0.65 * flameScale);
    const pool = ctx.createRadialGradient(hx, hy - 10, 2, hx, hy - 10, flickerR);
    pool.addColorStop(0, `rgba(255, 165, 65, ${(0.22 + flare * 0.25) * flameScale})`);
    pool.addColorStop(0.5, `rgba(220, 88, 18, ${0.08 * flameScale})`);
    pool.addColorStop(1, 'rgba(180, 50, 0, 0)');
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.arc(hx, hy - 10, flickerR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawMatchFlame(ctx, m, nowMs) {
    const hx = m.headX;
    const hy = m.headY;
    const fs = m.flameScale !== undefined ? m.flameScale : 1;
    if (fs <= 0.01) return;

    ctx.save();
    ctx.translate(hx, hy);
    ctx.scale(uiScale, uiScale);
    ctx.translate(-hx, -hy);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha *= Math.min(1, fs * 1.25);

    const dragX = Math.max(-22, Math.min(22, -m.vx * 0.032)) * fs;
    const dragY = Math.max(-12, Math.min(14, -m.vy * 0.022)) * fs;
    const sway = (Math.sin(nowMs * 0.019) * 2.2 + Math.cos(nowMs * 0.031) * 1.4) * (0.4 + 0.6 * fs);
    const scaleBoost = (0.22 + 0.78 * fs) * (1 + m.flare * 0.85);

    const tipX = hx + dragX + sway;
    const tipY = hy - (34 * scaleBoost) + dragY;
    const midX = hx + (dragX + sway) * 0.45;
    const midY = hy - (15 * scaleBoost);

    const outerGrad = ctx.createLinearGradient(hx, hy + 4, tipX, tipY);
    outerGrad.addColorStop(0, 'rgba(80, 130, 255, 0.36)');
    outerGrad.addColorStop(0.22, 'rgba(255, 120, 20, 0.88)');
    outerGrad.addColorStop(0.75, 'rgba(255, 175, 45, 0.78)');
    outerGrad.addColorStop(1, 'rgba(255, 90, 0, 0)');

    ctx.fillStyle = outerGrad;
    ctx.beginPath();
    ctx.moveTo(hx - 6.5 * scaleBoost, hy + 2);
    ctx.quadraticCurveTo(midX - 10 * scaleBoost, midY, tipX, tipY);
    ctx.quadraticCurveTo(midX + 10 * scaleBoost, midY, hx + 6.5 * scaleBoost, hy + 2);
    ctx.arc(hx, hy + 2, 6.5 * scaleBoost, 0, Math.PI);
    ctx.closePath();
    ctx.fill();

    const coreTipX = hx + (dragX + sway) * 0.62;
    const coreTipY = hy - (21 * scaleBoost) + dragY * 0.5;
    const innerGrad = ctx.createLinearGradient(hx, hy + 2, coreTipX, coreTipY);
    innerGrad.addColorStop(0, 'rgba(255, 250, 225, 0.96)');
    innerGrad.addColorStop(0.65, 'rgba(255, 225, 130, 0.88)');
    innerGrad.addColorStop(1, 'rgba(255, 180, 60, 0)');

    ctx.fillStyle = innerGrad;
    ctx.beginPath();
    ctx.moveTo(hx - 3.6 * scaleBoost, hy + 1);
    ctx.quadraticCurveTo(hx - 5 * scaleBoost + dragX * 0.25, hy - 9, coreTipX, coreTipY);
    ctx.quadraticCurveTo(hx + 5 * scaleBoost + dragX * 0.25, hy - 9, hx + 3.6 * scaleBoost, hy + 1);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  function drawStrikerScratch(x0, y0, x1, y1) {
    marksCtx.save();
    marksCtx.strokeStyle = 'rgba(225, 168, 122, 0.30)';
    marksCtx.lineWidth = 1.6;
    marksCtx.lineCap = 'round';
    marksCtx.beginPath();
    marksCtx.moveTo(x0, y0);
    marksCtx.lineTo(x1, y1);
    marksCtx.stroke();
    marksCtx.restore();
  }

  function igniteActiveMatch() {
    activeMatch.lit = true;
    activeMatch.litDuration = 0;
    activeMatch.flare = 1.0;
    activeMatch.flameScale = 1.0;
    activeMatch.headGlow = 1.0;
    activeMatch.charAmount = 0.35;
    activeMatch.usedToIgnite = false;
    activeMatch.postIgniteTime = 0;
    if (navigator.vibrate) {
      try { navigator.vibrate(20); } catch (_) {}
    }
    audio.playMatchFlare();
    if (state === 'writing' && Rec.state !== 'rec') startRecording();
    burner.spawnSparkBurst(activeMatch.headX, activeMatch.headY, 18, 1.05);
    burner.spawnSmokePuff(activeMatch.headX, activeMatch.headY - 8, 28);
    updateMatchHint();
  }

  function checkPaperIgnitionContact(dt) {
    const targetEl = state === 'burning' ? burnCanvas : noteCard;
    const rect = targetEl.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const flameX = activeMatch.headX;
    const flameY = activeMatch.headY - 8 * uiScale;

    const inside =
      flameX >= rect.left - 4 &&
      flameX <= rect.right + 4 &&
      flameY >= rect.top - 4 &&
      flameY <= rect.bottom + 8;

    if (!inside) {
      activeMatch.paperDwell = Math.max(0, activeMatch.paperDwell - dt * 2);
      return;
    }

    const nx = Math.max(0.03, Math.min(0.97, (flameX - rect.left) / rect.width));
    const ny = Math.max(0.03, Math.min(0.97, (flameY - rect.top) / rect.height));

    if (state === 'writing') {
      activeMatch.paperDwell += dt;
      if (Math.random() < dt * 10) {
        burner.spawnSmokePuff(flameX, flameY - 8, 15);
      }
      if (activeMatch.paperDwell >= 0.14) {
        startBurningNoteAt(nx, ny);
      }
    } else if (state === 'burning') {
      const nowMs = performance.now();
      const movedDist =
        activeMatch.lastIgniteX < 0
          ? Infinity
          : Math.hypot(nx - activeMatch.lastIgniteX, ny - activeMatch.lastIgniteY);
      if (nowMs - activeMatch.lastIgniteAt >= 90 && movedDist >= 0.025) {
        const litNewSpot = burner.igniteAt(nx, ny, 0.068, false);
        if (litNewSpot) {
          activeMatch.lastIgniteX = nx;
          activeMatch.lastIgniteY = ny;
          activeMatch.lastIgniteAt = nowMs;
          if (!activeMatch.usedToIgnite) {
            activeMatch.usedToIgnite = true;
            activeMatch.postIgniteTime = 0;
            updateMatchHint();
          }
        }
      }
    }
  }

  /* ------------------------------------------------------------------ burn video recorder
     As in Sky Lanterns: from the moment a match is lit until the sheet is ash, every frame is composited into one
     offscreen canvas (background glow, the written sheet or the burning paper, flames/embers/matches from the FX
     canvas) and recorded with MediaRecorder together with the Web Audio mix. The video only ever lives in this tab's
     memory and is dropped when another sheet is taken. */
  let ambientGlow = 0;
  const recCanvas = document.createElement('canvas');
  const recCtx = recCanvas.getContext('2d');
  const REC_TAIL_SECONDS = 2.6; // keep recording the last embers and the closing line after the paper is gone

  const Rec = {
    mr: null, stream: null, chunks: [], mime: '', ext: 'webm', blob: null, url: '',
    startedAt: 0, duration: 0, state: 'idle', noteSnap: null, quoteAt: 0, stopTimer: 0, view: null,
    supported() {
      return !!(window.MediaRecorder && recCanvas.captureStream);
    },
    pickMime() {
      // H.264/AAC MP4 plays everywhere (iPhone Photos included), so it comes first. Plain "video/mp4" is only
      // trusted on Safari, where it means H.264; Chrome without an H.264 encoder would put VP9 in it, so WebM there.
      const isSafari = /^((?!chrome|android|crios|fxios).)*safari/i.test(navigator.userAgent);
      const list = ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4;codecs=avc1.4D401F,mp4a.40.2',
        'video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a', 'video/mp4;codecs=avc1'];
      if (isSafari) list.push('video/mp4');
      list.push('video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4');
      for (const m of list) {
        try { if (MediaRecorder.isTypeSupported(m)) return m; } catch (_) {}
      }
      return '';
    },
    start() {
      if (this.state === 'rec' || !this.supported()) return false;
      this.reset();
      try {
        const stream = recCanvas.captureStream(30);
        audio.recordTracks().forEach((tr) => stream.addTrack(tr));
        this.mime = this.pickMime();
        const opts = { videoBitsPerSecond: 6000000, audioBitsPerSecond: 128000 };
        if (this.mime) opts.mimeType = this.mime;
        const mr = new MediaRecorder(stream, opts);
        this.mime = mr.mimeType || this.mime || 'video/webm';
        this.ext = /mp4/.test(this.mime) ? 'mp4' : 'webm';
        this.chunks = [];
        mr.ondataavailable = (e) => { if (e.data && e.data.size) this.chunks.push(e.data); };
        mr.onstop = () => {
          this.duration = (performance.now() - this.startedAt) / 1000;
          this.blob = this.chunks.length ? new Blob(this.chunks, { type: this.mime.split(';')[0] }) : null;
          this.chunks = [];
          this.url = this.blob ? URL.createObjectURL(this.blob) : '';
          this.state = this.blob ? 'done' : 'failed';
          stream.getVideoTracks().forEach((tr) => tr.stop());
          updateVideoUI();
        };
        mr.start(1000);
        this.mr = mr; this.stream = stream; this.state = 'rec'; this.startedAt = performance.now();
        recPill.hidden = false;
        return true;
      } catch (_) {
        this.state = 'failed'; this.mr = null;
        return false;
      }
    },
    stop() {
      recPill.hidden = true;
      this.noteSnap = null;
      if (this.state !== 'rec' || !this.mr) return;
      this.state = 'stopping';
      try { this.mr.stop(); } catch (_) { this.state = 'failed'; updateVideoUI(); }
    },
    reset() {
      clearTimeout(this.stopTimer);
      if (this.mr && this.state === 'rec') {
        try { this.mr.onstop = null; this.mr.stop(); } catch (_) {}
        if (this.stream) this.stream.getVideoTracks().forEach((tr) => tr.stop());
      }
      if (this.url) URL.revokeObjectURL(this.url);
      this.mr = null; this.stream = null; this.chunks = []; this.blob = null; this.url = '';
      this.state = 'idle'; this.noteSnap = null; this.quoteAt = 0;
      recPill.hidden = true;
    }
  };

  // The video is always portrait 9:16, whatever the window shape: the note and the match bench are framed in the
  // middle and the dark hearth background is extended around them.
  const REC_W = 1080;
  const REC_H = 1920;

  function unionRect(a, b) {
    if (!a) return b;
    if (!b) return a;
    const left = Math.min(a.left, b.left);
    const top = Math.min(a.top, b.top);
    const right = Math.max(a.right, b.right);
    const bottom = Math.max(a.bottom, b.bottom);
    return { left, top, right, bottom, width: right - left, height: bottom - top };
  }

  // Which part of the page (CSS px) goes into the portrait frame, and how it maps onto it.
  function computeRecordingView() {
    const vw = Math.max(1, window.innerWidth);
    const vh = Math.max(1, window.innerHeight);
    const usable = (r) => (r && r.width > 0 && r.height > 0 ? r : null);
    let box = unionRect(usable(noteWrapperEl.getBoundingClientRect()), matchStation.hidden ? null : usable(matchStation.getBoundingClientRect()));
    if (!box) box = { left: 0, top: 0, width: vw, height: vh };
    // Room for flames and smoke above the sheet and a little air around everything.
    let left = box.left - box.width * 0.1;
    let top = box.top - box.height * 0.14;
    let w = box.width * 1.2;
    let h = box.height * 1.22;
    const aspect = REC_W / REC_H;
    if (w / h < aspect) {
      const nw = h * aspect;
      left -= (nw - w) / 2;
      w = nw;
    } else {
      const nh = w / aspect;
      top -= (nh - h) / 2;
      h = nh;
    }
    const scale = REC_W / w;
    return { scale, ox: -left * scale, oy: -top * scale, vw, vh };
  }

  function startRecording() {
    if (!Rec.supported()) return;
    recCanvas.width = REC_W;
    recCanvas.height = REC_H;
    Rec.view = computeRecordingView();
    let snap = null;
    try {
      snap = burner.captureSnapshot(noteCard, parchmentCanvas, drawCanvas, noteInput, noteDate, inputMode);
    } catch (_) {}
    if (Rec.start()) {
      Rec.noteSnap = snap;
      composeRecordingFrame(performance.now());
    }
  }

  function finishRecording() {
    if (Rec.state !== 'rec') return;
    Rec.quoteAt = performance.now();
    audio.fadeRecording(REC_TAIL_SECONDS * 0.6);
    clearTimeout(Rec.stopTimer);
    Rec.stopTimer = setTimeout(() => Rec.stop(), REC_TAIL_SECONDS * 1000 + 80);
  }

  function composeRecordingFrame(now) {
    const W = recCanvas.width;
    const H = recCanvas.height;
    const vw = Math.max(1, window.innerWidth);
    const vh = Math.max(1, window.innerHeight);
    // Keep the framing from the start of the recording; only re-frame if the window itself changes size.
    if (!Rec.view || Rec.view.vw !== vw || Rec.view.vh !== vh) Rec.view = computeRecordingView();
    const view = Rec.view;
    const c = recCtx;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
    c.fillStyle = '#0b0907';
    c.fillRect(0, 0, W, H);

    // Hearth glow and vignette, laid out on the portrait frame itself (as #hearth-glow / .vignette do on the page).
    const gx = W * 0.5;
    const gy = H * 0.6;
    const gr = Math.hypot(W * 0.65, H * 0.62);
    const glow = c.createRadialGradient(gx, gy, 0, gx, gy, gr);
    glow.addColorStop(0, 'rgba(255, 108, 24, 0.30)');
    glow.addColorStop(0.36, 'rgba(185, 58, 10, 0.13)');
    glow.addColorStop(0.7, 'rgba(11, 9, 7, 0)');
    glow.addColorStop(1, 'rgba(11, 9, 7, 0)');
    c.globalAlpha = 0.16 + ambientGlow * 0.84;
    c.fillStyle = glow;
    c.fillRect(0, 0, W, H);
    c.globalAlpha = 1;

    const vx = W * 0.5;
    const vy = H * 0.46;
    const vr = Math.hypot(W * 0.5, H * 0.54);
    const vig = c.createRadialGradient(vx, vy, 0, vx, vy, vr);
    vig.addColorStop(0, 'rgba(4, 3, 2, 0)');
    vig.addColorStop(0.42, 'rgba(4, 3, 2, 0)');
    vig.addColorStop(1, 'rgba(4, 3, 2, 0.86)');
    c.fillStyle = vig;
    c.fillRect(0, 0, W, H);

    // Everything below is drawn in page (CSS px) coordinates, mapped into the portrait frame.
    c.setTransform(view.scale, 0, 0, view.scale, view.ox, view.oy);

    // The sheet: the written note before it catches, then the burning paper (WebGL or 2D burn canvas).
    // The burn canvas is drawn in the same frame it was rendered, so its drawing buffer is still valid.
    try {
      if (state === 'writing' && Rec.noteSnap) {
        const r = noteCard.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) c.drawImage(Rec.noteSnap.canvas, r.left, r.top, r.width, r.height);
      } else if (state === 'burning' && !burnCanvas.hidden && burnCanvas.width > 0) {
        const r = burnCanvas.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) c.drawImage(burnCanvas, r.left, r.top, r.width, r.height);
      }
    } catch (_) {}

    // A simplified matchbox and striker (they are DOM elements on the page) so the matches have somewhere to sit.
    if (!matchStation.hidden) drawRecordingMatchBench(c);

    // The closing line fades in where the page shows it.
    if (state === 'released' && Rec.quoteAt) {
      const k = Math.min(1, (now - Rec.quoteAt) / 900);
      const r = releaseQuote.getBoundingClientRect();
      if (k > 0 && r.width > 0) {
        const cs = window.getComputedStyle(releaseQuote);
        c.save();
        c.globalAlpha = k;
        c.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        c.fillStyle = cs.color;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.35 || 24;
        const lines = burner._wrapText(c, releaseQuote.textContent || '', r.width + 4);
        let y = r.top + r.height / 2 - ((lines.length - 1) * lh) / 2;
        for (const line of lines) {
          c.fillText(line, r.left + r.width / 2, y);
          y += lh;
        }
        c.restore();
      }
    }

    // Flames, smoke, embers, ash and the matches
    try { c.drawImage(fxCanvas, 0, 0, vw, vh); } catch (_) {}
  }

  const benchEls = {
    sleeve: matchboxEl.querySelector('.matchbox-sleeve'),
    tray: matchboxEl.querySelector('.matchbox-tray'),
    trayInner: trayInnerEl,
    striker: strikerBox,
    strip: strikerStrip
  };
  function benchRect(c, el, radius, fill) {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return null;
    c.fillStyle = fill;
    c.beginPath();
    if (c.roundRect) c.roundRect(r.left, r.top, r.width, r.height, radius);
    else c.rect(r.left, r.top, r.width, r.height);
    c.fill();
    return r;
  }
  function drawRecordingMatchBench(c) {
    c.save();
    c.shadowColor = 'rgba(0, 0, 0, 0.7)';
    c.shadowBlur = 18;
    c.shadowOffsetY = 8;
    const tr = benchEls.tray && benchEls.tray.getBoundingClientRect();
    let g = tr ? c.createLinearGradient(0, tr.top, 0, tr.bottom) : '#8a6640';
    if (tr) { g.addColorStop(0, '#9f784c'); g.addColorStop(1, '#7c5934'); }
    benchRect(c, benchEls.tray, 4, g);
    benchRect(c, benchEls.striker, 5, '#2b1c13');
    c.shadowColor = 'transparent';
    benchRect(c, benchEls.trayInner, 2, '#1d130c');
    const sr = benchEls.sleeve && benchEls.sleeve.getBoundingClientRect();
    g = sr ? c.createLinearGradient(sr.left, sr.top, sr.right, sr.bottom) : '#632114';
    if (sr) { g.addColorStop(0, '#873221'); g.addColorStop(0.6, '#632114'); g.addColorStop(1, '#4a170d'); }
    benchRect(c, benchEls.sleeve, 4, g);
    const st = benchRect(c, benchEls.strip, 3, '#5b2118');
    if (st) {
      try { c.drawImage(strikerMarks, st.left, st.top, st.width, st.height); } catch (_) {}
    }
    c.restore();
  }

  function updateVideoUI() {
    if (!videoBtn) return;
    if (sharePanel) sharePanel.update();
    const dict = t();
    videoBtn.hidden = true;
    videoNote.hidden = true;
    if (state !== 'released' || afterBurn.hidden) return;
    videoNote.hidden = false;
    if (!Rec.supported()) {
      videoNote.textContent = dict.videoNoRec;
      return;
    }
    let canShare = false;
    if (Rec.state === 'done' && Rec.blob && isIOSDevice() && navigator.canShare) {
      try { canShare = navigator.canShare({ files: [new File([Rec.blob], 'x.' + Rec.ext, { type: Rec.blob.type })] }); } catch (_) {}
    }
    videoLabel.textContent = canShare ? dict.videoShare : dict.videoDownload;
    videoBtn.hidden = false;
    if (Rec.state === 'done' && Rec.blob) {
      videoBtn.disabled = false;
      videoNote.textContent = dict.videoInfo(Math.round(Rec.duration), (Rec.blob.size / 1048576).toFixed(1), Rec.ext.toUpperCase());
    } else if (Rec.state === 'rec' || Rec.state === 'stopping') {
      videoBtn.disabled = true;
      videoNote.textContent = dict.videoMaking;
    } else {
      videoBtn.disabled = true;
      videoNote.textContent = dict.videoFail;
    }
  }

  let shareFile = null;
  let shareFileBlob = null;
  function currentShareFile() {
    if (Rec.state !== 'done' || !Rec.blob) return null;
    if (shareFileBlob !== Rec.blob) {
      shareFileBlob = Rec.blob;
      try { shareFile = new File([Rec.blob], videoFileName(), { type: Rec.blob.type }); } catch (_) { shareFile = null; }
    }
    return shareFile;
  }
  const sharePanel = window.FarlandShare && document.getElementById('share-slot')
    ? window.FarlandShare.mount(document.getElementById('share-slot'), {
      url: 'https://tessecos.com/burn-notes/',
      labels: () => t(),
      text: () => t().shareText,
      title: () => t().pageTitle,
      file: currentShareFile,
      toast: (msg) => showToast(msg)
    })
    : null;

  function videoFileName() {
    const d = new Date();
    const p = (n) => String(n).padStart(2, '0');
    return `burn-notes-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.${Rec.ext}`;
  }

  function downloadVideo() {
    if (Rec.state !== 'done' || !Rec.blob) return;
    const name = videoFileName();
    if (isIOSDevice() && navigator.canShare && navigator.share) {
      try {
        const file = new File([Rec.blob], name, { type: Rec.blob.type });
        if (navigator.canShare({ files: [file] })) {
          navigator.share({ files: [file] }).catch(() => {});
          return;
        }
      } catch (_) {}
    }
    const a = document.createElement('a');
    a.href = Rec.url;
    a.download = name;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => a.remove(), 1000);
  }


  function startBurningNoteAt(nx, ny) {
    if (state !== 'writing') return;
    state = 'burning';
    noteInput.blur();

    if (navigator.vibrate) {
      try { navigator.vibrate(30); } catch (_) {}
    }

    const snapshot = burner.captureSnapshot(
      noteCard,
      parchmentCanvas,
      drawCanvas,
      noteInput,
      noteDate,
      inputMode
    );

    // Zero-trace scrub of both freehand strokes and text DOM immediately upon ignition
    noteInput.value = '';
    clearDrawingBoard();
    if (activeSlipId) {
      removeSavedSlip(activeSlipId);
      activeSlipId = null;
    }
    updateCharStatus();

    noteCard.style.opacity = '0';
    noteCard.style.pointerEvents = 'none';

    activeMatch.usedToIgnite = true;
    activeMatch.postIgniteTime = 0;
    activeMatch.lastIgniteX = nx;
    activeMatch.lastIgniteY = ny;
    activeMatch.lastIgniteAt = performance.now();
    updateMatchHint();

    burner.start(snapshot, { x: nx, y: ny }, {
      onIntensity: (intensity) => {
        paperFireIntensity = intensity;
      },
      onComplete: () => {
        paperFireIntensity = 0;
        state = 'released';
        clearActiveMatch();
        matchStation.hidden = true;
        const quotes = t().releaseQuotes;
        lastQuoteIdx = Math.floor(Math.random() * quotes.length);
        releaseQuote.textContent = quotes[lastQuoteIdx];
        afterBurn.hidden = false;
        finishRecording();
        updateVideoUI();
      }
    });
  }

  function updateAmbientGlow(matchGlow) {
    const combined = Math.min(1, paperFireIntensity + matchGlow);
    ambientGlow = combined;
    root.style.setProperty('--fire-intensity', combined.toFixed(3));
  }

  burner.setOverlayRenderer(updateAndRenderMatches);

  let lastFrameTime = performance.now();
  function masterLoop(now) {
    const dt = Math.min(0.045, Math.max(0.004, (now - lastFrameTime) / 1000));
    lastFrameTime = now;
    burner.stepFrame(dt, now);
    if (Rec.state === 'rec') {
      // A match that went out before the paper caught fire: drop that recording; the next match starts a new one.
      if (state === 'writing' && !activeMatch.active) Rec.reset();
      else composeRecordingFrame(now);
    }
    requestAnimationFrame(masterLoop);
  }

  function formatQuietDate() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const h = now.getHours();
    const p = t().periods;
    let period = p.day;
    if (h < 5 || h >= 22) period = p.lateNight;
    else if (h < 9) period = p.morning;
    else if (h >= 18) period = p.night;
    else if (h >= 16) period = p.dusk;
    return `${y}.${m}.${d} · ${period}`;
  }

  function updateNoteHeader() {
    noteDate.textContent = formatQuietDate();
  }

  function updateCharStatus() {
    const dict = t();
    if (inputMode === 'draw') {
      const drawn = hasDrawnContent();
      drawPlaceholder.classList.toggle('faded', drawn);
      undoBtn.hidden = strokeHistory.length === 0;
      clearDrawBtn.hidden = !drawn;
      tuckBtn.hidden = !drawn;
      charInfo.textContent = drawn ? dict.drawReadyStatus : dict.charEmptyDraw;
    } else {
      undoBtn.hidden = true;
      clearDrawBtn.hidden = true;
      const trimmed = noteInput.value.trim();
      if (trimmed.length === 0) {
        charInfo.textContent = dict.charEmptyType;
        tuckBtn.hidden = true;
      } else {
        charInfo.textContent = dict.charCount(trimmed.length);
        tuckBtn.hidden = false;
      }
    }
  }

  function showToast(msg) {
    clearTimeout(toastTimer);
    toastEl.textContent = msg;
    toastEl.hidden = false;
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2400);
  }

  let installedNow = false;
  function isStandalone() {
    return installedNow || (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  }
  function isIOSDevice() {
    return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }
  function isIOSSafari() {
    return isIOSDevice() && !/crios|fxios|edgios|opios/i.test(navigator.userAgent);
  }
  function syncInstallUI() {
    const dict = t();
    const done = isStandalone();
    installSettingLabelEl.textContent = dict.installSettingLabel;
    installSettingDescEl.textContent = done ? dict.installedDesc : dict.installSettingDesc;
    installSettingDescEl.classList.remove('install-steps');
    settingsInstallBtn.textContent = done ? dict.installedBtn : dict.installSettingBtn;
    settingsInstallBtn.disabled = done;
  }

  function syncSoundUI() {
    soundToggle.setAttribute('aria-checked', String(audio.enabled));
  }

  function setBurnSpeed(speedVal, persist = true) {
    const allowed = ['0.05', '0.085', '0.17', '0.32'];
    const key = allowed.includes(String(speedVal)) ? String(speedVal) : '0.085';
    burner.setSpeedMultiplier(Number(key));
    speedOpts.forEach((btn) => {
      const match = btn.dataset.speed === key;
      btn.classList.toggle('active', match);
      btn.setAttribute('aria-checked', String(match));
    });
    if (persist) {
      try { localStorage.setItem(STORAGE_SPEED_KEY, key); } catch (_) {}
    }
  }

  function loadSpeedPref() {
    let saved = '0.085';
    try {
      const v = localStorage.getItem(STORAGE_SPEED_KEY);
      if (v) saved = v;
    } catch (_) {}
    setBurnSpeed(saved, false);
  }

  function prepareFreshSheet(options = {}) {
    const { text = '', drawing = null, mode = null, slipId = null } = options;
    burner.stop();
    paperFireIntensity = 0;
    state = 'writing';
    activeSlipId = slipId;
    Rec.reset();

    afterBurn.hidden = true;
    matchStation.hidden = false;

    if (mode === 'draw' || mode === 'type') {
      setInputMode(mode, false);
    }

    updateNoteHeader();
    noteInput.value = text;
    noteInput.scrollTop = 0;
    clearDrawingBoard();

    if (drawing) {
      const img = new Image();
      img.onload = () => {
        restoredImageObj = img;
        redrawAllStrokes();
        updateCharStatus();
      };
      img.src = drawing;
    }

    updateCharStatus();

    noteCard.style.opacity = '1';
    noteCard.style.pointerEvents = '';
    noteCard.classList.remove('entering');
    void noteCard.offsetWidth;
    noteCard.classList.add('entering');

    requestAnimationFrame(() => {
      renderCurrentParchment(true);
      resizeDrawCanvas();
      resizeStrikerMarks();
      restockMatchbox(true);
    });

    audio.playPaperRustle();
    if (inputMode === 'type') {
      setTimeout(() => noteInput.focus(), 80);
    }
  }

  // Optional Saved Slips Drawer (supports both Freehand Drawings & Typed Notes!)
  function getSavedSlips() {
    try {
      const arr = JSON.parse(localStorage.getItem(STORAGE_SLIPS_KEY) || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  }

  function saveSlips(slips) {
    try {
      if (slips.length === 0) {
        localStorage.removeItem(STORAGE_SLIPS_KEY);
      } else {
        localStorage.setItem(STORAGE_SLIPS_KEY, JSON.stringify(slips));
      }
    } catch (_) {}
    updateDrawerBadge();
  }

  function removeSavedSlip(id) {
    const slips = getSavedSlips().filter((s) => s.id !== id);
    saveSlips(slips);
  }

  function updateDrawerBadge() {
    const count = getSavedSlips().length;
    drawerCount.textContent = String(count);
    drawerCount.hidden = count === 0;
  }

  function tuckCurrentNote() {
    if (state !== 'writing') return;

    const isDraw = inputMode === 'draw';
    if (isDraw && !hasDrawnContent()) return;
    if (!isDraw && !noteInput.value.trim()) return;

    const slips = getSavedSlips();
    const item = {
      id: activeSlipId || `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      mode: inputMode,
      text: isDraw ? '' : noteInput.value,
      drawing: isDraw ? drawCanvas.toDataURL('image/png') : null,
      savedAt: new Date().toLocaleString('en-US', {
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      })
    };

    const existingIdx = slips.findIndex((s) => s.id === item.id);
    if (existingIdx >= 0) slips[existingIdx] = item;
    else slips.unshift(item);

    saveSlips(slips);
    showToast(t().toastTucked);
    prepareFreshSheet({});
  }

  function renderDrawer() {
    const dict = t();
    const slips = getSavedSlips();
    drawerList.innerHTML = '';
    drawerFooter.hidden = slips.length === 0;

    if (slips.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'drawer-empty';
      empty.innerHTML = dict.drawerEmpty;
      drawerList.appendChild(empty);
      return;
    }

    for (const slip of slips) {
      const row = document.createElement('div');
      row.className = 'saved-slip';

      if (slip.drawing) {
        const thumb = document.createElement('img');
        thumb.className = 'saved-slip-thumb';
        thumb.src = slip.drawing;
        thumb.alt = '';
        row.appendChild(thumb);
      }

      const preview = document.createElement('div');
      preview.className = 'saved-slip-preview';

      const pText = document.createElement('p');
      pText.className = 'saved-slip-text';
      pText.textContent = slip.drawing
        ? dict.savedDrawingLabel
        : (slip.text || '').trim().replace(/\s+/g, ' ');

      const pTime = document.createElement('span');
      pTime.className = 'saved-slip-time';
      pTime.textContent = dict.savedAtPrefix(slip.savedAt);

      preview.appendChild(pText);
      preview.appendChild(pTime);

      const actions = document.createElement('div');
      actions.className = 'saved-slip-actions';

      const takeBtn = document.createElement('button');
      takeBtn.type = 'button';
      takeBtn.className = 'slip-action-btn';
      takeBtn.textContent = dict.unfoldBtn;
      takeBtn.addEventListener('click', () => {
        closeDrawer();
        prepareFreshSheet({
          text: slip.text || '',
          drawing: slip.drawing || null,
          mode: slip.drawing ? 'draw' : 'type',
          slipId: slip.id
        });
        showToast(dict.toastUnfolded);
      });

      actions.appendChild(takeBtn);
      row.appendChild(preview);
      row.appendChild(actions);
      drawerList.appendChild(row);
    }
  }

  function openDrawer() {
    if (state === 'burning') return;
    clearTimeout(toastTimer);
    toastEl.hidden = true;
    renderDrawer();
    drawerBackdrop.hidden = false;
  }

  function closeDrawer() {
    drawerBackdrop.hidden = true;
  }

  function openSettings() {
    clearTimeout(toastTimer);
    toastEl.hidden = true;
    settingsBackdrop.hidden = false;
  }

  function closeSettings() {
    settingsBackdrop.hidden = true;
  }

  // Event Listeners
  noteInput.addEventListener('input', updateCharStatus);
  newNoteBtn.addEventListener('click', () => prepareFreshSheet({}));
  videoBtn.addEventListener('click', downloadVideo);

  undoBtn.addEventListener('click', () => {
    if (strokeHistory.length === 0) return;
    strokeHistory.pop();
    redrawAllStrokes();
    updateCharStatus();
  });

  clearDrawBtn.addEventListener('click', () => {
    clearDrawingBoard();
    audio.playPaperRustle();
  });

  langBtn.addEventListener('click', () => {
    lang = lang === 'en' ? 'zh' : 'en';
    try { localStorage.setItem(STORAGE_LANG_KEY, lang); } catch (_) {}
    applyLanguage();
    if (!drawerBackdrop.hidden) renderDrawer();
  });

  settingsBtn.addEventListener('click', openSettings);
  settingsClose.addEventListener('click', closeSettings);
  settingsBackdrop.addEventListener('click', (e) => {
    if (e.target === settingsBackdrop) closeSettings();
  });

  soundToggle.addEventListener('click', () => {
    audio.setEnabled(!audio.enabled);
    if (audio.enabled) audio.playPaperRustle();
    syncSoundUI();
  });

  modeOpts.forEach((btn) => {
    btn.addEventListener('click', () => {
      setInputMode(btn.dataset.mode, true);
    });
  });

  speedOpts.forEach((btn) => {
    btn.addEventListener('click', () => {
      setBurnSpeed(btn.dataset.speed, true);
    });
  });

  tuckBtn.addEventListener('click', tuckCurrentNote);
  drawerBtn.addEventListener('click', openDrawer);
  drawerClose.addEventListener('click', closeDrawer);
  drawerBackdrop.addEventListener('click', (e) => {
    if (e.target === drawerBackdrop) closeDrawer();
  });

  burnAllSavedBtn.addEventListener('click', () => {
    saveSlips([]);
    renderDrawer();
    showToast(t().toastClearedAll);
  });

  // Track visualViewport height on mobile browsers
  let lastParchmentW = 0;
  let lastParchmentH = 0;

  function syncViewportHeight() {
    const vv = window.visualViewport;
    const h = vv ? vv.height : window.innerHeight;
    root.style.setProperty('--app-h', `${Math.round(h)}px`);

    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    const inputFocused = inputMode === 'type' && document.activeElement === noteInput;
    const kbOpen = inputFocused && (isTouchDevice || h < 500) && h < window.screen.height * 0.78;

    document.body.classList.toggle('keyboard-open', kbOpen);
    keyboardDoneBtn.hidden = !kbOpen;

    syncUiScale();

    const rect = noteCard.getBoundingClientRect();
    if (
      rect.width > 0 &&
      rect.height > 0 &&
      (Math.abs(rect.width - lastParchmentW) > 6 || Math.abs(rect.height - lastParchmentH) > 12)
    ) {
      lastParchmentW = rect.width;
      lastParchmentH = rect.height;
      parchmentGen.render(parchmentCanvas, rect.width, rect.height, currentParchmentSeed);
    }
    if (inputMode === 'draw') {
      resizeDrawCanvas();
    }
    resizeStrikerMarks();
  }

  let resizeRaf = 0;
  function scheduleViewportSync() {
    cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(syncViewportHeight);
  }

  window.addEventListener('resize', scheduleViewportSync);
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', scheduleViewportSync);
    window.visualViewport.addEventListener('scroll', () => {
      if (window.scrollY !== 0 || window.scrollX !== 0) {
        window.scrollTo(0, 0);
      }
    });
  }

  noteInput.addEventListener('focus', () => {
    setTimeout(scheduleViewportSync, 120);
  });

  noteInput.addEventListener('blur', () => {
    window.scrollTo(0, 0);
    setTimeout(scheduleViewportSync, 120);
  });

  keyboardDoneBtn.addEventListener('click', () => {
    noteInput.blur();
  });

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    installBtn.hidden = false;
    syncInstallUI();
  });

  // Settings: "Install to Home Screen" — native prompt where the browser offers one, otherwise how-to steps.
  settingsInstallBtn.addEventListener('click', async () => {
    audio.init();
    if (isStandalone()) return;
    if (deferredInstallPrompt) {
      try {
        await deferredInstallPrompt.prompt();
        await deferredInstallPrompt.userChoice.catch(() => {});
        deferredInstallPrompt = null;
        installBtn.hidden = true;
        syncInstallUI();
        return;
      } catch (err) {
        // Fall through to manual steps.
      }
    }
    const dict = t();
    installSettingDescEl.textContent = isIOSDevice() ? (isIOSSafari() ? dict.installIOS : dict.installIOSOther) : dict.installManual;
    installSettingDescEl.classList.add('install-steps');
  });

  installBtn.addEventListener('click', async () => {
    if (!deferredInstallPrompt) {
      installBtn.hidden = true;
      showToast(t().installFailed);
      return;
    }
    const promptEvt = deferredInstallPrompt;
    deferredInstallPrompt = null;
    try {
      await promptEvt.prompt();
      const choice = await promptEvt.userChoice;
      if (choice && choice.outcome === 'accepted') installBtn.hidden = true;
      else installBtn.hidden = true;
    } catch (err) {
      installBtn.hidden = true;
      showToast(t().installFailed);
    }
    syncInstallUI();
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    installBtn.hidden = true;
    installedNow = true;
    syncInstallUI();
    showToast(t().toastInstalled);
  });

  // Audio unlock is registered early right after BurnAudio creation.

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  try {
    if (window.FarlandStore && typeof window.FarlandStore.played === 'function') {
      window.FarlandStore.played('burn-notes');
    }
    const viewKey = 'farland-view-burn-notes';
    const lastView = Number(localStorage.getItem(viewKey) || 0);
    if (Date.now() - lastView > 30 * 60 * 1000) {
      localStorage.setItem(viewKey, String(Date.now()));
    }
  } catch (_) {}

  // Boot
  loadSpeedPref();
  setInputMode(inputMode, false);
  applyLanguage();
  updateDrawerBadge();
  requestAnimationFrame(() => {
    syncViewportHeight();
    renderCurrentParchment(true);
    const rect = noteCard.getBoundingClientRect();
    lastParchmentW = rect.width;
    lastParchmentH = rect.height;
    resizeDrawCanvas();
    resizeStrikerMarks();
    restockMatchbox(true);
    lastFrameTime = performance.now();
    requestAnimationFrame(masterLoop);
  });
})();