/* ============================================================
   RoboSpark — Upgraded Full-Screen RoboLab Workspace
   - Left collapsible hardware library (drag OR click to place)
   - Crisp high-DPI vector hardware illustrations (large size)
   - Smooth drag-and-drop, terminal snapping & live preview wire
   - Wire colour selector, delete button/key, Undo / Redo, Zoom
   - Run / Stop / Reset, animated current dots, sparks & smoke
   - Right panel: Inspector (Properties), Lesson Objectives, AI Mentor
   ============================================================ */
(function (global) {
  let canvas, ctx;
  let mode = 'lesson'; // 'lesson' | 'free'
  let activeLessonId = 0;

  let parts = [];
  let wires = [];
  let undoStack = [];
  let redoStack = [];
  let wireColor = '#ef4444';

  let selected = null; // { kind: 'part'|'wire', id }
  let pendingFrom = null; // { partId, side }
  let hoverTerm = null;
  let pointerWorld = { x: 0, y: 0 };
  let dragging = null; // { part, offX, offY }

  let view = { x: 0, y: 0, zoom: 1 };
  let panning = null;

  let isRunning = false;
  let lastResult = null;
  let animPhase = 0;
  let rafId = null;
  let particles = [];
  let safetyProgress = { shorted: false, overvolted: false };
  let rightTab = 'guide'; // 'guide' | 'props' | 'mentor'
  let mentorLog = [];
  let hadErrorBeforeSuccess = false;
  let currentProjectName = 'My Custom Robot';

  function cloneBench() {
    return JSON.parse(JSON.stringify({ parts, wires }));
  }

  function pushUndo() {
    undoStack.push(cloneBench());
    if (undoStack.length > 40) undoStack.shift();
    redoStack = [];
    updateUndoUI();
  }

  function undo() {
    if (!undoStack.length) return;
    redoStack.push(cloneBench());
    const snap = undoStack.pop();
    parts = snap.parts;
    wires = snap.wires;
    selected = null;
    pendingFrom = null;
    stopSim();
    updateUndoUI();
    renderPropsPanel();
    draw();
  }

  function redo() {
    if (!redoStack.length) return;
    undoStack.push(cloneBench());
    const snap = redoStack.pop();
    parts = snap.parts;
    wires = snap.wires;
    selected = null;
    pendingFrom = null;
    stopSim();
    updateUndoUI();
    renderPropsPanel();
    draw();
  }

  function updateUndoUI() {
    const u = document.getElementById('lab-undo');
    const r = document.getElementById('lab-redo');
    if (u) u.disabled = undoStack.length === 0;
    if (r) r.disabled = redoStack.length === 0;
  }

  function getTerminals(part) {
    const spec = global.RSData.COMPONENT_MAP[part.type];
    if (!spec) return [];
    return spec.terminals.map((t) => ({
      partId: part.id,
      side: t.side,
      label: t.label,
      polarity: t.polarity || null,
      x: part.x + t.rx * spec.w,
      y: part.y + t.ry * spec.h,
    }));
  }

  function getTermPos(partId, side) {
    const p = parts.find((x) => x.id === partId);
    if (!p) return null;
    const t = getTerminals(p).find((x) => x.side === side);
    return t || null;
  }

  function renderHTML(opts = {}) {
    mode = opts.mode || 'lesson';
    if (typeof opts.lessonId === 'number') activeLessonId = opts.lessonId;
    if (opts.projectName) currentProjectName = opts.projectName;

    const compsByCat = {};
    for (const c of global.RSData.COMPONENTS) {
      if (!compsByCat[c.category]) compsByCat[c.category] = [];
      compsByCat[c.category].push(c);
    }

    const libHTML = Object.entries(compsByCat).map(([cat, list]) => `
      <div class="lib-cat">${cat}</div>
      ${list.map((c) => `
        <button class="lib-item" draggable="true" data-add-type="${c.type}" title="Click or drag onto canvas">
          <div class="lib-icon">${c.icon}</div>
          <div class="lib-meta">
            <strong>${c.name}</strong>
            <span>${c.short}</span>
          </div>
        </button>
      `).join('')}
    `).join('');

    const swatches = global.RSData.WIRE_COLORS.map((w) => `
      <button class="wire-swatch ${w.hex === wireColor ? 'active' : ''}" data-color="${w.hex}" title="${w.name}" style="background:${w.hex}"></button>
    `).join('');

    return `
      <div class="lab-shell">
        <!-- Left Hardware Library -->
        <aside class="lab-library">
          <div class="lab-lib-head">
            <span>🧰 Hardware Library</span>
            <span class="badge badge-blue">${global.RSData.COMPONENTS.length}</span>
          </div>
          <div class="lab-lib-scroll">${libHTML}</div>
        </aside>

        <!-- Center Workspace -->
        <section class="lab-center">
          <div class="lab-toolbar">
            <div class="tool-group">
              <button class="btn btn-success btn-sm" id="lab-run">▶ Run</button>
              <button class="btn btn-ghost btn-sm" id="lab-stop" style="background:#334155;color:#fff;">⏹ Stop</button>
              <button class="btn btn-danger btn-sm" id="lab-reset">↺ Reset</button>
            </div>

            <div class="tool-group">
              <button class="tool-btn" id="lab-undo" title="Undo (Ctrl+Z)">↶ Undo</button>
              <button class="tool-btn" id="lab-redo" title="Redo (Ctrl+Y)">↷ Redo</button>
              <button class="tool-btn" id="lab-delete" title="Delete selected part or wire">🗑 Delete</button>
            </div>

            <div class="tool-group" title="Wire colour">
              <span style="font-size:0.7rem;color:#94a9cb;padding:0 4px;font-weight:800;">Wire</span>
              ${swatches}
            </div>

            <div class="tool-group">
              <button class="tool-btn" id="lab-zoom-out" title="Zoom out">−</button>
              <span id="lab-zoom-label" style="font-size:0.75rem;min-width:38px;text-align:center;color:#e2e8f0;font-weight:700;">100%</span>
              <button class="tool-btn" id="lab-zoom-in" title="Zoom in">+</button>
              <button class="tool-btn" id="lab-zoom-fit" title="Fit workspace">Fit</button>
            </div>

            <div class="tool-group" style="margin-left:auto;">
              <button class="tool-btn" id="lab-preset-rover" title="Load working Autonomous Rover">⚡ Rover Preset</button>
              <button class="tool-btn" id="lab-save-proj" title="Save project">💾 Save</button>
              <button class="btn btn-spark btn-sm" id="lab-send-sim">🤖 Test in Arena</button>
            </div>
          </div>

          <div class="lab-canvas-wrap" id="lab-canvas-wrap">
            <canvas id="lab-canvas"></canvas>
            <div class="lab-hint-strip">
              <div class="lab-ctx-banner" id="lab-ctx-banner"></div>
            </div>
          </div>

          <div class="lab-status-bar info" id="lab-status-bar">
            <span id="lab-status-text">Add parts from the left, click terminal dots to wire, then press Run!</span>
            <div class="row" id="lab-status-actions"></div>
          </div>
        </section>

        <!-- Right Inspector / Guide / AI Mentor -->
        <aside class="lab-right">
          <div class="right-tabs">
            <button class="right-tab ${rightTab === 'guide' ? 'active' : ''}" data-rtab="guide">${mode === 'lesson' ? '🎯 Guide' : '💾 Build'}</button>
            <button class="right-tab ${rightTab === 'props' ? 'active' : ''}" data-rtab="props">⚙️ Props</button>
            <button class="right-tab ${rightTab === 'mentor' ? 'active' : ''}" data-rtab="mentor">🤖 Mentor</button>
          </div>
          <div class="right-body" id="lab-right-body"></div>
        </aside>
      </div>
    `;
  }

  function mount(opts = {}) {
    canvas = document.getElementById('lab-canvas');
    if (!canvas) return;
    ctx = canvas.getContext('2d');

    if (opts.loadPreset) {
      loadData(opts.loadPreset);
    } else if (mode === 'lesson') {
      const lesson = global.RSData.LEVELS[activeLessonId];
      loadLesson(lesson);
    } else if (parts.length === 0) {
      loadData(global.RSData.CIRCUIT_PRESETS.simple_motor);
    }

    if (mentorLog.length === 0) {
      mentorLog.push({
        role: 'bot',
        text: "Hi! I'm **Sparky AI** 🤖. Build your circuit, press **Run**, and ask me for a step-by-step hint anytime!",
      });
    }

    resizeCanvas();
    bindEvents();
    fitView();
    updateBanner();
    updateUndoUI();
    renderRightPanel();
    draw();
  }

  function loadLesson(lesson) {
    parts = JSON.parse(JSON.stringify(lesson.starter || []));
    wires = [];
    undoStack = [];
    redoStack = [];
    selected = null;
    pendingFrom = null;
    isRunning = false;
    lastResult = null;
    particles = [];
    safetyProgress = { shorted: false, overvolted: false };
    hadErrorBeforeSuccess = false;
  }

  function loadData(data) {
    parts = JSON.parse(JSON.stringify(data.parts || []));
    wires = JSON.parse(JSON.stringify(data.wires || []));
    undoStack = [];
    redoStack = [];
    selected = null;
    pendingFrom = null;
    isRunning = false;
    lastResult = null;
    particles = [];
  }

  function addComponent(type, worldX, worldY) {
    const spec = global.RSData.COMPONENT_MAP[type];
    if (!spec) return;
    pushUndo();
    const rect = canvas.getBoundingClientRect();
    const cx = worldX !== undefined ? worldX - spec.w / 2 : (rect.width / 2 - view.x) / view.zoom - spec.w / 2 + (parts.length % 5) * 24;
    const cy = worldY !== undefined ? worldY - spec.h / 2 : (rect.height / 2 - view.y) / view.zoom - spec.h / 2 + (parts.length % 4) * 20;
    const part = {
      id: `${type}_${Date.now()}_${Math.floor(Math.random() * 999)}`,
      type,
      x: Math.round(cx),
      y: Math.round(cy),
      ...JSON.parse(JSON.stringify(spec.defaults || {})),
    };
    parts.push(part);
    selected = { kind: 'part', id: part.id };
    rightTab = 'props';
    renderRightPanel();
    draw();
  }

  function deleteSelected() {
    if (!selected) {
      global.RSApp.toast('Select a component or wire first, then click Delete.');
      return;
    }
    pushUndo();
    if (selected.kind === 'part') {
      parts = parts.filter((p) => p.id !== selected.id);
      wires = wires.filter((w) => w.from.partId !== selected.id && w.to.partId !== selected.id);
    } else if (selected.kind === 'wire') {
      wires = wires.filter((w) => w.id !== selected.id);
    }
    selected = null;
    pendingFrom = null;
    stopSim();
    renderPropsPanel();
    draw();
  }

  function resizeCanvas() {
    if (!canvas) return;
    const wrap = document.getElementById('lab-canvas-wrap');
    if (!wrap) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = wrap.clientWidth;
    const h = wrap.clientHeight;
    canvas.width = Math.max(1, w * dpr);
    canvas.height = Math.max(1, h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function fitView() {
    if (!canvas || parts.length === 0) {
      view = { x: 40, y: 40, zoom: 1 };
      updateZoomLabel();
      return;
    }
    const wrap = document.getElementById('lab-canvas-wrap');
    const vw = wrap.clientWidth;
    const vh = wrap.clientHeight;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const p of parts) {
      const s = global.RSData.COMPONENT_MAP[p.type];
      minX = Math.min(minX, p.x);
      minY = Math.min(minY, p.y);
      maxX = Math.max(maxX, p.x + s.w);
      maxY = Math.max(maxY, p.y + s.h);
    }
    const bw = Math.max(220, maxX - minX + 160);
    const bh = Math.max(180, maxY - minY + 180);
    const z = Math.max(0.55, Math.min(1.25, Math.min(vw / bw, vh / bh)));
    view.zoom = z;
    view.x = (vw - (maxX + minX) * z) / 2;
    view.y = (vh - (maxY + minY) * z) / 2 + 18;
    updateZoomLabel();
  }

  function updateZoomLabel() {
    const el = document.getElementById('lab-zoom-label');
    if (el) el.textContent = `${Math.round(view.zoom * 100)}%`;
  }

  function screenToWorld(clientX, clientY) {
    const r = canvas.getBoundingClientRect();
    return {
      x: (clientX - r.left - view.x) / view.zoom,
      y: (clientY - r.top - view.y) / view.zoom,
    };
  }

  function terminalAt(wx, wy) {
    const hitR = 14 / view.zoom + 4;
    for (const p of parts) {
      for (const t of getTerminals(p)) {
        const dx = wx - t.x;
        const dy = wy - t.y;
        if (dx * dx + dy * dy <= hitR * hitR) return t;
      }
    }
    return null;
  }

  function partAt(wx, wy) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      const s = global.RSData.COMPONENT_MAP[p.type];
      if (wx >= p.x && wx <= p.x + s.w && wy >= p.y && wy <= p.y + s.h) return p;
    }
    return null;
  }

  function wireAt(wx, wy) {
    for (let i = wires.length - 1; i >= 0; i--) {
      const w = wires[i];
      const a = getTermPos(w.from.partId, w.from.side);
      const b = getTermPos(w.to.partId, w.to.side);
      if (!a || !b) continue;
      // Sample cubic bezier curve
      const mx = (a.x + b.x) / 2;
      for (let t = 0; t <= 1; t += 0.05) {
        const mt = 1 - t;
        const px = mt * mt * mt * a.x + 3 * mt * mt * t * mx + 3 * mt * t * t * mx + t * t * t * b.x;
        const py = mt * mt * mt * a.y + 3 * mt * mt * t * a.y + 3 * mt * t * t * b.y + t * t * t * b.y;
        if (Math.hypot(wx - px, wy - py) < 10) return w;
      }
    }
    return null;
  }

  function updateBanner() {
    const el = document.getElementById('lab-ctx-banner');
    if (!el) return;
    if (mode === 'lesson') {
      const lesson = global.RSData.LEVELS[activeLessonId];
      el.innerHTML = `<b>Level ${lesson.id + 1}: ${lesson.title}</b> — ${lesson.summary} <span style="color:#93c5fd;">(Tip: Click terminal dot → terminal dot to wire · Click switch to toggle)</span>`;
    } else {
      el.innerHTML = `<b>🏗️ Free Build Mode</b> — Build any circuit, save & share it, or click <b>Test in Arena</b>!`;
    }
  }

  function setStatus(status, text, actionsHTML = '') {
    const bar = document.getElementById('lab-status-bar');
    const txt = document.getElementById('lab-status-text');
    const act = document.getElementById('lab-status-actions');
    if (!bar || !txt || !act) return;
    bar.className = `lab-status-bar ${status}`;
    txt.textContent = text;
    act.innerHTML = actionsHTML;
  }

  function runCircuit() {
    stopAnim();
    const lesson = mode === 'lesson' ? global.RSData.LEVELS[activeLessonId] : null;
    const res = global.RSCircuit.evaluateCircuit(parts, wires, {
      goalKey: lesson ? lesson.goalKey : null,
      safetyProgress,
    });
    lastResult = res;
    isRunning = true;

    // Persist validated robot state for the Simulation Arena!
    global.RSState.get().lastValidatedRobotState = res.robotState;
    global.RSState.save();

    // Track Safety Lab steps
    if (lesson && lesson.goalKey === 'safety_trio') {
      if (res.flags && res.flags.isShort) {
        safetyProgress.shorted = true;
        setStatus('error', '💥 Step 1 done (Short circuit)! Now click Battery → set to 12V and wire to motor for Step 2!');
      } else if (res.flags && res.flags.isOvervolt) {
        safetyProgress.overvolted = true;
        setStatus('error', '🔥 Step 2 done (12V burned motor)! Now switch Battery back to 6V and wire safely for Step 3!');
      }
    }

    // Spawn spark/smoke effects
    for (const eff of res.effects) {
      if (eff.type === 'spark' || eff.type === 'smoke') {
        const p = parts.find((x) => x.id === eff.partId);
        if (p) spawnParticles(eff.type, p);
      }
    }

    if (res.status === 'error') {
      hadErrorBeforeSuccess = true;
      if (!(lesson && lesson.goalKey === 'safety_trio' && (res.flags.isShort || res.flags.isOvervolt))) {
        setStatus(
          'error',
          `⚠️ ${res.message}`,
          `<button class="btn btn-sm btn-outline" style="color:#fff;border-color:#fda4af;background:transparent;" id="btn-ask-err">🤖 Ask Sparky</button>`
        );
        const btn = document.getElementById('btn-ask-err');
        if (btn) btn.onclick = () => {
          rightTab = 'mentor';
          renderRightPanel();
          sendMentorMsg('Explain my error and how to fix it!');
        };
      }
      renderRightPanel();
    } else {
      if (hadErrorBeforeSuccess) {
        global.RSState.recordErrorFixed();
        hadErrorBeforeSuccess = false;
      }

      let actionHTML = '';
      if (lesson && res.lessonComplete) {
        global.RSState.completeLevel(lesson.id);
        actionHTML += `<button class="btn btn-spark btn-sm" id="btn-lab-quiz">📝 Take Quiz (+40 XP)</button>`;
        if (lesson.id + 1 < global.RSData.LEVELS.length) {
          actionHTML += `<button class="btn btn-primary btn-sm" id="btn-lab-next">➡ Next Level</button>`;
        }
      } else if (res.robotState.powered) {
        actionHTML += `<button class="btn btn-spark btn-sm" id="btn-lab-arena">🤖 Drive in Arena</button>`;
      }

      setStatus(res.status, res.status === 'ok' ? `✅ ${res.message}` : `⚠️ ${res.message}`, actionHTML);

      const qBtn = document.getElementById('btn-lab-quiz');
      if (qBtn) qBtn.onclick = () => global.RSApp.openQuizModal(lesson.id);
      const nBtn = document.getElementById('btn-lab-next');
      if (nBtn) nBtn.onclick = () => {
        activeLessonId = lesson.id + 1;
        loadLesson(global.RSData.LEVELS[activeLessonId]);
        fitView();
        updateBanner();
        renderRightPanel();
        setStatus('info', `Welcome to Level ${activeLessonId + 1}! Wire your circuit and press Run.`);
        draw();
      };
      const aBtn = document.getElementById('btn-lab-arena');
      if (aBtn) aBtn.onclick = () => global.RSApp.navigate('simulate');
    }

    startAnimLoop();
    draw();
  }

  function stopSim() {
    isRunning = false;
    lastResult = null;
    particles = [];
    stopAnim();
    setStatus('info', 'Simulation stopped. Edit wires or properties and press Run again.');
    draw();
  }

  function resetBench() {
    pushUndo();
    stopSim();
    if (mode === 'lesson') {
      loadLesson(global.RSData.LEVELS[activeLessonId]);
    } else {
      parts = [];
      wires = [];
    }
    fitView();
    setStatus('info', 'Workspace reset! Ready for a fresh build.');
    renderRightPanel();
    draw();
  }

  function spawnParticles(type, part) {
    const spec = global.RSData.COMPONENT_MAP[part.type];
    const ox = part.x + spec.w / 2;
    const oy = part.y + spec.h / 2;
    for (let i = 0; i < 36; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 1.2 + Math.random() * 3.8;
      particles.push({
        x: ox, y: oy,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - (type === 'smoke' ? 1.5 : 0.4),
        r: type === 'smoke' ? 5 + Math.random() * 7 : 2.5 + Math.random() * 3.5,
        alpha: 1,
        type,
        color: type === 'spark'
          ? (Math.random() > 0.4 ? '#fbbf24' : '#fb7185')
          : `rgb(${130 + Math.floor(Math.random() * 70)},${130 + Math.floor(Math.random() * 70)},${140 + Math.floor(Math.random() * 60)})`,
      });
    }
  }

  function startAnimLoop() {
    stopAnim();
    const tick = () => {
      animPhase += 0.06;
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.type === 'spark') p.vy += 0.14;
        else { p.vy -= 0.04; p.r += 0.08; }
        p.alpha -= 0.018;
      }
      particles = particles.filter((p) => p.alpha > 0);
      draw();
      if (isRunning || particles.length > 0) rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  }

  function stopAnim() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
  }

  /* ---------------- High-DPI Vector Hardware Drawing ---------------- */
  function draw() {
    if (!ctx || !canvas) return;
    const wrap = document.getElementById('lab-canvas-wrap');
    const vw = wrap.clientWidth;
    const vh = wrap.clientHeight;

    ctx.clearRect(0, 0, vw, vh);
    ctx.fillStyle = '#111b2e';
    ctx.fillRect(0, 0, vw, vh);

    ctx.save();
    ctx.translate(view.x, view.y);
    ctx.scale(view.zoom, view.zoom);

    // Subtle blueprint dot grid
    const step = 28;
    const sx = Math.floor(-view.x / view.zoom / step) * step - step;
    const sy = Math.floor(-view.y / view.zoom / step) * step - step;
    const ex = sx + vw / view.zoom + step * 3;
    const ey = sy + vh / view.zoom + step * 3;
    ctx.fillStyle = '#243554';
    for (let x = sx; x < ex; x += step) {
      for (let y = sy; y < ey; y += step) {
        ctx.fillRect(x - 1, y - 1, 2, 2);
      }
    }

    const hlParts = new Set(lastResult ? lastResult.highlights.partIds : []);
    const hlWires = new Set(lastResult ? lastResult.highlights.wireIds : []);
    const liveWires = new Set(lastResult ? lastResult.liveWireIds : []);

    // Draw wires
    for (const w of wires) {
      const a = getTermPos(w.from.partId, w.from.side);
      const b = getTermPos(w.to.partId, w.to.side);
      if (!a || !b) continue;
      const mx = (a.x + b.x) / 2;
      const isSel = selected && selected.kind === 'wire' && selected.id === w.id;
      const isErr = hlWires.has(w.id);
      const isLive = isRunning && liveWires.has(w.id);

      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.bezierCurveTo(mx, a.y, mx, b.y, b.x, b.y);
      ctx.lineCap = 'round';
      if (isErr) {
        ctx.strokeStyle = '#fb7185';
        ctx.lineWidth = 7;
        ctx.setLineDash([8, 6]);
      } else if (isSel) {
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 7;
        ctx.setLineDash([]);
      } else {
        ctx.strokeStyle = w.color || '#3b82f6';
        ctx.lineWidth = 4.5;
        ctx.setLineDash([]);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Animated current dots on powered wires!
      if (isLive && !isErr) {
        for (let k = 0; k < 3; k++) {
          const t = ((animPhase * 0.45 + k / 3) % 1 + 1) % 1;
          const mt = 1 - t;
          const px = mt * mt * mt * a.x + 3 * mt * mt * t * mx + 3 * mt * t * t * mx + t * t * t * b.x;
          const py = mt * mt * mt * a.y + 3 * mt * mt * t * a.y + 3 * mt * t * t * b.y + t * t * t * b.y;
          ctx.beginPath();
          ctx.arc(px, py, 3.6, 0, Math.PI * 2);
          ctx.fillStyle = '#fef08a';
          ctx.fill();
        }
      }
    }

    // Live pending preview wire
    if (pendingFrom) {
      const a = getTermPos(pendingFrom.partId, pendingFrom.side);
      if (a) {
        const mx = (a.x + pointerWorld.x) / 2;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.bezierCurveTo(mx, a.y, mx, pointerWorld.y, pointerWorld.x, pointerWorld.y);
        ctx.strokeStyle = wireColor;
        ctx.lineWidth = 3.5;
        ctx.setLineDash([6, 6]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    // Draw components
    for (const p of parts) {
      drawComponent(p, hlParts.has(p.id), selected && selected.kind === 'part' && selected.id === p.id);
    }

    // Particles (sparks / smoke)
    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  function rrect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawComponent(part, isErr, isSel) {
    const spec = global.RSData.COMPONENT_MAP[part.type];
    const st = (lastResult && lastResult.componentStates[part.id]) || {};
    const { x, y } = part;
    const { w, h } = spec;

    ctx.save();

    // Error / Selection outer ring
    if (isErr || isSel || st.lit) {
      rrect(x - 5, y - 5, w + 10, h + 10, 16);
      ctx.strokeStyle = isErr ? '#fb7185' : isSel ? '#fbbf24' : part.color || '#4ade80';
      ctx.lineWidth = isErr ? 3.5 : 2.5;
      if (isErr) ctx.setLineDash([7, 5]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Body shadow + card
    ctx.shadowColor = st.burned ? 'rgba(225,29,72,0.45)' : 'rgba(0,0,0,0.4)';
    ctx.shadowBlur = 14;
    rrect(x, y, w, h, 12);
    ctx.fillStyle = st.burned ? '#3b1521' : '#1b2b47';
    ctx.strokeStyle = st.burned ? '#fb7185' : '#3a527c';
    ctx.lineWidth = 2;
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Specific crisp vector illustrations
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (part.type === 'battery') {
      rrect(x + 12, y + 14, 34, h - 28, 6);
      ctx.fillStyle = '#ef4444'; ctx.fill();
      rrect(x + 48, y + 14, w - 62, h - 28, 6);
      ctx.fillStyle = '#334155'; ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = '800 18px sans-serif';
      ctx.fillText('+', x + 29, y + h / 2);
      ctx.fillStyle = part.volts > 9 ? '#fbbf24' : '#93c5fd';
      ctx.font = '800 17px sans-serif';
      ctx.fillText(`${part.volts || 6}V`, x + 48 + (w - 62) / 2, y + h / 2);
      ctx.fillStyle = '#cbd5e1'; ctx.font = '700 10px sans-serif';
      ctx.fillText('BATTERY PACK', x + w / 2, y + h - 7);
    } else if (part.type === 'switch') {
      ctx.strokeStyle = '#60a5fa'; ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x + 12, y + h / 2 + 2); ctx.lineTo(x + 36, y + h / 2 + 2);
      ctx.moveTo(x + w - 36, y + h / 2 + 2); ctx.lineTo(x + w - 12, y + h / 2 + 2);
      ctx.stroke();
      ctx.strokeStyle = part.closed ? '#4ade80' : '#fbbf24'; ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(x + 36, y + h / 2 + 2);
      ctx.lineTo(x + w - 36, part.closed ? y + h / 2 + 2 : y + 14);
      ctx.stroke();
      ctx.fillStyle = part.closed ? '#4ade80' : '#fda4af';
      ctx.font = '800 10px sans-serif';
      ctx.fillText(part.closed ? 'CLOSED (ON)' : 'OPEN — CLICK', x + w / 2, y + h - 10);
    } else if (part.type === 'motor') {
      const cx = x + w / 2, cy = y + h / 2 - 4;
      ctx.beginPath(); ctx.arc(cx, cy, 22, 0, Math.PI * 2);
      ctx.fillStyle = '#0f172a'; ctx.fill();
      ctx.strokeStyle = st.burned ? '#fb7185' : st.powered ? '#4ade80' : '#94a3b8';
      ctx.lineWidth = 3; ctx.stroke();
      // Rotating blades
      ctx.save();
      ctx.translate(cx, cy);
      if (isRunning && st.powered && !st.burned) {
        ctx.rotate((st.reversed ? -1 : 1) * animPhase * 3.8);
      }
      ctx.fillStyle = st.burned ? '#9ca3af' : '#fbbf24';
      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 2);
        ctx.fillRect(-3.5, -17, 7, 13);
      }
      ctx.restore();
      ctx.fillStyle = st.powered ? '#4ade80' : '#e2e8f0';
      ctx.font = '800 10px sans-serif';
      ctx.fillText(st.burned ? 'BURNED!' : st.spin === 'reverse' ? 'REV ⟲' : st.spin === 'forward' ? 'FWD ⟳' : '6V MOTOR', x + w / 2, y + h - 8);
    } else if (part.type === 'led') {
      const cx = x + w / 2, cy = y + h / 2 - 6;
      const col = part.color || '#ef4444';
      if (st.lit) {
        const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 38);
        grad.addColorStop(0, col);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(cx, cy, 38, 0, Math.PI * 2); ctx.fill();
      }
      ctx.beginPath(); ctx.arc(cx, cy, 17, Math.PI, 0, false);
      ctx.lineTo(cx + 17, cy + 12); ctx.lineTo(cx - 17, cy + 12); ctx.closePath();
      ctx.fillStyle = st.burned ? '#334155' : st.lit ? col : col + '88';
      ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = '#e2e8f0'; ctx.font = '800 10px sans-serif';
      ctx.fillText(st.burned ? 'BURNED!' : st.lit ? 'LED ON!' : 'LED', x + w / 2, y + h - 9);
    } else if (part.type === 'resistor') {
      ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(x + 6, y + h / 2); ctx.lineTo(x + w - 6, y + h / 2); ctx.stroke();
      rrect(x + 22, y + 14, w - 44, h - 28, 10);
      ctx.fillStyle = '#fde68a'; ctx.fill();
      ctx.strokeStyle = '#d97706'; ctx.lineWidth = 2; ctx.stroke();
      const bands = ['#dc2626', '#dc2626', '#78350f', '#eab308'];
      bands.forEach((b, i) => {
        ctx.fillStyle = b;
        ctx.fillRect(x + 34 + i * 14, y + 15, 7, h - 30);
      });
      ctx.fillStyle = '#fde68a'; ctx.font = '800 10px sans-serif';
      ctx.fillText(`${part.ohms || 220} Ω`, x + w / 2, y + h - 6);
    } else if (part.type === 'breadboard') {
      rrect(x + 8, y + 8, w - 16, h - 16, 6);
      ctx.fillStyle = '#f1f5f9'; ctx.fill();
      ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x + 14, y + 20); ctx.lineTo(x + w - 14, y + 20); ctx.stroke();
      ctx.strokeStyle = '#3b82f6'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x + 14, y + h - 20); ctx.lineTo(x + w - 14, y + h - 20); ctx.stroke();
      ctx.fillStyle = '#334155';
      for (let rx = 24; rx < w - 20; rx += 16) {
        ctx.beginPath(); ctx.arc(x + rx, y + 36, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(x + rx, y + 54, 2.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#475569'; ctx.font = '800 9px sans-serif';
      ctx.fillText('BREADBOARD', x + w / 2, y + h / 2 - 1);
    } else if (part.type === 'buzzer') {
      ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2 - 4, 22, 0, Math.PI * 2);
      ctx.fillStyle = '#0f172a'; ctx.fill();
      ctx.strokeStyle = st.beeping ? '#38bdf8' : '#64748b'; ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2 - 4, 7, 0, Math.PI * 2);
      ctx.fillStyle = '#fbbf24'; ctx.fill();
      if (st.beeping) {
        const pulse = 26 + (Math.sin(animPhase * 8) * 5 + 5);
        ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2 - 4, pulse, -0.7, 0.7);
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.5; ctx.stroke();
      }
      ctx.fillStyle = st.beeping ? '#38bdf8' : '#e2e8f0'; ctx.font = '800 10px sans-serif';
      ctx.fillText(st.beeping ? 'BEEP! BEEP!' : 'BUZZER 6V', x + w / 2, y + h - 8);
    } else if (part.type === 'motor_driver') {
      rrect(x + 8, y + 8, w - 16, h - 16, 8);
      ctx.fillStyle = '#b91c1c'; ctx.fill();
      rrect(x + w / 2 - 22, y + 22, 44, 38, 5);
      ctx.fillStyle = '#0f172a'; ctx.fill();
      ctx.fillStyle = st.powered ? '#4ade80' : '#f8fafc'; ctx.font = '800 11px sans-serif';
      ctx.fillText('L298N', x + w / 2, y + 41);
      ctx.fillStyle = '#fecaca'; ctx.font = '700 9px sans-serif';
      ctx.fillText(st.powered ? 'DRIVER LIVE' : 'MOTOR DRIVER', x + w / 2, y + h - 13);
    } else if (part.type === 'ultrasonic') {
      rrect(x + 10, y + 10, w - 20, h - 24, 8);
      ctx.fillStyle = '#1d4ed8'; ctx.fill();
      [x + 44, x + w - 44].forEach((ex) => {
        ctx.beginPath(); ctx.arc(ex, y + 32, 16, 0, Math.PI * 2);
        ctx.fillStyle = '#e2e8f0'; ctx.fill();
        ctx.beginPath(); ctx.arc(ex, y + 32, 10, 0, Math.PI * 2);
        ctx.fillStyle = st.active ? '#22d3ee' : '#0f172a'; ctx.fill();
      });
      ctx.fillStyle = '#bfdbfe'; ctx.font = '800 9px sans-serif';
      ctx.fillText(st.active ? `RANGE: ${part.distanceCm ?? 42} cm` : 'ULTRASONIC', x + w / 2, y + h - 8);
    } else if (part.type === 'ir_sensor') {
      rrect(x + 10, y + 10, w - 20, h - 24, 8);
      ctx.fillStyle = '#0f766e'; ctx.fill();
      ctx.beginPath(); ctx.arc(x + w / 2 - 14, y + 30, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#f8fafc'; ctx.fill();
      ctx.beginPath(); ctx.arc(x + w / 2 + 14, y + 30, 8, 0, Math.PI * 2);
      ctx.fillStyle = part.detected ? '#fbbf24' : '#0f172a'; ctx.fill();
      ctx.fillStyle = '#99f6e4'; ctx.font = '800 9px sans-serif';
      ctx.fillText(st.active ? (part.detected ? 'DETECTED!' : 'IR READY') : 'IR SENSOR', x + w / 2, y + h - 8);
    } else if (part.type === 'servo') {
      rrect(x + 14, y + 18, w - 28, h - 32, 8);
      ctx.fillStyle = '#2563eb'; ctx.fill();
      const cx = x + w / 2 + 8, cy = y + h / 2;
      ctx.save(); ctx.translate(cx, cy);
      ctx.rotate(((part.angle ?? 90) - 90) * Math.PI / 180);
      ctx.fillStyle = '#f8fafc';
      rrect(-5, -24, 10, 28, 4); ctx.fill();
      ctx.restore();
      ctx.beginPath(); ctx.arc(cx, cy, 8, 0, Math.PI * 2); ctx.fillStyle = '#fbbf24'; ctx.fill();
      ctx.fillStyle = '#dbeafe'; ctx.font = '800 9px sans-serif';
      ctx.fillText(`SERVO ${part.angle ?? 90}°`, x + w / 2, y + h - 7);
    } else if (part.type === 'mcu') {
      rrect(x + 8, y + 8, w - 16, h - 16, 10);
      ctx.fillStyle = '#0d9488'; ctx.fill();
      rrect(x + w / 2 - 34, y + 32, 68, 30, 5);
      ctx.fillStyle = '#0f172a'; ctx.fill();
      ctx.fillStyle = st.active ? '#4ade80' : '#5eead4'; ctx.font = '800 11px sans-serif';
      ctx.fillText('SPARKUNO', x + w / 2, y + 48);
      // Status LED
      ctx.beginPath(); ctx.arc(x + w - 22, y + 20, 5, 0, Math.PI * 2);
      ctx.fillStyle = st.active ? '#4ade80' : '#334155'; ctx.fill();
      ctx.fillStyle = '#ccfbf1'; ctx.font = '700 9px sans-serif';
      ctx.fillText(st.active ? 'BRAIN ONLINE' : 'MICROCONTROLLER', x + w / 2, y + h - 14);
    }

    // Draw interactive terminals
    for (const t of getTerminals(part)) {
      const isPending = pendingFrom && pendingFrom.partId === t.partId && pendingFrom.side === t.side;
      const isHover = hoverTerm && hoverTerm.partId === t.partId && hoverTerm.side === t.side;
      ctx.beginPath();
      ctx.arc(t.x, t.y, isPending || isHover ? 9 : 7, 0, Math.PI * 2);
      ctx.fillStyle = isPending ? '#fbbf24' : t.polarity === '+' ? '#ef4444' : t.polarity === '-' ? '#60a5fa' : '#38bdf8';
      ctx.fill();
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2.2; ctx.stroke();

      // Label
      ctx.font = '800 9.5px sans-serif';
      ctx.fillStyle = '#e2e8f0';
      ctx.textAlign = t.x <= x + 4 ? 'right' : t.x >= x + w - 4 ? 'left' : 'center';
      ctx.textBaseline = t.y >= y + h - 4 ? 'top' : t.y <= y + 4 ? 'bottom' : 'middle';
      const lx = t.x <= x + 4 ? t.x - 10 : t.x >= x + w - 4 ? t.x + 10 : t.x;
      const ly = t.y >= y + h - 4 ? t.y + 9 : t.y <= y + 4 ? t.y - 9 : t.y;
      ctx.fillText(t.label, lx, ly);
    }

    ctx.restore();
  }

  /* ---------------- Right Panel ---------------- */
  function renderRightPanel() {
    const body = document.getElementById('lab-right-body');
    if (!body) return;

    document.querySelectorAll('[data-rtab]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.rtab === rightTab);
    });

    if (rightTab === 'guide') {
      if (mode === 'lesson') {
        const lesson = global.RSData.LEVELS[activeLessonId];
        const done = global.RSState.get().completedLevels.includes(lesson.id);
        body.innerHTML = `
          <div class="prop-card">
            <div class="space-between mb-2">
              <span class="badge ${done ? 'badge-green' : 'badge-amber'}">${lesson.tier}</span>
              <span style="font-size:0.78rem;color:#fbbf24;font-weight:800;">+${lesson.xp} XP</span>
            </div>
            <h3 style="font-size:1.05rem;color:#fff;">Level ${lesson.id + 1}: ${lesson.title}</h3>
            <p style="font-size:0.8rem;color:#cbd5e1;margin-top:4px;">${lesson.summary}</p>
          </div>
          <div class="prop-card">
            <strong style="font-size:0.82rem;color:#93c5fd;">🎯 Objectives</strong>
            <ul style="margin:8px 0 0 18px;font-size:0.8rem;color:#e2e8f0;line-height:1.55;">
              ${lesson.objectives.map((o) => `<li>${o}</li>`).join('')}
            </ul>
          </div>
          <div class="prop-card">
            <strong style="font-size:0.82rem;color:#fbbf24;">🧭 Quick Controls</strong>
            <p style="font-size:0.77rem;color:#cbd5e1;margin-top:6px;">
              • <b>Drag</b> a part to move it.<br>
              • <b>Click</b> a terminal dot → another dot to draw a wire.<br>
              • <b>Click</b> a Switch body to open/close it.<br>
              • <b>Click</b> a wire or part + Delete to remove.<br>
              • <b>Scroll</b> to zoom, drag empty space to pan!
            </p>
          </div>
          <button class="btn btn-primary btn-sm" id="btn-guide-hint">💡 Ask Sparky for a Hint</button>
          <button class="btn btn-outline btn-sm" style="color:#fff;border-color:#3b82f6;background:transparent;" id="btn-guide-quiz">📝 Level Quiz (+40 XP)</button>
        `;
        document.getElementById('btn-guide-hint').onclick = () => {
          rightTab = 'mentor';
          renderRightPanel();
          sendMentorMsg('Give me a hint!');
        };
        document.getElementById('btn-guide-quiz').onclick = () => global.RSApp.openQuizModal(lesson.id);
      } else {
        body.innerHTML = `
          <div class="prop-card">
            <h3 style="font-size:1rem;color:#fff;">🏗️ Free Build Project</h3>
            <label class="mt-2">Project Name</label>
            <input type="text" id="free-proj-name" value="${currentProjectName.replace(/"/g, '&quot;')}" />
            <div class="row mt-2">
              <button class="btn btn-primary btn-sm" id="fb-save">💾 Save Project</button>
              <button class="btn btn-spark btn-sm" id="fb-share">🔗 Share Link</button>
            </div>
          </div>
          <div class="prop-card">
            <strong style="font-size:0.82rem;color:#93c5fd;">Starter Templates</strong>
            <div style="display:flex;flex-direction:column;gap:6px;margin-top:8px;">
              <button class="tool-btn" style="background:#0d1627;justify-content:flex-start;" data-preset="simple_motor">⚙️ 6V Motor + Switch</button>
              <button class="tool-btn" style="background:#0d1627;justify-content:flex-start;" data-preset="led_safe">💡 Protected LED Headlight</button>
              <button class="tool-btn" style="background:#0d1627;justify-content:flex-start;" data-preset="autonomous_rover">🤖 Autonomous Rover</button>
            </div>
          </div>
        `;
        document.getElementById('fb-save').onclick = saveCurrentProject;
        document.getElementById('fb-share').onclick = shareCurrentProject;
        body.querySelectorAll('[data-preset]').forEach((b) => {
          b.onclick = () => {
            pushUndo();
            loadData(global.RSData.CIRCUIT_PRESETS[b.dataset.preset]);
            fitView();
            draw();
          };
        });
      }
      return;
    }

    if (rightTab === 'props') {
      renderPropsPanel();
      return;
    }

    // Mentor tab
    body.innerHTML = `
      <div class="mentor-messages" id="mentor-messages">
        ${mentorLog.map((m) => `<div class="chat-msg ${m.role}">${formatSimpleMD(m.text)}</div>`).join('')}
      </div>
      <div class="mentor-quick">
        <button class="quick-chip" data-mq="Give me a hint">Hint</button>
        <button class="quick-chip" data-mq="Explain my error">Explain Error</button>
        <button class="quick-chip" data-mq="Suggest a component">Suggest Part</button>
        <button class="quick-chip" data-mq="Why do we need a resistor?">Resistor?</button>
      </div>
      <div class="mentor-input-row">
        <input type="text" id="mentor-input" placeholder="Ask Sparky anything..." />
        <button class="btn btn-spark btn-sm" id="mentor-send">Send</button>
      </div>
      <details style="font-size:0.72rem;color:#94a9cb;">
        <summary style="cursor:pointer;">Optional live Gemini API key</summary>
        <input type="password" id="mentor-key" placeholder="Uses offline Sparky AI by default" value="${global.RSState.get().aiApiKey || ''}" style="width:100%;margin-top:6px;background:#0d1627;color:#fff;border:1px solid #2a3c5f;border-radius:6px;padding:6px;font-size:0.74rem;" />
      </details>
    `;
    const msgEl = document.getElementById('mentor-messages');
    msgEl.scrollTop = msgEl.scrollHeight;
    document.getElementById('mentor-send').onclick = () => {
      const inp = document.getElementById('mentor-input');
      if (inp.value.trim()) sendMentorMsg(inp.value.trim());
    };
    document.getElementById('mentor-input').onkeydown = (e) => {
      if (e.key === 'Enter' && e.target.value.trim()) sendMentorMsg(e.target.value.trim());
    };
    body.querySelectorAll('[data-mq]').forEach((b) => {
      b.onclick = () => sendMentorMsg(b.dataset.mq);
    });
    document.getElementById('mentor-key').onchange = (e) => {
      global.RSState.get().aiApiKey = e.target.value.trim();
    };
  }

  function formatSimpleMD(s) {
    return String(s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/\n/g, '<br>');
  }

  async function sendMentorMsg(text) {
    mentorLog.push({ role: 'user', text });
    if (rightTab !== 'mentor') rightTab = 'mentor';
    renderRightPanel();

    const reply = await global.RSMentor.ask(text, {
      lesson: mode === 'lesson' ? global.RSData.LEVELS[activeLessonId] : null,
      parts,
      wires,
      lastResult,
    });
    mentorLog.push({ role: 'bot', text: reply });
    renderRightPanel();
  }

  function renderPropsPanel() {
    if (rightTab !== 'props') return;
    const body = document.getElementById('lab-right-body');
    if (!body) return;

    if (!selected) {
      body.innerHTML = `<div class="prop-card"><p style="font-size:0.84rem;color:#cbd5e1;">Click any component or wire on the canvas to inspect its voltage, color, resistance, or sensor values!</p></div>`;
      return;
    }

    if (selected.kind === 'wire') {
      const w = wires.find((x) => x.id === selected.id);
      if (!w) return;
      body.innerHTML = `
        <div class="prop-card">
          <h3 style="color:#fff;font-size:1rem;">Wire Properties</h3>
          <label class="mt-2">Wire Color</label>
          <div class="row mt-1">
            ${global.RSData.WIRE_COLORS.map((c) => `<button class="wire-swatch ${w.color === c.hex ? 'active' : ''}" data-pwcol="${c.hex}" style="background:${c.hex}"></button>`).join('')}
          </div>
          <button class="btn btn-danger btn-sm mt-3" id="prop-del">🗑 Delete Wire</button>
        </div>
      `;
      body.querySelectorAll('[data-pwcol]').forEach((b) => {
        b.onclick = () => {
          pushUndo();
          w.color = b.dataset.pwcol;
          draw();
          renderPropsPanel();
        };
      });
      document.getElementById('prop-del').onclick = deleteSelected;
      return;
    }

    const p = parts.find((x) => x.id === selected.id);
    if (!p) return;
    const spec = global.RSData.COMPONENT_MAP[p.type];
    let controls = '';

    if (p.type === 'battery') {
      controls = `
        <label class="mt-2">Voltage Rating</label>
        <select id="prop-volts">
          <option value="5" ${p.volts == 5 ? 'selected' : ''}>5V (Safe USB power)</option>
          <option value="6" ${p.volts == 6 ? 'selected' : ''}>6V (Standard RoboSpark safe)</option>
          <option value="9" ${p.volts == 9 ? 'selected' : ''}>9V (Max for motors/SparkUno)</option>
          <option value="12" ${p.volts == 12 ? 'selected' : ''}>12V (High — burns 6V parts!)</option>
        </select>
      `;
    } else if (p.type === 'switch') {
      controls = `<button class="btn btn-sm ${p.closed ? 'btn-success' : 'btn-spark'} mt-2" id="prop-toggle-sw">${p.closed ? 'CLOSED (Click to Open)' : 'OPEN (Click to Close)'}</button>`;
    } else if (p.type === 'led') {
      controls = `
        <label class="mt-2">LED Color</label>
        <select id="prop-led-col">
          <option value="#ef4444" ${p.color === '#ef4444' ? 'selected' : ''}>Red</option>
          <option value="#22c55e" ${p.color === '#22c55e' ? 'selected' : ''}>Green</option>
          <option value="#3b82f6" ${p.color === '#3b82f6' ? 'selected' : ''}>Blue</option>
          <option value="#eab308" ${p.color === '#eab308' ? 'selected' : ''}>Yellow</option>
        </select>
      `;
    } else if (p.type === 'resistor') {
      controls = `
        <label class="mt-2">Resistance</label>
        <select id="prop-ohms">
          <option value="220" ${p.ohms == 220 ? 'selected' : ''}>220 Ω (Best for LEDs)</option>
          <option value="330" ${p.ohms == 330 ? 'selected' : ''}>330 Ω</option>
          <option value="1000" ${p.ohms == 1000 ? 'selected' : ''}>1 kΩ</option>
        </select>
      `;
    } else if (p.type === 'ultrasonic') {
      controls = `
        <label class="mt-2">Simulated Distance: <strong>${p.distanceCm ?? 42} cm</strong></label>
        <input type="range" id="prop-dist" min="5" max="150" value="${p.distanceCm ?? 42}" />
      `;
    } else if (p.type === 'ir_sensor') {
      controls = `<button class="btn btn-sm ${p.detected ? 'btn-spark' : 'btn-outline'} mt-2" id="prop-ir">${p.detected ? 'Object Detected: YES' : 'Object Detected: NO'}</button>`;
    } else if (p.type === 'servo') {
      controls = `
        <label class="mt-2">Target Angle: <strong>${p.angle ?? 90}°</strong></label>
        <input type="range" id="prop-angle" min="0" max="180" value="${p.angle ?? 90}" />
      `;
    }

    body.innerHTML = `
      <div class="prop-card">
        <div class="row">
          <span style="font-size:1.4rem;">${spec.icon}</span>
          <div>
            <h3 style="color:#fff;font-size:0.98rem;">${spec.name}</h3>
            <span style="font-size:0.74rem;color:#94a9cb;">${spec.category}</span>
          </div>
        </div>
        <p style="font-size:0.78rem;color:#cbd5e1;margin-top:8px;">${spec.flash.does}</p>
        ${controls}
        <button class="btn btn-danger btn-sm mt-3" id="prop-del">🗑 Delete Part</button>
      </div>
    `;

    const bind = (id, fn) => { const el = document.getElementById(id); if (el) el.onchange = fn; };
    bind('prop-volts', (e) => { pushUndo(); p.volts = Number(e.target.value); stopSim(); draw(); });
    bind('prop-led-col', (e) => { pushUndo(); p.color = e.target.value; draw(); });
    bind('prop-ohms', (e) => { pushUndo(); p.ohms = Number(e.target.value); draw(); });
    const dist = document.getElementById('prop-dist');
    if (dist) dist.oninput = (e) => { p.distanceCm = Number(e.target.value); renderPropsPanel(); draw(); };
    const ang = document.getElementById('prop-angle');
    if (ang) ang.oninput = (e) => { p.angle = Number(e.target.value); renderPropsPanel(); draw(); };
    const sw = document.getElementById('prop-toggle-sw');
    if (sw) sw.onclick = () => { pushUndo(); p.closed = !p.closed; renderPropsPanel(); draw(); };
    const ir = document.getElementById('prop-ir');
    if (ir) ir.onclick = () => { pushUndo(); p.detected = !p.detected; renderPropsPanel(); draw(); };
    document.getElementById('prop-del').onclick = deleteSelected;
  }

  function saveCurrentProject() {
    const inp = document.getElementById('free-proj-name');
    const name = inp ? inp.value : prompt('Name your RoboSpark project:', currentProjectName);
    if (!name) return;
    currentProjectName = name;
    global.RSState.saveProject(name, { parts, wires });
  }

  function shareCurrentProject() {
    const url = global.RSState.encodeShareHash({ name: currentProjectName, data: { parts, wires } });
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(() => global.RSApp.toast('Share link copied to clipboard! 🔗'));
    } else {
      prompt('Copy your RoboSpark share link:', url);
    }
  }

  /* ---------------- Event Binding ---------------- */
  function bindEvents() {
    // Library click & drag-and-drop
    document.querySelectorAll('[data-add-type]').forEach((btn) => {
      btn.onclick = () => addComponent(btn.dataset.addType);
      btn.ondragstart = (e) => e.dataTransfer.setData('text/plain', btn.dataset.addType);
    });

    const wrap = document.getElementById('lab-canvas-wrap');
    wrap.ondragover = (e) => e.preventDefault();
    wrap.ondrop = (e) => {
      e.preventDefault();
      const type = e.dataTransfer.getData('text/plain');
      if (type && global.RSData.COMPONENT_MAP[type]) {
        const wp = screenToWorld(e.clientX, e.clientY);
        addComponent(type, wp.x, wp.y);
      }
    };

    // Toolbar buttons
    document.getElementById('lab-run').onclick = runCircuit;
    document.getElementById('lab-stop').onclick = stopSim;
    document.getElementById('lab-reset').onclick = resetBench;
    document.getElementById('lab-undo').onclick = undo;
    document.getElementById('lab-redo').onclick = redo;
    document.getElementById('lab-delete').onclick = deleteSelected;
    document.getElementById('lab-zoom-in').onclick = () => { view.zoom = Math.min(2, view.zoom * 1.15); updateZoomLabel(); draw(); };
    document.getElementById('lab-zoom-out').onclick = () => { view.zoom = Math.max(0.45, view.zoom / 1.15); updateZoomLabel(); draw(); };
    document.getElementById('lab-zoom-fit').onclick = () => { fitView(); draw(); };
    document.getElementById('lab-preset-rover').onclick = () => {
      pushUndo();
      loadData(global.RSData.CIRCUIT_PRESETS.autonomous_rover);
      fitView();
      setStatus('info', 'Autonomous Rover preset loaded! Press Run to validate, then Test in Arena!');
      draw();
    };
    document.getElementById('lab-save-proj').onclick = saveCurrentProject;
    document.getElementById('lab-send-sim').onclick = () => {
      const res = global.RSCircuit.evaluateCircuit(parts, wires, {});
      global.RSState.get().lastValidatedRobotState = res.robotState;
      global.RSState.save();
      global.RSApp.navigate('simulate');
    };

    // Wire colors
    document.querySelectorAll('.lab-toolbar .wire-swatch').forEach((sw) => {
      sw.onclick = () => {
        wireColor = sw.dataset.color;
        document.querySelectorAll('.lab-toolbar .wire-swatch').forEach((x) => x.classList.toggle('active', x === sw));
      };
    });

    // Right tabs
    document.querySelectorAll('[data-rtab]').forEach((tab) => {
      tab.onclick = () => {
        rightTab = tab.dataset.rtab;
        renderRightPanel();
      };
    });

    // Pointer interaction on canvas
    canvas.addEventListener('pointerdown', (e) => {
      canvas.setPointerCapture(e.pointerId);
      const wp = screenToWorld(e.clientX, e.clientY);
      pointerWorld = wp;

      // 1. Terminal wiring
      const term = terminalAt(wp.x, wp.y);
      if (term) {
        if (!pendingFrom) {
          pendingFrom = { partId: term.partId, side: term.side };
        } else {
          if (pendingFrom.partId !== term.partId || pendingFrom.side !== term.side) {
            pushUndo();
            wires.push({
              id: 'w_' + Date.now() + '_' + Math.floor(Math.random() * 999),
              from: { ...pendingFrom },
              to: { partId: term.partId, side: term.side },
              color: wireColor,
            });
          }
          pendingFrom = null;
        }
        draw();
        return;
      }

      pendingFrom = null;

      // 2. Component click / drag
      const p = partAt(wp.x, wp.y);
      if (p) {
        selected = { kind: 'part', id: p.id };
        dragging = { part: p, offX: wp.x - p.x, offY: wp.y - p.y, moved: false };
        rightTab = 'props';
        renderRightPanel();
        draw();
        return;
      }

      // 3. Wire click
      const w = wireAt(wp.x, wp.y);
      if (w) {
        selected = { kind: 'wire', id: w.id };
        rightTab = 'props';
        renderRightPanel();
        draw();
        return;
      }

      // 4. Pan canvas
      selected = null;
      panning = { sx: e.clientX, sy: e.clientY, vx: view.x, vy: view.y };
      renderPropsPanel();
      draw();
    });

    canvas.addEventListener('pointermove', (e) => {
      const wp = screenToWorld(e.clientX, e.clientY);
      pointerWorld = wp;
      hoverTerm = terminalAt(wp.x, wp.y);

      if (dragging) {
        if (!dragging.moved) {
          if (Math.hypot(wp.x - dragging.offX - dragging.part.x, wp.y - dragging.offY - dragging.part.y) > 4) {
            pushUndo();
            dragging.moved = true;
          }
        }
        if (dragging.moved) {
          dragging.part.x = Math.round(wp.x - dragging.offX);
          dragging.part.y = Math.round(wp.y - dragging.offY);
        }
        draw();
        return;
      }
      if (panning) {
        view.x = panning.vx + (e.clientX - panning.sx);
        view.y = panning.vy + (e.clientY - panning.sy);
        draw();
        return;
      }
      if (pendingFrom || hoverTerm) draw();
    });

    canvas.addEventListener('pointerup', () => {
      if (dragging && !dragging.moved && dragging.part.type === 'switch') {
        pushUndo();
        dragging.part.closed = !dragging.part.closed;
        renderPropsPanel();
        if (isRunning) runCircuit();
      }
      dragging = null;
      panning = null;
      draw();
    });

    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.09 : 0.92;
      view.zoom = Math.max(0.45, Math.min(2, view.zoom * factor));
      updateZoomLabel();
      draw();
    }, { passive: false });

    window.addEventListener('resize', () => {
      if (document.getElementById('lab-canvas')) {
        resizeCanvas();
        draw();
      }
    });
  }

  function handleKey(e) {
    if (!document.getElementById('lab-canvas')) return;
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      if (e.shiftKey) redo(); else undo();
    } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
      e.preventDefault();
      redo();
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      deleteSelected();
    }
  }

  global.RSLab = {
    renderHTML,
    mount,
    handleKey,
    stopAnim,
    loadLessonById: (id) => { mode = 'lesson'; activeLessonId = id; },
    getCircuitData: () => cloneBench(),
  };
})(window);
