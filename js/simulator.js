/* ============================================================
   RoboSpark — 2D Robot Simulation Arena
   Connects validated RoboLab hardware state to a wheeled rover
   with obstacles, collision detection, live ultrasonic & IR
   readings, manual drive, and autonomous obstacle avoidance!
   ============================================================ */
(function (global) {
  let canvas, ctx;
  let rafId = null;
  let running = false;
  let simMode = 'auto'; // 'auto' | 'manual'
  let manualCmd = 'stop'; // 'forward' | 'reverse' | 'left' | 'right' | 'stop'
  let outcome = null; // null | 'win' | 'crash' | 'nopower'

  const ARENA_W = 760;
  const ARENA_H = 440;
  const ROBOT_R = 24;

  let robot = { x: 88, y: 220, angle: 0, speed: 0, trail: [] };
  let goal = { x: 676, y: 220, r: 42 };
  let obstacles = [];
  let avoidTimer = 0;

  function loadCourse(name = 'slalom') {
    robot = { x: 88, y: 220, angle: 0, speed: 0, trail: [{ x: 88, y: 220 }] };
    goal = { x: 672, y: 220, r: 42 };
    outcome = null;
    avoidTimer = 0;

    if (name === 'slalom') {
      obstacles = [
        { x: 240, y: 120, w: 46, h: 175 },
        { x: 430, y: 165, w: 46, h: 175 },
      ];
    } else if (name === 'box') {
      obstacles = [
        { x: 315, y: 155, w: 96, h: 130 },
      ];
    } else {
      obstacles = [];
    }
    updateOutcomeBanner('info', 'Press Start Simulation to test your robot!');
    draw();
  }

  function renderHTML() {
    const rs = global.RSState.get().lastValidatedRobotState;
    return `
      <div class="page-wrap">
        <div class="section-header">
          <div>
            <span class="badge badge-teal">🤖 Simulate Mode</span>
            <h1 class="section-title mt-1">Robot Simulation Arena</h1>
            <p class="section-sub">Your validated RoboLab circuit powers this 2D rover. Test forward/backward motion, live sensor readings, and complete the Obstacle-Avoidance Challenge!</p>
          </div>
          <div class="row">
            <button class="btn btn-outline btn-sm" id="sim-load-rover">⚡ Load Autonomous Rover</button>
            <button class="btn btn-primary btn-sm" id="sim-edit-circuit">🔧 Edit in RoboLab</button>
          </div>
        </div>

        <div class="sim-grid">
          <div>
            <div class="arena-wrap">
              <canvas id="arena-canvas" width="${ARENA_W}" height="${ARENA_H}"></canvas>
            </div>
            <div class="card mt-2 space-between" id="sim-banner" style="padding:12px 16px;">
              <span id="sim-outcome-text" style="font-weight:700;">Press Start Simulation to test your robot!</span>
              <div class="row">
                <button class="btn btn-success btn-sm" id="sim-start">▶ Start</button>
                <button class="btn btn-ghost btn-sm" id="sim-stop">⏹ Stop</button>
                <button class="btn btn-danger btn-sm" id="sim-reset">↺ Reset</button>
              </div>
            </div>
          </div>

          <aside style="display:flex;flex-direction:column;gap:14px;">
            <div class="card">
              <div class="space-between mb-2">
                <strong>🔌 Connected Hardware</strong>
                <span class="badge ${rs.powered ? 'badge-green' : 'badge-red'}">${rs.powered ? 'Powered' : 'No Power'}</span>
              </div>
              <p class="muted" style="font-size:0.84rem;">${rs.summary}</p>
              <div class="row mt-2" style="gap:6px;">
                <span class="badge ${rs.motorDir !== 'stop' ? 'badge-green' : 'badge-gray'}">Motor: ${rs.motorDir}</span>
                <span class="badge ${rs.hasDriver ? 'badge-blue' : 'badge-gray'}">Driver</span>
                <span class="badge ${rs.hasMcu ? 'badge-teal' : 'badge-gray'}">SparkUno</span>
                <span class="badge ${rs.hasUltrasonic ? 'badge-violet' : 'badge-gray'}">Ultrasonic</span>
                <span class="badge ${rs.hasIR ? 'badge-amber' : 'badge-gray'}">IR</span>
                <span class="badge ${rs.hasLed ? 'badge-green' : 'badge-gray'}">LED</span>
                <span class="badge ${rs.hasBuzzer ? 'badge-amber' : 'badge-gray'}">Buzzer</span>
              </div>
            </div>

            <div class="card">
              <strong style="display:block;margin-bottom:8px;">📡 Live Telemetry</strong>
              <div class="telemetry-grid">
                <div class="telemetry-box"><span>Ultrasonic</span><strong id="tel-ultra">-- cm</strong></div>
                <div class="telemetry-box"><span>IR Sensor</span><strong id="tel-ir">Clear</strong></div>
                <div class="telemetry-box"><span>Speed</span><strong id="tel-speed">0 px/s</strong></div>
                <div class="telemetry-box"><span>Heading</span><strong id="tel-angle">0°</strong></div>
              </div>
            </div>

            <div class="card">
              <strong style="display:block;margin-bottom:8px;">🎮 Controls & Course</strong>
              <div class="row mb-2">
                <button class="btn btn-sm ${simMode === 'auto' ? 'btn-primary' : 'btn-outline'}" id="mode-auto">Autonomous Avoid</button>
                <button class="btn btn-sm ${simMode === 'manual' ? 'btn-primary' : 'btn-outline'}" id="mode-manual">Manual Drive</button>
              </div>
              <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-top:8px;">
                <div></div>
                <button class="btn btn-ghost btn-sm" data-mcmd="forward">⬆ Fwd</button>
                <div></div>
                <button class="btn btn-ghost btn-sm" data-mcmd="left">⟲ Left</button>
                <button class="btn btn-ghost btn-sm" data-mcmd="reverse">⬇ Back</button>
                <button class="btn btn-ghost btn-sm" data-mcmd="right">⟳ Right</button>
              </div>
              <div class="row mt-2">
                <button class="btn btn-outline btn-sm" data-course="slalom">Course: Slalom</button>
                <button class="btn btn-outline btn-sm" data-course="box">Course: Box</button>
                <button class="btn btn-outline btn-sm" data-course="open">Open Mat</button>
              </div>
              <p class="muted mt-2" style="font-size:0.75rem;">Tip: Click the arena canvas to drop a custom obstacle!</p>
            </div>
          </aside>
        </div>
      </div>
    `;
  }

  function mount() {
    canvas = document.getElementById('arena-canvas');
    if (!canvas) return;
    ctx = canvas.getContext('2d');

    loadCourse('slalom');

    document.getElementById('sim-start').onclick = startSim;
    document.getElementById('sim-stop').onclick = stopSim;
    document.getElementById('sim-reset').onclick = () => { stopSim(); loadCourse('slalom'); };
    document.getElementById('sim-edit-circuit').onclick = () => global.RSApp.navigate('build', { mode: 'free' });
    document.getElementById('sim-load-rover').onclick = () => {
      const res = global.RSCircuit.evaluateCircuit(
        global.RSData.CIRCUIT_PRESETS.autonomous_rover.parts,
        global.RSData.CIRCUIT_PRESETS.autonomous_rover.wires,
        {}
      );
      global.RSState.get().lastValidatedRobotState = res.robotState;
      global.RSState.save();
      global.RSApp.toast('Autonomous Rover hardware loaded & validated! 🤖');
      global.RSApp.navigate('simulate');
    };

    document.getElementById('mode-auto').onclick = () => { simMode = 'auto'; updateModeBtns(); };
    document.getElementById('mode-manual').onclick = () => { simMode = 'manual'; updateModeBtns(); };

    document.querySelectorAll('[data-mcmd]').forEach((btn) => {
      const cmd = btn.dataset.mcmd;
      const on = () => { simMode = 'manual'; updateModeBtns(); manualCmd = cmd; if (!running) startSim(); };
      const off = () => { manualCmd = 'stop'; };
      btn.addEventListener('pointerdown', on);
      btn.addEventListener('pointerup', off);
      btn.addEventListener('pointerleave', off);
    });

    document.querySelectorAll('[data-course]').forEach((btn) => {
      btn.onclick = () => { stopSim(); loadCourse(btn.dataset.course); };
    });

    canvas.onclick = (e) => {
      const r = canvas.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * ARENA_W;
      const y = ((e.clientY - r.top) / r.height) * ARENA_H;
      if (Math.hypot(x - robot.x, y - robot.y) < 48) return;
      if (Math.hypot(x - goal.x, y - goal.y) < 55) return;
      obstacles.push({ x: Math.round(x - 24), y: Math.round(y - 24), w: 48, h: 48 });
      draw();
    };
  }

  function updateModeBtns() {
    const a = document.getElementById('mode-auto');
    const m = document.getElementById('mode-manual');
    if (a) a.className = `btn btn-sm ${simMode === 'auto' ? 'btn-primary' : 'btn-outline'}`;
    if (m) m.className = `btn btn-sm ${simMode === 'manual' ? 'btn-primary' : 'btn-outline'}`;
  }

  function updateOutcomeBanner(kind, text) {
    const b = document.getElementById('sim-banner');
    const t = document.getElementById('sim-outcome-text');
    if (!b || !t) return;
    t.textContent = text;
    b.style.background = kind === 'ok' ? '#dcfce7' : kind === 'error' ? '#ffe4e6' : kind === 'warn' ? '#fef3c7' : '#ffffff';
    b.style.borderColor = kind === 'ok' ? '#16a34a' : kind === 'error' ? '#e11d48' : kind === 'warn' ? '#f59e0b' : '#d9e2f0';
  }

  function castSensorRay(angleOffset = 0, maxLen = 190) {
    const a = robot.angle + angleOffset;
    const step = 4;
    for (let d = ROBOT_R; d <= maxLen; d += step) {
      const px = robot.x + Math.cos(a) * d;
      const py = robot.y + Math.sin(a) * d;
      if (px <= 6 || px >= ARENA_W - 6 || py <= 6 || py >= ARENA_H - 6) return d - ROBOT_R;
      for (const ob of obstacles) {
        if (px >= ob.x && px <= ob.x + ob.w && py >= ob.y && py <= ob.y + ob.h) {
          return d - ROBOT_R;
        }
      }
    }
    return maxLen - ROBOT_R;
  }

  function collidesAt(nx, ny) {
    if (nx - ROBOT_R < 6 || nx + ROBOT_R > ARENA_W - 6 || ny - ROBOT_R < 6 || ny + ROBOT_R > ARENA_H - 6) return true;
    for (const ob of obstacles) {
      const cx = Math.max(ob.x, Math.min(nx, ob.x + ob.w));
      const cy = Math.max(ob.y, Math.min(ny, ob.y + ob.h));
      if (Math.hypot(nx - cx, ny - cy) < ROBOT_R) return true;
    }
    return false;
  }

  function startSim() {
    const rs = global.RSState.get().lastValidatedRobotState;
    if (!rs.powered && rs.motorDir === 'stop') {
      outcome = 'nopower';
      updateOutcomeBanner('warn', '⚠️ Your robot has no powered motor! Click "Load Autonomous Rover" or wire a circuit in RoboLab.');
      draw();
      return;
    }
    if (outcome === 'win' || outcome === 'crash') {
      loadCourse('slalom');
    }
    running = true;
    outcome = null;
    updateOutcomeBanner('info', simMode === 'auto' ? '🤖 Running simulation… watching sensors!' : '🎮 Manual drive active! Use the arrow buttons.');
    loop();
  }

  function stopSim() {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
  }

  function step() {
    const rs = global.RSState.get().lastValidatedRobotState;
    const frontCm = Math.round(castSensorRay(0, 195) * 0.55);
    const leftCm = Math.round(castSensorRay(-0.65, 160) * 0.55);
    const rightCm = Math.round(castSensorRay(0.65, 160) * 0.55);
    const irTriggered = frontCm < 24;

    let move = 0;
    let turn = 0;

    if (simMode === 'auto') {
      if (rs.autonomous) {
        // Smart Sense → Think → Act obstacle avoidance!
        const toGoal = Math.atan2(goal.y - robot.y, goal.x - robot.x);
        let diff = ((toGoal - robot.angle + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
        if (avoidTimer > 0) {
          avoidTimer--;
          move = 1.6;
          turn = leftCm > rightCm ? -0.08 : 0.08;
        } else if (frontCm < 36) {
          avoidTimer = 22;
          move = -0.6;
          turn = leftCm > rightCm ? -0.11 : 0.11;
        } else {
          move = 2.6;
          turn = Math.max(-0.045, Math.min(0.045, diff * 0.08));
        }
      } else {
        // Simple motor-only drive (shows why sensors matter!)
        move = rs.motorDir === 'reverse' ? -2.3 : 2.3;
        turn = 0;
      }
    } else {
      if (manualCmd === 'forward') move = 2.6;
      else if (manualCmd === 'reverse') move = -2.2;
      else if (manualCmd === 'left') { move = 0.8; turn = -0.07; }
      else if (manualCmd === 'right') { move = 0.8; turn = 0.07; }
    }

    robot.angle += turn;
    const nx = robot.x + Math.cos(robot.angle) * move;
    const ny = robot.y + Math.sin(robot.angle) * move;

    if (collidesAt(nx, ny)) {
      if (simMode === 'auto' && rs.autonomous) {
        robot.angle += leftCm > rightCm ? -0.5 : 0.5;
      } else {
        outcome = 'crash';
        stopSim();
        updateOutcomeBanner('error', '💥 Bump! Collision detected! Try adding an Ultrasonic Sensor + SparkUno (or click "Load Autonomous Rover")!');
        draw();
        return;
      }
    } else {
      robot.x = nx;
      robot.y = ny;
      robot.speed = Math.round(Math.abs(move) * 60);
      if (robot.trail.length === 0 || Math.hypot(robot.x - robot.trail[robot.trail.length - 1].x, robot.y - robot.trail[robot.trail.length - 1].y) > 8) {
        robot.trail.push({ x: robot.x, y: robot.y });
        if (robot.trail.length > 180) robot.trail.shift();
      }
    }

    // Check Goal victory
    if (Math.hypot(robot.x - goal.x, robot.y - goal.y) < goal.r) {
      outcome = 'win';
      stopSim();
      global.RSState.awardBadge('arena_champ');
      global.RSState.awardXP(100, 'Completed Arena Challenge!');
      global.RSApp.celebrate();
      updateOutcomeBanner('ok', '🏆 GOAL REACHED! Your robot avoided every obstacle! +100 XP!');
    }

    // Update telemetry UI
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('tel-ultra', rs.hasUltrasonic || rs.autonomous ? `${frontCm} cm` : 'No Sensor');
    set('tel-ir', rs.hasIR ? (irTriggered ? 'DETECTED!' : 'Clear') : 'No Sensor');
    set('tel-speed', `${robot.speed} px/s`);
    set('tel-angle', `${Math.round(((robot.angle * 180) / Math.PI + 360) % 360)}°`);

    draw(frontCm);
  }

  function loop() {
    if (!running) return;
    step();
    rafId = requestAnimationFrame(loop);
  }

  function draw(frontCm = 60) {
    if (!ctx || !canvas) return;
    const rs = global.RSState.get().lastValidatedRobotState;

    ctx.clearRect(0, 0, ARENA_W, ARENA_H);
    ctx.fillStyle = '#eff6ff';
    ctx.fillRect(0, 0, ARENA_W, ARENA_H);

    // Mat grid
    ctx.strokeStyle = '#dbeafe';
    ctx.lineWidth = 1;
    for (let x = 0; x <= ARENA_W; x += 40) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, ARENA_H); ctx.stroke();
    }
    for (let y = 0; y <= ARENA_H; y += 40) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(ARENA_W, y); ctx.stroke();
    }

    // Start zone
    ctx.fillStyle = '#e0e7ff';
    ctx.beginPath(); ctx.arc(88, 220, 38, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3730a3'; ctx.font = '800 11px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('START', 88, 224);

    // Goal zone
    ctx.fillStyle = '#dcfce7';
    ctx.strokeStyle = '#16a34a';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(goal.x, goal.y, goal.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#166534'; ctx.font = '800 14px sans-serif';
    ctx.fillText('★ GOAL', goal.x, goal.y + 5);

    // Obstacles
    for (const ob of obstacles) {
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.fillRect(ob.x, ob.y, ob.w, ob.h);
      ctx.strokeRect(ob.x, ob.y, ob.w, ob.h);
      ctx.fillStyle = '#f59e0b';
      for (let i = ob.x + 6; i < ob.x + ob.w - 6; i += 16) {
        ctx.fillRect(i, ob.y + 4, 8, 5);
      }
    }

    // Path trail
    if (robot.trail.length > 1) {
      ctx.strokeStyle = '#2563eb66';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(robot.trail[0].x, robot.trail[0].y);
      for (const pt of robot.trail) ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
    }

    // Robot model
    ctx.save();
    ctx.translate(robot.x, robot.y);
    ctx.rotate(robot.angle);

    // Ultrasonic sensing cone
    if (rs.hasUltrasonic || rs.autonomous) {
      ctx.fillStyle = frontCm < 36 ? 'rgba(244,63,94,0.22)' : 'rgba(14,165,233,0.18)';
      ctx.beginPath();
      ctx.moveTo(16, 0);
      ctx.arc(16, 0, 125, -0.35, 0.35);
      ctx.closePath();
      ctx.fill();
    }

    // Wheels
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-16, -24, 24, 8);
    ctx.fillRect(-16, 16, 24, 8);

    // Chassis
    ctx.fillStyle = outcome === 'crash' ? '#e11d48' : '#2563eb';
    ctx.strokeStyle = '#14213d';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-20, -17, 40, 34, 10);
    ctx.fill(); ctx.stroke();

    // Cute Sparky eyes on top
    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.roundRect(-4, -12, 16, 24, 5); ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath(); ctx.arc(4, -5, 3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(4, 5, 3, 0, Math.PI * 2); ctx.fill();

    // LED headlight glow
    if (rs.hasLed) {
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(20, 0, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(253,224,71,0.3)';
      ctx.beginPath(); ctx.moveTo(20, 0); ctx.arc(20, 0, 48, -0.3, 0.3); ctx.closePath(); ctx.fill();
    }

    // Buzzer wave
    if (rs.hasBuzzer && running) {
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, 30 + (Date.now() % 400) / 25, 0, Math.PI * 2); ctx.stroke();
    }

    ctx.restore();
  }

  global.RSSim = { renderHTML, mount, stopSim };
})(window);
