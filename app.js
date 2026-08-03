(() => {
  'use strict';

  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
  const fa = new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 1 });
  const faInt = new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 0 });
  const storage = {
    get(key, fallback) { try { const value = localStorage.getItem(key); return value === null ? fallback : JSON.parse(value); } catch { return fallback; } },
    set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} }
  };

  const pageMeta = {
    dashboard: ['سلام، آماده‌ای شروع کنیم؟ 👋', 'امروز یک قدم به هدفت نزدیک‌تر شو.'],
    timer: ['زمانِ تمرکز', 'یک جلسه باکیفیت از همین حالا شروع می‌شود.'],
    percent: ['محاسبه دقیق درصد', 'نمره منفی را فراموش نکن.'],
    score: ['هدف قبولی', 'نتیجه‌ات را با برآورد شهر خودت مقایسه کن.'],
    average: ['کارنامه من', 'معدل وزنی‌ات را سریع و دقیق ببین.']
  };

  let readiness = storage.get('nahomyar-readiness', []);
  const markActivity = type => {
    if (!readiness.includes(type)) readiness.push(type);
    storage.set('nahomyar-readiness', readiness);
    renderReadiness();
  };
  const renderReadiness = () => {
    const value = Math.min(100, readiness.length * 25);
    $('#readinessPercent').textContent = `${faInt.format(value)}٪`;
    $('#readinessRing').style.background = `conic-gradient(var(--primary) ${value * 3.6}deg, var(--line) 0)`;
    $('#readinessText').textContent = value === 0 ? 'یک ابزار را امتحان کن!' : value < 75 ? 'شروع خوبی داشتی!' : value < 100 ? 'تقریباً آماده‌ای!' : 'امروز عالی پیش رفتی!';
  };

  function showPage(pageId, pushHash = true) {
    if (!pageMeta[pageId]) pageId = 'dashboard';
    $$('.page').forEach(page => page.classList.toggle('active', page.id === pageId));
    $$('.nav-item').forEach(item => item.classList.toggle('active', item.dataset.page === pageId));
    const [title, subtitle] = pageMeta[pageId];
    $('#pageTitle').textContent = title;
    $('#pageSubtitle').textContent = subtitle;
    if (pushHash && location.hash !== `#${pageId}`) history.pushState(null, '', `#${pageId}`);
    document.title = `${title.replace(' 👋', '')} | نهم‌یار`;
    closeSidebar();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  $$('.nav-item').forEach(button => button.addEventListener('click', () => showPage(button.dataset.page)));
  $$('[data-go]').forEach(button => button.addEventListener('click', () => showPage(button.dataset.go)));
  $$('[data-page-link]').forEach(link => link.addEventListener('click', e => { e.preventDefault(); showPage(link.dataset.pageLink); }));
  window.addEventListener('popstate', () => showPage(location.hash.slice(1) || 'dashboard', false));

  const sidebar = $('.sidebar');
  const overlay = $('.sidebar-overlay');
  const closeSidebar = () => { sidebar.classList.remove('open'); overlay.classList.remove('show'); };
  $('.mobile-menu').addEventListener('click', () => { sidebar.classList.add('open'); overlay.classList.add('show'); });
  overlay.addEventListener('click', closeSidebar);

  const savedTheme = storage.get('nahomyar-theme', null);
  const prefersDark = matchMedia('(prefers-color-scheme: dark)').matches;
  if (savedTheme === 'dark' || (!savedTheme && prefersDark)) document.body.classList.add('dark');
  function syncTheme() {
    const dark = document.body.classList.contains('dark');
    $('#themeToggle').setAttribute('aria-label', dark ? 'فعال کردن حالت روشن' : 'فعال کردن حالت تاریک');
    $('meta[name="theme-color"]').content = dark ? '#121816' : '#f7f7f4';
  }
  $('#themeToggle').addEventListener('click', () => {
    document.body.classList.toggle('dark');
    storage.set('nahomyar-theme', document.body.classList.contains('dark') ? 'dark' : 'light');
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

  // Timer
  let timerTotal = 45 * 60;
  let timerRemaining = timerTotal;
  let timerInterval = null;
  let timerRunning = false;
  let currentTimerMode = 'مطالعه';
  let sessions = storage.get('nahomyar-sessions', { date: '', count: 0 });
  const dayKey = new Date().toLocaleDateString('en-CA');
  if (sessions.date !== dayKey) sessions = { date: dayKey, count: 0 };
  $('#sessionCount').textContent = faInt.format(sessions.count);
  const circumference = 2 * Math.PI * 99;
  $('#timerProgress').style.strokeDasharray = circumference;
  function renderTimer() {
    const minutes = Math.floor(timerRemaining / 60);
    const seconds = timerRemaining % 60;
    $('#timerDisplay').textContent = `${faInt.format(minutes).padStart(2, '۰')}:${faInt.format(seconds).padStart(2, '۰')}`;
    $('#timerProgress').style.strokeDashoffset = circumference * (1 - timerRemaining / timerTotal);
    document.title = timerRunning ? `${minutes}:${String(seconds).padStart(2, '0')} | نهم‌یار` : `${pageMeta[(location.hash || '#dashboard').slice(1)]?.[0] || 'نهم‌یار'} | نهم‌یار`;
  }
  function setTimer(minutes, label) {
    clearInterval(timerInterval); timerInterval = null; timerRunning = false;
    timerTotal = Math.max(1, minutes) * 60; timerRemaining = timerTotal; currentTimerMode = label;
    $('#timerStatus').textContent = label === 'مطالعه' ? 'وقت تمرکز' : 'وقت بازیابی انرژی';
    $('#timerStart span').textContent = 'شروع';
    $('#timerStart svg use').setAttribute('href', '#i-play');
    renderTimer();
  }
  $$('.timer-mode').forEach(button => button.addEventListener('click', () => {
    $$('.timer-mode').forEach(b => b.classList.remove('active')); button.classList.add('active');
    setTimer(Number(button.dataset.minutes), button.textContent.trim());
  }));
  $('#timerStart').addEventListener('click', () => {
    if (timerRemaining <= 0) setTimer(timerTotal / 60, currentTimerMode);
    timerRunning = !timerRunning;
    $('#timerStart span').textContent = timerRunning ? 'توقف' : 'ادامه';
    $('#timerStart svg use').setAttribute('href', timerRunning ? '#i-pause' : '#i-play');
    if (timerRunning) {
      timerInterval = setInterval(() => {
        timerRemaining--;
        if (timerRemaining <= 0) {
          timerRemaining = 0; clearInterval(timerInterval); timerInterval = null; timerRunning = false;
          $('#timerStart span').textContent = 'شروع دوباره'; $('#timerStart svg use').setAttribute('href', '#i-reset');
          if (currentTimerMode === 'مطالعه') {
            sessions.count++; sessions.date = dayKey; storage.set('nahomyar-sessions', sessions);
            $('#sessionCount').textContent = faInt.format(sessions.count); markActivity('timer');
          }
          toast(currentTimerMode === 'مطالعه' ? 'آفرین! جلسه تمرکزت کامل شد.' : 'زمان استراحت تمام شد؛ آماده‌ای؟');
          if ('Notification' in window && Notification.permission === 'granted') new Notification('نهم‌یار', { body: 'زمان تایمر تمام شد.' });
        }
        renderTimer();
      }, 1000);
    } else clearInterval(timerInterval);
    if (timerRunning && 'Notification' in window && Notification.permission === 'default') Notification.requestPermission().catch(() => {});
  });
  $('#timerReset').addEventListener('click', () => setTimer(timerTotal / 60, currentTimerMode));
  $('#timerSettings').addEventListener('click', () => $('#customTimer').classList.toggle('hidden'));
  $('#applyCustomTime').addEventListener('click', () => {
    const value = Math.min(180, Math.max(1, Number($('#customMinutes').value) || 45));
    $$('.timer-mode').forEach(b => b.classList.remove('active')); setTimer(value, 'مطالعه'); $('#customTimer').classList.add('hidden'); toast('زمان دلخواه تنظیم شد.');
  });
  renderTimer();

  // Percent calculator
  function calculatePercent(showToast = false) {
    const total = Number($('#totalQuestions').value);
    const correct = Number($('#correctAnswers').value);
    const wrong = Number($('#wrongAnswers').value);
    const ratio = Number($('#penaltyRatio').value);
    const error = $('#percentError'); error.textContent = '';
    if (!Number.isFinite(total) || total < 1 || correct < 0 || wrong < 0 || correct + wrong > total) {
      error.textContent = 'تعداد پاسخ‌های درست و غلط باید معتبر و کمتر از کل سؤال‌ها باشد.'; return;
    }
    const net = ratio ? correct - wrong / ratio : correct;
    const percent = Math.max(-100, Math.min(100, (net / total) * 100));
    const blank = total - correct - wrong;
    const accuracy = correct + wrong ? correct / (correct + wrong) * 100 : 0;
    $('#percentResult').textContent = `${fa.format(percent)}٪`;
    $('#blankAnswers').textContent = faInt.format(blank);
    $('#rawScore').textContent = fa.format(net);
    $('#accuracyScore').textContent = `${faInt.format(accuracy)}٪`;
    $('#percentGauge').style.width = `${Math.max(0, percent)}%`;
    $('#formulaText').textContent = ratio ? `فرمول: (درست − غلط ÷ ${faInt.format(ratio)}) ÷ کل × ۱۰۰` : 'فرمول: درست ÷ کل × ۱۰۰ (بدون نمره منفی)';
    $('#percentMessage').textContent = percent >= 80 ? 'عالیه! عملکردت در سطح بسیار خوبی قرار دارد.' : percent >= 60 ? 'عملکرد خوب؛ برای عالی شدن کمی بیشتر تلاش کن.' : percent >= 40 ? 'رو به پیشرفت؛ اشتباه‌هایت را تحلیل کن.' : 'از همین نتیجه برای پیدا کردن مباحث ضعیف استفاده کن.';
    if (showToast) { markActivity('percent'); toast('درصد نهایی محاسبه شد.'); }
  }
  $('#calculatePercent').addEventListener('click', () => calculatePercent(true));
  ['totalQuestions','correctAnswers','wrongAnswers','penaltyRatio'].forEach(id => $(`#${id}`).addEventListener('input', () => calculatePercent(false)));
  calculatePercent();

  // Score estimator. Cutoffs are intentionally presented as approximate ranges, not official claims.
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
  const subjects = [
    { key: 'analytical', name: 'استعداد تحلیلی', icon: '🧩', color: '#e8e4f7', weight: 3 },
    { key: 'math', name: 'ریاضی', icon: '∑', color: '#dfeef7', weight: 3 },
    { key: 'science', name: 'علوم تجربی', icon: '⚗', color: '#dff2e8', weight: 2 },
    { key: 'persian', name: 'فارسی', icon: 'ن', color: '#fae8dc', weight: 2 },
    { key: 'quran', name: 'قرآن و معارف', icon: '☾', color: '#f6edcf', weight: 2 },
    { key: 'social', name: 'مطالعات اجتماعی', icon: '◉', color: '#e6ebef', weight: 1 }
  ];
  let examType = 'sampad';
  $('#subjectList').innerHTML = subjects.map(s => `<label class="subject-row"><span class="subject-name"><i class="subject-icon" style="background:${s.color}">${s.icon}</i><b>${s.name}</b></span><input class="subject-percent" data-key="${s.key}" type="number" min="-33.33" max="100" placeholder="۰ تا ۱۰۰" aria-label="درصد ${s.name}"><span class="coefficient">ضریب<b>${faInt.format(s.weight)}</b></span></label>`).join('');
  const provinceSelect = $('#provinceSelect');
  const citySelect = $('#citySelect');
  const provinces = [...new Set(cityData.map(x => x.province))];
  provinceSelect.innerHTML = provinces.map(p => `<option value="${p}">${p}</option>`).join('');
  function updateCities() {
    const rows = cityData.filter(x => x.province === provinceSelect.value);
    citySelect.innerHTML = rows.map(x => `<option value="${x.city}">${x.city}</option>`).join('');
  }
  provinceSelect.addEventListener('change', () => { updateCities(); renderCityData(); });
  updateCities();
  function adjustedCutoff(row) {
    const base = row[examType];
    return base + ($('#genderSelect').value === 'girl' ? 80 : 0);
  }
  function renderCityData() {
    const selectedProvince = provinceSelect.value;
    const relevant = cityData.filter(x => x.province === selectedProvince);
    $('#cityDataList').innerHTML = relevant.map(row => {
      const cutoff = row[examType];
      return `<div class="city-data-row"><span>${row.city}</span><span>${faInt.format(cutoff - 150)} تا ${faInt.format(cutoff + 150)}</span></div>`;
    }).join('') || '<div class="city-data-row"><span>داده‌ای ثبت نشده</span></div>';
  }
  $$('.exam-switch button').forEach(button => button.addEventListener('click', () => {
    $$('.exam-switch button').forEach(b => b.classList.remove('active')); button.classList.add('active'); examType = button.dataset.exam; renderCityData(); resetScoreResult();
  }));
  $('#genderSelect').addEventListener('change', resetScoreResult);
  $('#citySelect').addEventListener('change', resetScoreResult);
  $('#toggleCityData').addEventListener('click', () => $('.city-data-card').classList.toggle('open'));
  function resetScoreResult() {
    $('#scoreResult').textContent = '—'; $('#cutoffResult').textContent = '—'; $('#chancePill').textContent = '—';
    $('#scoreMessage').textContent = 'برای نتیجه جدید روی دکمه محاسبه بزن.'; $('#cutoffFill').style.width = '0';
  }
  function getSubjectValues() {
    return $$('.subject-percent').map(input => ({ ...subjects.find(s => s.key === input.dataset.key), value: Number(input.value) }));
  }
  function calculateScore() {
    const values = getSubjectValues();
    if (values.some(item => inputInvalid(item.value))) { toast('درصد همه ۶ درس را بین ۳۳- تا ۱۰۰ وارد کن.'); return; }
    const weighted = values.reduce((sum, item) => sum + item.value * item.weight, 0) / values.reduce((sum, item) => sum + item.weight, 0);
    // A transparent normalized estimate: 0%≈5000, 100%≈10000. It is comparative, not an official SAMPAD formula.
    const score = Math.round(Math.max(0, Math.min(10000, 5000 + weighted * 50)) / 10) * 10;
    const row = cityData.find(x => x.province === provinceSelect.value && x.city === citySelect.value) || cityData[0];
    const cutoff = adjustedCutoff(row);
    const gap = score - cutoff;
    let chance, message, className;
    if (gap >= 500) { chance = 'شانس بالا'; className = 'high'; message = `حدود ${faInt.format(gap)} واحد بالاتر از کف تخمینی هستی؛ مسیرت خیلی خوب است.`; }
    else if (gap >= 0) { chance = 'شانس خوب'; className = 'good'; message = `حدود ${faInt.format(gap)} واحد بالاتر از کف تخمینی هستی؛ حاشیه اطمینانت را بیشتر کن.`; }
    else if (gap >= -400) { chance = 'مرزی'; className = 'borderline'; message = `حدود ${faInt.format(Math.abs(gap))} واحد تا کف تخمینی فاصله داری؛ با مرور هدفمند قابل جبران است.`; }
    else { chance = 'نیاز به تلاش'; className = 'low'; message = `حدود ${faInt.format(Math.abs(gap))} واحد تا کف تخمینی فاصله داری؛ روی درس‌های با ضریب بالاتر تمرکز کن.`; }
    $('#scoreResult').textContent = faInt.format(score); $('#cutoffResult').textContent = faInt.format(cutoff);
    $('#chancePill').textContent = chance; $('#chancePill').className = `chance-pill ${className}`; $('#scoreMessage').textContent = message;
    $('#cutoffFill').style.width = `${Math.max(0, Math.min(100, score / 100))}%`;
    $('#cutoffMarker').style.left = `${Math.max(0, Math.min(100, cutoff / 100))}%`;
    markActivity('score'); toast('تراز تخمینی شما آماده شد.');
  }
  function inputInvalid(value) { return !Number.isFinite(value) || value < -33.33 || value > 100; }
  $('#calculateScore').addEventListener('click', calculateScore);
  $('#fillSample').addEventListener('click', () => {
    const sample = [72, 68, 74, 65, 80, 70]; $$('.subject-percent').forEach((input, i) => input.value = sample[i]); toast('درصدهای نمونه وارد شد.');
  });
  renderCityData();

  // Weighted average
  const defaultLessons = [
    ['ریاضی', 3], ['علوم تجربی', 3], ['فارسی', 2], ['عربی', 2], ['مطالعات اجتماعی', 2], ['قرآن', 2], ['پیام‌های آسمان', 2], ['زبان انگلیسی', 2], ['فرهنگ و هنر', 1], ['ورزش', 1]
  ];
  let gradeRows = storage.get('nahomyar-grades', defaultLessons.map(([name, credit]) => ({ name, credit, grade: '' })));
  function renderGradeRows() {
    $('#averageRows').innerHTML = gradeRows.map((row, index) => `<div class="average-row" data-index="${index}"><span class="subject-label">${escapeHtml(row.name)}</span><input class="grade-input" type="number" min="0" max="20" step="0.25" value="${row.grade}" placeholder="—" aria-label="نمره ${escapeHtml(row.name)}"><input class="credit-input" type="number" min="1" max="10" value="${row.credit}" aria-label="ضریب ${escapeHtml(row.name)}"><button class="remove-row" aria-label="حذف ${escapeHtml(row.name)}" title="حذف درس">×</button></div>`).join('');
    $$('.grade-input').forEach((input, i) => input.addEventListener('input', () => { gradeRows[i].grade = input.value; persistGrades(); calculateAverage(); }));
    $$('.credit-input').forEach((input, i) => input.addEventListener('input', () => { gradeRows[i].credit = input.value; persistGrades(); calculateAverage(); }));
    $$('.remove-row').forEach((button, i) => button.addEventListener('click', () => { gradeRows.splice(i, 1); persistGrades(); renderGradeRows(); calculateAverage(); }));
  }
  function escapeHtml(value) { const el = document.createElement('span'); el.textContent = value; return el.innerHTML; }
  function persistGrades() { storage.set('nahomyar-grades', gradeRows); }
  function calculateAverage() {
    const valid = gradeRows.filter(row => row.grade !== '' && Number(row.grade) >= 0 && Number(row.grade) <= 20 && Number(row.credit) > 0);
    const credits = valid.reduce((sum, row) => sum + Number(row.credit), 0);
    const average = credits ? valid.reduce((sum, row) => sum + Number(row.grade) * Number(row.credit), 0) / credits : 0;
    const highest = valid.length ? Math.max(...valid.map(row => Number(row.grade))) : null;
    $('#averageResult').textContent = average.toLocaleString('fa-IR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    $('#totalCredits').textContent = faInt.format(credits); $('#highestGrade').textContent = highest === null ? '—' : fa.format(highest);
    $('#averageStatus').textContent = !valid.length ? 'نمرات را وارد کن' : average >= 19 ? 'درخشان ✦' : average >= 17 ? 'خیلی خوب' : average >= 14 ? 'خوب' : average >= 12 ? 'قابل قبول' : 'نیاز به تلاش بیشتر';
    if (valid.length >= 3) markActivity('average');
  }
  $('#addSubject').addEventListener('click', () => {
    const name = prompt('نام درس جدید را بنویس:');
    if (!name?.trim()) return;
    gradeRows.push({ name: name.trim().slice(0, 30), credit: 1, grade: '' }); persistGrades(); renderGradeRows(); calculateAverage();
  });
  $('#clearGrades').addEventListener('click', () => {
    gradeRows.forEach(row => row.grade = ''); persistGrades(); renderGradeRows(); calculateAverage(); toast('نمره‌ها پاک شدند.');
  });
  renderGradeRows(); calculateAverage(); renderReadiness();

  const initialPage = location.hash.slice(1);
  showPage(pageMeta[initialPage] ? initialPage : 'dashboard', false);
})();
