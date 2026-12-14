import type { ExhibitItem } from '../types/exhibit';

const BASE_HTML_HEAD = (title: string) => `<!doctype html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <link href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 20px;
      font-family: 'Vazirmatn', Tahoma, sans-serif;
      background: #FAF8F4;
      color: #18181B;
      line-height: 1.7;
    }
    .shell {
      max-width: 860px;
      margin: 0 auto;
      background: #FFFFFF;
      border: 1px solid #E5E0D5;
      border-radius: 16px;
      padding: 24px;
      box-shadow: 0 4px 20px rgba(24, 24, 27, 0.04);
    }
    .header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding-bottom: 16px;
      border-bottom: 1px solid #EBE6DF;
      margin-bottom: 20px;
    }
    .title { font-size: 20px; font-weight: 800; color: #1E3A8A; margin: 0; }
    .meta { font-size: 13px; color: #57534E; }
    .btn {
      font-family: inherit;
      cursor: pointer;
      border: 1px solid #D6CEBE;
      background: #FAF8F4;
      color: #18181B;
      padding: 9px 16px;
      border-radius: 10px;
      font-size: 14px;
      font-weight: 600;
      transition: all 0.15s ease;
    }
    .btn:hover { background: #F1ECE2; }
    .btn-primary {
      background: #1E3A8A;
      border-color: #1E3A8A;
      color: #FFFFFF;
    }
    .btn-primary:hover { background: #1D4ED8; }
    .btn-ok { background: #047857; border-color: #047857; color: #fff; }
    .btn-err { background: #B91C1C; border-color: #B91C1C; color: #fff; }
    .stats-row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
      gap: 10px;
      margin-bottom: 18px;
    }
    .stat-box {
      background: #FAF8F4;
      border: 1px solid #E7E2D8;
      border-radius: 10px;
      padding: 10px 14px;
      font-size: 13px;
    }
    .stat-box b { display: block; font-size: 17px; color: #1E3A8A; font-variant-numeric: tabular-nums; }
    .question-box {
      background: #F8FAFC;
      border: 1px solid #E2E8F0;
      border-radius: 12px;
      padding: 20px;
      margin-bottom: 16px;
    }
    .options-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 10px;
      margin-top: 14px;
    }
    .opt-btn {
      font-family: inherit;
      text-align: right;
      padding: 12px 14px;
      border: 1px solid #CBD5E1;
      background: #FFFFFF;
      border-radius: 10px;
      font-size: 15px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .opt-btn:hover:not(:disabled) { border-color: #1E3A8A; background: #EFF6FF; }
    .opt-btn.correct { background: #ECFDF5; border-color: #059669; color: #065F46; }
    .opt-btn.wrong { background: #FEF2F2; border-color: #DC2626; color: #991B1B; }
    .feedback {
      margin-top: 14px;
      padding: 12px 14px;
      border-radius: 10px;
      font-size: 14px;
      display: none;
    }
    .feedback.show { display: block; }
    .feedback.ok { background: #ECFDF5; color: #065F46; border: 1px solid #A7F3D0; }
    .feedback.bad { background: #FEF2F2; color: #991B1B; border: 1px solid #FECACA; }
    .progress-track { height: 8px; background: #EBE6DF; border-radius: 99px; overflow: hidden; margin-bottom: 16px; }
    .progress-fill { height: 100%; background: #1E3A8A; transition: width 0.25s ease; }
    table { width: 100%; border-collapse: collapse; margin: 14px 0; font-size: 14px; }
    th, td { border: 1px solid #E5E0D5; padding: 10px 12px; text-align: right; }
    th { background: #F3EFE6; color: #18181B; }
    .ltr { direction: ltr; display: inline-block; unicode-bidi: embed; font-weight: 700; }
    @media print {
      .no-print { display: none !important; }
      body { background: #fff; padding: 0; }
      .shell { border: none; box-shadow: none; }
    }
  </style>
</head>`;

