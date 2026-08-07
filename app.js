(() => {
  'use strict';

  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
  const fa = new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 1 });
  const faInt = new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 0 });
  const BRAND = 'آموزش‌یار';
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  const storage = {
    get(key, fallback) {
      try {
        let raw = localStorage.getItem(`ay-${key}`);
        if (raw === null) raw = localStorage.getItem(`nahomyar-${key}`); // legacy keys
        return raw === null ? fallback : JSON.parse(raw);
      } catch { return fallback; }
    },
    set(key, value) { try { localStorage.setItem(`ay-${key}`, JSON.stringify(value)); } catch {} },
    remove(key) { try { localStorage.removeItem(`ay-${key}`); localStorage.removeItem(`nahomyar-${key}`); } catch {} }
  };

  const pageMeta = {
    dashboard: ['سلام، آماده‌ای شروع کنیم؟ 👋', 'امروز یک قدم به هدفت نزدیک‌تر شو.'],
    timer: ['زمانِ تمرکز', 'پومودروی خودت را تنظیم کن و شروع کن.'],
    percent: ['محاسبه دقیق درصد', 'نمره منفی را فراموش نکن.'],
    score: ['هدف قبولی', 'نتیجه‌ات را با برآورد شهر خودت مقایسه کن.'],
    average: ['کارنامه من', 'معدل وزنی‌ات را سریع و دقیق ببین.']
  };

  const tips = [
    'بعد از هر ۴۵ دقیقه مطالعه، ۱۰ دقیقه استراحت کن.',
    'قبل از شروع، هدف جلسه را در یک جمله بنویس؛ ذهن هدف‌دار سریع‌تر می‌فهمد.',
    'مرور فاصله‌دار (فردا، سه روز بعد، یک هفته بعد) چند برابر مرور یک‌جا اثر دارد.',
    'تست زدن بدون تحلیل غلط‌ها، فقط وقت گذراندن است.',
    'سخت‌ترین درس را اول روز بخوان، وقتی انرژی‌ات بیشترین است.',
    'در استراحت به گوشی نگاه نکن؛ مغز با اسکرول کردن استراحت نمی‌کند.',
    'هر مبحث را بعد از خواندن، بی‌نگاه‌کردن به کتاب برای خودت توضیح بده.',
    'یک دفتر «اشتباه‌ها» داشته باش و هفته‌ای یک‌بار مرورش کن.',
    'خواب کمتر از ۷ ساعت، بازدهی فردا را بیشتر از چند ساعت مطالعه کم می‌کند.',
    'جای مطالعه‌ات فقط برای مطالعه باشد؛ مغز مکان را با کار گره می‌زند.',
    'وقتی حوصله نداری، فقط ۵ دقیقه شروع کن؛ ادامه دادن آسان‌تر از شروع است.',
    'زمان‌سنج داشته باش، اما با آن مسابقه نده؛ کیفیت مهم‌تر از سرعت است.',
    'آزمون آزمایشی را در ساعت آزمون اصلی بزن تا بدنت به آن ساعت عادت کند.',
    'درصد پایین یک درس را با ضریبش بسنج؛ همه غلط‌ها هم‌وزن نیستند.',
    'قبل از خواب ۱۰ دقیقه مرور کن؛ حافظه در خواب مطالب را تثبیت می‌کند.',
    'آب کم‌خوردن یکی از دلایل رایج افت تمرکز است.',
    'برنامه‌ای بنویس که بتوانی اجرا کنی، نه برنامه‌ای که قشنگ به نظر برسد.',
    'هر هفته یک روز را برای مرور خالی بگذار، نه برای جلو رفتن.'
  ];

  const quotes = [
    ['موفقیت، مجموعه‌ای از تلاش‌های کوچک است که هر روز تکرار می‌شوند.', 'رابرت کالیر'],
    ['ما همان چیزی می‌شویم که مکرر انجام می‌دهیم؛ پس برتری یک عادت است، نه یک عمل.', 'ارسطو'],
    ['بهترین زمان برای کاشتن درخت، بیست سال پیش بود. دومین بهترین زمان، امروز است.', 'ضرب‌المثل چینی'],
    ['هرچه بیشتر تمرین کنم، شانس بیشتری به من رو می‌کند.', 'گَری پلیر'],
    ['نابغه یعنی یک درصد استعداد و نودونه درصد عرق ریختن.', 'توماس ادیسون'],
    ['تفاوت میان چیزی که هستی و چیزی که می‌خواهی باشی، کاری است که انجام می‌دهی.', 'ناشناس'],
    ['کوه را با جابه‌جا کردن سنگ‌های کوچک جابه‌جا می‌کنند.', 'کنفوسیوس'],
    ['شکست، مخالف موفقیت نیست؛ بخشی از آن است.', 'آریانا هافینگتون'],
    ['کسی که کوه را فتح می‌کند، از پایین شروع کرده است.', 'ضرب‌المثل ژاپنی'],
    ['اگر فرصتی در نزدید، خودت دری بساز.', 'میلتون برل'],
    ['رمز پیش افتادن، شروع کردن است.', 'مارک تواین'],
    ['نظم، پلی است میان هدف و دستاورد.', 'جیم ران'],
    ['یاد گرفتن هرگز ذهن را خسته نمی‌کند.', 'لئوناردو داوینچی'],
    ['آینده به کسانی تعلق دارد که امروز برایش آماده می‌شوند.', 'مالکوم ایکس'],
    ['هیچ‌چیز جای پشتکار را نمی‌گیرد؛ استعداد بی‌پشتکار فراوان است.', 'کالوین کولیج'],
    ['کیفیت کار تو، بازتاب استانداردی است که برای خودت گذاشته‌ای.', 'ناشناس'],
    ['به خودت سخت بگیر تا زندگی به تو آسان بگیرد.', 'ضرب‌المثل'],
    ['هدف بی‌برنامه، فقط یک آرزوست.', 'آنتوان دو سنت‌اگزوپری']
  ];

  const pick = (list, key) => {
    let index = storage.get(key, -1);
    index = (Number(index) + 1) % list.length;
    storage.set(key, index);
    return list[index];
  };
  const renderTip = () => { const tip = pick(tips, 'tip-index'); $('#dailyTip').textContent = tip; $('#timerTip').textContent = tip; };
  const renderQuote = () => {
    const [text, author] = pick(quotes, 'quote-index');
    $('#quoteText').textContent = text;
    $('#quoteAuthor').textContent = `— ${author}`;
  };
  $('#tipNext').addEventListener('click', renderTip);
  $('#quoteNext').addEventListener('click', renderQuote);
  renderTip(); renderQuote();

  // sidebar
  const sidebar = $('.sidebar');
  const overlay = $('.sidebar-overlay');
  const closeSidebar = () => { sidebar.classList.remove('open'); overlay.classList.remove('show'); };
  $('.mobile-menu').addEventListener('click', () => { sidebar.classList.add('open'); overlay.classList.add('show'); });
  overlay.addEventListener('click', closeSidebar);

  let readiness = storage.get('readiness', []);
  const markActivity = type => {
    if (!readiness.includes(type)) { readiness.push(type); storage.set('readiness', readiness); }
    renderReadiness();
  };
  function renderReadiness() {
    const value = Math.min(100, readiness.length * 25);
    $('#readinessPercent').textContent = `${faInt.format(value)}٪`;
    $('#readinessRing').style.background = `conic-gradient(var(--primary) ${value * 3.6}deg, var(--line) 0)`;
    $('#readinessText').textContent = value === 0 ? 'یک ابزار را امتحان کن!' : value < 75 ? 'شروع خوبی داشتی!' : value < 100 ? 'تقریباً آماده‌ای!' : 'امروز عالی پیش رفتی!';
    $('#heroFocus').textContent = `${faInt.format(Math.max(value, 10))}٪`;
  }

  function showPage(pageId, pushHash = true) {
    if (!pageMeta[pageId]) pageId = 'dashboard';
    $$('.page').forEach(page => page.classList.toggle('active', page.id === pageId));
    $$('.nav-item').forEach(item => item.classList.toggle('active', item.dataset.page === pageId));
    const [title, subtitle] = pageMeta[pageId];
    $('#pageTitle').textContent = title;
    $('#pageSubtitle').textContent = subtitle;
    if (pushHash && location.hash !== `#${pageId}`) history.pushState(null, '', `#${pageId}`);
    document.title = `${title.replace(' 👋', '')} | ${BRAND}`;
    closeSidebar();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  $$('.nav-item').forEach(button => button.addEventListener('click', () => showPage(button.dataset.page)));
  $$('[data-go]').forEach(button => button.addEventListener('click', () => showPage(button.dataset.go)));
  $$('[data-page-link]').forEach(link => link.addEventListener('click', e => { e.preventDefault(); showPage(link.dataset.pageLink); }));
  window.addEventListener('popstate', () => showPage(location.hash.slice(1) || 'dashboard', false));

  const savedTheme = storage.get('theme', null);
  if (savedTheme === 'dark' || (!savedTheme && matchMedia('(prefers-color-scheme: dark)').matches)) document.body.classList.add('dark');
  function syncTheme() {
    const dark = document.body.classList.contains('dark');
    $('#themeToggle').setAttribute('aria-label', dark ? 'فعال کردن حالت روشن' : 'فعال کردن حالت تاریک');
    $('meta[name="theme-color"]').content = dark ? '#0f1020' : '#f5f5fb';
  }
  $('#themeToggle').addEventListener('click', () => {
    document.body.classList.toggle('dark');
    storage.set('theme', document.body.classList.contains('dark') ? 'dark' : 'light');
    syncTheme();
  });
  syncTheme();
  try { $('#todayDate').textContent = new Intl.DateTimeFormat('fa-IR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date()); } catch {}

  let toastTimer;
  function toast(message) {
    clearTimeout(toastTimer);
    $('#toast p').textContent = message;
    $('#toast').classList.add('show');
    toastTimer = setTimeout(() => $('#toast').classList.remove('show'), 2800);
  }
  const escapeHtml = value => { const el = document.createElement('span'); el.textContent = value; return el.innerHTML; };
  const todayKey = new Date().toLocaleDateString('en-CA');
  const shortDate = iso => { try { return new Intl.DateTimeFormat('fa-IR', { day: 'numeric', month: 'short' }).format(new Date(iso)); } catch { return ''; } };
  /* ---------- sound engine (synthesized, no external files) ---------- */
  let audioCtx = null;
  const getCtx = () => {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    if (!audioCtx) audioCtx = new Ctor();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  };
  function blip(ctx, at, { freq, dur, type = 'sine', gain = 1, sweep = 0 }) {
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, at);
    if (sweep) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + sweep), at + dur);
    amp.gain.setValueAtTime(0, at);
    amp.gain.linearRampToValueAtTime(gain, at + Math.min(0.02, dur / 4));
    amp.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(at); osc.stop(at + dur + 0.02);
  }
  const alarms = {
    bell: { icon: '🔔', name: 'زنگ ملایم', play(ctx, at, v) {
      [880, 1320, 1760].forEach((f, i) => blip(ctx, at + i * 0.005, { freq: f, dur: 1.5 - i * 0.35, gain: v * (0.32 / (i + 1)) }));
      blip(ctx, at + 0.5, { freq: 880, dur: 1.2, gain: v * 0.18 });
      return 1.8;
    } },
    digital: { icon: '📳', name: 'دیجیتال', play(ctx, at, v) {
      for (let i = 0; i < 4; i++) blip(ctx, at + i * 0.16, { freq: 1050, dur: 0.1, type: 'square', gain: v * 0.16 });
      return 0.85;
    } },
    school: { icon: '🏫', name: 'زنگ مدرسه', play(ctx, at, v) {
      for (let i = 0; i < 8; i++) blip(ctx, at + i * 0.11, { freq: i % 2 ? 700 : 940, dur: 0.1, type: 'triangle', gain: v * 0.24 });
      return 1.05;
    } },
    chime: { icon: '🎐', name: 'کوبه‌ای', play(ctx, at, v) {
      [523, 659, 784, 1046].forEach((f, i) => blip(ctx, at + i * 0.14, { freq: f, dur: 0.9, type: 'sine', gain: v * 0.26 }));
      return 1.4;
    } },
    birds: { icon: '🐦', name: 'چهچهه', play(ctx, at, v) {
      [0, 0.18, 0.34, 0.6].forEach((t, i) => blip(ctx, at + t, { freq: 2100 + i * 120, dur: 0.12, type: 'sine', gain: v * 0.14, sweep: 900 }));
      return 0.95;
    } },
    soft: { icon: '🌙', name: 'موج آرام', play(ctx, at, v) {
      [392, 494, 587].forEach((f, i) => blip(ctx, at + i * 0.28, { freq: f, dur: 1.4, type: 'triangle', gain: v * 0.2 }));
      return 1.9;
    } }
  };
  const alarmKeys = Object.keys(alarms);

  const defaultPomodoro = { focus: 45, short: 10, long: 20, rounds: 4, autoBreak: true, autoFocus: false, notify: true, tick: false, sound: 'bell', breakSound: 'chime', volume: 70, repeat: 2 };
  let settings = { ...defaultPomodoro, ...storage.get('pomodoro', {}) };
  const saveSettings = () => storage.set('pomodoro', settings);
  let alarmTimer = null;
  function playAlarm(key, times = 1) {
    const ctx = getCtx();
    if (!ctx || !settings.volume) return;
    const alarm = alarms[key] || alarms.bell;
    const v = settings.volume / 100;
    let at = ctx.currentTime + 0.05;
    for (let i = 0; i < times; i++) at += alarm.play(ctx, at, v) + 0.12;
  }
  function playTick() {
    const ctx = getCtx();
    if (!ctx || !settings.volume) return;
    blip(ctx, ctx.currentTime, { freq: 1400, dur: 0.03, type: 'square', gain: (settings.volume / 100) * 0.035 });
  }

  /* ---------- timer ---------- */
  const phaseInfo = {
    focus: { label: 'مطالعه', status: 'وقت تمرکز' },
    short: { label: 'استراحت کوتاه', status: 'وقت بازیابی انرژی' },
    long: { label: 'استراحت بلند', status: 'استراحت طولانی' }
  };
  const phaseMinutes = phase => clamp(Number(settings[phase]) || defaultPomodoro[phase], 1, 300);
  let phase = 'focus';
  let round = 0;
  let timerTotal = phaseMinutes('focus') * 60;
  let timerRemaining = timerTotal;
  let timerInterval = null;
  let timerRunning = false;

  let stats = storage.get('daily', { date: '', count: 0, minutes: 0 });
  if (stats.date !== todayKey) stats = { date: todayKey, count: 0, minutes: 0 };
  const saveStats = () => { stats.date = todayKey; storage.set('daily', stats); renderStats(); };
  function renderStats() {
    $('#sessionCount').textContent = faInt.format(stats.count);
    $('#focusMinutes').textContent = faInt.format(Math.round(stats.minutes));
  }

  const circumference = 2 * Math.PI * 99;
  $('#timerProgress').style.strokeDasharray = circumference;
  function renderTimer() {
    const minutes = Math.floor(timerRemaining / 60);
    const seconds = timerRemaining % 60;
    const pad = value => faInt.format(value).padStart(2, '۰');
    $('#timerDisplay').textContent = `${pad(minutes)}:${pad(seconds)}`;
    $('#timerProgress').style.strokeDashoffset = circumference * (1 - timerRemaining / timerTotal);
    $('#timerCircle').classList.toggle('break', phase !== 'focus');
    document.title = timerRunning
      ? `${minutes}:${String(seconds).padStart(2, '0')} ${phase === 'focus' ? '📖' : '☕'} | ${BRAND}`
      : `${pageMeta[(location.hash || '#dashboard').slice(1)]?.[0]?.replace(' 👋', '') || BRAND} | ${BRAND}`;
  }
  function renderRounds() {
    const total = clamp(Number(settings.rounds) || 4, 1, 12);
    const inSet = round % total;
    const done = round > 0 && inSet === 0 ? total : inSet;
    $('#roundDots').innerHTML = Array.from({ length: total }, (_, i) => {
      const isCurrent = phase === 'focus' && i === inSet;
      return `<span class="round-dot ${i < done ? 'done' : ''} ${isCurrent ? 'current' : ''}"></span>`;
    }).join('');
  }
  function stopTicking() { clearInterval(timerInterval); timerInterval = null; timerRunning = false; }
  function setStartButton(text, icon) {
    $('#timerStart span').textContent = text;
    $('#timerStart svg use').setAttribute('href', icon);
  }
  function setPhase(next, autoStart = false) {
    stopTicking();
    phase = next;
    timerTotal = phaseMinutes(phase) * 60;
    timerRemaining = timerTotal;
    $('#timerStatus').textContent = phaseInfo[phase].status;
    $$('.timer-mode').forEach(button => button.classList.toggle('active', button.dataset.phase === phase));
    setStartButton('شروع', '#i-play');
    renderTimer(); renderRounds();
    if (autoStart) startTimer();
  }
  function completePhase() {
    stopTicking();
    timerRemaining = 0;
    renderTimer();
    const wasFocus = phase === 'focus';
    if (wasFocus) {
      round++;
      stats.count++;
      stats.minutes += timerTotal / 60;
      saveStats();
      markActivity('timer');
    }
    playAlarm(wasFocus ? settings.sound : settings.breakSound, clamp(Number(settings.repeat) || 1, 1, 5));
    const message = wasFocus ? 'آفرین! جلسه تمرکزت کامل شد.' : 'زمان استراحت تمام شد؛ آماده‌ای؟';
    toast(message);
    if (settings.notify && 'Notification' in window && Notification.permission === 'granted') {
      try { new Notification(BRAND, { body: message, tag: 'ay-timer' }); } catch {}
    }
    const roundsPerSet = clamp(Number(settings.rounds) || 4, 1, 12);
    if (wasFocus) setPhase(round % roundsPerSet === 0 ? 'long' : 'short', !!settings.autoBreak);
    else setPhase('focus', !!settings.autoFocus);
  }
  function startTimer() {
    getCtx();
    if (timerRemaining <= 0) timerRemaining = timerTotal;
    timerRunning = true;
    setStartButton('توقف', '#i-pause');
    timerInterval = setInterval(() => {
      timerRemaining--;
      if (settings.tick && timerRemaining > 0) playTick();
      if (timerRemaining <= 0) completePhase();
      else renderTimer();
    }, 1000);
    if (settings.notify && 'Notification' in window && Notification.permission === 'default') Notification.requestPermission().catch(() => {});
  }
  $('#timerStart').addEventListener('click', () => {
    if (timerRunning) { stopTicking(); setStartButton('ادامه', '#i-play'); }
    else startTimer();
  });
  $('#timerReset').addEventListener('click', () => setPhase(phase));
  $('#timerSkip').addEventListener('click', () => {
    const roundsPerSet = clamp(Number(settings.rounds) || 4, 1, 12);
    if (phase === 'focus') { round++; setPhase(round % roundsPerSet === 0 ? 'long' : 'short'); }
    else setPhase('focus');
    toast('به مرحله بعد رفتی.');
  });
  $$('.timer-mode').forEach(button => button.addEventListener('click', () => setPhase(button.dataset.phase)));
  /* ---------- pomodoro settings UI ---------- */
  const presets = [
    { name: 'کلاسیک ۲۵/۵', focus: 25, short: 5, long: 15, rounds: 4 },
    { name: 'تمرکز ۴۵/۱۰', focus: 45, short: 10, long: 20, rounds: 4 },
    { name: 'عمیق ۶۰/۱۵', focus: 60, short: 15, long: 30, rounds: 3 },
    { name: 'کوتاه ۱۵/۳', focus: 15, short: 3, long: 10, rounds: 4 },
    { name: 'آزمون ۹۰/۲۰', focus: 90, short: 20, long: 30, rounds: 2 }
  ];
  $('#presetRow').innerHTML = presets.map((p, i) => `<button class="preset-chip" data-preset="${i}">${p.name}</button>`).join('');
  $('#soundGrid').innerHTML = alarmKeys.map(key =>
    `<button class="sound-chip" data-sound="${key}"><em>${alarms[key].icon}</em><span>${alarms[key].name}</span></button>`).join('');
  $('#setBreakSound').innerHTML = alarmKeys.map(key => `<option value="${key}">${alarms[key].name}</option>`).join('');

  const settingFields = { focus: '#setFocus', short: '#setShort', long: '#setLong', rounds: '#setRounds' };
  const settingSwitches = { autoBreak: '#setAutoBreak', autoFocus: '#setAutoFocus', notify: '#setNotify', tick: '#setTick' };
  function paintSettings() {
    Object.entries(settingFields).forEach(([key, sel]) => { $(sel).value = settings[key]; });
    Object.entries(settingSwitches).forEach(([key, sel]) => { $(sel).checked = !!settings[key]; });
    $('#setVolume').value = settings.volume;
    $('#setRepeat').value = String(settings.repeat);
    $('#setBreakSound').value = alarms[settings.breakSound] ? settings.breakSound : 'chime';
    $$('.sound-chip').forEach(chip => chip.classList.toggle('active', chip.dataset.sound === settings.sound));
    $$('.preset-chip').forEach((chip, i) => {
      const p = presets[i];
      chip.classList.toggle('active', p.focus === Number(settings.focus) && p.short === Number(settings.short) && p.long === Number(settings.long) && p.rounds === Number(settings.rounds));
    });
  }
  Object.entries(settingFields).forEach(([key, sel]) => {
    const limits = { focus: [1, 180], short: [1, 60], long: [1, 90], rounds: [1, 12] }[key];
    $(sel).addEventListener('change', () => {
      settings[key] = clamp(Math.round(Number($(sel).value) || defaultPomodoro[key]), limits[0], limits[1]);
      $(sel).value = settings[key];
      saveSettings(); paintSettings(); renderRounds();
      if (!timerRunning) setPhase(phase);
      else if (key === 'rounds') renderRounds();
    });
  });
  Object.entries(settingSwitches).forEach(([key, sel]) => {
    $(sel).addEventListener('change', () => {
      settings[key] = $(sel).checked;
      saveSettings();
      if (key === 'notify' && settings.notify && 'Notification' in window && Notification.permission === 'default') Notification.requestPermission().catch(() => {});
    });
  });
  $$('.preset-chip').forEach(chip => chip.addEventListener('click', () => {
    const preset = presets[Number(chip.dataset.preset)];
    settings = { ...settings, focus: preset.focus, short: preset.short, long: preset.long, rounds: preset.rounds };
    saveSettings(); paintSettings();
    round = 0;
    setPhase('focus');
    toast(`الگوی «${preset.name}» فعال شد.`);
  }));
  $$('.sound-chip').forEach(chip => chip.addEventListener('click', () => {
    settings.sound = chip.dataset.sound;
    saveSettings(); paintSettings();
    playAlarm(settings.sound, 1);
  }));
  $('#setBreakSound').addEventListener('change', () => {
    settings.breakSound = $('#setBreakSound').value;
    saveSettings(); playAlarm(settings.breakSound, 1);
  });
  $('#setRepeat').addEventListener('change', () => { settings.repeat = Number($('#setRepeat').value) || 1; saveSettings(); });
  $('#setVolume').addEventListener('input', () => { settings.volume = Number($('#setVolume').value); saveSettings(); });
  $('#setVolume').addEventListener('change', () => playAlarm(settings.sound, 1));
  $('#resetPomodoro').addEventListener('click', () => {
    settings = { ...defaultPomodoro };
    saveSettings(); paintSettings();
    round = 0; setPhase('focus');
    toast('تنظیمات به حالت پیش‌فرض برگشت.');
  });
  paintSettings(); renderStats(); setPhase('focus');

  /* ---------- history helpers ---------- */
  function readHistory(key) { const list = storage.get(`history-${key}`, []); return Array.isArray(list) ? list : []; }
  function pushHistory(key, entry, limit = 40) {
    const list = readHistory(key);
    list.push({ ...entry, at: new Date().toISOString() });
    while (list.length > limit) list.shift();
    storage.set(`history-${key}`, list);
    return list;
  }
  function renderTrend(container, list, format, suffix = '') {
    const box = $(container);
    if (!list.length) { box.innerHTML = '<div class="empty">هنوز چیزی ثبت نشده — بعد از اولین محاسبه، نمودار پیشرفتت اینجا می‌آید.</div>'; return; }
    const points = list.slice(-12);
    const values = points.map(p => p.value);
    const max = Math.max(...values), min = Math.min(...values);
    const span = max - min || 1;
    const [left, right] = [7, 93];   // percent of width kept free for edge labels
    const [top, bottom] = [30, 88];  // percent of height used by the line
    const x = i => points.length === 1 ? 50 : left + (i / (points.length - 1)) * (right - left);
    const y = v => bottom - ((v - min) / span) * (bottom - top);
    const coords = points.map((p, i) => `${x(i)},${y(p.value)}`);
    // Time flows right-to-left (RTL): the SVG is mirrored and the overlay uses `right`.
    const area = `M ${x(0)},100 L ${coords.join(' L ')} L ${x(points.length - 1)},100 Z`;
    const labelEvery = points.length > 7 ? 2 : 1;
    box.innerHTML = `
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path class="trend-area" d="${area}"/>
        <polyline class="trend-line" points="${coords.join(' ')}" vector-effect="non-scaling-stroke"/>
      </svg>
      ${points.map((p, i) => {
        const showLabel = i % labelEvery === 0 || i === points.length - 1;
        return `<span class="tp" style="right:${x(i)}%;top:${y(p.value)}%"><i></i>${showLabel ? `<b>${format(p.value)}${suffix}</b>` : ''}</span>`;
      }).join('')}`;
  }
  function diffBadge(current, previous, format, suffix = '') {
    if (previous === undefined || previous === null) return '<span class="h-diff">اولین ثبت</span>';
    const delta = current - previous;
    if (Math.abs(delta) < 0.005) return '<span class="h-diff">بدون تغییر</span>';
    const dir = delta > 0 ? 'up' : 'down';
    return `<span class="h-diff ${dir}">${delta > 0 ? '▲' : '▼'} ${format(Math.abs(delta))}${suffix}</span>`;
  }
  function renderHistoryList(container, key, list, format, suffix, metaOf) {
    $(container).innerHTML = list.length ? [...list].reverse().map((entry, revIndex) => {
      const index = list.length - 1 - revIndex;
      const previous = index > 0 ? list[index - 1].value : null;
      return `<div class="history-row"><b>${format(entry.value)}${suffix}</b>${diffBadge(entry.value, previous, format, suffix)}
        <span class="h-meta">${metaOf ? escapeHtml(metaOf(entry)) : ''}</span>
        <span class="h-date">${shortDate(entry.at)}</span>
        <button class="h-del" data-history="${key}" data-index="${index}" aria-label="حذف این رکورد" title="حذف">×</button></div>`;
    }).join('') : '';
  }
  document.addEventListener('click', event => {
    const del = event.target.closest('[data-history]');
    if (del) {
      const key = del.dataset.history;
      const list = readHistory(key);
      list.splice(Number(del.dataset.index), 1);
      storage.set(`history-${key}`, list);
      refreshHistories();
      return;
    }
    const clear = event.target.closest('[data-clear-history]');
    if (clear) {
      const key = clear.dataset.clearHistory;
      if (!readHistory(key).length) return;
      if (!confirm('همه رکوردهای این بخش پاک شود؟')) return;
      storage.set(`history-${key}`, []);
      refreshHistories();
      toast('سابقه پاک شد.');
    }
  });

  /* ---------- percent calculator ---------- */
  const percentInputs = ['correctAnswers', 'wrongAnswers', 'blankInput', 'penaltyRatio'];
  let lastPercent = null;
  function calculatePercent() {
    const correct = Math.max(0, Math.round(Number($('#correctAnswers').value) || 0));
    const wrong = Math.max(0, Math.round(Number($('#wrongAnswers').value) || 0));
    const blank = Math.max(0, Math.round(Number($('#blankInput').value) || 0));
    const ratio = Number($('#penaltyRatio').value);
    const total = correct + wrong + blank;
    const error = $('#percentError');
    error.textContent = '';
    $('#totalQuestionsView').textContent = faInt.format(total);
    if (total < 1) {
      error.textContent = 'حداقل یکی از خانه‌ها باید بزرگ‌تر از صفر باشد.';
      lastPercent = null;
      return;
    }
    // ((correct × k) − wrong) ÷ (total × k) × 100  — with k = number of wrongs that cancel one correct
    const percent = ratio
      ? clamp(((correct * ratio - wrong) / (total * ratio)) * 100, -100, 100)
      : (correct / total) * 100;
    const percentNoWrong = (correct / total) * 100; // if the wrong ones had been left blank
    const netRaw = ratio ? correct - wrong / ratio : correct;
    const answered = correct + wrong;
    const accuracy = answered ? (correct / answered) * 100 : 0;

    $('#percentResult').textContent = `${fa.format(percent)}٪`;
    $('#rawScore').textContent = fa.format(netRaw);
    $('#accuracyScore').textContent = `${faInt.format(accuracy)}٪`;
    $('#answeredCount').textContent = faInt.format(answered);
    $('#percentGauge').style.width = `${Math.max(0, percent)}%`;
    $('#formulaText').textContent = ratio
      ? `فرمول: ((درست × ${faInt.format(ratio)}) − غلط) ÷ (کل × ${faInt.format(ratio)}) × ۱۰۰`
      : 'فرمول: درست ÷ کل × ۱۰۰ (بدون نمره منفی)';
    $('#percentMessage').textContent = percent >= 80 ? 'عالیه! عملکردت در سطح بسیار خوبی قرار دارد.'
      : percent >= 60 ? 'عملکرد خوب؛ برای عالی شدن کمی بیشتر تلاش کن.'
      : percent >= 40 ? 'رو به پیشرفت؛ اشتباه‌هایت را تحلیل کن.'
      : 'از همین نتیجه برای پیدا کردن مباحث ضعیف استفاده کن.';

    const lost = percentNoWrong - percent;
    $('#whatIfPercent').textContent = `${fa.format(percentNoWrong)}٪`;
    $('#whatIfDiff').textContent = lost > 0.05 ? `${fa.format(lost)} واحد بیشتر` : 'بدون اختلاف';
    $('#whatIfNote').textContent = !ratio
      ? 'نمره منفی خاموش است، پس زدن غلط برایت هزینه‌ای نداشته.'
      : wrong === 0 ? 'هیچ غلطی نزدی؛ همین را حفظ کن.'
      : lost >= 8 ? `نمره منفی ${fa.format(lost)} واحد از درصدت را خورده — شانسی زدن گران تمام شده است.`
      : `نمره منفی ${fa.format(lost)} واحد از درصدت را کم کرده است.`;

    lastPercent = { value: Math.round(percent * 10) / 10, correct, wrong, blank, total };
  }
  percentInputs.forEach(id => $(`#${id}`).addEventListener('input', calculatePercent));
  $('#calculatePercent').addEventListener('click', () => {
    calculatePercent();
    if (!lastPercent) return;
    pushHistory('percent', lastPercent);
    markActivity('percent');
    refreshHistories();
    toast('درصد در سابقه ثبت شد.');
  });
  calculatePercent();
  /* ---------- score estimator ---------- */
  const cityData = [
    { province: 'تهران', city: 'تهران', sampad: 8200, nemune: 6900 },
    { province: 'البرز', city: 'کرج', sampad: 8050, nemune: 6750 },
    { province: 'اصفهان', city: 'اصفهان', sampad: 8000, nemune: 6700 },
    { province: 'خراسان رضوی', city: 'مشهد', sampad: 7950, nemune: 6650 },
    { province: 'فارس', city: 'شیراز', sampad: 7900, nemune: 6600 },
    { province: 'آذربایجان شرقی', city: 'تبریز', sampad: 7850, nemune: 6550 },
    { province: 'قم', city: 'قم', sampad: 7800, nemune: 6500 },
    { province: 'خوزستان', city: 'اهواز', sampad: 7700, nemune: 6400 },
    { province: 'گیلان', city: 'رشت', sampad: 7650, nemune: 6350 },
    { province: 'مازندران', city: 'ساری', sampad: 7600, nemune: 6300 },
    { province: 'کرمان', city: 'کرمان', sampad: 7550, nemune: 6250 },
    { province: 'یزد', city: 'یزد', sampad: 7800, nemune: 6450 },
    { province: 'همدان', city: 'همدان', sampad: 7500, nemune: 6200 },
    { province: 'کرمانشاه', city: 'کرمانشاه', sampad: 7450, nemune: 6150 },
    { province: 'مرکزی', city: 'اراک', sampad: 7500, nemune: 6200 },
    { province: 'قزوین', city: 'قزوین', sampad: 7600, nemune: 6300 },
    { province: 'گلستان', city: 'گرگان', sampad: 7450, nemune: 6100 },
    { province: 'اردبیل', city: 'اردبیل', sampad: 7400, nemune: 6050 },
    { province: 'لرستان', city: 'خرم‌آباد', sampad: 7300, nemune: 6000 },
    { province: 'کردستان', city: 'سنندج', sampad: 7300, nemune: 5950 },
    { province: 'زنجان', city: 'زنجان', sampad: 7350, nemune: 6000 },
    { province: 'بوشهر', city: 'بوشهر', sampad: 7250, nemune: 5900 },
    { province: 'هرمزگان', city: 'بندرعباس', sampad: 7200, nemune: 5850 },
    { province: 'سیستان و بلوچستان', city: 'زاهدان', sampad: 7000, nemune: 5700 }
  ];
  const subjectPalette = ['#e8e4f7', '#dfeef7', '#dff2e8', '#fae8dc', '#f6edcf', '#e6ebef', '#f7e3ec', '#e2f0f5'];
  const subjectIcons = ['🧩', '∑', '⚗', 'ن', '☾', '◉', '✎', '⌘'];
  const defaultSubjects = [
    { name: 'استعداد تحلیلی', weight: 3 },
    { name: 'ریاضی', weight: 3 },
    { name: 'علوم تجربی', weight: 2 },
    { name: 'فارسی', weight: 2 },
    { name: 'قرآن و معارف', weight: 2 },
    { name: 'مطالعات اجتماعی', weight: 1 }
  ];
  let subjects = storage.get('subjects', null);
  if (!Array.isArray(subjects) || !subjects.length) subjects = defaultSubjects.map(s => ({ ...s, value: '' }));
  const saveSubjects = () => storage.set('subjects', subjects);
  let examType = 'sampad';

  function renderSubjects() {
    $('#subjectList').innerHTML = subjects.map((subject, index) => `
      <div class="subject-row" data-index="${index}">
        <span class="subject-name">
          <i class="subject-icon" style="background:${subjectPalette[index % subjectPalette.length]}">${subjectIcons[index % subjectIcons.length]}</i>
          <input class="name-input" type="text" maxlength="28" value="${escapeHtml(subject.name)}" aria-label="نام درس">
        </span>
        <input class="percent-input" type="number" min="-100" max="100" step="0.1" value="${subject.value ?? ''}" placeholder="۰ تا ۱۰۰" aria-label="درصد ${escapeHtml(subject.name)}">
        <input class="weight-input" type="number" min="1" max="20" value="${subject.weight}" aria-label="ضریب ${escapeHtml(subject.name)}">
        <button class="remove-row" aria-label="حذف ${escapeHtml(subject.name)}" title="حذف درس">×</button>
      </div>`).join('') || '<p class="form-error">درسی وجود ندارد؛ از پایین یکی اضافه کن.</p>';

    $$('#subjectList .name-input').forEach((input, i) => input.addEventListener('input', () => { subjects[i].name = input.value; saveSubjects(); }));
    $$('#subjectList .percent-input').forEach((input, i) => input.addEventListener('input', () => { subjects[i].value = input.value; saveSubjects(); }));
    $$('#subjectList .weight-input').forEach((input, i) => input.addEventListener('input', () => { subjects[i].weight = input.value; saveSubjects(); }));
    $$('#subjectList .remove-row').forEach((button, i) => button.addEventListener('click', () => {
      subjects.splice(i, 1); saveSubjects(); renderSubjects();
    }));
  }
  $('#addScoreSubject').addEventListener('click', () => {
    const name = $('#newSubjectName').value.trim();
    if (!name) { $('#newSubjectName').focus(); toast('اول نام درس را بنویس.'); return; }
    subjects.push({ name: name.slice(0, 28), weight: clamp(Math.round(Number($('#newSubjectWeight').value) || 1), 1, 20), value: '' });
    saveSubjects(); renderSubjects();
    $('#newSubjectName').value = ''; $('#newSubjectWeight').value = 1;
    toast(`«${name}» اضافه شد.`);
  });
  $('#newSubjectName').addEventListener('keydown', e => { if (e.key === 'Enter') $('#addScoreSubject').click(); });
  $('#resetSubjects').addEventListener('click', () => {
    subjects = defaultSubjects.map(s => ({ ...s, value: '' }));
    saveSubjects(); renderSubjects(); toast('درس‌های پیش‌فرض برگشتند.');
  });
  $('#fillSample').addEventListener('click', () => {
    const sample = [72, 68, 74, 65, 80, 70];
    subjects.forEach((subject, i) => { subject.value = sample[i % sample.length]; });
    saveSubjects(); renderSubjects(); toast('درصدهای نمونه وارد شد.');
  });

  const provinceSelect = $('#provinceSelect');
  const citySelect = $('#citySelect');
  provinceSelect.innerHTML = [...new Set(cityData.map(x => x.province))].map(p => `<option value="${p}">${p}</option>`).join('');
  const savedPlace = storage.get('place', null);
  if (savedPlace?.province && cityData.some(x => x.province === savedPlace.province)) provinceSelect.value = savedPlace.province;
  function updateCities() {
    const rows = cityData.filter(x => x.province === provinceSelect.value);
    citySelect.innerHTML = rows.map(x => `<option value="${x.city}">${x.city}</option>`).join('');
    if (savedPlace?.city && rows.some(x => x.city === savedPlace.city)) citySelect.value = savedPlace.city;
  }
  updateCities();
  if (savedPlace?.gender) $('#genderSelect').value = savedPlace.gender;
  const savePlace = () => storage.set('place', { province: provinceSelect.value, city: citySelect.value, gender: $('#genderSelect').value });
  const adjustedCutoff = row => row[examType] + ($('#genderSelect').value === 'girl' ? 80 : 0);
  function renderCityData() {
    const relevant = cityData.filter(x => x.province === provinceSelect.value);
    $('#cityDataList').innerHTML = relevant.map(row =>
      `<div class="city-data-row"><span>${row.city}</span><span>${faInt.format(row[examType] - 150)} تا ${faInt.format(row[examType] + 150)}</span></div>`
    ).join('') || '<div class="city-data-row"><span>داده‌ای ثبت نشده</span></div>';
  }
  provinceSelect.addEventListener('change', () => { updateCities(); renderCityData(); savePlace(); resetScoreResult(); });
  citySelect.addEventListener('change', () => { savePlace(); resetScoreResult(); });
  $('#genderSelect').addEventListener('change', () => { savePlace(); resetScoreResult(); });
  $$('.exam-switch button').forEach(button => button.addEventListener('click', () => {
    $$('.exam-switch button').forEach(b => b.classList.remove('active'));
    button.classList.add('active');
    examType = button.dataset.exam;
    renderCityData(); resetScoreResult();
  }));
  $('#toggleCityData').addEventListener('click', () => $('.city-data-card').classList.toggle('open'));
  function resetScoreResult() {
    $('#scoreResult').textContent = '—';
    $('#cutoffResult').textContent = '—';
    $('#chancePill').textContent = '—';
    $('#chancePill').className = 'chance-pill';
    $('#scoreMessage').textContent = 'برای نتیجه جدید روی دکمه محاسبه بزن.';
    $('#cutoffFill').style.width = '0';
    $('#scoreDelta').classList.add('hidden');
  }
  $('#calculateScore').addEventListener('click', () => {
    const usable = subjects.map(s => ({ weight: clamp(Number(s.weight) || 1, 1, 20), value: Number(s.value), raw: s.value }))
      .filter(s => s.raw !== '' && s.raw !== null && s.raw !== undefined && Number.isFinite(s.value));
    if (!usable.length) { toast('حداقل درصد یک درس را وارد کن.'); return; }
    if (usable.some(s => s.value < -100 || s.value > 100)) { toast('درصدها باید بین ۱۰۰- تا ۱۰۰ باشند.'); return; }
    const weightSum = usable.reduce((sum, s) => sum + s.weight, 0);
    const weighted = usable.reduce((sum, s) => sum + s.value * s.weight, 0) / weightSum;
    // Transparent normalized estimate: 0% ≈ 5000, 100% ≈ 10000. Comparative, not an official formula.
    const score = Math.round(clamp(5000 + weighted * 50, 0, 10000) / 10) * 10;
    const row = cityData.find(x => x.province === provinceSelect.value && x.city === citySelect.value) || cityData[0];
    const cutoff = adjustedCutoff(row);
    const gap = score - cutoff;
    let chance, message, className;
    if (gap >= 500) { chance = 'شانس بالا'; className = 'high'; message = `حدود ${faInt.format(gap)} واحد بالاتر از کف تخمینی هستی؛ مسیرت خیلی خوب است.`; }
    else if (gap >= 0) { chance = 'شانس خوب'; className = 'good'; message = `حدود ${faInt.format(gap)} واحد بالاتر از کف تخمینی هستی؛ حاشیه اطمینانت را بیشتر کن.`; }
    else if (gap >= -400) { chance = 'مرزی'; className = 'borderline'; message = `حدود ${faInt.format(Math.abs(gap))} واحد تا کف تخمینی فاصله داری؛ با مرور هدفمند قابل جبران است.`; }
    else { chance = 'نیاز به تلاش'; className = 'low'; message = `حدود ${faInt.format(Math.abs(gap))} واحد تا کف تخمینی فاصله داری؛ روی درس‌های با ضریب بالاتر تمرکز کن.`; }

    const previous = readHistory('score').slice(-1)[0]?.value ?? null;
    $('#scoreResult').textContent = faInt.format(score);
    $('#cutoffResult').textContent = faInt.format(cutoff);
    $('#chancePill').textContent = chance;
    $('#chancePill').className = `chance-pill ${className}`;
    $('#scoreMessage').textContent = message;
    $('#cutoffFill').style.width = `${clamp(score / 100, 0, 100)}%`;
    $('#cutoffMarker').style.left = `${clamp(cutoff / 100, 0, 100)}%`;
    const deltaBox = $('#scoreDelta');
    if (previous === null) { deltaBox.classList.add('hidden'); }
    else {
      const delta = score - previous;
      deltaBox.classList.remove('hidden');
      deltaBox.className = `delta-pill ${delta > 0 ? 'up' : delta < 0 ? 'down' : ''}`;
      deltaBox.textContent = delta === 0 ? 'دقیقاً مثل دفعه قبل' : `${delta > 0 ? '▲' : '▼'} ${faInt.format(Math.abs(delta))} واحد نسبت به دفعه قبل`;
    }
    pushHistory('score', { value: score, exam: examType, city: citySelect.value, average: Math.round(weighted * 10) / 10 });
    markActivity('score'); refreshHistories(); renderDashboardStats();
    toast('تراز تخمینی شما ثبت شد.');
  });
  renderSubjects(); renderCityData();
  /* ---------- weighted average ---------- */
  const defaultLessons = [
    ['ریاضی', 3], ['علوم تجربی', 3], ['فارسی', 2], ['عربی', 2], ['مطالعات اجتماعی', 2],
    ['قرآن', 2], ['پیام‌های آسمان', 2], ['زبان انگلیسی', 2], ['فرهنگ و هنر', 1], ['ورزش', 1]
  ];
  const freshLessons = () => defaultLessons.map(([name, credit]) => ({ name, credit, grade: '' }));
  let gradeRows = storage.get('grades', null);
  if (!Array.isArray(gradeRows) || !gradeRows.length) gradeRows = freshLessons();
  const persistGrades = () => storage.set('grades', gradeRows);

  function renderGradeRows() {
    $('#averageRows').innerHTML = gradeRows.map((row, index) => `
      <div class="average-row" data-index="${index}">
        <input class="name-input" type="text" maxlength="28" value="${escapeHtml(row.name)}" aria-label="نام درس">
        <input class="grade-input" type="number" min="0" max="20" step="0.25" value="${row.grade}" placeholder="—" aria-label="نمره ${escapeHtml(row.name)}">
        <input class="credit-input" type="number" min="1" max="20" value="${row.credit}" aria-label="ضریب ${escapeHtml(row.name)}">
        <button class="remove-row" aria-label="حذف ${escapeHtml(row.name)}" title="حذف درس">×</button>
      </div>`).join('') || '<p class="form-error">درسی وجود ندارد؛ از پایین یکی اضافه کن.</p>';

    $$('#averageRows .name-input').forEach((input, i) => input.addEventListener('input', () => { gradeRows[i].name = input.value; persistGrades(); }));
    $$('#averageRows .grade-input').forEach((input, i) => input.addEventListener('input', () => { gradeRows[i].grade = input.value; persistGrades(); calculateAverage(); }));
    $$('#averageRows .credit-input').forEach((input, i) => input.addEventListener('input', () => { gradeRows[i].credit = input.value; persistGrades(); calculateAverage(); }));
    $$('#averageRows .remove-row').forEach((button, i) => button.addEventListener('click', () => {
      gradeRows.splice(i, 1); persistGrades(); renderGradeRows(); calculateAverage();
    }));
  }
  let lastAverage = null;
  function calculateAverage() {
    const valid = gradeRows.filter(row => String(row.grade).trim() !== '' && Number(row.grade) >= 0 && Number(row.grade) <= 20 && Number(row.credit) > 0);
    const credits = valid.reduce((sum, row) => sum + Number(row.credit), 0);
    const average = credits ? valid.reduce((sum, row) => sum + Number(row.grade) * Number(row.credit), 0) / credits : 0;
    const highest = valid.length ? Math.max(...valid.map(row => Number(row.grade))) : null;
    $('#averageResult').textContent = average.toLocaleString('fa-IR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    $('#totalCredits').textContent = faInt.format(credits);
    $('#highestGrade').textContent = highest === null ? '—' : fa.format(highest);
    $('#averageStatus').textContent = !valid.length ? 'نمرات را وارد کن'
      : average >= 19 ? 'درخشان ✦' : average >= 17 ? 'خیلی خوب' : average >= 14 ? 'خوب' : average >= 12 ? 'قابل قبول' : 'نیاز به تلاش بیشتر';
    if (valid.length >= 3) markActivity('average');
    lastAverage = valid.length ? { value: Math.round(average * 100) / 100, lessons: valid.length, credits } : null;

    const previous = readHistory('average').slice(-1)[0]?.value ?? null;
    const deltaBox = $('#averageDelta');
    if (previous === null || !lastAverage) deltaBox.classList.add('hidden');
    else {
      const delta = Math.round((lastAverage.value - previous) * 100) / 100;
      deltaBox.classList.remove('hidden');
      deltaBox.className = `delta-pill ${delta > 0 ? 'up' : delta < 0 ? 'down' : ''}`;
      deltaBox.textContent = delta === 0 ? 'مثل آخرین کارنامه ثبت‌شده' : `${delta > 0 ? '▲' : '▼'} ${fa.format(Math.abs(delta))} نسبت به آخرین ثبت`;
    }
  }
  $('#addSubject').addEventListener('click', () => {
    const name = $('#newLessonName').value.trim();
    if (!name) { $('#newLessonName').focus(); toast('اول نام درس را بنویس.'); return; }
    gradeRows.push({ name: name.slice(0, 28), credit: clamp(Math.round(Number($('#newLessonCredit').value) || 1), 1, 20), grade: '' });
    persistGrades(); renderGradeRows(); calculateAverage();
    $('#newLessonName').value = ''; $('#newLessonCredit').value = 1;
    toast(`«${name}» اضافه شد.`);
  });
  $('#newLessonName').addEventListener('keydown', e => { if (e.key === 'Enter') $('#addSubject').click(); });
  $('#resetLessons').addEventListener('click', () => {
    gradeRows = freshLessons(); persistGrades(); renderGradeRows(); calculateAverage();
    toast('درس‌های پیش‌فرض برگشتند.');
  });
  $('#clearGrades').addEventListener('click', () => {
    gradeRows.forEach(row => row.grade = ''); persistGrades(); renderGradeRows(); calculateAverage();
    toast('نمره‌ها پاک شدند.');
  });
  $('#saveAverage').addEventListener('click', () => {
    if (!lastAverage) { toast('اول حداقل یک نمره وارد کن.'); return; }
    pushHistory('average', lastAverage);
    markActivity('average'); refreshHistories(); calculateAverage(); renderDashboardStats();
    toast('معدل در سابقه ثبت شد.');
  });

  /* ---------- dashboard stats + history refresh ---------- */
  function renderDashboardStats() {
    const scoreHistory = readHistory('score');
    const percentHistory = readHistory('percent');
    const averageHistory = readHistory('average');
    const lastScore = scoreHistory.slice(-1)[0];
    const lastPercentEntry = percentHistory.slice(-1)[0];
    const lastAverageEntry = averageHistory.slice(-1)[0];
    const trendOf = (list, format, suffix) => {
      if (list.length < 2) return list.length ? 'اولین رکورد' : 'هنوز ثبت نشده';
      const delta = list.at(-1).value - list.at(-2).value;
      if (Math.abs(delta) < 0.005) return 'بدون تغییر';
      return `${delta > 0 ? '▲' : '▼'} ${format(Math.abs(delta))}${suffix} نسبت به قبل`;
    };
    const cards = [
      { icon: 'i-clock', tone: 'a', label: 'مطالعه امروز', value: `${faInt.format(Math.round(stats.minutes))} دقیقه`, note: `${faInt.format(stats.count)} جلسه کامل` },
      { icon: 'i-percent', tone: 'b', label: 'آخرین درصد', value: lastPercentEntry ? `${fa.format(lastPercentEntry.value)}٪` : '—', note: trendOf(percentHistory, v => fa.format(v), ' واحد') },
      { icon: 'i-target', tone: 'c', label: 'آخرین تراز', value: lastScore ? faInt.format(lastScore.value) : '—', note: trendOf(scoreHistory, v => faInt.format(v), ' واحد') },
      { icon: 'i-cap', tone: 'd', label: 'آخرین معدل', value: lastAverageEntry ? fa.format(lastAverageEntry.value) : '—', note: trendOf(averageHistory, v => fa.format(v), '') }
    ];
    $('#statGrid').innerHTML = cards.map(card => `
      <div class="stat-card">
        <span class="stat-icon ${card.tone}"><svg><use href="#${card.icon}"/></svg></span>
        <span class="stat-body"><span>${card.label}</span><b>${card.value}</b><i>${card.note}</i></span>
      </div>`).join('');

    if (lastScore) {
      $('#heroGoalName').textContent = lastScore.exam === 'nemune' ? 'نمونه دولتی' : 'تیزهوشان';
      $('#heroGoalScore').textContent = faInt.format(lastScore.value);
    }
  }
  function refreshHistories() {
    const percentHistory = readHistory('percent');
    const scoreHistory = readHistory('score');
    const averageHistory = readHistory('average');
    renderTrend('#percentTrend', percentHistory, v => fa.format(v), '٪');
    renderHistoryList('#percentHistory', 'percent', percentHistory, v => fa.format(v), '٪',
      entry => `${faInt.format(entry.correct)} درست · ${faInt.format(entry.wrong)} غلط · ${faInt.format(entry.total)} سؤال`);
    renderTrend('#scoreTrend', scoreHistory, v => faInt.format(v), '');
    renderHistoryList('#scoreHistory', 'score', scoreHistory, v => faInt.format(v), '',
      entry => `${entry.exam === 'nemune' ? 'نمونه دولتی' : 'تیزهوشان'} · ${entry.city || ''}`);
    renderTrend('#averageTrend', averageHistory, v => fa.format(v), '');
    renderHistoryList('#averageHistory', 'average', averageHistory, v => fa.format(v), '',
      entry => `${faInt.format(entry.lessons)} درس · مجموع ضریب ${faInt.format(entry.credits)}`);
    renderDashboardStats();
  }
  $('#resetStats').addEventListener('click', () => {
    if (!confirm('همه سابقه‌ها (درصد، تراز، معدل و آمار امروز) پاک شود؟')) return;
    ['history-percent', 'history-score', 'history-average'].forEach(key => storage.set(key, []));
    stats = { date: todayKey, count: 0, minutes: 0 };
    readiness = [];
    storage.set('readiness', readiness);
    saveStats(); refreshHistories(); renderReadiness();
    toast('همه سابقه‌ها پاک شد.');
  });

  renderGradeRows(); calculateAverage();
  refreshHistories(); renderReadiness();

  window.addEventListener('beforeunload', event => {
    if (!timerRunning) return;
    event.preventDefault();
    event.returnValue = '';
  });

  const initialPage = location.hash.slice(1);
  showPage(pageMeta[initialPage] ? initialPage : 'dashboard', false);
})();
