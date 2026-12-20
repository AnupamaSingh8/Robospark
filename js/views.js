/* ============================================================
   RoboSpark — Page Views
   Landing · Dashboard · Roadmap · Flashcards · Teachers/Schools
   ============================================================ */
(function (global) {
  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ---------------- 1. LANDING PAGE ---------------- */
  function renderHome() {
    const t = global.RSState.t;
    return `
      <section class="hero">
        <div class="hero-inner">
          <div>
            <div class="hero-kicker">⚡ Built for school students & absolute beginners</div>
            <h1>Learn, Build & Simulate <span>Real Robotics</span> — Safely.</h1>
            <p class="lead">
              No expensive kits. No tangled cables. No burned motors. Build circuits on a virtual bench, get friendly hints from Sparky AI, and drive your own robot in our 2D Arena!
            </p>
            <div class="hero-actions">
              <button class="btn btn-primary btn-lg" data-nav="learn" data-sub="roadmap">🚀 ${t('startLearning')}</button>
              <button class="btn btn-spark btn-lg" data-nav="build" data-sub="free">🧰 ${t('tryLab')}</button>
              <button class="btn btn-outline btn-lg" data-nav="simulate">🤖 Open Arena</button>
            </div>
            <div class="hero-stats">
              <div class="hero-stat"><strong>12 Parts</strong><span>Battery to SparkUno</span></div>
              <div class="hero-stat"><strong>9 Levels</strong><span>Beginner → Advanced</span></div>
              <div class="hero-stat"><strong>0% Risk</strong><span>Safe fault sparks</span></div>
              <div class="hero-stat"><strong>Offline-Ready</strong><span>Low-bandwidth mode</span></div>
            </div>
          </div>

          <div class="hero-visual">
            <div class="mascot-stage">
              <div class="mascot-bubble" id="hero-mascot-bubble">${global.RSBrand.MOODS.wave.text}</div>
              <div class="mascot-svg-wrap" id="hero-mascot-svg">${global.RSBrand.mascotSVG('wave', 176)}</div>
              <div class="mascot-mood-row">
                ${['wave', 'happy', 'thinking', 'oops', 'proud'].map((m) => `
                  <button class="mood-btn ${m === 'wave' ? 'active' : ''}" data-mood="${m}">${m}</button>
                `).join('')}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div class="page-wrap">
        <div class="section-header">
          <div>
            <span class="badge badge-amber">Why RoboSpark?</span>
            <h2 class="section-title mt-1">Solving the hardest part of starting robotics</h2>
            <p class="section-sub">Most students want to build robots, but hit three walls on day one. RoboSpark clears them all.</p>
          </div>
        </div>

        <div class="problem-grid">
          <div class="problem-card">
            <div class="icon-box" style="background:#ffe4e6;">💸</div>
            <h3>Hardware kits are expensive</h3>
            <p class="muted mt-1">Schools and families spend \$80–\$200 just to buy parts for one team. RoboSpark gives every student a full lab on any browser.</p>
          </div>
          <div class="problem-card">
            <div class="icon-box" style="background:#fef3c7;">💥</div>
            <h3>Fear of breaking components</h3>
            <p class="muted mt-1">Beginners worry about short circuits and smoke. Here, you can even <em>break circuits on purpose</em> to learn why safety rules exist!</p>
          </div>
          <div class="problem-card">
            <div class="icon-box" style="background:#e0ebff;">🤷</div>
            <h3>Confusing manuals & errors</h3>
            <p class="muted mt-1">When a real circuit fails, it just sits there silently. Sparky highlights the exact bad wire and guides you with simple hints.</p>
          </div>
        </div>

        <div class="section-header mt-4">
          <div>
            <span class="badge badge-blue">Three Clear Modes</span>
            <h2 class="section-title mt-1">Learn · Build · Simulate</h2>
            <p class="section-sub">Every feature is neatly separated so absolute beginners never feel overwhelmed.</p>
          </div>
        </div>

        <div class="mode-grid">
          <div class="mode-card">
            <span class="badge badge-blue" style="align-self:flex-start;">01 · Learn</span>
            <h3 style="font-size:1.3rem;">📚 Guided Roadmap & Flashcards</h3>
            <p class="muted">Flip interactive hardware flashcards, track XP & streaks on your dashboard, unlock 9 levels, and ace mini quizzes.</p>
            <button class="btn btn-outline btn-sm mt-2" style="align-self:flex-start;" data-nav="learn" data-sub="roadmap">Explore Learn Mode →</button>
          </div>
          <div class="mode-card">
            <span class="badge badge-amber" style="align-self:flex-start;">02 · Build</span>
            <h3 style="font-size:1.3rem;">🔧 Interactive RoboLab</h3>
            <p class="muted">Drag 12 crisp vector components, pick wire colors, zoom, undo/redo, inspect voltages, and get live hints from Sparky AI.</p>
            <button class="btn btn-outline btn-sm mt-2" style="align-self:flex-start;" data-nav="build" data-sub="free">Open RoboLab →</button>
          </div>
          <div class="mode-card">
            <span class="badge badge-teal" style="align-self:flex-start;">03 · Simulate</span>
            <h3 style="font-size:1.3rem;">🤖 2D Robot Arena</h3>
            <p class="muted">Watch your validated circuit actually drive a wheeled rover, sweep ultrasonic sensors, and beat the obstacle course!</p>
            <button class="btn btn-outline btn-sm mt-2" style="align-self:flex-start;" data-nav="simulate">Enter Robot Arena →</button>
          </div>
        </div>

        <div class="section-header mt-4">
          <div>
            <span class="badge badge-violet">Everything Included</span>
            <h2 class="section-title mt-1">Packed with beginner-friendly superpowers</h2>
          </div>
        </div>

        <div class="feature-grid">
          <div class="card"><h3>⚡ Live Fault Detection</h3><p class="muted mt-1">Detects short circuits, open switches, reversed polarity, overvoltage, and missing LED resistors with animated sparks.</p></div>
          <div class="card"><h3>🤖 Sparky AI Mentor</h3><p class="muted mt-1">Reads your exact circuit and current level, gives progressive hints without spoiling solutions, and uses kid-safe guardrails.</p></div>
          <div class="card"><h3>🏆 Gamified Learning</h3><p class="muted mt-1">XP, levels, achievement badges, daily streaks, confetti celebrations — plus bonus XP for fixing your own mistakes!</p></div>
          <div class="card"><h3>🧱 12 Hardware Parts</h3><p class="muted mt-1">Battery, Switch, DC Motor, LED, Resistor, Breadboard, Buzzer, Motor Driver, Ultrasonic, IR Sensor, Servo & SparkUno.</p></div>
          <div class="card"><h3>💾 Save & Share Builds</h3><p class="muted mt-1">Create unrestricted circuits in Free Build, name them, save locally, and copy a single share link for classmates or teachers.</p></div>
          <div class="card"><h3>🏫 School & Teacher Ready</h3><p class="muted mt-1">Classroom tracking, challenge assignments, affordable school pricing, EN/HI/ES languages, and low-bandwidth mode.</p></div>
        </div>
      </div>
    `;
  }

  function bindHome() {
    document.querySelectorAll('[data-mood]').forEach((btn) => {
      btn.onclick = () => {
        const m = btn.dataset.mood;
        document.querySelectorAll('[data-mood]').forEach((b) => b.classList.toggle('active', b === btn));
        document.getElementById('hero-mascot-svg').innerHTML = global.RSBrand.mascotSVG(m, 176);
        document.getElementById('hero-mascot-bubble').textContent = global.RSBrand.MOODS[m].text;
      };
    });
  }

  /* ---------------- 2. STUDENT DASHBOARD ---------------- */
  function renderDashboard() {
    const st = global.RSState.get();
    const levels = global.RSData.LEVELS;
    const lvlNum = global.RSState.getLevelNumber();
    const nextXP = global.RSState.getNextLevelXP();
    const pct = Math.min(100, Math.round(((st.xp % 250) / 250) * 100));
    const overallPct = Math.round((st.completedLevels.length / levels.length) * 100);
    const nextLevelObj = levels.find((l) => !st.completedLevels.includes(l.id)) || levels[levels.length - 1];

    return `
      <div class="page-wrap">
        <div class="card space-between mb-3" style="background:linear-gradient(120deg,#14213d 0%,#1d4ed8 100%);color:#fff;border:none;">
          <div class="row" style="gap:16px;">
            <div>${global.RSBrand.mascotSVG(st.completedLevels.length ? 'happy' : 'wave', 88)}</div>
            <div>
              <span class="badge" style="background:rgba(255,255,255,0.18);color:#fde68a;">Explorer Profile · Level ${lvlNum}</span>
              <h1 style="font-size:1.75rem;margin-top:4px;">Welcome back, ${esc(st.studentName)}!</h1>
              <div class="row mt-1">
                <input id="dash-name-inp" type="text" value="${esc(st.studentName)}" aria-label="Student name" style="padding:5px 10px;border-radius:8px;border:none;color:#14213d;font-weight:700;width:190px;" />
                <button class="btn btn-spark btn-sm" id="dash-save-name">Update Name</button>
              </div>
            </div>
          </div>
          <div class="row">
            <button class="btn btn-spark btn-lg" id="dash-continue">▶ ${global.RSState.t('continueLearning')} (Lvl ${nextLevelObj.id + 1})</button>
          </div>
        </div>

        <div class="stats-row">
          <div class="stat-card"><div class="stat-label">Total XP</div><div class="stat-val" style="color:var(--spark-dark);">⚡ ${st.xp}</div></div>
          <div class="stat-card"><div class="stat-label">Lessons Done</div><div class="stat-val" style="color:var(--success);">${st.completedLevels.length} / ${levels.length}</div></div>
          <div class="stat-card"><div class="stat-label">Daily Streak</div><div class="stat-val" style="color:var(--danger);">🔥 ${st.streak} day${st.streak === 1 ? '' : 's'}</div></div>
          <div class="stat-card"><div class="stat-label">Bugs Fixed</div><div class="stat-val" style="color:var(--primary);">🛠️ ${st.errorsFixed || 0}</div></div>
        </div>

        <div class="card mb-3">
          <div class="space-between mb-2">
            <strong>Overall Learning Progress (${overallPct}%)</strong>
            <span class="muted" style="font-size:0.84rem;">${st.xp} / ${nextXP} XP to Level ${lvlNum + 1}</span>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${Math.max(4, overallPct)}%;"></div></div>
          <div class="progress-track mt-1" style="height:8px;"><div class="progress-fill" style="width:${pct}%;background:linear-gradient(90deg,#f59e0b,#eab308);"></div></div>
        </div>

        <div class="dash-grid">
          <div class="card">
            <div class="space-between mb-2">
              <h3>📚 Completed & Upcoming Lessons</h3>
              <button class="btn btn-outline btn-sm" data-nav="learn" data-sub="roadmap">Full Roadmap</button>
            </div>
            <div style="display:flex;flex-direction:column;gap:8px;">
              ${levels.map((l) => {
                const done = st.completedLevels.includes(l.id);
                const unlocked = global.RSState.isLevelUnlocked(l.id);
                return `
                  <div class="project-row">
                    <div>
                      <strong>${done ? '✅' : unlocked ? '▶️' : '🔒'} Level ${l.id + 1}: ${esc(l.title)}</strong>
                      <div class="muted" style="font-size:0.78rem;">${l.tier} · +${l.xp} XP ${st.quizPassed.includes(l.id) ? '· Quiz Passed!' : ''}</div>
                    </div>
                    <button class="btn btn-sm ${done ? 'btn-ghost' : unlocked ? 'btn-primary' : 'btn-ghost'}" ${unlocked ? '' : 'disabled'} data-launch-level="${l.id}">
                      ${done ? 'Replay' : unlocked ? 'Start' : 'Locked'}
                    </button>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <div style="display:flex;flex-direction:column;gap:20px;">
            <div class="card">
              <h3 class="mb-2">🏅 Earned Achievements</h3>
              <div class="badge-grid">
                ${global.RSData.BADGES.map((b) => `
                  <div class="ach-card ${st.badges.includes(b.id) ? 'earned' : ''}">
                    <span class="ach-icon">${b.icon}</span>
                    <div class="ach-name">${esc(b.name)}</div>
                    <div class="ach-desc">${esc(b.desc)}</div>
                  </div>
                `).join('')}
              </div>
            </div>

            <div class="card">
              <div class="space-between mb-2">
                <h3>💾 Saved Projects</h3>
                <button class="btn btn-primary btn-sm" data-nav="build" data-sub="free">+ New Build</button>
              </div>
              <div style="display:flex;flex-direction:column;gap:8px;">
                ${st.savedProjects.length === 0 ? '<p class="muted">No saved builds yet.</p>' : st.savedProjects.map((p) => `
                  <div class="project-row">
                    <div>
                      <strong>${esc(p.name)}</strong>
                      <div class="muted" style="font-size:0.74rem;">Saved ${esc(p.updatedAt)} · ${(p.data.parts || []).length} parts</div>
                    </div>
                    <div class="row" style="gap:4px;">
                      <button class="btn btn-sm btn-primary" data-load-proj="${p.id}">Open</button>
                      <button class="btn btn-sm btn-ghost" data-rename-proj="${p.id}" title="Rename">✏️</button>
                      <button class="btn btn-sm btn-ghost" data-share-proj="${p.id}" title="Copy share link">🔗</button>
                      <button class="btn btn-sm btn-ghost" data-del-proj="${p.id}" title="Delete">🗑</button>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function bindDashboard() {
    const st = global.RSState.get();
    document.getElementById('dash-save-name').onclick = () => {
      const val = document.getElementById('dash-name-inp').value.trim();
      if (val) {
        st.studentName = val.slice(0, 32);
        global.RSState.save();
        global.RSApp.toast(`Nice to meet you, ${st.studentName}!`);
        global.RSApp.render();
      }
    };
    const nextLvl = global.RSData.LEVELS.find((l) => !st.completedLevels.includes(l.id)) || global.RSData.LEVELS[0];
    document.getElementById('dash-continue').onclick = () => global.RSApp.openLevelPreview(nextLvl.id);

    document.querySelectorAll('[data-launch-level]').forEach((b) => {
      b.onclick = () => global.RSApp.openLevelPreview(Number(b.dataset.launchLevel));
    });
    document.querySelectorAll('[data-load-proj]').forEach((b) => {
      b.onclick = () => {
        const p = st.savedProjects.find((x) => x.id === b.dataset.loadProj);
        if (p) global.RSApp.navigate('build', { mode: 'free', loadPreset: p.data, projectName: p.name });
      };
    });
    document.querySelectorAll('[data-rename-proj]').forEach((b) => {
      b.onclick = () => {
        const p = st.savedProjects.find((x) => x.id === b.dataset.renameProj);
        const nn = prompt('New project name:', p ? p.name : '');
        if (nn) { global.RSState.renameProject(b.dataset.renameProj, nn); global.RSApp.render(); }
      };
    });
    document.querySelectorAll('[data-share-proj]').forEach((b) => {
      b.onclick = () => {
        const p = st.savedProjects.find((x) => x.id === b.dataset.shareProj);
        if (!p) return;
        const url = global.RSState.encodeShareHash(p);
        if (navigator.clipboard) navigator.clipboard.writeText(url).then(() => global.RSApp.toast('Share link copied! 🔗'));
        else prompt('Share link:', url);
      };
    });
    document.querySelectorAll('[data-del-proj]').forEach((b) => {
      b.onclick = () => { global.RSState.deleteProject(b.dataset.delProj); global.RSApp.render(); };
    });
  }

  /* ---------------- 3. LEARNING ROADMAP ---------------- */
  function renderRoadmap() {
    const st = global.RSState.get();
    const tiers = [
      { key: 'Beginner', color: 'badge-green', desc: 'Circuits, polarity, and protecting LEDs.' },
      { key: 'Intermediate', color: 'badge-amber', desc: 'Safety faults, buzzers, and breadboard power rails.' },
      { key: 'Advanced', color: 'badge-violet', desc: 'Motor drivers, sensors, SparkUno brain & autonomy!' },
    ];

    return `
      <div class="page-wrap">
        <div class="section-header">
          <div>
            <span class="badge badge-blue">Interactive Path</span>
            <h1 class="section-title mt-1">Learning Roadmap</h1>
            <p class="section-sub">Complete each level in RoboLab to unlock the next one. Check the objectives first, build the circuit, and take the mini quiz for bonus XP!</p>
          </div>
          <button class="btn btn-ghost btn-sm" id="rm-reset-prog">↺ Reset Progress</button>
        </div>

        ${tiers.map((tier) => {
          const list = global.RSData.LEVELS.filter((l) => l.tier === tier.key);
          return `
            <div class="tier-block">
              <div class="tier-header">
                <span class="badge ${tier.color}">${tier.key}</span>
                <span class="muted" style="font-size:0.88rem;font-weight:600;">${tier.desc}</span>
              </div>
              <div class="roadmap-grid">
                ${list.map((l) => {
                  const done = st.completedLevels.includes(l.id);
                  const unlocked = global.RSState.isLevelUnlocked(l.id);
                  const qDone = st.quizPassed.includes(l.id);
                  return `
                    <div class="level-card ${done ? 'completed' : unlocked ? '' : 'locked'}">
                      <div class="space-between">
                        <div class="level-num">${done ? '✓' : unlocked ? l.id + 1 : '🔒'}</div>
                        <span class="badge ${done ? 'badge-green' : 'badge-amber'}">+${l.xp} XP</span>
                      </div>
                      <h3 style="font-size:1.12rem;">${esc(l.title)}</h3>
                      <p class="muted" style="font-size:0.84rem;">${esc(l.summary)}</p>
                      <ul class="obj-list">
                        ${l.objectives.map((o) => `<li>${esc(o)}</li>`).join('')}
                      </ul>
                      <div class="row mt-2" style="margin-top:auto;">
                        <button class="btn btn-sm ${unlocked ? 'btn-primary' : 'btn-ghost'}" ${unlocked ? '' : 'disabled'} data-preview-lvl="${l.id}">
                          ${done ? '↺ Replay' : unlocked ? '▶ Open Level' : '🔒 Locked'}
                        </button>
                        <button class="btn btn-sm ${qDone ? 'btn-success' : 'btn-outline'}" ${unlocked ? '' : 'disabled'} data-quiz-lvl="${l.id}">
                          ${qDone ? '✓ Quiz' : '📝 Quiz'}
                        </button>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function bindRoadmap() {
    document.querySelectorAll('[data-preview-lvl]').forEach((b) => {
      b.onclick = () => global.RSApp.openLevelPreview(Number(b.dataset.previewLvl));
    });
    document.querySelectorAll('[data-quiz-lvl]').forEach((b) => {
      b.onclick = () => global.RSApp.openQuizModal(Number(b.dataset.quizLvl));
    });
    document.getElementById('rm-reset-prog').onclick = () => {
      if (confirm('Reset all XP, badges, and completed levels back to Level 1?')) {
        global.RSState.resetProgress();
        global.RSApp.render();
      }
    };
  }

  /* ---------------- 4. HARDWARE FLASHCARDS ---------------- */
  let fcCategory = 'All';
  let fcSearch = '';

  function renderFlashcards() {
    const cats = ['All', 'Power', 'Control', 'Actuators', 'Sensors', 'Wiring'];
    const filtered = global.RSData.COMPONENTS.filter((c) => {
      const catOk = fcCategory === 'All' || c.category === fcCategory;
      const q = fcSearch.toLowerCase();
      const sOk = !q || c.name.toLowerCase().includes(q) || c.flash.does.toLowerCase().includes(q);
      return catOk && sOk;
    });

    return `
      <div class="page-wrap">
        <div class="section-header">
          <div>
            <span class="badge badge-violet">Interactive Deck</span>
            <h1 class="section-title mt-1">Hardware Flashcards</h1>
            <p class="section-sub">Click any card to flip it! Learn what each component does, its pins, real-world uses, example circuits, and safety mistakes to avoid.</p>
          </div>
        </div>

        <div class="filter-bar">
          <input id="fc-search" type="text" placeholder="Search parts (e.g. LED, sensor)..." value="${esc(fcSearch)}" style="padding:8px 14px;border-radius:999px;border:1px solid var(--border);background:#fff;min-width:230px;" />
          ${cats.map((cat) => `
            <button class="btn btn-sm ${fcCategory === cat ? 'btn-primary' : 'btn-outline'}" data-fccat="${cat}">${cat}</button>
          `).join('')}
        </div>

        <div class="flashcard-grid">
          ${filtered.map((c) => `
            <div class="flashcard" onclick="this.classList.toggle('flipped')">
              <div class="flashcard-inner">
                <div class="fc-face">
                  <div class="space-between">
                    <span class="badge badge-blue">${c.category}</span>
                    <span class="muted" style="font-size:0.75rem;font-weight:700;">Tap to flip ↻</span>
                  </div>
                  <div class="fc-illus">${c.flash.svg}</div>
                  <h3 style="font-size:1.25rem;color:var(--navy);">${c.icon} ${esc(c.name)}</h3>
                  <p class="muted mt-1" style="font-size:0.88rem;">${esc(c.flash.does)}</p>
                  <div style="margin-top:auto;padding-top:10px;font-size:0.78rem;color:var(--primary);font-weight:800;">Flip for pins, examples & safety →</div>
                </div>
                <div class="fc-face fc-back">
                  <div class="space-between">
                    <strong>${c.icon} ${esc(c.name)}</strong>
                    <span class="badge badge-teal">Details</span>
                  </div>
                  <div><strong>Terminals / Pins:</strong> ${esc(c.flash.pins)}</div>
                  <div><strong>Where it's used:</strong> ${esc(c.flash.uses)}</div>
                  <div class="fc-example"><strong>Simple Circuit:</strong><br>${esc(c.flash.example)}</div>
                  <div><strong>Common Mistake:</strong> ${esc(c.flash.mistake)}</div>
                  <div class="fc-safety">⚠️ Safety: ${esc(c.flash.safety)}</div>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function bindFlashcards() {
    document.querySelectorAll('[data-fccat]').forEach((b) => {
      b.onclick = () => { fcCategory = b.dataset.fccat; global.RSApp.render(); };
    });
    const inp = document.getElementById('fc-search');
    if (inp) {
      inp.oninput = (e) => {
        fcSearch = e.target.value;
        global.RSApp.render();
        const ni = document.getElementById('fc-search');
        if (ni) { ni.focus(); ni.setSelectionRange(fcSearch.length, fcSearch.length); }
      };
    }
  }

  /* ---------------- 5. SCHOOL & TEACHER DASHBOARD ---------------- */
  let selectedClassIdx = 0;

  function renderTeacher() {
    const st = global.RSState.get();
    const cls = st.classrooms[selectedClassIdx] || st.classrooms[0];
    const avgDone = cls.students.length
      ? Math.round((cls.students.reduce((s, x) => s + x.completed, 0) / (cls.students.length * global.RSData.LEVELS.length)) * 100)
      : 0;
    const avgQuiz = cls.students.length
      ? Math.round(cls.students.reduce((s, x) => s + x.quizAvg, 0) / cls.students.length)
      : 0;

    return `
      <div class="page-wrap">
        <div class="section-header">
          <div>
            <span class="badge badge-teal">🏫 School & Teacher Hub</span>
            <h1 class="section-title mt-1">Teacher Dashboard</h1>
            <p class="section-sub">Create classrooms, assign robotics challenges, monitor every student's progress, and switch languages or low-bandwidth mode.</p>
          </div>
          <button class="btn btn-primary btn-sm" id="tc-new-class">+ Create Classroom</button>
        </div>

        <div class="row mb-3">
          ${st.classrooms.map((c, idx) => `
            <button class="btn btn-sm ${idx === selectedClassIdx ? 'btn-primary' : 'btn-outline'}" data-tc-cls="${idx}">
              ${esc(c.name)} (${c.students.length})
            </button>
          `).join('')}
        </div>

        <div class="stats-row">
          <div class="stat-card"><div class="stat-label">Join Code</div><div class="stat-val" style="font-family:var(--font-mono);font-size:1.3rem;">${esc(cls.code)}</div></div>
          <div class="stat-card"><div class="stat-label">Students</div><div class="stat-val">${cls.students.length}</div></div>
          <div class="stat-card"><div class="stat-label">Avg Completion</div><div class="stat-val" style="color:var(--primary);">${avgDone}%</div></div>
          <div class="stat-card"><div class="stat-label">Avg Quiz Score</div><div class="stat-val" style="color:var(--success);">${avgQuiz}%</div></div>
        </div>

        <div class="dash-grid">
          <div class="card">
            <div class="space-between mb-2">
              <h3>📋 Student Progress — ${esc(cls.name)}</h3>
              <div class="row">
                <label style="font-size:0.78rem;font-weight:700;" for="tc-assign">Assigned:</label>
                <select id="tc-assign" class="lang-select">
                  ${global.RSData.LEVELS.map((l) => `<option value="${l.id}" ${cls.assignedLevel === l.id ? 'selected' : ''}>Level ${l.id + 1}: ${esc(l.title)}</option>`).join('')}
                </select>
              </div>
            </div>
            <table class="teacher-table">
              <thead><tr><th>Student</th><th>Levels</th><th>XP</th><th>Quiz Avg</th><th>Last Active</th></tr></thead>
              <tbody>
                ${cls.students.map((stu) => `
                  <tr>
                    <td><strong>${esc(stu.name)}</strong></td>
                    <td>
                      <div style="display:flex;align-items:center;gap:8px;">
                        <div class="progress-track" style="width:90px;height:8px;"><div class="progress-fill" style="width:${Math.round((stu.completed / 9) * 100)}%;"></div></div>
                        <span>${stu.completed}/9</span>
                      </div>
                    </td>
                    <td>⚡ ${stu.xp}</td>
                    <td><span class="badge ${stu.quizAvg >= 90 ? 'badge-green' : 'badge-amber'}">${stu.quizAvg}%</span></td>
                    <td class="muted">${esc(stu.lastActive)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

          <div class="card">
            <h3 class="mb-2">🌍 Accessibility & Low-Bandwidth Plan</h3>
            <p class="muted" style="font-size:0.86rem;">RoboSpark is built with pure HTML/CSS/JS — zero heavy frameworks — so it runs smoothly even on older school Chromebooks and slow networks.</p>
            <div class="mt-2">
              <label style="font-size:0.8rem;font-weight:700;display:block;margin-bottom:4px;">Interface Language</label>
              <select id="tc-lang" class="lang-select" style="width:100%;padding:9px;">
                <option value="en" ${st.lang === 'en' ? 'selected' : ''}>English (EN)</option>
                <option value="hi" ${st.lang === 'hi' ? 'selected' : ''}>हिन्दी (HI)</option>
                <option value="es" ${st.lang === 'es' ? 'selected' : ''}>Español (ES)</option>
              </select>
            </div>
            <label class="row mt-2" style="cursor:pointer;font-size:0.86rem;font-weight:700;">
              <input type="checkbox" id="tc-lowbw" ${st.lowBandwidth ? 'checked' : ''} />
              Enable Low-Bandwidth Mode (no shadows/animations)
            </label>
            <p class="muted mt-2" style="font-size:0.78rem;">Offline plan: Cache via Service Worker + regional language packs for all 12 flashcards & 9 lessons.</p>
          </div>
        </div>

        <div class="section-header mt-4">
          <div>
            <span class="badge badge-amber">Affordable Access Model</span>
            <h2 class="section-title mt-1">Simple pricing designed for schools</h2>
          </div>
        </div>
        <div class="pricing-grid">
          <div class="price-card">
            <span class="badge badge-gray">Students</span>
            <h3 class="mt-1" style="font-size:1.8rem;">Free</h3>
            <p class="muted mt-1" style="font-size:0.86rem;">All 12 flashcards, RoboLab, 9 levels, Sparky AI offline hints, Free Build & Robot Arena.</p>
          </div>
          <div class="price-card featured">
            <span class="badge badge-blue">School Classroom</span>
            <h3 class="mt-1" style="font-size:1.8rem;">\$1 <span style="font-size:0.9rem;color:var(--text-muted);">/ student / mo</span></h3>
            <p class="muted mt-1" style="font-size:0.86rem;">Teacher dashboard, unlimited classrooms, challenge assignments, progress exports & cloud sync.</p>
          </div>
          <div class="price-card">
            <span class="badge badge-teal">Public / Rural Grants</span>
            <h3 class="mt-1" style="font-size:1.8rem;">Sponsored</h3>
            <p class="muted mt-1" style="font-size:0.86rem;">Free offline USB/bundle deployment for low-bandwidth public schools in local languages.</p>
          </div>
        </div>
      </div>
    `;
  }

  function bindTeacher() {
    const st = global.RSState.get();
    document.querySelectorAll('[data-tc-cls]').forEach((b) => {
      b.onclick = () => { selectedClassIdx = Number(b.dataset.tcCls); global.RSApp.render(); };
    });
    document.getElementById('tc-new-class').onclick = () => {
      const name = prompt('Enter new classroom name (e.g. Grade 7C — Inventors):');
      if (!name || !name.trim()) return;
      const code = 'RS-' + Math.random().toString(36).slice(2, 6).toUpperCase();
      st.classrooms.push({
        id: 'cls_' + Date.now(),
        name: name.trim().slice(0, 48),
        code,
        assignedLevel: 0,
        students: [
          { name: st.studentName, completed: st.completedLevels.length, xp: st.xp, quizAvg: 90, lastActive: 'Today' },
        ],
      });
      selectedClassIdx = st.classrooms.length - 1;
      global.RSState.save();
      global.RSApp.toast(`Created classroom "${name.trim()}" (${code})!`);
      global.RSApp.render();
    };
    document.getElementById('tc-assign').onchange = (e) => {
      const cls = st.classrooms[selectedClassIdx];
      if (cls) {
        cls.assignedLevel = Number(e.target.value);
        global.RSState.save();
        global.RSApp.toast(`Assigned Level ${cls.assignedLevel + 1} to ${cls.name}!`);
      }
    };
    document.getElementById('tc-lang').onchange = (e) => {
      st.lang = e.target.value;
      global.RSState.save();
      global.RSApp.render();
    };
    document.getElementById('tc-lowbw').onchange = (e) => {
      st.lowBandwidth = e.target.checked;
      document.body.classList.toggle('low-bandwidth', st.lowBandwidth);
      global.RSState.save();
    };
  }

  global.RSViews = {
    renderHome, bindHome,
    renderDashboard, bindDashboard,
    renderRoadmap, bindRoadmap,
    renderFlashcards, bindFlashcards,
    renderTeacher, bindTeacher,
  };
})(window);