interface QuizQuestion {
  stage: string;
  prompt: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

function buildQuizGameHtml(config: {
  title: string;
  subtitle: string;
  timedSeconds?: number;
  questions: QuizQuestion[];
  showReportCard?: boolean;
}): string {
  const serialized = JSON.stringify(config.questions);
  return `${BASE_HTML_HEAD(config.title)}
<body>
  <div class="shell">
    <div class="header">
      <div>
        <h1 class="title">${config.title}</h1>
        <div class="meta">${config.subtitle}</div>
      </div>
      <button class="btn" onclick="restartGame()">شروع مجدد</button>
    </div>

    <div class="stats-row">
      <div class="stat-box">مرحله فعلی<b id="st-stage">—</b></div>
      <div class="stat-box">پرسش<b id="st-progress">۰ / ۰</b></div>
      <div class="stat-box">امتیاز کل<b id="st-score">۰</b></div>
      ${config.timedSeconds ? '<div class="stat-box">زمان باقی‌مانده<b id="st-timer">—</b></div>' : '<div class="stat-box">پاسخ درست متوالی<b id="st-streak">۰</b></div>'}
    </div>

    <div class="progress-track"><div class="progress-fill" id="prog-bar" style="width:0%"></div></div>

    <div id="game-area" class="question-box">
      <div id="q-text" style="font-size:17px;font-weight:700;margin-bottom:8px;"></div>
      <div id="q-opts" class="options-grid"></div>
      <div id="q-fb" class="feedback"></div>
      <div style="margin-top:16px;display:flex;justify-content:flex-end;">
        <button id="next-btn" class="btn btn-primary" style="display:none;" onclick="nextQuestion()">مرحله بعدی</button>
      </div>
    </div>

    <div id="report-area" style="display:none;"></div>
  </div>

  <script>
    const QUESTIONS = ${serialized};
    const TIMED = ${config.timedSeconds ?? 0};
    let idx = 0, score = 0, streak = 0, correctCount = 0;
    let stageStats = {};
    let timerId = null, timeLeft = TIMED;

    function faNum(n) {
      return String(n).replace(/\\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
    }

    function renderQuestion() {
      if (timerId) clearInterval(timerId);
      if (idx >= QUESTIONS.length) { showReport(); return; }
      const q = QUESTIONS[idx];
      document.getElementById('st-stage').textContent = q.stage;
      document.getElementById('st-progress').textContent = faNum(idx + 1) + ' از ' + faNum(QUESTIONS.length);
      document.getElementById('st-score').textContent = faNum(score);
      if (!TIMED) document.getElementById('st-streak').textContent = faNum(streak);
      document.getElementById('prog-bar').style.width = ((idx / QUESTIONS.length) * 100) + '%';

      document.getElementById('q-text').innerHTML = q.prompt;
      const fb = document.getElementById('q-fb');
      fb.className = 'feedback';
      fb.textContent = '';
      document.getElementById('next-btn').style.display = 'none';

      const optsEl = document.getElementById('q-opts');
      optsEl.innerHTML = '';
      q.options.forEach((opt, i) => {
        const b = document.createElement('button');
        b.className = 'opt-btn';
        b.innerHTML = opt;
        b.onclick = () => selectOption(i, b);
        optsEl.appendChild(b);
      });

      if (TIMED > 0) {
        timeLeft = TIMED;
        document.getElementById('st-timer').textContent = faNum(timeLeft) + ' ثانیه';
        timerId = setInterval(() => {
          timeLeft--;
          document.getElementById('st-timer').textContent = faNum(Math.max(0, timeLeft)) + ' ثانیه';
          if (timeLeft <= 0) {
            clearInterval(timerId);
            selectOption(-1, null);
          }
        }, 1000);
      }
    }

    function selectOption(chosen, btn) {
      if (timerId) clearInterval(timerId);
      const q = QUESTIONS[idx];
      const buttons = document.querySelectorAll('.opt-btn');
      buttons.forEach((b, i) => {
        b.disabled = true;
        if (i === q.answerIndex) b.classList.add('correct');
      });

      if (!stageStats[q.stage]) stageStats[q.stage] = { total: 0, ok: 0 };
      stageStats[q.stage].total++;

      const fb = document.getElementById('q-fb');
      if (chosen === q.answerIndex) {
        score += 10 + (streak * 2);
        streak++;
        correctCount++;
        stageStats[q.stage].ok++;
        fb.className = 'feedback show ok';
        fb.innerHTML = 'آفرین! پاسخ درست است. ' + q.explanation;
      } else {
        if (btn) btn.classList.add('wrong');
        streak = 0;
        fb.className = 'feedback show bad';
        fb.innerHTML = (chosen === -1 ? 'زمان این پرسش به پایان رسید. ' : 'نادرست بود. ') + q.explanation;
      }
      document.getElementById('st-score').textContent = faNum(score);
      if (!TIMED) document.getElementById('st-streak').textContent = faNum(streak);
      document.getElementById('next-btn').style.display = 'inline-block';
      document.getElementById('next-btn').textContent = idx === QUESTIONS.length - 1 ? 'مشاهده کارنامه و نتیجه' : 'پرسش بعدی';
    }

    function nextQuestion() {
      idx++;
      renderQuestion();
    }

    function showReport() {
      document.getElementById('prog-bar').style.width = '100%';
      document.getElementById('game-area').style.display = 'none';
      const pct = Math.round((correctCount / QUESTIONS.length) * 100);
      let rows = '';
      Object.keys(stageStats).forEach(st => {
        const s = stageStats[st];
        rows += '<tr><td>' + st + '</td><td>' + faNum(s.ok) + ' از ' + faNum(s.total) + '</td><td>' + faNum(Math.round((s.ok/s.total)*100)) + '٪</td></tr>';
      });
      const rep = document.getElementById('report-area');
      rep.style.display = 'block';
      rep.innerHTML = \`
        <div class="question-box" style="background:#FAF8F4;">
          <h2 style="margin-top:0;color:#1E3A8A;">کارنامه نهایی ارزیابی</h2>
          <p>تعداد پاسخ‌های درست: <b>\${faNum(correctCount)} از \${faNum(QUESTIONS.length)}</b> (\${faNum(pct)}٪) — امتیاز نهایی: <b>\${faNum(score)}</b></p>
          <table>
            <thead><tr><th>بخش / مرحله</th><th>عملکرد</th><th>درصد تسلط</th></tr></thead>
            <tbody>\${rows}</tbody>
          </table>
          <div style="margin-top:14px;display:flex;gap:10px;flex-wrap:wrap;">
            <button class="btn btn-primary" onclick="restartGame()">تکرار بازی برای رکورد بهتر</button>
            <button class="btn no-print" onclick="window.print()">چاپ کارنامه</button>
          </div>
        </div>\`;
    }

    function restartGame() {
      idx = 0; score = 0; streak = 0; correctCount = 0; stageStats = {};
      document.getElementById('game-area').style.display = 'block';
      document.getElementById('report-area').style.display = 'none';
      renderQuestion();
    }

    renderQuestion();
  </script>
</body>
</html>`;
}

function buildInteractiveNumberLineGameHtml(title: string, subtitle: string): string {
  return `${BASE_HTML_HEAD(title)}
<body>
  <div class="shell">
    <div class="header">
      <div>
        <h1 class="title">${title}</h1>
        <div class="meta">${subtitle}</div>
      </div>
      <button class="btn" onclick="resetLevel()">تمرین جدید</button>
    </div>

    <div class="stats-row">
      <div class="stat-box">مرحله<b id="lvl">۱ از ۸</b></div>
      <div class="stat-box">امتیاز<b id="scr">۰</b></div>
      <div class="stat-box">موقعیت فعلی روی محور<b id="pos-val">۰</b></div>
    </div>

    <div class="question-box">
      <div style="font-size:17px;font-weight:700;" id="task-title"></div>
      <p style="font-size:14px;color:#57534E;margin:6px 0 14px;">ابتدا با دکمه‌های حرکت، روی محور اعداد صحیح به عدد نتیجه برسید و سپس گزینه «ثبت پاسخ روی محور» را بزنید.</p>

      <div style="overflow-x:auto;padding:12px 0;">
        <div id="axis" style="display:flex;justify-content:space-between;align-items:center;min-width:620px;border-top:2px solid #1E3A8A;padding-top:10px;direction:ltr;"></div>
      </div>

      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;align-items:center;">
        <button class="btn" onclick="move(-1)">۱ واحد به چپ (۱-)</button>
        <button class="btn" onclick="move(1)">۱ واحد به راست (۱+)</button>
        <button class="btn" onclick="move(-5)">۵ واحد به چپ (۵-)</button>
        <button class="btn" onclick="move(5)">۵ واحد به راست (۵+)</button>
        <button class="btn btn-primary" onclick="checkPos()">ثبت پاسخ روی محور</button>
      </div>
      <div id="nl-fb" class="feedback"></div>
    </div>
  </div>

  <script>
    const TASKS = [
      { start: 0, delta: -4, label: 'از صفر شروع کنید و <span class="ltr">(-4)</span> واحد حرکت کنید.' },
      { start: -3, delta: 7, label: 'محاسبه روی محور: <span class="ltr">(-3) + (+7) = ?</span>' },
      { start: 5, delta: -8, label: 'محاسبه روی محور: <span class="ltr">(+5) + (-8) = ?</span>' },
      { start: -2, delta: -5, label: 'محاسبه روی محور: <span class="ltr">(-2) - (+5) = ?</span>' },
      { start: -6, delta: 9, label: 'دمای هوا <span class="ltr">-6</span> درجه است و <span class="ltr">9</span> درجه گرم‌تر می‌شود.' },
      { start: 4, delta: -10, label: 'محاسبه روی محور: <span class="ltr">(+4) - (+10) = ?</span>' },
      { start: -7, delta: 4, label: 'محاسبه روی محور: <span class="ltr">(-7) - (-4) = ?</span>' },
      { start: 2, delta: -6, label: 'محاسبه روی محور: <span class="ltr">(+2) + (-6) = ?</span>' },
    ];
    let step = 0, score = 0, currentPos = 0;

    function faNum(n){ return String(n).replace(/\\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]); }

    function drawAxis() {
      const axis = document.getElementById('axis');
      axis.innerHTML = '';
      for (let i = -10; i <= 10; i++) {
        const cell = document.createElement('button');
        cell.onclick = () => { currentPos = i; drawAxis(); };
        const isCurrent = i === currentPos;
        cell.style.cssText = 'border:1px solid ' + (isCurrent ? '#1E3A8A' : '#E5E0D5') +
          ';background:' + (isCurrent ? '#1E3A8A' : (i === 0 ? '#FEF3C7' : '#fff')) +
          ';color:' + (isCurrent ? '#fff' : '#18181B') +
          ';border-radius:8px;width:27px;height:36px;font-weight:700;cursor:pointer;font-size:12px;';
        cell.textContent = i;
        axis.appendChild(cell);
      }
      document.getElementById('pos-val').textContent = currentPos;
    }

    function loadTask() {
      if (step >= TASKS.length) {
        document.getElementById('task-title').innerHTML = 'تبریک! تمام مراحل محور اعداد صحیح با امتیاز ' + faNum(score) + ' کامل شد.';
        document.getElementById('nl-fb').className = 'feedback show ok';
        document.getElementById('nl-fb').textContent = 'برای تمرین دوباره روی دکمه «تمرین جدید» کلیک کنید.';
        return;
      }
      const t = TASKS[step];
      currentPos = t.start;
      document.getElementById('lvl').textContent = faNum(step + 1) + ' از ' + faNum(TASKS.length);
      document.getElementById('task-title').innerHTML = t.label + ' (نقطه شروع: <span class="ltr">' + t.start + '</span>)';
      document.getElementById('nl-fb').className = 'feedback';
      drawAxis();
    }

    function move(d) {
      currentPos = Math.max(-10, Math.min(10, currentPos + d));
      drawAxis();
    }

    function checkPos() {
      const t = TASKS[step];
      const expected = t.start + t.delta;
      const fb = document.getElementById('nl-fb');
      if (currentPos === expected) {
        score += 15;
        document.getElementById('scr').textContent = faNum(score);
        fb.className = 'feedback show ok';
        fb.innerHTML = 'کاملاً درست! حاصل برابر با <span class="ltr">' + expected + '</span> است.';
        step++;
        setTimeout(loadTask, 1200);
      } else {
        fb.className = 'feedback show bad';
        fb.innerHTML = 'موقعیت فعلی شما <span class="ltr">' + currentPos + '</span> است؛ جهت و تعداد حرکت را دوباره بررسی کنید.';
      }
    }

    function resetLevel() { step = 0; score = 0; document.getElementById('scr').textContent = '۰'; loadTask(); }
    loadTask();
  </script>
</body>
</html>`;
}

function buildSoundJumpGameHtml(): string {
  return `${BASE_HTML_HEAD('بازی پرش صداها (آموزش تعاملی و چندمرحله‌ای)')}
<body>
  <div class="shell">
    <div class="header">
      <div>
        <h1 class="title">بازی پرش صداها (تشخیص زیر و بمی صوت)</h1>
        <div class="meta">آموزش تعاملی و چندمرحله‌ای · تولید صدای واقعی با Web Audio API</div>
      </div>
      <button class="btn" onclick="resetGame()">شروع مجدد</button>
    </div>

    <div class="stats-row">
      <div class="stat-box">مرحله<b id="s-lvl">۱ از ۶</b></div>
      <div class="stat-box">امتیاز<b id="s-pts">۰</b></div>
      <div class="stat-box">ارتفاع پرش کاراکتر<b id="s-alt">آماده</b></div>
    </div>

    <div class="question-box">
      <p style="margin-top:0;font-weight:700;">ابتدا دکمه «پخش صدای هدف» را بزنید و سپس سکوی هم‌ارتفاع با صدای شنیده‌شده را انتخاب کنید تا کاراکتر روی آن بپرد!</p>
      <div style="display:flex;gap:10px;margin-bottom:16px;flex-wrap:wrap;">
        <button class="btn btn-primary" onclick="playTarget()">پخش صدای هدف</button>
        <button class="btn" onclick="playRef(261.63, 'بم (پایین)')">تست صدای بم</button>
        <button class="btn" onclick="playRef(440, 'میانی')">تست صدای میانی</button>
        <button class="btn" onclick="playRef(659.25, 'زیر (بالا)')">تست صدای زیر</button>
      </div>

      <div id="stage-canvas" style="background:#FAF8F4;border:1px solid #E5E0D5;border-radius:12px;padding:18px;display:flex;justify-content:space-around;align-items:flex-end;height:190px;margin-bottom:14px;">
        <button class="btn" style="height:56px;background:#DBEAFE;border-color:#93C5FD;" onclick="jumpTo('low')">سکوی بم (فرکانس پایین)</button>
        <button class="btn" style="height:105px;background:#FEF3C7;border-color:#FCD34D;" onclick="jumpTo('mid')">سکوی میانی (فرکانس متوسط)</button>
        <button class="btn" style="height:155px;background:#D1FAE5;border-color:#6EE7B7;" onclick="jumpTo('high')">سکوی زیر (فرکانس بالا)</button>
      </div>
      <div id="s-fb" class="feedback"></div>
    </div>
  </div>
  <script>
    const ROUNDS = [
      { type: 'high', freq: 659.25, label: 'صدای زیر و تیز (۶۵۹ هرتز)' },
      { type: 'low', freq: 220.0, label: 'صدای بم و عمیق (۲۲۰ هرتز)' },
      { type: 'mid', freq: 440.0, label: 'صدای میانی استاندارد (۴۴۰ هرتز)' },
      { type: 'high', freq: 783.99, label: 'صدای بسیار زیر (۷۸۴ هرتز)' },
      { type: 'low', freq: 196.0, label: 'صدای بم (۱۹۶ هرتز)' },
      { type: 'mid', freq: 392.0, label: 'صدای میانی (۳۹۲ هرتز)' },
    ];
    let idx = 0, pts = 0, ctx = null;
    function faNum(n){ return String(n).replace(/\\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]); }
    function beep(freq) {
      try {
        ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        gain.gain.setValueAtTime(0.18, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.55);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.55);
      } catch(e) {}
    }
    function playRef(f, name) { beep(f); document.getElementById('s-alt').textContent = name; }
    function playTarget() {
      if (idx >= ROUNDS.length) return;
      beep(ROUNDS[idx].freq);
      document.getElementById('s-alt').textContent = 'در حال پخش صدا...';
    }
    function jumpTo(choice) {
      if (idx >= ROUNDS.length) return;
      const r = ROUNDS[idx];
      const fb = document.getElementById('s-fb');
      if (choice === r.type) {
        pts += 20;
        document.getElementById('s-pts').textContent = faNum(pts);
        fb.className = 'feedback show ok';
        fb.textContent = 'پرش موفق! تشخیص دقیق بود: ' + r.label;
        idx++;
        if (idx < ROUNDS.length) {
          document.getElementById('s-lvl').textContent = faNum(idx + 1) + ' از ' + faNum(ROUNDS.length);
        } else {
          document.getElementById('s-lvl').textContent = 'پایان بازی';
          fb.textContent = 'تبریک! تمام مراحل پرش صداها را با امتیاز ' + faNum(pts) + ' به پایان رساندید.';
        }
      } else {
        fb.className = 'feedback show bad';
        fb.textContent = 'سکوی انتخابی با ارتفاع صدای هدف همخوانی نداشت؛ دوباره «پخش صدای هدف» را بزنید.';
      }
    }
    function resetGame() {
      idx = 0; pts = 0;
      document.getElementById('s-lvl').textContent = '۱ از ۶';
      document.getElementById('s-pts').textContent = '۰';
      document.getElementById('s-fb').className = 'feedback';
    }
  </script>
</body>
</html>`;
}

function buildInteractiveBookletHtml(config: {
  title: string;
  author: string;
  printable?: boolean;
  sections: Array<{ tabLabel: string; heading: string; bodyHtml: string }>;
  qaList: Array<{ q: string; a: string }>;
}): string {
  const sectionsJson = JSON.stringify(config.sections);
  const qaJson = JSON.stringify(config.qaList);
  return `${BASE_HTML_HEAD(config.title)}
<body>
  <div class="shell">
    <div class="header">
      <div>
        <h1 class="title">${config.title}</h1>
        <div class="meta">${config.author} · جزوه تعاملی درس نسل نو دبیرستان سادات</div>
      </div>
      <div class="no-print" style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="btn" id="toggle-ans-btn" onclick="toggleAnswers()">پنهان‌کردن پاسخ‌ها</button>
        ${config.printable ? '<button class="btn btn-primary" onclick="window.print()">چاپ جزوه (نسخه کاربرگ)</button>' : ''}
      </div>
    </div>

    <div class="no-print" id="tabs" style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px;"></div>
    <div id="section-content" class="question-box" style="background:#FFFFFF;"></div>

    <div style="margin-top:20px;">
      <h2 style="font-size:17px;color:#1E3A8A;margin-bottom:10px;">پرسش‌های مرور و تمرین تشریحی</h2>
      <div id="qa-container"></div>
    </div>
  </div>

  <script>
    const SECTIONS = ${sectionsJson};
    const QA = ${qaJson};
    let activeTab = 0;
    let showAnswers = true;

    function renderTabs() {
      const el = document.getElementById('tabs');
      el.innerHTML = '';
      SECTIONS.forEach((s, i) => {
        const b = document.createElement('button');
        b.className = 'btn ' + (i === activeTab ? 'btn-primary' : '');
        b.textContent = s.tabLabel;
        b.onclick = () => { activeTab = i; renderTabs(); renderSection(); };
        el.appendChild(b);
      });
    }

    function renderSection() {
      const s = SECTIONS[activeTab];
      document.getElementById('section-content').innerHTML = '<h2 style="margin-top:0;font-size:18px;color:#18181B;">' + s.heading + '</h2>' + s.bodyHtml;
    }

    function renderQA() {
      const c = document.getElementById('qa-container');
      c.innerHTML = '';
      QA.forEach((item, idx) => {
        const box = document.createElement('div');
        box.style.cssText = 'border:1px solid #E5E0D5;border-radius:10px;padding:14px;margin-bottom:10px;background:#FAF8F4;';
        box.innerHTML = '<div style="font-weight:700;margin-bottom:6px;">' + (idx + 1) + '. ' + item.q + '</div>' +
          '<div class="ans-text" style="color:#065F46;font-size:14px;' + (showAnswers ? '' : 'display:none;') + '">پاسخ: ' + item.a + '</div>' +
          (showAnswers ? '' : '<div style="color:#78716C;font-size:13px;">پاسخ برای تمرین خودآزمایی پنهان شده است.</div>');
        c.appendChild(box);
      });
    }

    function toggleAnswers() {
      showAnswers = !showAnswers;
      document.getElementById('toggle-ans-btn').textContent = showAnswers ? 'پنهان‌کردن پاسخ‌ها' : 'نمایش پاسخ‌ها';
      renderQA();
    }

    renderTabs();
    renderSection();
    renderQA();
  </script>
</body>
</html>`;
}

function buildStudentPortalHtml(): string {
  return `${BASE_HTML_HEAD('پورتال دانش‌آموزی دبیرستان دوره اول دخترانه سادات')}
<body>
  <div class="shell">
    <div class="header">
      <div>
        <h1 class="title">پورتال دانش‌آموزی دبیرستان سادات</h1>
        <div class="meta">پروژه طراحی وب درس نسل نو · سامانه هوشمند برنامه کلاسی و تکالیف</div>
      </div>
      <span style="font-size:13px;color:#047857;font-weight:700;">سال تحصیلی ۱۴۰۴–۱۴۰۵</span>
    </div>

    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px;">
      <button class="btn btn-primary" onclick="switchView('schedule', this)">برنامه هفتگی</button>
      <button class="btn" onclick="switchView('tasks', this)">دفترچه تکالیف</button>
      <button class="btn" onclick="switchView('gpa', this)">محاسبه‌گر معدل</button>
    </div>

    <div id="view-schedule" class="portal-view">
      <table>
        <thead><tr><th>روز هفته</th><th>زنگ اول</th><th>زنگ دوم</th><th>زنگ سوم</th><th>زنگ چهارم</th></tr></thead>
        <tbody>
          <tr><td>شنبه</td><td>ریاضی</td><td>علوم تجربی</td><td>ادبیات فارسی</td><td>زبان انگلیسی</td></tr>
          <tr><td>یکشنبه</td><td>قرآن و پیام‌ها</td><td>کار و فناوری (نسل نو)</td><td>مطالعات اجتماعی</td><td>ریاضی</td></tr>
          <tr><td>دوشنبه</td><td>علوم تجربی</td><td>نگارش</td><td>هنر</td><td>تربیت بدنی</td></tr>
          <tr><td>سه‌شنبه</td><td>ریاضی</td><td>زبان انگلیسی</td><td>عربی</td><td>پروژه پژوهشی</td></tr>
          <tr><td>چهارشنبه</td><td>کارگاه دیجیتال</td><td>علوم تجربی</td><td>ادبیات فارسی</td><td>تفکر و سبک زندگی</td></tr>
        </tbody>
      </table>
    </div>

    <div id="view-tasks" class="portal-view" style="display:none;">
      <div style="display:flex;gap:8px;margin-bottom:12px;">
        <input id="new-task" type="text" placeholder="عنوان تکلیف یا پروژه جدید..." style="flex:1;padding:9px 12px;border:1px solid #D6CEBE;border-radius:10px;font-family:inherit;" />
        <button class="btn btn-primary" onclick="addTask()">افزودن</button>
      </div>
      <div id="task-list"></div>
    </div>

    <div id="view-gpa" class="portal-view" style="display:none;">
      <div class="question-box">
        <p style="margin-top:0;">نمرات خود از ۲۰ را وارد کنید تا میانگین فوری محاسبه شود:</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;">
          <label>ریاضی <input type="number" class="g-in" value="19.5" min="0" max="20" step="0.25" style="width:100%;padding:7px;border:1px solid #D6CEBE;border-radius:8px;" /></label>
          <label>علوم <input type="number" class="g-in" value="20" min="0" max="20" step="0.25" style="width:100%;padding:7px;border:1px solid #D6CEBE;border-radius:8px;" /></label>
          <label>فارسی <input type="number" class="g-in" value="19" min="0" max="20" step="0.25" style="width:100%;padding:7px;border:1px solid #D6CEBE;border-radius:8px;" /></label>
          <label>نسل نو <input type="number" class="g-in" value="20" min="0" max="20" step="0.25" style="width:100%;padding:7px;border:1px solid #D6CEBE;border-radius:8px;" /></label>
        </div>
        <button class="btn btn-primary" style="margin-top:12px;" onclick="calcGpa()">محاسبه معدل</button>
        <div id="gpa-res" style="margin-top:10px;font-weight:800;color:#1E3A8A;"></div>
      </div>
    </div>
  </div>
  <script>
    let tasks = ['مرور فصل چهارم هندسه و استدلال', 'ارسال فایل HTML پروژه نسل نو', 'حل تمرین‌های محور اعداد صحیح'];
    function switchView(id, btn) {
      document.querySelectorAll('.portal-view').forEach(v => v.style.display = 'none');
      document.getElementById('view-' + id).style.display = 'block';
      btn.parentElement.querySelectorAll('.btn').forEach(b => b.classList.remove('btn-primary'));
      btn.classList.add('btn-primary');
    }
    function renderTasks() {
      const el = document.getElementById('task-list');
      el.innerHTML = '';
      tasks.forEach((t, i) => {
        const d = document.createElement('div');
        d.style.cssText = 'display:flex;justify-content:space-between;align-items:center;padding:10px 14px;border:1px solid #E5E0D5;border-radius:10px;margin-bottom:8px;background:#FAF8F4;';
        d.innerHTML = '<span>' + t + '</span><button class="btn" style="padding:4px 10px;font-size:12px;" onclick="tasks.splice(' + i + ',1);renderTasks()">حذف</button>';
        el.appendChild(d);
      });
    }
    function addTask() {
      const inp = document.getElementById('new-task');
      if (inp.value.trim()) { tasks.unshift(inp.value.trim()); inp.value = ''; renderTasks(); }
    }
    function calcGpa() {
      const vals = Array.from(document.querySelectorAll('.g-in')).map(x => Number(x.value) || 0);
      const avg = (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2);
      document.getElementById('gpa-res').textContent = 'معدل محاسبه‌شده: ' + avg + ' از ۲۰';
    }
    renderTasks();
  </script>
</body>
</html>`;
}

export function getBuiltinExhibitHtml(item: ExhibitItem): string {
  switch (item.id) {
    case 'game-1':
      return buildQuizGameHtml({
        title: 'ماجراجویی سارا در سرزمین جبر',
        subtitle: '۴ مرحله آموزشی · معماهای جبری با صدور کارنامه نهایی',
        showReportCard: true,
        questions: [
          { stage: 'مرحله ۱: الگوهای عددی', prompt: 'در الگوی عددی ۴، ۷، ۱۰، ۱۳، ... جمله پنجم کدام است؟', options: ['۱۵', '۱۶', '۱۷', '۱۸'], answerIndex: 1, explanation: 'هر بار ۳ واحد اضافه می‌شود؛ پس ۱۳ + ۳ = ۱۶.' },
          { stage: 'مرحله ۱: الگوهای عددی', prompt: 'رابطه جمله nاُم الگوی ۲، ۴، ۶، ۸، ... چیست؟', options: ['n + 2', '2n', '2n - 1', 'n × n'], answerIndex: 1, explanation: 'اعداد زوج متوالی با عبارت جبری 2n بیان می‌شوند.' },
          { stage: 'مرحله ۱: الگوهای عددی', prompt: 'در الگوی ۳، ۶، ۱۱، ۱۸، ... جمله بعدی چیست؟', options: ['۲۵', '۲۷', '۲۹', '۲۳'], answerIndex: 1, explanation: 'اختلاف‌ها ۳، ۵، ۷ است؛ پس ۱۸ + ۹ = ۲۷.' },
          { stage: 'مرحله ۲: عبارت جبری', prompt: 'عبارت «دو برابر عددی به اضافه ۵» چگونه نوشته می‌شود؟', options: ['2x + 5', '2(x + 5)', 'x + 10', '5x + 2'], answerIndex: 0, explanation: 'دو برابر عدد برابر 2x است و با ۵ جمع می‌شود.' },
          { stage: 'مرحله ۲: عبارت جبری', prompt: 'اگر x = 4 باشد، مقدار عبارت 3x - 2 چند می‌شود؟', options: ['۸', '۱۰', '۱۲', '۱۴'], answerIndex: 1, explanation: '۳×۴ = ۱۲ و ۱۲ - ۲ = ۱۰.' },
          { stage: 'مرحله ۲: عبارت جبری', prompt: 'حاصل ساده‌شده 5a + 3b - 2a + b کدام است؟', options: ['7a + 4b', '3a + 4b', '3a + 2b', '7a + 2b'], answerIndex: 1, explanation: 'جملات متشابه: (5a - 2a) = 3a و (3b + b) = 4b.' },
          { stage: 'مرحله ۳: حل معادله', prompt: 'در معادله x + 9 = 17، مقدار x کدام است؟', options: ['۶', '۷', '۸', '۹'], answerIndex: 2, explanation: '۱۷ منهای ۹ برابر با ۸ است.' },
          { stage: 'مرحله ۳: حل معادله', prompt: 'جواب معادله 4y - 3 = 13 چیست؟', options: ['۳', '۴', '۵', '۶'], answerIndex: 1, explanation: '4y = 16 پس y = 4.' },
          { stage: 'مرحله ۴: قلعه نهایی جبر', prompt: 'سن مریم ۳ سال از دو برابر سن سارا کمتر است. اگر مریم ۱۳ ساله باشد، سارا چند ساله است؟', options: ['۶ سال', '۷ سال', '۸ سال', '۱۰ سال'], answerIndex: 2, explanation: '2x - 3 = 13 => 2x = 16 => x = 8.' },
          { stage: 'مرحله ۴: قلعه نهایی جبر', prompt: 'محیط مربعی به ضلع 2a + 1 کدام است؟', options: ['4a + 1', '8a + 4', '8a + 1', '4a + 4'], answerIndex: 1, explanation: '۴ × (2a + 1) = 8a + 4.' },
        ],
      });

    case 'game-2':
      return buildQuizGameHtml({
        title: 'ماجراجویی در سرزمین جبر و معادله',
        subtitle: '۴ ایستگاه یادگیری و پرسش‌های زمان‌دار (۲۰ ثانیه برای هر پرسش)',
        timedSeconds: 20,
        questions: [
          { stage: 'ایستگاه ۱: مفهوم مجهول', prompt: 'در معادله 2x + 6 = 14 مقدار x کدام است؟', options: ['۴', '۵', '۶', '۸'], answerIndex: 0, explanation: '2x = 8 بنابراین x = 4.' },
          { stage: 'ایستگاه ۱: مفهوم مجهول', prompt: 'کدام جفت جمله متشابه هستند؟', options: ['3x و 3y', '4a و -7a', '2x و 2', '5ab و 5a'], answerIndex: 1, explanation: 'جملات متشابه بخش حرفی یکسان دارند.' },
          { stage: 'ایستگاه ۲: ساده‌سازی', prompt: 'ساده‌شده عبارت 6m - 2m + 5 چیست؟', options: ['4m + 5', '8m + 5', '9m', '4m - 5'], answerIndex: 0, explanation: '6m - 2m = 4m.' },
          { stage: 'ایستگاه ۲: ساده‌سازی', prompt: 'مقدار عددی 2(x + 3) به ازای x = 5 کدام است؟', options: ['۱۳', '۱۶', '۱۰', '۱۱'], answerIndex: 1, explanation: '2 × (5 + 3) = 16.' },
          { stage: 'ایستگاه ۳: معادله', prompt: 'حل معادله 5x = -35 کدام است؟', options: ['۷', '-۷', '-۳۰', '۳۰'], answerIndex: 1, explanation: '-35 تقسیم بر 5 برابر -7 است.' },
          { stage: 'ایستگاه ۴: چالش سرعت', prompt: 'مجموع سه عدد متوالی ۲۴ است؛ عدد وسط کدام است؟', options: ['۷', '۸', '۹', '۶'], answerIndex: 1, explanation: '3x = 24 => x = 8.' },
        ],
      });

    case 'game-3':
      return buildInteractiveNumberLineGameHtml(
        'فاتحان سرزمین اعداد صحیح',
        'ریاضی هفتم با محور اعداد تعاملی (فصل دوم)'
      );

    case 'game-4':
      return buildQuizGameHtml({
        title: 'ماموریت نجات شهر جبر',
        subtitle: 'رمزگشایی از دروازه‌های شهر جبر · ریاضی هفتم',
        questions: [
          { stage: 'دروازه اول', prompt: 'رمز اول: حاصل عبارت 3x + 4x به ازای x = 2 چیست؟', options: ['۱۰', '۱۲', '۱۴', '۱۶'], answerIndex: 2, explanation: '7x = 7 × 2 = 14.' },
          { stage: 'دروازه دوم', prompt: 'رمز دوم: معادله x - 8 = -3 چه جوابی دارد؟', options: ['-۱۱', '۵', '-۵', '۱۱'], answerIndex: 1, explanation: 'x = -3 + 8 = 5.' },
          { stage: 'دروازه سوم', prompt: 'رمز سوم: عبارت «نصف عددی منهای ۴» کدام است؟', options: ['x/2 - 4', '2x - 4', '(x - 4)/2', '4 - x/2'], answerIndex: 0, explanation: 'نصف عدد x/2 است منهای ۴.' },
          { stage: 'دروازه پایانی', prompt: 'رمز نهایی: اگر 3k + 1 = 22 باشد، k + 5 چند است؟', options: ['۷', '۱۲', '۱۰', '۹'], answerIndex: 1, explanation: 'k = 7 پس k + 5 = 12.' },
        ],
      });

    case 'game-5':
      return buildQuizGameHtml({
        title: 'ماجراجویی ریاضی: سرزمین اعداد صحیح',
        subtitle: 'قرینه‌ها، مقایسه اعداد منفی و کاربرد دما و ارتفاع',
        questions: [
          { stage: 'دره سرما', prompt: 'کدام دما سردتر است؟ ۵- درجه یا ۱۲- درجه؟', options: ['۵- درجه', '۱۲- درجه', 'مساوی هستند'], answerIndex: 1, explanation: 'در اعداد منفی هرچه قدرمطلق بزرگ‌تر باشد عدد کوچک‌تر و هوا سردتر است.' },
          { stage: 'قله اعداد', prompt: 'قرینه عدد (-18) کدام است؟', options: ['-۱۸', '+۱۸', '۰', '+۸۱'], answerIndex: 1, explanation: 'قرینه هر عدد منفی، عدد مثبت متناظر آن است.' },
          { stage: 'زیردریایی', prompt: 'زیردریایی در عمق ۴۰ متری است و ۱۵ متر بالا می‌آید؛ موقعیت جدید؟', options: ['-۵۵ متر', '-۲۵ متر', '+۲۵ متر', '+۵۵ متر'], answerIndex: 1, explanation: '-40 + 15 = -25.' },
          { stage: 'آسانسور', prompt: 'از طبقه ۲- به اندازه ۵ طبقه بالا می‌رویم؛ به کدام طبقه می‌رسیم؟', options: ['طبقه ۳', 'طبقه ۷-', 'طبقه ۳-', 'طبقه ۲'], answerIndex: 0, explanation: '-2 + 5 = +3.' },
        ],
      });

    case 'game-6':
      return buildQuizGameHtml({
        title: 'نبرد قهرمانان ریاضی (مسابقه ۹ مرحله‌ای)',
        subtitle: 'مرور جامع فصل‌های ۱ تا ۳ ریاضی هفتم',
        questions: [
          { stage: 'مرحله ۱ (فصل ۱)', prompt: 'با ۲، ۵ و ۸ چند عدد دو رقمی بدون تکرار رقم می‌توان ساخت؟', options: ['۳', '۶', '۹', '۴'], answerIndex: 1, explanation: '۳ انتخاب برای دهگان و ۲ انتخاب برای یکان: ۶ عدد.' },
          { stage: 'مرحله ۲ (فصل ۱)', prompt: 'مجموع اعداد ۱ تا ۱۰ چند است؟', options: ['۴۵', '۵۰', '۵۵', '۶۰'], answerIndex: 2, explanation: 'با راهبرد الگوسازی گاوس: (1+10)×5 = 55.' },
          { stage: 'مرحله ۳ (فصل ۲)', prompt: 'حاصل (-12) + (+19) چیست؟', options: ['-۷', '+۷', '+۳۱', '-۳۱'], answerIndex: 1, explanation: 'هم‌علامت نیستند؛ تفاضل با علامت عدد بزرگ‌تر: +7.' },
          { stage: 'مرحله ۴ (فصل ۲)', prompt: 'حاصل (-9) - (-4) کدام است؟', options: ['-۱۳', '-۵', '+۵', '+۱۳'], answerIndex: 1, explanation: '-9 + 4 = -5.' },
          { stage: 'مرحله ۵ (فصل ۲)', prompt: 'قرینه حاصل (-3 + 8) چیست؟', options: ['+۵', '-۵', '-۱۱', '+۱۱'], answerIndex: 1, explanation: 'حاصل +5 است و قرینه آن -5 می‌شود.' },
          { stage: 'مرحله ۶ (فصل ۳)', prompt: 'ضریب عددی در جمله جبری -7xy کدام است؟', options: ['7', '-7', 'xy', '-1'], answerIndex: 1, explanation: 'ضریب عددی به همراه علامت منفی برابر -7 است.' },
          { stage: 'مرحله ۷ (فصل ۳)', prompt: 'حاصل 4(a - 2) + 8 کدام است؟', options: ['4a', '4a + 6', '4a - 16', '4a + 16'], answerIndex: 0, explanation: '4a - 8 + 8 = 4a.' },
          { stage: 'مرحله ۸ (فصل ۳)', prompt: 'ریشه معادله 2x - 5 = 11 کدام است؟', options: ['۳', '۶', '۸', '۱۰'], answerIndex: 2, explanation: '2x = 16 پس x = 8.' },
          { stage: 'مرحله ۹ (فینال)', prompt: 'جمع سه عدد صحیح متوالی صفر است؛ بزرگ‌ترین عدد کدام است؟', options: ['۰', '۱', '۲', '-۱'], answerIndex: 1, explanation: 'اعداد -1، 0 و +1 هستند؛ بزرگ‌ترین +1 است.' },
        ],
      });

    case 'game-7':
      return buildQuizGameHtml({
        title: 'بازی امتیازی ریاضی هفتم (فصل دوم: عددهای صحیح)',
        subtitle: 'ضریب امتیاز متوالی برای پاسخ‌های پیاپی درست',
        questions: [
          { stage: 'دور سرعت ۱', prompt: '(-15) + (-10) = ?', options: ['-۵', '+۵', '-۲۵', '+۲۵'], answerIndex: 2, explanation: 'هر دو منفی هستند: جمع و حفظ علامت منفی = -25.' },
          { stage: 'دور سرعت ۲', prompt: '(+18) + (-22) = ?', options: ['-۴', '+۴', '-۴۰', '+۴۰'], answerIndex: 0, explanation: '22 - 18 = 4 با علامت منفی.' },
          { stage: 'دور سرعت ۳', prompt: '(-6) - (+9) = ?', options: ['+۳', '-۳', '-۱۵', '+۱۵'], answerIndex: 2, explanation: 'تفریق یعنی جمع با قرینه: -6 + (-9) = -15.' },
          { stage: 'دور سرعت ۴', prompt: '(-14) - (-14) = ?', options: ['-۲۸', '+۲۸', '۰', '-۱'], answerIndex: 2, explanation: 'هر عدد منهای خودش برابر صفر است.' },
          { stage: 'دور سرعت ۵', prompt: '(-5) + (+12) + (-7) = ?', options: ['۰', '-۱۲', '+۱۰', '-۲'], answerIndex: 0, explanation: '-5 + (-7) = -12 و -12 + 12 = 0.' },
        ],
      });

    case 'game-8':
      return buildQuizGameHtml({
        title: 'ماجراجویی در سرزمین جبر (۱۰ چالش در چهار مرحله)',
        subtitle: 'تبدیل مسائل کلامی به معادله و حل گام‌به‌گام',
        questions: [
          { stage: 'مرحله ۱', prompt: 'اگر از سه برابر عددی ۷ واحد کم کنیم، ۱۴ می‌شود. آن عدد کدام است؟', options: ['۵', '۶', '۷', '۸'], answerIndex: 2, explanation: '3x - 7 = 14 => 3x = 21 => x = 7.' },
          { stage: 'مرحله ۱', prompt: 'طول مستطیلی ۲ برابر عرض آن است. اگر محیط ۱۸ باشد، عرض چقدر است؟', options: ['۳', '۴', '۶', '۹'], answerIndex: 0, explanation: '2(2w + w) = 18 => 6w = 18 => w = 3.' },
          { stage: 'مرحله ۲', prompt: 'جمع جملات 4x - 3y + 2x + 5y چیست؟', options: ['6x + 2y', '6x - 2y', '2x + 8y', '8xy'], answerIndex: 0, explanation: '4x+2x=6x و -3y+5y=2y.' },
          { stage: 'مرحله ۳', prompt: 'اگر a = -2 و b = 3 باشد، مقدار 2a + 3b چیست؟', options: ['۱۳', '۵', '-۵', '۱'], answerIndex: 1, explanation: '2(-2) + 3(3) = -4 + 9 = 5.' },
          { stage: 'مرحله ۴', prompt: 'در معادله 5(x - 1) = 20 مقدار x چند است؟', options: ['۳', '۴', '۵', '۶'], answerIndex: 2, explanation: 'x - 1 = 4 پس x = 5.' },
        ],
      });

    case 'game-9':
      return buildQuizGameHtml({
        title: 'نبرد عددهای صحیح',
        subtitle: 'دوئل محاسبه سریع اعداد مثبت و منفی',
        timedSeconds: 15,
        questions: [
          { stage: 'راند اول', prompt: 'حاصل کدام عبارت بزرگ‌تر است؟', options: ['(-3) + (+8)', '(-9) + (+5)', '(-4) - (-2)', '(-10) + (+10)'], answerIndex: 0, explanation: 'عبارت اول +5 است که از بقیه بزرگ‌تر است.' },
          { stage: 'راند دوم', prompt: 'عدد وسط بین -6 و +2 روی محور اعداد کدام است؟', options: ['-۱', '-۲', '-۳', '۰'], answerIndex: 1, explanation: '(-6 + 2) / 2 = -2.' },
          { stage: 'راند سوم', prompt: 'حاصل -1 + 2 - 3 + 4 - 5 + 6 چند است؟', options: ['۳', '-۳', '۶', '۰'], answerIndex: 0, explanation: 'سه جفت (+1) داریم که جمعشان +3 می‌شود.' },
          { stage: 'راند چهارم', prompt: 'بزرگ‌ترین عدد صحیح منفی دو رقمی کدام است؟', options: ['-۹۹', '-۱۰', '-۱۱', '-۹۸'], answerIndex: 1, explanation: '-10 از تمام اعداد منفی دو رقمی دیگر بزرگ‌تر است.' },
        ],
      });

    case 'game-10':
      return buildSoundJumpGameHtml();

    case 'booklet-1':
      return buildInteractiveBookletHtml({
        title: 'جزوه پیشرفته ریاضی هفتم - فصل چهارم: هندسه و استدلال',
        author: 'تیم تالیف ریاضی هفتم سادات',
        printable: true,
        sections: [
          {
            tabLabel: 'سطح ۱: مفاهیم پایه',
            heading: 'خط، پاره‌خط، نیم‌خط و زاویه',
            bodyHtml: `
              <p>در هندسه اقلیدسی، <b>نقطه</b> بی‌بعد است و از حرکت آن خط شکل می‌گیرد.</p>
              <ul>
                <li><b>خط راست:</b> از دو طرف بی‌نهایت ادامه دارد و اندازه مشخص ندارد.</li>
                <li><b>نیم‌خط:</b> یک نقطه شروع مشخص دارد و از یک سو تا بی‌نهایت ادامه می‌یابد.</li>
                <li><b>پاره‌خط:</b> دو نقطه ابتدا و انتها دارد و قابل اندازه‌گیری است.</li>
              </ul>
              <p><b>نکته مهم:</b> دو زاویه متمم مجموعاً ۹۰ درجه و دو زاویه مکمل مجموعاً ۱۸۰ درجه هستند.</p>`,
          },
          {
            tabLabel: 'سطح ۲: پیشرفته و استدلال',
            heading: 'تساوی مثلث‌ها و خط‌های موازی',
            bodyHtml: `
              <p>اگر دو خط موازی توسط یک خط مورب قطع شوند، زاویه‌های تند با هم و زاویه‌های باز با هم برابرند.</p>
              <p><b>حالت‌های هم‌نهشتی مثلث‌ها:</b></p>
              <ul>
                <li>سه ضلع برابر (ض‌ض‌ض)</li>
                <li>دو ضلع و زاویه بین (ض‌ز‌ض)</li>
                <li>دو زاویه و ضلع بین (ز‌ض‌ز)</li>
              </ul>`,
          },
          {
            tabLabel: 'سطح ۳: تیزهوشان',
            heading: 'استدلال چندمرحله‌ای در زاویه‌ها',
            bodyHtml: `
              <p>در هر مثلث، زاویه خارجی برابر با مجموع دو زاویه داخلی غیرمجاور است.</p>
              <p><b>فرمول کلیدی:</b> تعداد پاره‌خط‌های روی یک خط با <span class="ltr">n</span> نقطه برابر است با <span class="ltr">n(n-1)/2</span>.</p>`,
          },
        ],
        qaList: [
          { q: 'اگر ۵ نقطه روی یک خط راست باشد، چند پاره‌خط مجزا ساخته می‌شود؟', a: '۵ × ۴ ÷ ۲ = ۱۰ پاره‌خط.' },
          { q: 'متمم زاویه ۳۵ درجه و مکمل آن به ترتیب چند درجه‌اند؟', a: 'متمم: ۵۵ درجه (۹۰-۳۵) و مکمل: ۱۴۵ درجه (۱۸۰-۳۵).' },
          { q: 'مجموع زاویه‌های داخلی یک چهارضلعی چند درجه است؟', a: '۳۶۰ درجه (معادل دو مثلث).' },
        ],
      });

    case 'booklet-2':
      return buildInteractiveBookletHtml({
        title: 'جزوه جامع و پیشرفته ریاضی هفتم - فصل دوم: عددهای صحیح',
        author: 'دانش‌آموزان کلاس نسل نو',
        printable: true,
        sections: [
          {
            tabLabel: 'درس‌نامه محور اعداد',
            heading: 'مفهوم عددهای علامت‌دار و قرینه',
            bodyHtml: `<p>اعداد صحیح شامل اعداد مثبت، صفر و اعداد منفی هستند. صفر نه مثبت است و نه منفی. قرینه صفر نیز خود صفر است.</p>
            <p>فاصله هر عدد تا صفر همیشه مثبت است که در سال‌های بالاتر قدر مطلق نامیده می‌شود.</p>`,
          },
          {
            tabLabel: 'قوانین جمع و تفریق',
            heading: 'روش سریع جمع و تفریق اعداد صحیح',
            bodyHtml: `<ul>
              <li><b>هم‌علامت‌ها:</b> دو عدد را جمع می‌کنیم و علامت مشترک را می‌گذاریم.</li>
              <li><b>مخالف‌علامت‌ها:</b> عدد کوچک‌تر را از بزرگ‌تر کم می‌کنیم و علامت عدد بزرگ‌تر (از نظر فاصله تا صفر) را می‌گذاریم.</li>
              <li><b>تفریق:</b> تفریق هر عدد برابر جمع با قرینه آن عدد است.</li>
            </ul>`,
          },
        ],
        qaList: [
          { q: 'حاصل عبارت (-18) - (-12) + (-4) چند است؟', a: '-18 + 12 - 4 = -10.' },
          { q: 'جمع تمام اعداد صحیح بین ۷- تا ۵+ کدام است؟', a: '(-6) + (-5) = -11 (بقیه با قرینه‌هایشان خنثی می‌شوند).' },
        ],
      });

    case 'booklet-3':
      return buildInteractiveBookletHtml({
        title: 'جزوه ریاضی هفتم - فصل سوم: الگوها و عبارت‌های جبری',
        author: 'گروه ریاضی دبیرستان سادات',
        printable: true,
        sections: [
          {
            tabLabel: 'الگویابی',
            heading: 'پیدا کردن جمله عمومی الگوها',
            bodyHtml: `<p>برای نوشتن جمله nاُم یک الگوی خطی با افزایش ثابت <span class="ltr">d</span>، کافی است از فرمول <span class="ltr">dn + c</span> استفاده کنید.</p>
            <p>مثال: الگوی ۵، ۹، ۱۳، ۱۷ هر بار ۴ تا زیاد می‌شود؛ پس <span class="ltr">4n + 1</span>.</p>`,
          },
          {
            tabLabel: 'ساده‌سازی و معادله',
            heading: 'جمع جملات متشابه و حل معادله',
            bodyHtml: `<p>فقط جملاتی که حرف و توان یکسان دارند با هم جمع یا تفریق می‌شوند. برای چاپ کاربرگ تمرینی بدون پاسخ، دکمه «پنهان‌کردن پاسخ‌ها» و سپس «چاپ جزوه» را بزنید.</p>`,
          },
        ],
        qaList: [
          { q: 'ساده‌شده عبارت 7x - 4 + 2x + 9 چیست؟', a: '9x + 5.' },
          { q: 'معادله 3x + 8 = 23 را حل کنید.', a: '3x = 15 => x = 5.' },
          { q: 'جمله بیستم الگوی ۲، ۵، ۸، ۱۱، ... چند است؟', a: 'فرمول 3n - 1 است؛ پس ۳×۲۰ - ۱ = ۵۹.' },
        ],
      });

    case 'booklet-4':
      return buildInteractiveBookletHtml({
        title: 'جزوه زیست‌شناسی پایه هفتم: سلول و سازمان‌بندی آن',
        author: 'سارا رزیزاده',
        printable: true,
        sections: [
          {
            tabLabel: '۱. ساختار سلول و اندامک‌ها',
            heading: 'بخش‌های اصلی سلول و نقش اندامک‌ها',
            bodyHtml: `<p>سلول واحد ساختار و عمل در همه موجودات زنده است. هر سلول از سه بخش کلی غشا، سیتوپلاسم و هسته تشکیل شده است و اندامک‌های تخصصی در سیتوپلاسم وظایف حیاتی را انجام می‌دهند.</p>
            <table>
              <thead><tr><th>نام بخش / اندامک</th><th>ساختار</th><th>نقش اصلی در سلول</th></tr></thead>
              <tbody>
                <tr><td>غشای پلاسمایی</td><td>دولایه لیپیدی و پروتئین</td><td>کنترل ورود و خروج مواد (نفوذپذیری انتخابی)</td></tr>
                <tr><td>هسته</td><td>دارای پوشش دوجداره و منفذدار</td><td>مرکز فرماندهی سلول و محل نگهداری ماده وراثتی (DNA)</td></tr>
                <tr><td>میتوکندری (راکیزه)</td><td>دو غشا با چین‌خوردگی درونی</td><td>تولید انرژی (ATP) از قند و اکسیژن</td></tr>
                <tr><td>ریبوزوم</td><td>دانه‌های کوچک در سیتوپلاسم</td><td>پروتئین‌سازی بر اساس دستور هسته</td></tr>
                <tr><td>دستگاه گلژی</td><td>کیسه‌های پهن و روی‌هم</td><td>بسته‌بندی، اصلاح و ترشح مواد به بیرون</td></tr>
                <tr><td>شبکه آندوپلاسمی</td><td>لوله‌ها و کیسه‌های مرتبط با هسته</td><td>جابه‌جایی و ساخت مواد درون سلول</td></tr>
                <tr><td>واکوئل (کریچه)</td><td>کیسه ذخیره‌ای غشادار</td><td>ذخیره آب، مواد غذایی و مواد زائد</td></tr>
              </tbody>
            </table>`,
          },
          {
            tabLabel: '۲. سازمان‌بندی زیستی',
            heading: 'سطوح سازمان‌بندی بدن جانداران پرسلولی',
            bodyHtml: `<p>در جانداران پرسلولی بین سلول‌ها تقسیم کار انجام می‌شود؛ به طوری که سلول‌های هم‌شکل و هم‌کار در کنار هم ساختارهای بالاتری می‌سازند:</p>
            <ul>
              <li><b>۱. سلول:</b> کوچک‌ترین واحد زنده (مانند سلول ماهیچه‌ای یا عصبی)</li>
              <li><b>۲. بافت:</b> مجموعه‌ای از سلول‌های هم‌کار (مانند بافت پوششی، پیوندی، ماهیچه‌ای، عصبی)</li>
              <li><b>۳. اندام:</b> ترکیب چند بافت مختلف برای یک کار ویژه (مانند معده، قلب، برگ)</li>
              <li><b>۴. دستگاه:</b> همکاری چند اندام (مانند دستگاه گوارش یا گردش خون)</li>
              <li><b>۵. موجود زنده:</b> مجموعه دستگاه‌های بدن که یک جاندار کامل را می‌سازند.</li>
            </ul>`,
          },
          {
            tabLabel: '۳. نکات امتحانی',
            heading: 'جمع‌بندی نکات مهم زیست‌شناسی هفتم',
            bodyHtml: `<ul>
              <li>سلول‌های خونی قرمز در انسان پس از بلوغ هسته خود را از دست می‌دهند تا فضای بیشتری برای حمل اکسیژن داشته باشند.</li>
              <li>یاخته‌های عصبی دراز و رشته‌دارند تا پیام‌های عصبی را با سرعت منتقل کنند.</li>
              <li>سلول‌های تک‌سلولی مانند آمیب و باکتری همه کارهای حیاتی را به تنهایی انجام می‌دهند.</li>
            </ul>`,
          },
        ],
        qaList: [
          { q: 'تفاوت اصلی سلول‌های پرسلولی با تک‌سلولی در تقسیم کار چیست؟', a: 'در جانداران پرسلولی سلول‌ها برای انجام کارهای ویژه تخصص پیدا می‌کنند و بافت‌ها را می‌سازند، در حالی که تک‌سلولی‌ها همه نیازها را درون یک سلول انجام می‌دهند.' },
          { q: 'چرا دیواره سلولی در گیاهان وجود دارد اما در سلول جانوری نیست؟', a: 'برای استحکام، شکل‌دهی ثابت و محافظت از سلول گیاهی در برابر جذب بیش از حد آب.' },
          { q: 'کدام اندامک وظیفه بسته‌بندی و ارسال مواد به خارج از سلول را بر عهده دارد؟', a: 'دستگاه گلژی.' },
          { q: 'چهار بافت اصلی بدن جانوران را نام ببرید.', a: 'بافت پوششی، بافت پیوندی، بافت ماهیچه‌ای و بافت عصبی.' },
        ],
      });

    case 'booklet-5':
      return buildInteractiveBookletHtml({
        title: 'جزوه پیشرفته ریاضی هفتم - فصل دوم (سه پله بالاتر از کتاب درسی)',
        author: 'کارگروه پیشرفته ریاضی سادات',
        printable: true,
        sections: [
          {
            tabLabel: 'نکات المپیادی',
            heading: 'جمع دنباله‌های متناوب و قدرمطلق',
            bodyHtml: `<p>در محاسبه مجموع‌های طولانی با علامت‌های متناوب، دسته‌بندی جفتی سرعت حل را چند برابر می‌کند.</p>
            <p>مثال: حاصل <span class="ltr">1 - 2 + 3 - 4 + ... + 99 - 100</span> برابر با ۵۰ جفت <span class="ltr">(-1)</span> یعنی <span class="ltr">-50</span> است.</p>`,
          },
        ],
        qaList: [
          { q: 'حاصل -100 + (-99) + ... + 99 + 100 + 101 چند است؟', a: 'تمام اعداد ۱۰۰- تا ۱۰۰+ خنثی می‌شوند و فقط ۱۰۱ باقی می‌ماند.' },
          { q: 'کمترین مقدار ممکن برای فاصله |x - 3| چیست؟', a: 'صفر (به ازای x = 3).' },
        ],
      });

    case 'booklet-6':
      return buildInteractiveBookletHtml({
        title: 'جزوه ریاضی هفتم - فصل اول: راهبردهای حل مسئله',
        author: 'دانش‌آموزان هفتم سادات',
        printable: true,
        sections: [
          {
            tabLabel: '۱. راهبردهای هفت‌گانه',
            heading: 'چه زمانی از کدام راهبرد حل مسئله استفاده کنیم؟',
            bodyHtml: `<p>انتخاب راهبرد درست، نیمی از مسیر حل مسئله است. جدول زیر راهنمای سریع انتخاب راهبرد در فصل اول است:</p>
            <table>
              <thead><tr><th>نام راهبرد</th><th>کاربرد اصلی</th><th>مثال نمونه</th></tr></thead>
              <tbody>
                <tr><td>رسم شکل</td><td>مسائل هندسی، مسیر، جهش توپ و برش طناب</td><td>پیدا کردن مسافت طی‌شده توپ جهنده</td></tr>
                <tr><td>الگوسازی</td><td>دنباله‌های عددی و جدول‌های متوالی</td><td>یافتن جمله بیستم یک الگوی عددی</td></tr>
                <tr><td>حدس و آزمایش</td><td>مسائل دو مجهولی پیش از یادگیری جبر</td><td>تعداد مرغ و گوسفند با دانستن سر و پا</td></tr>
                <tr><td>زیرمسئله</td><td>شکستن مسئله پیچیده به مراحل کوچک‌تر</td><td>محاسبه مساحت شکل‌های مرکب</td></tr>
                <tr><td>حذف حالت‌های نامطلوب</td><td>مسائل رمز و شرط‌های چندگانه</td><td>یافتن عدد دو رقمی با شرط‌های ویژه</td></tr>
                <tr><td>الگویابی</td><td>کشیدن چند شکل کوچک و تعمیم قانون</td><td>مجموع اعداد ۱ تا ۱۰۰ با روش گاوس</td></tr>
                <tr><td>روش نمادین</td><td>تبدیل عبارت‌های کلامی به حروف و معادله</td><td>محاسبه سن افراد</td></tr>
              </tbody>
            </table>`,
          },
          {
            tabLabel: '۲. نمونه‌های حل‌شده',
            heading: 'حل مسئله با راهبرد حدس و آزمایش و الگویابی',
            bodyHtml: `<p><b>مثال ۱ (حدس و آزمایش):</b> در یک حیاط ۱۵ مرغ و گوسفند هستند و مجموع پاهای آن‌ها ۴۲ عدد است. چند گوسفند داریم؟</p>
            <p>اگر همه ۱۵ تا مرغ بودند ۳۰ پا داشتیم؛ ۱۲ پای اضافه ناشی از گوسفندهاست که هر کدام ۲ پای بیشتر دارند: ۱۲ ÷ ۲ = ۶ گوسفند و ۹ مرغ.</p>
            <p><b>مثال ۲ (روش گاوس):</b> جمع اعداد طبیعی ۱ تا ۲۰ برابر است با <span class="ltr">(1 + 20) × 20 ÷ 2 = 210</span>.</p>`,
          },
        ],
        qaList: [
          { q: 'یک چوب را با ۴ برش به چند تکه تقسیم می‌کنیم؟', a: 'با راهبرد رسم شکل و الگوسازی: ۵ تکه.' },
          { q: 'در یک اتاق ۶ نفر با هم دست می‌دهند؛ چند دست‌دادن انجام می‌شود؟', a: '۶ × ۵ ÷ ۲ = ۱۵ بار (نفر اول ۵ بار، نفر دوم ۴ بار ...).' },
          { q: 'مجموع اعداد ۱ تا ۳۰ چند است؟', a: '(۱ + ۳۰) × ۳۰ ÷ ۲ = ۳۱ × ۱۵ = ۴۶۵.' },
          { q: 'با رقم‌های ۳، ۶ و ۹ چند عدد دو رقمی بدون تکرار رقم می‌توان نوشت؟', a: '۳ × ۲ = ۶ عدد (۳۶، ۳۹، ۶۳، ۶۹، ۹۳، ۹۶).' },
        ],
      });

    case 'booklet-7':
      return buildInteractiveBookletHtml({
        title: 'جزوه علوم تجربی هفتم: سلول (آموزش، جدول مقایسه و پرسش‌های مرور)',
        author: 'گروه علوم تجربی نسل نو',
        printable: true,
        sections: [
          {
            tabLabel: '۱. آموزش مفهومی',
            heading: 'کشف سلول، میکروسکوپ و نظریه سلولی',
            bodyHtml: `<p>همه جانداران از یک یا چند سلول تشکیل شده‌اند. نخستین بار رابرت هوک با میکروسکوپ ساختار حجره‌مانند چوب‌پنبه را مشاهده کرد و نام <b>سلول</b> را بر آن نهاد.</p>
            <ul>
              <li><b>موجودات تک‌سلولی:</b> فقط یک سلول دارند (باکتری، آمیب، پارامسی).</li>
              <li><b>موجودات پرسلولی:</b> از میلیون‌ها سلول تخصصی تشکیل شده‌اند (انسان، درخت، جانوران).</li>
            </ul>`,
          },
          {
            tabLabel: '۲. جدول مقایسه',
            heading: 'مقایسه جامع سلول گیاهی و سلول جانوری',
            bodyHtml: `<table>
              <thead><tr><th>ویژگی / اندامک</th><th>سلول گیاهی</th><th>سلول جانوری</th></tr></thead>
              <tbody>
                <tr><td>دیواره سلولی</td><td>دارد (از جنس سلولز، محکم)</td><td>ندارد</td></tr>
                <tr><td>غشای پلاسمایی</td><td>دارد (زیر دیواره سلولی)</td><td>دارد (بیرونی‌ترین لایه)</td></tr>
                <tr><td>کلروپلاست (سبزدیسه)</td><td>دارد (انجام فتوسنتز)</td><td>ندارد</td></tr>
                <tr><td>شکل ظاهری</td><td>معمولاً منظم و چندضلعی</td><td>معمولاً نامنظم یا کروی</td></tr>
                <tr><td>واکوئل</td><td>بزرگ و مرکزی</td><td>کوچک و پراکنده</td></tr>
                <tr><td>هسته و میتوکندری</td><td>دارد</td><td>دارد</td></tr>
              </tbody>
            </table>`,
          },
        ],
        qaList: [
          { q: 'کدام بخش در سلول‌های پروکاریوتی (مثل باکتری) وجود ندارد؟', a: 'پوشش هسته (ماده وراثتی در سیتوپلاسم پراکنده است).' },
          { q: 'کار کلروپلاست در سلول گیاهی چیست؟', a: 'انجام فتوسنتز و ساخت غذای گیاه با استفاده از نور خورشید، آب و کربن‌دی‌اکسید.' },
          { q: 'کدام بخش‌های سلول در هر دو نوع گیاهی و جانوری مشترک‌اند؟', a: 'غشای پلاسمایی، سیتوپلاسم، هسته، میتوکندری و ریبوزوم.' },
        ],
      });

    case 'booklet-8':
      return buildStudentPortalHtml();

    case 'booklet-9':
    case 'booklet-10':
      return buildInteractiveBookletHtml({
        title: item.title,
        author: item.author,
        printable: true,
        sections: [
          {
            tabLabel: '۱. اتم‌ها و ساختار ماده',
            heading: 'مواد اطراف ما و ذره‌های سازنده آن‌ها',
            bodyHtml: `<p>همه مواد از ذره‌های بسیار ریزی به نام <b>اتم</b> ساخته شده‌اند. به موادی که فقط از یک نوع اتم تشکیل شده‌اند <b>عنصر</b> می‌گوییم (مانند آهن، طلا، اکسیژن).</p>
            <ul>
              <li><b>مولکول:</b> از پیوند دو یا چند اتم به یکدیگر تشکیل می‌شود (مانند مولکول آب شامل ۲ اتم هیدروژن و ۱ اتم اکسیژن).</li>
              <li><b>حالت‌های ماده:</b> جامد (شکل و حجم معین)، مایع (حجم معین، شکل ظرف)، گاز (شکل و حجم نامعین).</li>
            </ul>`,
          },
          {
            tabLabel: '۲. اندازه‌گیری و انرژی',
            heading: 'کمیت‌ها، یکاهای استاندارد و تبدیل انرژی',
            bodyHtml: `<table>
              <thead><tr><th>کمیت</th><th>ابزار اندازه‌گیری</th><th>یکای اصلی (SI)</th></tr></thead>
              <tbody>
                <tr><td>طول</td><td>خط‌کش یا متر</td><td>متر (m)</td></tr>
                <tr><td>جرم</td><td>ترازو</td><td>کیلوگرم (kg)</td></tr>
                <tr><td>زمان</td><td>زمان‌سنج</td><td>ثانیه (s)</td></tr>
                <tr><td>دما</td><td>دماسنج</td><td>درجه سلسیوس یا کلوین</td></tr>
              </tbody>
            </table>
            <p><b>قانون پایستگی انرژی:</b> انرژی نه به وجود می‌آید و نه از بین می‌رود؛ بلکه از شکلی به شکل دیگر تبدیل می‌شود.</p>`,
          },
        ],
        qaList: [
          { q: 'جسمی با جرم ۲۰۰ گرم و حجم ۵۰ سانتی‌متر مکعب چه چگالی‌ای دارد؟', a: '۲۰۰ ÷ ۵۰ = ۴ گرم بر سانتی‌متر مکعب.' },
          { q: 'در یک لامپ روشن چه تبدیل انرژی‌ای رخ می‌دهد؟', a: 'انرژی الکتریکی به انرژی نورانی و گرمایی تبدیل می‌شود.' },
          { q: 'تفاوت اصلی مولکول عنصر و مولکول ترکیب چیست؟', a: 'مولکول عنصر از یک نوع اتم (مثل O₂) و مولکول ترکیب از دو یا چند نوع اتم متفاوت (مثل H₂O) ساخته شده است.' },
        ],
      });

    default:
      return buildInteractiveBookletHtml({
        title: item.title,
        author: item.author,
        printable: true,
        sections: [
          {
            tabLabel: 'معرفی اثر',
            heading: item.title,
            bodyHtml: `<p>${item.description}</p>`,
          },
        ],
        qaList: [{ q: 'هدف آموزشی این اثر چیست؟', a: item.subtitle }],
      });
  }
}
