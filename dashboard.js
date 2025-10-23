(function () {
  'use strict';

  // ---------- Helpers ----------
  function save(key, val) { localStorage.setItem(key, JSON.stringify(val)); }
  function load(key, fallback) { try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : fallback; } catch (e) { return fallback; } }
  function el(sel, ctx) { return (ctx || document).querySelector(sel); }
  function els(sel, ctx) { return Array.from((ctx || document).querySelectorAll(sel)); }

  const USERS_KEY = 'ap_users_v2';
  const CURR_KEY = 'ap_current_v2';
  const ENROLL_KEY = 'ap_enroll_v2';
  const RESULT_KEY = 'ap_result_v2';

  /* ---------- AUTH (login/register) ---------- */
  const loginForm = el('#loginForm');
  const registerForm = el('#registerForm');
  const toRegister = el('#toRegister');
  const toLogin = el('#toLogin');
  const regCard = el('#registerCard');

  if (toRegister) toRegister.addEventListener('click', function (e) {
    e.preventDefault();
    if (regCard) regCard.classList.remove('hidden');
    if (el('.auth-card')) el('.auth-card').classList.add('hidden');
  });
  if (toLogin) toLogin.addEventListener('click', function (e) {
    e.preventDefault();
    if (regCard) regCard.classList.add('hidden');
    if (el('.auth-card')) el('.auth-card').classList.remove('hidden');
  });

  if (registerForm) {
    registerForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      const name = el('#regName').value.trim();
      const email = el('#regEmail').value.trim().toLowerCase();
      const pass = el('#regPassword').value;

      if (!name || !email || !pass) { alert('اكمل كل الحقول'); return; }
      const users = load(USERS_KEY, []) || [];
      if (users.find(u => u.email === email)) { alert('هذا البريد مسجل بالفعل'); return; }
      users.push({ name, email, password: pass });
      save(USERS_KEY, users);
      alert('تم إنشاء الحساب، الآن سجل الدخول');
      window.location.reload();
    });
  }

  if (loginForm) {
    loginForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      const name = el('#loginName').value.trim();
      const email = el('#loginEmail').value.trim().toLowerCase();
      const pass = el('#loginPassword').value;
      if (!name || !email || !pass) { alert('اكمل كل الحقول'); return; }

      let users = load(USERS_KEY, []) || [];
      // friendly: create user if not exists
      let user = users.find(u => u.email === email);
      if (!user) {
        user = { name, email, password: pass };
        users.push(user);
        save(USERS_KEY, users);
      } else if (user.password !== pass) {
        alert('خطأ في البريد أو كلمة المرور'); return;
      }

      save(CURR_KEY, { name: user.name, email: user.email });
      // redirect to dashboard
      window.location.href = 'dashboard.html';
    });
  }

  /* ---------- DASHBOARD behaviors ---------- */
  // run only if on dashboard page
  if (document.body.classList.contains('dashboard-page')) {
    const current = load(CURR_KEY, null);
    if (!current) { alert('من فضلك سجل الدخول'); window.location.href = 'login.html'; }

    // fill profile
    el('#displayName').textContent = current.name;
    el('#displayEmail').textContent = current.email;
    el('#avatar').textContent = (current.name && current.name.charAt(0).toUpperCase()) || 'U';
    el('#welcome').textContent = 'أهلاً، ' + (current.name.split(' ')[0] || current.name);

    // sidebar navigation
    const links = els('.nav-link');
    links.forEach(a => {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        links.forEach(x=>x.classList.remove('active'));
        this.classList.add('active');
        const show = this.getAttribute('data-show');
        els('.content > article, .content > section, .content > article.content-card').forEach(s => {
          // hide all article elements inside .content
        });
        // hide/show content sections
        ['overview','courses','instructor','tests','certificates','messages','settings'].forEach(id=>{
          const node = el('#'+id);
          if (node) node.classList.toggle('hidden', id !== show);
        });
      });
    });

    // initial stats update
    updateStats();

    // enroll buttons
    els('.enroll').forEach(btn => {
      btn.addEventListener('click', function () {
        const courseId = this.getAttribute('data-course');
        const enrolls = load(ENROLL_KEY, []) || [];
        const email = current.email;
        if (!enrolls.find(e => e.userEmail === email && e.courseId === courseId)) {
          enrolls.push({ userEmail: email, courseId: courseId, progress: 0 });
          save(ENROLL_KEY, enrolls);
          alert('تم التسجيل في الكورس: ' + courseId);
          updateStats();
        } else alert('أنت مسجل بالفعل في هذا الكورس');
      });
    });

    // assign instructors (select elements)
    els('.assign-instr').forEach(sel => {
      sel.addEventListener('change', function () {
        const instr = this.getAttribute('data-instr');
        const courseId = this.value;
        if (!courseId) return alert('اختر كورس أولاً');
        const enrolls = load(ENROLL_KEY, []) || [];
        const email = current.email;
        const idx = enrolls.findIndex(e => e.userEmail === email && e.courseId === courseId);
        if (idx >= 0) { enrolls[idx].instructorId = instr; }
        else enrolls.push({ userEmail: email, courseId: courseId, instructorId: instr, progress: 0 });
        save(ENROLL_KEY, enrolls);
        alert('تم تعيين الدكتور (محاكاة)');
        updateStats();
      });
    });

    // quiz submissions (quiz forms already in HTML)
    els('.quiz-form').forEach(form => {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        const courseId = this.getAttribute('data-course');
        const answersStr = this.getAttribute('data-answers') || '';
        const correct = (answersStr === '') ? [] : answersStr.split(',').map(x=>Number(x));
        let correctCount = 0;
        for (let i=0;i<correct.length;i++){
          const name = (this.id.startsWith('quiz-html')?('q'+i):(this.id.startsWith('quiz-css')?('c'+i):('j'+i)));
          const sel = this.querySelector(input[name="${name}"].checked);
          if (sel && Number(sel.value) === correct[i]) correctCount++;
        }
        const score = correct.length ? Math.round((correctCount / correct.length) * 100) : 0;
        const passed = score >= 80;
        // save result
        const results = load(RESULT_KEY, []) || [];
        results.push({ userEmail: current.email, courseId: courseId, score: score, passed: passed, date: new Date().toISOString() });
        save(RESULT_KEY, results);
        // update enrollment progress
        const enrolls = load(ENROLL_KEY, []) || [];
        const en = enrolls.find(e => e.userEmail === current.email && e.courseId === courseId);
        if (en) en.progress = passed ? 100 : Math.min(90, (en.progress || 0) + Math.round(score/10));
        save(ENROLL_KEY, enrolls);
        alert('انتهى الاختبار — درجتك: ' + score + '% — ' + (passed ? 'مُجتاز' : 'لم تُجتز'));
        updateStats();
        if (passed) renderCertificates();
      });
    });

    // certificates render
    function renderCertificates(){
      const area = el('#certArea');
      if (!area) return;
      area.innerHTML = '';
      const results = load(RESULT_KEY, []) || [];
      const my = results.filter(r => r.userEmail === current.email && r.passed);
      if (!my.length) { area.innerHTML = '<p class="muted">لا توجد شهادات بعد — اجتز الاختبارات</p>'; return; }
      my.forEach(rec => {
        const card = document.createElement('div');
        card.className = 'course-item';
        const h = document.createElement('strong'); h.textContent = 'شهادة: ' + rec.courseId;
        const p = document.createElement('div'); p.className = 'muted'; p.textContent = 'الدرجة: ' + rec.score + '% — ' + new Date(rec.date).toLocaleDateString();
        const btn = document.createElement('button'); btn.className = 'btn small'; btn.textContent = 'عرض/طباعة';
        btn.addEventListener('click', function () {
          const html = `<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>شهادة</title>
            <style>body{font-family:Arial;padding:30px;background:#f4f7ff}.cert{max-width:800px;margin:0 auto;background:#fff;padding:30px;border-radius:12px;border:6px solid #1e3a8a;text-align:center}</style>
            </head><body><div class="cert"><h1>شهادة إتمام</h1><p>تشهد منصة <strong>Academia Plus</strong> بأن</p><h2>${current.name}</h2><p>قد أكمل بنجاح دورة <strong>${rec.courseId}</strong></p><p>${new Date(rec.date).toLocaleDateString()}</p></div><script>setTimeout(()=>window.print(),200)</script></body></html>`;
          const w = window.open('','_blank'); if (w) { w.document.write(html); w.document.close(); } else alert('افتح النوافذ المنبثقة في متصفحك');
        });
        card.appendChild(h); card.appendChild(p); card.appendChild(btn);
        area.appendChild(card);
      });
    }

    // settings save
    el('#saveSettings').addEventListener('click', function () {
      const newName = el('#setName').value.trim();
      if (!newName) { alert('الاسم لا يمكن أن يكون فارغ'); return; }
      const cur = load(CURR_KEY, {});
      cur.name = newName;
      save(CURR_KEY, cur);
      const users = load(USERS_KEY, []) || [];
      const u = users.find(x=>x.email===cur.email);
      if (u) { u.name = newName; save(USERS_KEY, users); }
      el('#displayName').textContent = newName;
      el('#avatar').textContent = newName.charAt(0).toUpperCase();
      el('#welcome').textContent = 'أهلاً، ' + (newName.split(' ')[0] || newName);
      alert('تم الحفظ');
    });

    // logout
    el('#logoutBtn').addEventListener('click', function () {
      localStorage.removeItem(CURR_KEY);
      window.location.href = 'login.html';
    });

    // update stats function
    function updateStats() {
      const enrolls = load(ENROLL_KEY, []) || [];
      const results = load(RESULT_KEY, []) || [];
      const myEnrolls = enrolls.filter(e => e.userEmail === current.email);
      const myResults = results.filter(r => r.userEmail === current.email);
      el('#statCourses').textContent = myEnrolls.length;
      el('#statTests').textContent = myResults.length;
      el('#statCerts').textContent = myResults.filter(r=>r.passed).length;
    }

    // initial certificates render if any
    renderCertificates();
    updateStats();
  } // end dashboard-page block

})()


