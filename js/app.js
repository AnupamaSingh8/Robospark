/* ============================================================
   RoboSpark — Application Shell, Navigation & Gamification FX
   Separates Home · Learn (Dashboard/Roadmap/Flashcards) ·
   Build (Guided RoboLab / Free Build) · Simulate · Schools
   ============================================================ */
(function (global) {
  let route = 'home'; // 'home' | 'learn' | 'build' | 'simulate' | 'teacher'
  let sub = 'dashboard'; // learn: dashboard|roadmap|flashcards | build: lesson|free
  let labOpts = {};

  function navigate(newRoute, opts = {}) {
    if (global.RSLab) global.RSLab.stopAnim();
    if (global.RSSim) global.RSSim.stopSim();

    route = newRoute;
    if (opts.sub) sub = opts.sub;
    else if (newRoute === 'learn' && !['dashboard', 'roadmap', 'flashcards'].includes(sub)) sub = 'dashboard';
    else if (newRoute === 'build') {
      sub = opts.mode === 'free' ? 'free' : (opts.lessonId !== undefined ? 'lesson' : sub === 'lesson' ? 'lesson' : 'free');
    }

    labOpts = opts;
    document.querySelector('.topbar')?.classList.remove('menu-open');
    render();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function renderNav() {
    const st = global.RSState.get();
    const t = global.RSState.t;
    const header = document.getElementById('app-header');
    header.innerHTML = `
      <header class="topbar">
        <button class="brand-btn" data-nav="home" aria-label="RoboSpark Home">
          ${global.RSBrand.logoSVG(38)}
          <div class="brand-text">
            <span class="brand-name">Robo<span>Spark</span></span>
            <span class="brand-tagline">${t('tagline')}</span>
          </div>
        </button>

        <nav class="nav-modes" aria-label="Main Navigation">
          <button class="nav-pill ${route === 'home' ? 'active' : ''}" data-nav="home">🏠 ${t('navHome')}</button>
          <button class="nav-pill ${route === 'learn' ? 'active' : ''}" data-nav="learn" data-sub="dashboard">📚 ${t('navLearn')}</button>
          <button class="nav-pill ${route === 'build' ? 'active' : ''}" data-nav="build" data-sub="free">🔧 ${t('navBuild')}</button>
          <button class="nav-pill ${route === 'simulate' ? 'active' : ''}" data-nav="simulate">🤖 ${t('navSim')}</button>
          <button class="nav-pill ${route === 'teacher' ? 'active' : ''}" data-nav="teacher">🏫 ${t('navTeacher')}</button>
        </nav>

        <div class="nav-right">
          <span class="xp-chip" title="Total XP">⚡ ${st.xp} XP</span>
          <span class="streak-chip" title="Daily streak">🔥 ${st.streak}</span>
          <select class="lang-select" id="nav-lang" aria-label="Language">
            <option value="en" ${st.lang === 'en' ? 'selected' : ''}>EN</option>
            <option value="hi" ${st.lang === 'hi' ? 'selected' : ''}>हिं</option>
            <option value="es" ${st.lang === 'es' ? 'selected' : ''}>ES</option>
          </select>
          <button class="mobile-menu-btn" id="mobile-menu-btn" aria-label="Toggle Menu">☰</button>
        </div>
      </header>
      ${renderSubnav()}
    `;

    document.getElementById('nav-lang').onchange = (e) => {
      st.lang = e.target.value;
      global.RSState.save();
      render();
    };
    document.getElementById('mobile-menu-btn').onclick = () => {
      header.querySelector('.topbar').classList.toggle('menu-open');
    };
  }

  function renderSubnav() {
    if (route === 'learn') {
      return `
        <div class="subnav">
          <button class="subnav-btn ${sub === 'dashboard' ? 'active' : ''}" data-nav="learn" data-sub="dashboard">📊 Dashboard</button>
          <button class="subnav-btn ${sub === 'roadmap' ? 'active' : ''}" data-nav="learn" data-sub="roadmap">🗺️ Roadmap (9 Levels)</button>
          <button class="subnav-btn ${sub === 'flashcards' ? 'active' : ''}" data-nav="learn" data-sub="flashcards">🃏 Hardware Flashcards (12)</button>
        </div>
      `;
    }
    if (route === 'build') {
      return `
        <div class="subnav">
          <button class="subnav-btn ${sub === 'free' ? 'active' : ''}" data-nav="build" data-sub="free">🏗️ ${global.RSState.t('freeBuild')}</button>
          <button class="subnav-btn ${sub === 'lesson' ? 'active' : ''}" data-nav="build" data-sub="lesson">🎯 Guided Lesson Lab</button>
        </div>
      `;
    }
    return '';
  }

  function renderFooter() {
    const f = document.getElementById('app-footer');
    if (route === 'build') { f.innerHTML = ''; return; }
    f.innerHTML = `
      <footer class="site-footer">
        <div class="footer-inner">
          <div>
            <div class="row">${global.RSBrand.logoSVG(30)} <strong style="color:#fff;font-size:1.1rem;">RoboSpark</strong></div>
            <p style="margin-top:8px;max-width:360px;color:#94a3b8;">Hands-on virtual robotics for school students and absolute beginners. Learn safely, make mistakes boldly, and build amazing robots.</p>
          </div>
          <div>
            <strong style="color:#fff;">Explore</strong>
            <div style="display:flex;flex-direction:column;gap:4px;margin-top:6px;">
              <button style="text-align:left;color:#cbd5e1;" data-nav="learn" data-sub="roadmap">Learning Roadmap</button>
              <button style="text-align:left;color:#cbd5e1;" data-nav="learn" data-sub="flashcards">Hardware Flashcards</button>
              <button style="text-align:left;color:#cbd5e1;" data-nav="build" data-sub="free">Free Build RoboLab</button>
              <button style="text-align:left;color:#cbd5e1;" data-nav="simulate">2D Robot Arena</button>
            </div>
          </div>
          <div style="max-width:300px;color:#94a3b8;font-size:0.78rem;">
            ⚠️ Simplified educational model for learning circuits & robotics. Always follow adult supervision and safety rules with real hardware and batteries.
          </div>
        </div>
      </footer>
    `;
  }

  function render() {
    document.body.classList.toggle('low-bandwidth', !!global.RSState.get().lowBandwidth);
    renderNav();
    const main = document.getElementById('app-main');

    if (route === 'home') {
      main.innerHTML = global.RSViews.renderHome();
      global.RSViews.bindHome();
    } else if (route === 'learn') {
      if (sub === 'roadmap') {
        main.innerHTML = global.RSViews.renderRoadmap();
        global.RSViews.bindRoadmap();
      } else if (sub === 'flashcards') {
        main.innerHTML = global.RSViews.renderFlashcards();
        global.RSViews.bindFlashcards();
      } else {
        main.innerHTML = global.RSViews.renderDashboard();
        global.RSViews.bindDashboard();
      }
    } else if (route === 'build') {
      const m = sub === 'lesson' ? 'lesson' : 'free';
      const lvlId = typeof labOpts.lessonId === 'number' ? labOpts.lessonId : global.RSState.get().currentLevel;
      main.innerHTML = global.RSLab.renderHTML({ mode: m, lessonId: lvlId, projectName: labOpts.projectName });
      global.RSLab.mount({ loadPreset: labOpts.loadPreset });
    } else if (route === 'simulate') {
      main.innerHTML = global.RSSim.renderHTML();
      global.RSSim.mount();
    } else if (route === 'teacher') {
      main.innerHTML = global.RSViews.renderTeacher();
      global.RSViews.bindTeacher();
    }

    renderFooter();
    bindGlobalNav();
  }

  function bindGlobalNav() {
    document.querySelectorAll('[data-nav]').forEach((el) => {
      el.onclick = () => {
        const target = el.dataset.nav;
        const s = el.dataset.sub;
        navigate(target, s ? { sub: s, mode: target === 'build' ? s : undefined } : {});
      };
    });
  }

  /* ---------------- Modals: Level Preview & Quiz ---------------- */
  function openLevelPreview(levelId) {
    const l = global.RSData.LEVELS.find((x) => x.id === levelId);
    if (!l) return;
    const root = document.getElementById('modal-root');
    root.innerHTML = `
      <div class="modal-backdrop" id="modal-bg">
        <div class="modal-box">
          <div class="row" style="gap:14px;margin-bottom:12px;">
            ${global.RSBrand.mascotSVG('happy', 68)}
            <div>
              <span class="badge badge-blue">${l.tier} · +${l.xp} XP</span>
              <h2 style="font-size:1.45rem;color:var(--navy);">Level ${l.id + 1}: ${l.title}</h2>
            </div>
          </div>
          <p class="muted">${l.summary}</p>
          <div class="card mt-2" style="background:var(--bg-soft);box-shadow:none;padding:14px;">
            <strong>🎯 Learning Objectives</strong>
            <ul class="obj-list mt-1">
              ${l.objectives.map((o) => `<li>${o}</li>`).join('')}
            </ul>
          </div>
          <div class="row mt-3" style="justify-content:flex-end;">
            <button class="btn btn-ghost" id="m-cancel">Back</button>
            <button class="btn btn-primary" id="m-start">🚀 Launch in RoboLab</button>
          </div>
        </div>
      </div>
    `;
    document.getElementById('m-cancel').onclick = () => { root.innerHTML = ''; };
    document.getElementById('modal-bg').onclick = (e) => { if (e.target.id === 'modal-bg') root.innerHTML = ''; };
    document.getElementById('m-start').onclick = () => {
      root.innerHTML = '';
      global.RSState.get().currentLevel = l.id;
      global.RSState.save();
      navigate('build', { mode: 'lesson', sub: 'lesson', lessonId: l.id });
    };
  }

  function openQuizModal(levelId) {
    const l = global.RSData.LEVELS.find((x) => x.id === levelId);
    if (!l || !l.quiz) return;
    const root = document.getElementById('modal-root');
    root.innerHTML = `
      <div class="modal-backdrop" id="modal-bg">
        <div class="modal-box">
          <div class="row" style="gap:12px;margin-bottom:10px;">
            ${global.RSBrand.mascotSVG('thinking', 62)}
            <div>
              <span class="badge badge-violet">Quick Quiz · +40 XP</span>
              <h2 style="font-size:1.25rem;color:var(--navy);">Level ${l.id + 1}: ${l.title}</h2>
            </div>
          </div>
          <p style="font-weight:800;font-size:1.05rem;margin-bottom:14px;">${l.quiz.q}</p>
          <div id="quiz-opts">
            ${l.quiz.options.map((opt, idx) => `<button class="quiz-opt" data-qidx="${idx}">${opt}</button>`).join('')}
          </div>
          <div id="quiz-feedback" class="mt-2" style="font-weight:700;font-size:0.9rem;"></div>
          <div class="row mt-3" style="justify-content:flex-end;">
            <button class="btn btn-primary btn-sm" id="q-close">Done</button>
          </div>
        </div>
      </div>
    `;
    let answered = false;
    root.querySelectorAll('[data-qidx]').forEach((btn) => {
      btn.onclick = () => {
        if (answered) return;
        answered = true;
        const pick = Number(btn.dataset.qidx);
        const fb = document.getElementById('quiz-feedback');
        if (pick === l.quiz.answer) {
          btn.classList.add('correct');
          fb.style.color = 'var(--success)';
          fb.textContent = `🎉 Correct! ${l.quiz.explain}`;
          global.RSState.recordQuizPass(l.id);
          celebrate();
        } else {
          btn.classList.add('wrong');
          root.querySelector(`[data-qidx="${l.quiz.answer}"]`).classList.add('correct');
          fb.style.color = 'var(--danger)';
          fb.textContent = `Good try! ${l.quiz.explain}`;
        }
      };
    });
    document.getElementById('q-close').onclick = () => { root.innerHTML = ''; render(); };
    document.getElementById('modal-bg').onclick = (e) => { if (e.target.id === 'modal-bg') { root.innerHTML = ''; render(); } };
  }

  /* ---------------- Toast & Confetti Celebrations ---------------- */
  function toast(msg) {
    const box = document.getElementById('toast-root');
    if (!box) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(() => el.remove(), 3400);
  }

  function celebrate() {
    if (global.RSState.get().lowBandwidth) return;
    const c = document.createElement('canvas');
    c.className = 'confetti-layer';
    c.width = window.innerWidth;
    c.height = window.innerHeight;
    document.body.appendChild(c);
    const ctx = c.getContext('2d');
    const colors = ['#2563eb', '#f59e0b', '#16a34a', '#e11d48', '#7c3aed', '#0d9488'];
    const bits = Array.from({ length: 75 }, () => ({
      x: Math.random() * c.width,
      y: -10 - Math.random() * 140,
      vx: (Math.random() - 0.5) * 5,
      vy: 3 + Math.random() * 4.5,
      s: 6 + Math.random() * 6,
      a: Math.random() * 6.28,
      col: colors[Math.floor(Math.random() * colors.length)],
    }));
    let frames = 0;
    const tick = () => {
      frames++;
      ctx.clearRect(0, 0, c.width, c.height);
      for (const b of bits) {
        b.x += b.vx;
        b.y += b.vy;
        b.a += 0.14;
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.a);
        ctx.fillStyle = b.col;
        ctx.fillRect(-b.s / 2, -b.s / 2, b.s, b.s * 0.6);
        ctx.restore();
      }
      if (frames < 110) requestAnimationFrame(tick);
      else c.remove();
    };
    tick();
  }

  /* ---------------- Boot ---------------- */
  function init() {
    window.addEventListener('keydown', (e) => {
      if (global.RSLab) global.RSLab.handleKey(e);
    });

    // Check if opened via shared project URL hash!
    const shared = global.RSState.decodeShareHash();
    if (shared) {
      toast(`Loaded shared project: ${shared.name || 'RoboSpark Build'}! 🔗`);
      navigate('build', { mode: 'free', loadPreset: shared.data, projectName: shared.name || 'Shared Build' });
      return;
    }

    render();
  }

  global.RSApp = { init, navigate, render, openLevelPreview, openQuizModal, toast, celebrate };
  window.addEventListener('DOMContentLoaded', init);
})(window);
