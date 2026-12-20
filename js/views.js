/* ============================================================
   RoboSpark — Page Views
   Landing · Dashboard · Roadmap · Flashcards
   ============================================================ */
(function (global) {
  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ---------------- 1. IMMERSIVE LANDING PAGE ---------------- */
  let miniLabOn = true;
  let arenaEnv = 'farm';

  function arenaSVG(env) {
    if (env === 'city') {
      return `
        <svg viewBox="0 0 720 210" width="100%" height="210" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="citySky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#111827"/>
              <stop offset="100%" stop-color="#1e293b"/>
            </linearGradient>
          </defs>
          <rect width="720" height="210" fill="url(#citySky)"/>
          <circle cx="620" cy="44" r="22" fill="#f5a623" opacity="0.85"/>
          <!-- Futuristic Indian City Skyline -->
          <rect x="40" y="74" width="52" height="96" rx="4" fill="#263042"/>
          <rect x="110" y="48" width="64" height="122" rx="4" fill="#1f2937"/>
          <rect x="195" y="64" width="56" height="106" rx="4" fill="#2d3748"/>
          <rect x="280" y="38" width="70" height="132" rx="6" fill="#222b3a"/>
          <rect x="380" y="60" width="62" height="110" rx="4" fill="#283142"/>
          <rect x="470" y="44" width="74" height="126" rx="5" fill="#1e2634"/>
          <rect x="570" y="72" width="60" height="98" rx="4" fill="#263042"/>
          <!-- Metro elevated line -->
          <rect x="0" y="122" width="720" height="8" fill="#38bdf8" opacity="0.35"/>
          <!-- Glowing windows -->
          <rect x="124" y="62" width="10" height="10" fill="#f5a623" opacity="0.75"/>
          <rect x="144" y="62" width="10" height="10" fill="#38bdf8" opacity="0.75"/>
          <rect x="296" y="54" width="12" height="12" fill="#38bdf8" opacity="0.8"/>
          <rect x="320" y="74" width="12" height="12" fill="#f5a623" opacity="0.8"/>
          <rect x="490" y="64" width="14" height="10" fill="#68d391" opacity="0.8"/>
          <!-- Smart Street Road -->
          <rect x="0" y="166" width="720" height="44" fill="#0f172a"/>
          <line x1="0" y1="188" x2="720" y2="188" stroke="#f5a623" stroke-width="3" stroke-dasharray="22 16"/>
          <!-- Traffic sensor pole -->
          <rect x="650" y="96" width="8" height="70" fill="#64748b"/>
          <circle cx="654" cy="96" r="10" fill="#2f855a" stroke="#68d391" stroke-width="2"/>
          <!-- Animated Clean City Rover -->
          <g class="arena-rover">
            <rect x="70" y="132" width="94" height="34" rx="10" fill="#f07b22" stroke="#fdf9f0" stroke-width="2"/>
            <rect x="86" y="118" width="46" height="18" rx="6" fill="#262c36" stroke="#38bdf8" stroke-width="1.5"/>
            <circle cx="109" cy="127" r="4" fill="#38bdf8"/>
            <circle cx="92" cy="170" r="11" fill="#1e293b" stroke="#cbd5e1" stroke-width="3"/>
            <circle cx="142" cy="170" r="11" fill="#1e293b" stroke="#cbd5e1" stroke-width="3"/>
            <!-- Ultrasonic wave -->
            <path d="M172 138 Q184 148 172 158" stroke="#38bdf8" stroke-width="2.5" fill="none"/>
            <path d="M180 132 Q196 148 180 164" stroke="#38bdf8" stroke-width="2" fill="none" opacity="0.65"/>
          </g>
        </svg>`;
    }
    if (env === 'space') {
      return `
        <svg viewBox="0 0 720 210" width="100%" height="210" preserveAspectRatio="xMidYMid slice">
          <rect width="720" height="210" fill="#0b0f17"/>
          <circle cx="90" cy="36" r="2" fill="#fff" opacity="0.8"/>
          <circle cx="210" cy="28" r="1.5" fill="#bae6fd" opacity="0.8"/>
          <circle cx="340" cy="48" r="2" fill="#fde68a" opacity="0.8"/>
          <circle cx="510" cy="26" r="2" fill="#fff" opacity="0.8"/>
          <circle cx="640" cy="54" r="1.5" fill="#bae6fd" opacity="0.8"/>
          <!-- Planet / Moon -->
          <circle cx="585" cy="58" r="30" fill="#f07b22" opacity="0.85"/>
          <ellipse cx="585" cy="58" rx="48" ry="10" fill="none" stroke="#ffd07b" stroke-width="2" opacity="0.5"/>
          <!-- Launchpad Tower -->
          <rect x="610" y="88" width="12" height="82" fill="#475569"/>
          <polygon points="640,84 654,120 626,120" fill="#fdf9f0"/>
          <rect x="626" y="120" width="28" height="44" fill="#e2e8f0"/>
          <rect x="634" y="132" width="12" height="16" fill="#f07b22"/>
          <!-- Lunar / Mars Surface -->
          <path d="M0 168 Q180 154 360 168 T720 164 L720 210 L0 210 Z" fill="#2c221e"/>
          <!-- Animated Explorer Rover -->
          <g class="arena-rover">
            <rect x="68" y="134" width="96" height="30" rx="9" fill="#fdf9f0" stroke="#f07b22" stroke-width="2"/>
            <rect x="86" y="114" width="26" height="20" rx="5" fill="#1d222b" stroke="#38bdf8" stroke-width="1.8"/>
            <circle cx="99" cy="124" r="4.5" fill="#38bdf8"/>
            <line x1="138" y1="116" x2="138" y2="134" stroke="#b8864b" stroke-width="3"/>
            <circle cx="138" cy="114" r="5" fill="#f5a623"/>
            <circle cx="90" cy="168" r="11" fill="#14171d" stroke="#f5a623" stroke-width="3"/>
            <circle cx="142" cy="168" r="11" fill="#14171d" stroke="#f5a623" stroke-width="3"/>
            <path d="M170 140 Q186 148 170 158" stroke="#68d391" stroke-width="2.5" fill="none"/>
          </g>
        </svg>`;
    }
    // Default: Smart Farm with Himalayan backdrop
    return `
      <svg viewBox="0 0 720 210" width="100%" height="210" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="farmSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#1d3557"/>
            <stop offset="100%" stop-color="#2f855a"/>
          </linearGradient>
        </defs>
        <rect width="720" height="210" fill="url(#farmSky)"/>
        <circle cx="600" cy="48" r="24" fill="#f5a623"/>
        <!-- Mountains -->
        <polygon points="0,155 110,65 230,155" fill="#264653" opacity="0.75"/>
        <polygon points="160,155 290,55 430,155" fill="#2a5460" opacity="0.8"/>
        <polygon points="370,155 510,72 670,155" fill="#264653" opacity="0.75"/>
        <!-- Snow peaks -->
        <polygon points="290,55 262,84 282,78 296,88 318,80" fill="#fdf9f0" opacity="0.85"/>
        <!-- Green Agricultural Fields -->
        <path d="M0 152 Q240 138 480 152 T720 148 L720 210 L0 210 Z" fill="#2f855a"/>
        <path d="M0 174 Q260 166 520 174 T720 172 L720 210 L0 210 Z" fill="#22543d"/>
        <!-- Smart Water Sensor Post -->
        <rect x="615" y="110" width="8" height="58" fill="#8b5a2b"/>
        <rect x="604" y="102" width="30" height="16" rx="4" fill="#14171d" stroke="#38bdf8" stroke-width="1.5"/>
        <circle cx="619" cy="110" r="3" fill="#68d391"/>
        <!-- Animated Farm Irrigation Bot -->
        <g class="arena-rover">
          <rect x="70" y="132" width="92" height="32" rx="10" fill="#2f855a" stroke="#fdf9f0" stroke-width="2"/>
          <rect x="86" y="116" width="42" height="18" rx="6" fill="#14171d" stroke="#68d391" stroke-width="1.5"/>
          <circle cx="107" cy="125" r="4" fill="#68d391"/>
          <circle cx="92" cy="168" r="11" fill="#14171d" stroke="#deb887" stroke-width="3"/>
          <circle cx="140" cy="168" r="11" fill="#14171d" stroke="#deb887" stroke-width="3"/>
          <path d="M168 138 Q182 148 168 158" stroke="#38bdf8" stroke-width="2.5" fill="none"/>
        </g>
      </svg>`;
  }

  function renderHome() {
    const t = global.RSState.t;
    const st = global.RSState.get();
    const worlds = global.RSData.WORLDS || [];
    const overallPct = Math.round((st.completedLevels.length / global.RSData.LEVELS.length) * 100);

    return `
      <!-- IMMERSIVE HERO -->
      <section class="hero">
        <div class="hero-inner">
          <div>
            <div class="hero-kicker">⚡ India's Playful Virtual Robotics Lab</div>
            <h1 class="hero-title">Small Sparks.<br><span>Extraordinary Innovations.</span></h1>
            <div class="hero-motto">Learn. Build. Experiment. Innovate.</div>
            <div class="hero-actions">
              <button class="btn btn-primary btn-lg" data-nav="learn" data-sub="roadmap">🚀 ${t('startLearning')}</button>
              <button class="btn btn-spark btn-lg" data-nav="build" data-sub="free">🔧 ${t('tryLab')}</button>
            </div>
            <div class="hero-mini-pills">
              <span class="hero-mini-pill">🔋 12 Virtual Parts</span>
              <span class="hero-mini-pill">🗺️ 3 Robotics Worlds</span>
              <span class="hero-mini-pill">🤖 Sparky AI Mentor</span>
              <span class="hero-mini-pill">🛡️ 100% Safe Lab</span>
            </div>
          </div>

          <div class="hero-visual">
            <div class="mascot-stage">
              <span class="floating-part fp-1" title="Battery">🔋</span>
              <span class="floating-part fp-2" title="DC Motor">⚙️</span>
              <span class="floating-part fp-3" title="LED">💡</span>
              <span class="floating-part fp-4" title="Sensor">📡</span>
              <div class="mascot-bubble" id="hero-mascot-bubble">${global.RSBrand.MOODS.wave.text}</div>
              <div class="mascot-svg-wrap" id="hero-mascot-svg" title="Tap Sparky!">${global.RSBrand.mascotSVG('wave', 176)}</div>
              <div class="mascot-mood-row">
                ${['wave', 'happy', 'thinking', 'oops', 'proud'].map((m) => `
                  <button class="mood-btn ${m === 'wave' ? 'active' : ''}" data-mood="${m}">${m}</button>
                `).join('')}
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 1. LEARNING ADVENTURE (3 UNLOCKABLE WORLDS) -->
      <section class="home-band">
        <div class="home-inner">
          <div class="band-head">
            <div>
              <span class="badge badge-amber">🗺️ Learning Adventure</span>
              <h2 class="band-title mt-1">Explore 3 Unlockable Robotics Worlds</h2>
            </div>
            <button class="btn btn-outline btn-sm" data-nav="learn" data-sub="roadmap">View Full Roadmap →</button>
          </div>
          <div class="worlds-grid">
            ${worlds.map((w, idx) => {
              const doneCount = w.levelIds.filter((id) => st.completedLevels.includes(id)).length;
              return `
                <div class="world-card" data-nav="learn" data-sub="roadmap">
                  <div class="world-art" style="background:${w.bg};">
                    <span style="font-size:3.2rem;filter:drop-shadow(0 6px 12px rgba(0,0,0,0.25));">${w.icon}</span>
                    <span class="badge" style="position:absolute;top:12px;right:12px;background:rgba(20,23,29,0.72);color:#fdf9f0;">World ${idx + 1}</span>
                  </div>
                  <div class="world-body">
                    <div class="space-between">
                      <strong style="font-size:1.08rem;color:var(--navy);">${esc(w.name)}</strong>
                    </div>
                    <p class="muted" style="font-size:0.86rem;">${esc(w.subtitle)}</p>
                    <div class="space-between mt-1" style="margin-top:auto;">
                      <span class="badge badge-green">${doneCount}/${w.levelIds.length} Complete</span>
                      <span style="font-weight:800;font-size:0.84rem;color:var(--primary);">Play →</span>
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </section>

      <!-- 2. ROBOLAB INTERACTIVE PREVIEW -->
      <section class="home-band home-band-dark">
        <div class="home-inner lab-preview-grid">
          <div class="mini-bench">
            <svg viewBox="0 0 460 190" width="100%" height="190" aria-label="Interactive mini RoboLab preview">
              <!-- Wires -->
              <path d="M98 95 L180 55" stroke="${miniLabOn ? '#f07b22' : '#475569'}" stroke-width="5" stroke-linecap="round"/>
              <path d="M245 55 L330 95" stroke="${miniLabOn ? '#38bdf8' : '#475569'}" stroke-width="5" stroke-linecap="round"/>
              <path d="M355 128 L98 128 L98 112" stroke="${miniLabOn ? '#68d391' : '#475569'}" stroke-width="5" fill="none" stroke-linecap="round"/>
              <!-- Battery -->
              <rect x="34" y="68" width="70" height="54" rx="10" fill="#1d222b" stroke="#f5a623" stroke-width="2.5"/>
              <text x="69" y="101" text-anchor="middle" fill="#fdf9f0" font-size="16" font-weight="800">6V 🔋</text>
              <!-- Switch -->
              <rect x="172" y="34" width="80" height="42" rx="10" fill="#1d222b" stroke="${miniLabOn ? '#68d391' : '#64748b'}" stroke-width="2.5"/>
              <text x="212" y="60" text-anchor="middle" fill="${miniLabOn ? '#68d391' : '#cbd5e1'}" font-size="13" font-weight="800">${miniLabOn ? 'CLOSED' : 'OPEN'}</text>
              <!-- LED + Motor -->
              <circle cx="355" cy="95" r="${miniLabOn ? '34' : '0'}" fill="#f5a623" opacity="0.24"/>
              <rect x="320" y="66" width="72" height="58" rx="12" fill="#1d222b" stroke="${miniLabOn ? '#38bdf8' : '#475569'}" stroke-width="2.5"/>
              <text x="356" y="102" text-anchor="middle" fill="#fff" font-size="22">${miniLabOn ? '💡' : '🔌'}</text>
            </svg>
            <div class="mini-bench-controls">
              <button class="btn btn-sm ${miniLabOn ? 'btn-success' : 'btn-outline'}" id="mini-lab-toggle">
                ${miniLabOn ? '🟢 Switch: ON (Flowing!)' : '⚪ Switch: OFF (Tap to Close)'}
              </button>
              <button class="btn btn-primary btn-sm" data-nav="build" data-sub="free">Open Full RoboLab →</button>
            </div>
          </div>
          <div>
            <span class="badge" style="background:rgba(56,189,248,0.16);color:#bae6fd;">🔧 Interactive RoboLab</span>
            <h2 class="band-title mt-2" style="color:#fdf9f0;">Wire Real Components. Zero Smoke.</h2>
            <p style="color:#cbd5e1;margin-top:10px;font-size:0.98rem;">
              Drag batteries, motors, LEDs, resistors, and SparkUno brains onto your virtual workbench. Watch electricity flow in real time and catch mistakes safely.
            </p>
            <div class="row mt-3">
              <button class="btn btn-primary" data-nav="build" data-sub="free">Launch Free Build</button>
              <button class="btn btn-outline" style="background:transparent;color:#fdf9f0;border-color:#475569;" data-nav="learn" data-sub="flashcards">Browse 12 Parts</button>
            </div>
          </div>
        </div>
      </section>

      <!-- 3. MEET SPARKY AI MENTOR -->
      <section class="home-band">
        <div class="home-inner">
          <div class="sparky-chat-box">
            <div>${global.RSBrand.mascotSVG('happy', 120)}</div>
            <div>
              <span class="badge badge-violet">🤖 Meet Sparky · AI Mentor</span>
              <h2 style="font-size:1.45rem;color:var(--navy);margin-top:6px;">Your Friendly Lab Buddy — Always Ready to Help</h2>
              <div class="card mt-2" id="home-sparky-reply" style="background:var(--bg-soft);border-color:var(--border-strong);font-weight:700;font-size:0.94rem;">
                "Tap any question below and I'll explain it simply — no confusing jargon!"
              </div>
              <div class="sparky-chips">
                <button class="sparky-chip" data-ask="flow">⚡ How does a circuit work?</button>
                <button class="sparky-chip" data-ask="resistor">💡 Why use a resistor?</button>
                <button class="sparky-chip" data-ask="mistake">🔥 What if I wire it wrong?</button>
                <button class="sparky-chip" id="home-open-mentor">💬 Chat with Sparky in Lab →</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 4. BUILD FOR INDIA MISSIONS -->
      <section class="home-band home-band-warm">
        <div class="home-inner">
          <div class="band-head">
            <div>
              <span class="badge badge-green">🇮🇳 Build for India</span>
              <h2 class="band-title mt-1">Solve Real Indian Challenges with Robotics</h2>
            </div>
          </div>
          <div class="india-grid">
            <button class="india-card" data-launch-home-lvl="1">
              <svg class="india-scene" viewBox="0 0 260 110" preserveAspectRatio="xMidYMid slice">
                <rect width="260" height="110" fill="#2f855a"/>
                <polygon points="0,78 70,28 150,78" fill="#1d4d35"/>
                <polygon points="110,78 190,22 260,78" fill="#22543d"/>
                <circle cx="215" cy="28" r="14" fill="#f5a623"/>
                <path d="M0 78 Q130 68 260 78 L260 110 L0 110 Z" fill="#48a878"/>
                <text x="130" y="96" text-anchor="middle" font-size="22">🌾🤖</text>
              </svg>
              <div class="india-card-body">
                <strong>Smart Farming</strong>
                <span class="muted" style="font-size:0.84rem;">Build automated farm gates & irrigation motor circuits.</span>
              </div>
            </button>

            <button class="india-card" data-launch-home-lvl="7">
              <svg class="india-scene" viewBox="0 0 260 110" preserveAspectRatio="xMidYMid slice">
                <rect width="260" height="110" fill="#1e293b"/>
                <rect x="24" y="34" width="36" height="56" fill="#334155"/>
                <rect x="74" y="20" width="44" height="70" fill="#475569"/>
                <rect x="136" y="32" width="40" height="58" fill="#334155"/>
                <rect x="192" y="24" width="44" height="66" fill="#475569"/>
                <rect x="0" y="88" width="260" height="22" fill="#0f172a"/>
                <text x="130" y="94" text-anchor="middle" font-size="22">🚦📡</text>
              </svg>
              <div class="india-card-body">
                <strong>Smart Cities</strong>
                <span class="muted" style="font-size:0.84rem;">Use ultrasonic sensors for safer city crossings & traffic.</span>
              </div>
            </button>

            <button class="india-card" data-launch-home-lvl="5">
              <svg class="india-scene" viewBox="0 0 260 110" preserveAspectRatio="xMidYMid slice">
                <rect width="260" height="110" fill="#1d4ed8"/>
                <circle cx="48" cy="28" r="14" fill="#fde68a"/>
                <path d="M0 72 Q65 58 130 72 T260 72 L260 110 L0 110 Z" fill="#38bdf8"/>
                <text x="130" y="94" text-anchor="middle" font-size="22">💧💡</text>
              </svg>
              <div class="india-card-body">
                <strong>Water Conservation</strong>
                <span class="muted" style="font-size:0.84rem;">Share power across pump motors & tank alert lights.</span>
              </div>
            </button>

            <button class="india-card" data-launch-home-lvl="8">
              <svg class="india-scene" viewBox="0 0 260 110" preserveAspectRatio="xMidYMid slice">
                <rect width="260" height="110" fill="#14171d"/>
                <circle cx="45" cy="26" r="2" fill="#fff"/>
                <circle cx="190" cy="22" r="2" fill="#bae6fd"/>
                <circle cx="215" cy="36" r="18" fill="#f07b22"/>
                <text x="130" y="88" text-anchor="middle" font-size="26">🚀🤖</text>
              </svg>
              <div class="india-card-body">
                <strong>Space & Rovers</strong>
                <span class="muted" style="font-size:0.84rem;">Combine SparkUno + sensors for an autonomous rover!</span>
              </div>
            </button>
          </div>
        </div>
      </section>

      <!-- 5. SIMULATION ARENA -->
      <section class="home-band home-band-dark">
        <div class="home-inner">
          <div class="band-head">
            <div>
              <span class="badge" style="background:rgba(104,211,145,0.18);color:#68d391;">🛰️ Simulation Arena</span>
              <h2 class="band-title mt-1" style="color:#fdf9f0;">Watch Robots Explore Virtual Worlds</h2>
            </div>
            <button class="btn btn-primary btn-sm" data-nav="build" data-sub="lesson">Build Your Own Rover →</button>
          </div>
          <div class="arena-box">
            <div class="arena-tabs">
              <button class="arena-tab ${arenaEnv === 'farm' ? 'active' : ''}" data-arena="farm">🌾 Smart Farm</button>
              <button class="arena-tab ${arenaEnv === 'city' ? 'active' : ''}" data-arena="city">🚦 City Street</button>
              <button class="arena-tab ${arenaEnv === 'space' ? 'active' : ''}" data-arena="space">🚀 Space Launchpad</button>
            </div>
            <div class="arena-stage" id="home-arena-stage">${arenaSVG(arenaEnv)}</div>
          </div>
        </div>
      </section>

      <!-- 6. ACHIEVEMENTS & MILESTONES -->
      <section class="home-band">
        <div class="home-inner">
          <div class="band-head">
            <div>
              <span class="badge badge-amber">🏆 Achievements</span>
              <h2 class="band-title mt-1">Earn XP, Streaks & Collectible Badges</h2>
            </div>
            <button class="btn btn-outline btn-sm" data-nav="learn" data-sub="dashboard">My Explorer Profile →</button>
          </div>

          <div class="card mb-3">
            <div class="space-between mb-2">
              <strong>Your Progress: ${st.completedLevels.length} / ${global.RSData.LEVELS.length} Missions (${overallPct}%)</strong>
              <span class="xp-chip">⚡ ${st.xp} XP · 🔥 ${st.streak} Day Streak</span>
            </div>
            <div class="progress-track"><div class="progress-fill" style="width:${Math.max(6, overallPct)}%;"></div></div>
          </div>

          <div class="ach-showcase-grid">
            ${global.RSData.BADGES.map((b) => `
              <div class="ach-card ${st.badges.includes(b.id) ? 'earned' : ''}">
                <span class="ach-icon">${b.icon}</span>
                <div class="ach-name">${esc(b.name)}</div>
                <div class="ach-desc">${esc(b.desc)}</div>
              </div>
            `).join('')}
          </div>
        </div>
      </section>
    `;
  }

  function bindHome() {
    const moods = ['wave', 'happy', 'thinking', 'oops', 'proud'];
    const setMood = (m) => {
      document.querySelectorAll('[data-mood]').forEach((b) => b.classList.toggle('active', b.dataset.mood === m));
      const svgEl = document.getElementById('hero-mascot-svg');
      const bubEl = document.getElementById('hero-mascot-bubble');
      if (svgEl) svgEl.innerHTML = global.RSBrand.mascotSVG(m, 176);
      if (bubEl) bubEl.textContent = global.RSBrand.MOODS[m].text;
    };

    document.querySelectorAll('[data-mood]').forEach((btn) => {
      btn.onclick = () => setMood(btn.dataset.mood);
    });

    const svgWrap = document.getElementById('hero-mascot-svg');
    if (svgWrap) {
      svgWrap.onclick = () => {
        const active = document.querySelector('.mood-btn.active')?.dataset.mood || 'wave';
        setMood(moods[(moods.indexOf(active) + 1) % moods.length]);
      };
    }

    const miniToggle = document.getElementById('mini-lab-toggle');
    if (miniToggle) {
      miniToggle.onclick = () => {
        miniLabOn = !miniLabOn;
        global.RSApp.render();
      };
    }

    const sparkyReplies = {
      flow: '⚡ "Think of electricity like water in a loop! It leaves Battery (+), spins your motor or lights an LED, and returns to Battery (−)."',
      resistor: '💡 "An LED is tiny and delicate! A 220Ω resistor acts like a gentle speed bump so the LED glows brightly without burning out."',
      mistake: '🔥 "Don’t worry! RoboLab catches short circuits and swapped wires safely with fun sparks — and you earn bonus XP when you fix them!"',
    };
    document.querySelectorAll('[data-ask]').forEach((btn) => {
      btn.onclick = () => {
        document.querySelectorAll('[data-ask]').forEach((b) => b.classList.toggle('active', b === btn));
        const box = document.getElementById('home-sparky-reply');
        if (box) box.textContent = sparkyReplies[btn.dataset.ask] || '';
      };
    });

    const openMentor = document.getElementById('home-open-mentor');
    if (openMentor) {
      openMentor.onclick = () => global.RSApp.navigate('build', { mode: 'lesson', tab: 'mentor' });
    }

    document.querySelectorAll('[data-launch-home-lvl]').forEach((btn) => {
      btn.onclick = () => global.RSApp.openLevelPreview(Number(btn.dataset.launchHomeLvl));
    });

    document.querySelectorAll('[data-arena]').forEach((btn) => {
      btn.onclick = () => {
        arenaEnv = btn.dataset.arena;
        document.querySelectorAll('[data-arena]').forEach((b) => b.classList.toggle('active', b === btn));
        const stage = document.getElementById('home-arena-stage');
        if (stage) stage.innerHTML = arenaSVG(arenaEnv);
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
                <span class="muted" style="font-size:0.9rem;font-weight:700;">${tier.desc}</span>
              </div>
              <div class="duo-path">
                ${list.map((l, idx) => {
                  const done = st.completedLevels.includes(l.id);
                  const unlocked = global.RSState.isLevelUnlocked(l.id);
                  const qDone = st.quizPassed.includes(l.id);
                  const offsetCls = idx % 3 === 1 ? 'offset-right' : idx % 3 === 2 ? 'offset-left' : '';
                  return `
                    <div class="duo-node-wrap ${offsetCls}">
                      <button class="duo-circle ${done ? 'completed' : unlocked ? '' : 'locked'}" ${unlocked ? '' : 'disabled'} data-preview-lvl="${l.id}" aria-label="Level ${l.id + 1}: ${esc(l.title)}">
                        ${done ? '✓' : unlocked ? l.id + 1 : '🔒'}
                      </button>
                      <div class="duo-card ${done ? 'completed' : unlocked ? '' : 'locked'}">
                        <div class="space-between">
                          <span class="env-pill">${l.envIcon || '🏫'} ${esc(l.env || 'Lab')}</span>
                          <span class="badge ${done ? 'badge-green' : 'badge-amber'}">+${l.xp} XP</span>
                        </div>
                        <h3 style="font-size:1.12rem;color:var(--navy);">${esc(l.title)}</h3>
                        <p class="muted" style="font-size:0.86rem;">${esc(l.summary)}</p>
                        <div class="row mt-1">
                          <button class="btn btn-sm ${unlocked ? 'btn-primary' : 'btn-ghost'}" ${unlocked ? '' : 'disabled'} data-preview-lvl="${l.id}">
                            ${done ? '↺ Replay' : unlocked ? '▶ Play Level' : '🔒 Locked'}
                          </button>
                          <button class="btn btn-sm ${qDone ? 'btn-success' : 'btn-outline'}" ${unlocked ? '' : 'disabled'} data-quiz-lvl="${l.id}">
                            ${qDone ? '✓ Quiz' : '📝 Quiz'}
                          </button>
                        </div>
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

  global.RSViews = {
    renderHome, bindHome,
    renderDashboard, bindDashboard,
    renderRoadmap, bindRoadmap,
    renderFlashcards, bindFlashcards,
  };
})(window);
