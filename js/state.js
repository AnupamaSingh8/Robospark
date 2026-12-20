/* ============================================================
   RoboSpark — Persistent State & Gamification Store
   Safe localStorage wrapper with XP, streaks, badges, projects,
   classrooms, language, low-bandwidth mode & share links.
   ============================================================ */
(function (global) {
  const STORAGE_KEY = 'robospark_v3_state';

  function todayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function defaultState() {
    return {
      studentName: 'Guest Explorer',
      xp: 0,
      streak: 1,
      lastVisit: todayStr(),
      completedLevels: [],
      quizPassed: [],
      badges: [],
      errorsFixed: 0,
      hadErrorInSession: false,
      currentLevel: 0,
      lang: 'en',
      lowBandwidth: false,
      savedProjects: [
        {
          id: 'proj_starter',
          name: 'Starter Motor Circuit',
          updatedAt: todayStr(),
          data: global.RSData.CIRCUIT_PRESETS.simple_motor,
        },
      ],
      classrooms: JSON.parse(JSON.stringify(global.RSData.DEMO_CLASSROOMS)),
      lastValidatedRobotState: {
        powered: false,
        motorDir: 'stop',
        hasLed: false,
        hasBuzzer: false,
        hasUltrasonic: false,
        hasIR: false,
        hasServo: false,
        servoAngle: 90,
        hasDriver: false,
        hasMcu: false,
        autonomous: false,
        sensorDistanceCm: 42,
        summary: 'Build a circuit in RoboLab and press Run, or load the Autonomous Rover preset.',
      },
      aiApiKey: '',
    };
  }

  let state = loadState();
  const listeners = new Set();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const base = defaultState();
      const merged = { ...base, ...parsed };

      // Check old V2 stars migration gently
      const oldStars = parseInt(localStorage.getItem('robospark_stars') || '0', 10);
      if (!parsed.completedLevels && Number.isFinite(oldStars) && oldStars > 0) {
        merged.completedLevels = Array.from({ length: Math.min(oldStars, 3) }, (_, i) => i);
        merged.xp = oldStars * 100;
      }

      // Daily streak update
      const today = todayStr();
      if (merged.lastVisit !== today) {
        const prev = new Date(merged.lastVisit);
        const now = new Date(today);
        const diffDays = Math.round((now - prev) / 86400000);
        merged.streak = diffDays === 1 ? (merged.streak || 0) + 1 : 1;
        merged.lastVisit = today;
      }
      return merged;
    } catch (e) {
      return defaultState();
    }
  }

  function save() {
    try {
      // Never persist aiApiKey unless user explicitly opted in
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, aiApiKey: '' }));
    } catch (e) { /* storage disabled — keep working in memory */ }
    listeners.forEach((fn) => {
      try { fn(state); } catch (_) {}
    });
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function get() {
    return state;
  }

  function t(key) {
    const dict = global.RSData.I18N[state.lang] || global.RSData.I18N.en;
    return dict[key] || global.RSData.I18N.en[key] || key;
  }

  function isLevelUnlocked(levelId) {
    if (levelId === 0) return true;
    return state.completedLevels.includes(levelId - 1) || state.completedLevels.includes(levelId);
  }

  function awardXP(amount, reason) {
    state.xp = Math.max(0, (state.xp || 0) + amount);
    if (global.RSApp && reason) global.RSApp.toast(`+${amount} XP — ${reason}`);
    save();
  }

  function awardBadge(id) {
    if (state.badges.includes(id)) return false;
    state.badges.push(id);
    const meta = global.RSData.BADGES.find((b) => b.id === id);
    if (meta && global.RSApp) {
      global.RSApp.toast(`🏅 Badge unlocked: ${meta.name}!`);
      global.RSApp.celebrate();
    }
    save();
    return true;
  }

  function completeLevel(levelId) {
    const lvl = global.RSData.LEVELS.find((l) => l.id === levelId);
    const firstTime = !state.completedLevels.includes(levelId);
    if (firstTime) {
      state.completedLevels.push(levelId);
      state.completedLevels.sort((a, b) => a - b);
      awardXP(lvl ? lvl.xp : 100, `Level ${levelId + 1} complete!`);
      if (global.RSApp) global.RSApp.celebrate();
    }
    if (levelId === 0) awardBadge('first_spark');
    if (levelId === 1) awardBadge('polarity_pro');
    if (levelId === 3) awardBadge('safety_star');
    if (state.streak >= 2) awardBadge('streak_3');
    // Move pointer to next unlocked level
    if (levelId + 1 < global.RSData.LEVELS.length && state.currentLevel <= levelId) {
      state.currentLevel = levelId + 1;
    }
    save();
    return firstTime;
  }

  function recordQuizPass(levelId) {
    if (!state.quizPassed.includes(levelId)) {
      state.quizPassed.push(levelId);
      awardXP(40, 'Quiz answered right!');
    }
    if (state.quizPassed.length >= 3) awardBadge('quiz_whiz');
    save();
  }

  function recordErrorFixed() {
    state.errorsFixed = (state.errorsFixed || 0) + 1;
    if (state.errorsFixed === 1) awardBadge('bug_fixer');
    awardXP(25, 'Fixed a circuit error!');
    save();
  }

  function saveProject(name, circuitData) {
    const clean = (name || 'My RoboSpark Circuit').trim().slice(0, 48);
    const proj = {
      id: 'proj_' + Date.now(),
      name: clean,
      updatedAt: todayStr(),
      data: JSON.parse(JSON.stringify(circuitData)),
    };
    state.savedProjects.unshift(proj);
    awardBadge('builder');
    awardXP(20, 'Saved a project!');
    save();
    return proj;
  }

  function deleteProject(id) {
    state.savedProjects = state.savedProjects.filter((p) => p.id !== id);
    save();
  }

  function renameProject(id, newName) {
    const p = state.savedProjects.find((x) => x.id === id);
    if (p && newName.trim()) {
      p.name = newName.trim().slice(0, 48);
      save();
    }
  }

  function encodeShareHash(projectObj) {
    const payload = JSON.stringify({ name: projectObj.name, data: projectObj.data });
    const b64 = btoa(unescape(encodeURIComponent(payload)));
    return `${location.origin}${location.pathname}#project=${encodeURIComponent(b64)}`;
  }

  function decodeShareHash() {
    try {
      if (!location.hash.startsWith('#project=')) return null;
      const raw = decodeURIComponent(location.hash.slice('#project='.length));
      const json = decodeURIComponent(escape(atob(raw)));
      const parsed = JSON.parse(json);
      if (parsed && parsed.data && Array.isArray(parsed.data.parts)) return parsed;
    } catch (e) { /* invalid hash */ }
    return null;
  }

  function resetProgress() {
    const keepLang = state.lang;
    const keepLow = state.lowBandwidth;
    state = defaultState();
    state.lang = keepLang;
    state.lowBandwidth = keepLow;
    save();
  }

  function getLevelNumber() {
    return Math.floor((state.xp || 0) / 250) + 1;
  }

  function getNextLevelXP() {
    const lvl = getLevelNumber();
    return lvl * 250;
  }

  global.RSState = {
    get,
    save,
    subscribe,
    t,
    isLevelUnlocked,
    awardXP,
    awardBadge,
    completeLevel,
    recordQuizPass,
    recordErrorFixed,
    saveProject,
    deleteProject,
    renameProject,
    encodeShareHash,
    decodeShareHash,
    resetProgress,
    getLevelNumber,
    getNextLevelXP,
  };
})(window);
