/* ============================================================
   RoboSpark — Pure Circuit Validation & Simulation Engine
   Works identically in the Browser (window.RSCircuit) and
   in Node.js automated tests (module.exports).
   ============================================================ */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = factory();
  } else {
    root.RSCircuit = factory();
  }
})(typeof window !== 'undefined' ? window : globalThis, function () {
  function tid(partId, side) {
    return `${partId}::${side}`;
  }

  // BFS graph builder
  function evaluateCircuit(parts, wires, options = {}) {
    const goalKey = options.goalKey || null;
    const safetyProgress = options.safetyProgress || { shorted: false, overvolted: false };

    const partMap = new Map();
    for (const p of parts) partMap.set(p.id, p);

    const errors = [];
    const warnings = [];
    const highlights = { partIds: new Set(), wireIds: new Set() };
    const effects = []; // { type: 'spark'|'smoke'|'glow'|'beep', partId }
    const componentStates = {};

    const batteries = parts.filter((p) => p.type === 'battery');
    const switches = parts.filter((p) => p.type === 'switch');
    const motors = parts.filter((p) => p.type === 'motor');
    const leds = parts.filter((p) => p.type === 'led');
    const resistors = parts.filter((p) => p.type === 'resistor');
    const buzzers = parts.filter((p) => p.type === 'buzzer');
    const breadboards = parts.filter((p) => p.type === 'breadboard');
    const drivers = parts.filter((p) => p.type === 'motor_driver');
    const ultrasonics = parts.filter((p) => p.type === 'ultrasonic');
    const irSensors = parts.filter((p) => p.type === 'ir_sensor');
    const servos = parts.filter((p) => p.type === 'servo');
    const mcus = parts.filter((p) => p.type === 'mcu');

    // Initialize component states
    for (const p of parts) {
      componentStates[p.id] = {
        powered: false,
        burned: false,
        reversed: false,
        spin: 'stop',
        lit: false,
        beeping: false,
        active: false,
      };
    }

    // Initialize shared result accumulators BEFORE any early return
    const liveWireIds = new Set();
    let lessonComplete = false;
    let robotState = {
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
      summary: 'Fix circuit errors in RoboLab to power your robot.',
    };

    // Empty / missing battery checks
    if (parts.length === 0) {
      return finalize('info', 'Drag a Battery and other parts from the left library to begin!');
    }
    if (batteries.length === 0) {
      errors.push({
        code: 'NO_BATTERY',
        title: 'No power source',
        message: 'Add a Battery Pack from the left library so electricity has somewhere to start.',
      });
      return finalize('error', errors[0].message);
    }

    // Build electrical graph (wires + closed switches + breadboard internal rails)
    const adj = new Map();
    const wireAdj = new Map(); // track wireIds for highlighting
    const connectedTerminals = new Set();

    function addEdge(a, b, meta) {
      if (!adj.has(a)) adj.set(a, []);
      if (!adj.has(b)) adj.set(b, []);
      adj.get(a).push({ to: b, meta });
      adj.get(b).push({ to: a, meta });
    }

    // Validate wires exist on real parts
    const validWires = [];
    for (const w of wires) {
      if (!w.from || !w.to || !partMap.has(w.from.partId) || !partMap.has(w.to.partId)) {
        warnings.push({
          code: 'DISCONNECTED_WIRE',
          title: 'Disconnected wire',
          message: 'One wire is not attached to valid components. Select and delete it.',
        });
        highlights.wireIds.add(w.id);
        continue;
      }
      const a = tid(w.from.partId, w.from.side);
      const b = tid(w.to.partId, w.to.side);
      if (a === b) continue;
      validWires.push(w);
      connectedTerminals.add(a);
      connectedTerminals.add(b);
      addEdge(a, b, { kind: 'wire', wireId: w.id });
      if (!wireAdj.has(w.id)) wireAdj.set(w.id, [a, b]);
    }

    // Breadboard internal rails: R1-R2-R3 share top rail, B1-B2-B3 share bottom rail
    for (const bb of breadboards) {
      addEdge(tid(bb.id, 'R1'), tid(bb.id, 'R2'), { kind: 'rail', partId: bb.id });
      addEdge(tid(bb.id, 'R2'), tid(bb.id, 'R3'), { kind: 'rail', partId: bb.id });
      addEdge(tid(bb.id, 'B1'), tid(bb.id, 'B2'), { kind: 'rail', partId: bb.id });
      addEdge(tid(bb.id, 'B2'), tid(bb.id, 'B3'), { kind: 'rail', partId: bb.id });
    }

    // Closed switches conduct
    for (const sw of switches) {
      if (sw.closed) {
        addEdge(tid(sw.id, 'A'), tid(sw.id, 'B'), { kind: 'switch', partId: sw.id });
      }
    }

    // Helper: BFS reachability with optional blocked node set
    function findPath(start, goal, blockedNodes = new Set(), includeResistors = true) {
      if (blockedNodes.has(start) || blockedNodes.has(goal)) return null;
      const queue = [{ node: start, path: [start], wires: [] }];
      const visited = new Set([start]);

      while (queue.length) {
        const cur = queue.shift();
        if (cur.node === goal) return cur;
        const edges = adj.get(cur.node) || [];
        for (const e of edges) {
          if (visited.has(e.to) || blockedNodes.has(e.to)) continue;
          visited.add(e.to);
          queue.push({
            node: e.to,
            path: [...cur.path, e.to],
            wires: e.meta && e.meta.wireId ? [...cur.wires, e.meta.wireId] : cur.wires,
          });
        }
      }
      return null;
    }

    // Build passive conductance graph INCLUDING resistors so we can tell if a path goes through a load
    const resistorAdj = new Map();
    function addResEdge(a, b, rId) {
      if (!resistorAdj.has(a)) resistorAdj.set(a, []);
      if (!resistorAdj.has(b)) resistorAdj.set(b, []);
      resistorAdj.get(a).push({ to: b, rId });
      resistorAdj.get(b).push({ to: a, rId });
    }
    for (const r of resistors) {
      addResEdge(tid(r.id, 'A'), tid(r.id, 'B'), r.id);
    }

    function canReachWithResistors(start, goal, blockedNodes = new Set()) {
      if (blockedNodes.has(start) || blockedNodes.has(goal)) return null;
      const queue = [{ node: start, usedResistors: [], wires: [] }];
      const best = new Set([start]);
      while (queue.length) {
        const cur = queue.shift();
        if (cur.node === goal) return cur;
        for (const e of (adj.get(cur.node) || [])) {
          if (best.has(e.to) || blockedNodes.has(e.to)) continue;
          best.add(e.to);
          queue.push({
            node: e.to,
            usedResistors: cur.usedResistors,
            wires: e.meta && e.meta.wireId ? [...cur.wires, e.meta.wireId] : cur.wires,
          });
        }
        for (const e of (resistorAdj.get(cur.node) || [])) {
          if (best.has(e.to) || blockedNodes.has(e.to)) continue;
          best.add(e.to);
          queue.push({
            node: e.to,
            usedResistors: [...cur.usedResistors, e.rId],
            wires: cur.wires,
          });
        }
      }
      return null;
    }

    // Check dangling single-ended components (only warning if wires exist)

    // Primary battery (or highest voltage battery connected)
    const bat = batteries[0];
    const batPos = tid(bat.id, 'POS');
    const batNeg = tid(bat.id, 'NEG');
    const batVolts = Number(bat.volts || 6);

    // 1. SHORT CIRCUIT CHECK (direct copper/switch/breadboard path bat+ to bat- bypassing all loads!)
    const shortPath = findPath(batPos, batNeg);
    if (shortPath) {
      highlights.partIds.add(bat.id);
      shortPath.wires.forEach((wid) => highlights.wireIds.add(wid));
      effects.push({ type: 'spark', partId: bat.id });
      errors.push({
        code: 'SHORT_CIRCUIT',
        title: 'Short Circuit Detected!',
        message: 'Battery (+) connects straight to Battery (−) with NO load in between! That heats the battery and makes sparks.',
      });
      componentStates[bat.id].burned = true;
      return finalize('error', errors[0].message, { isShort: true });
    }

    // Helper: check if a two-terminal part is powered forward or reverse
    function checkTwoTerminalLoad(part, sideA, sideB, allowResistorSeries = true) {
      const a = tid(part.id, sideA);
      const b = tid(part.id, sideB);
      const blocked = new Set([a, b]);
      const fn = allowResistorSeries ? canReachWithResistors : findPath;

      const fwd1 = fn(batPos, a, new Set([b]));
      const fwd2 = fn(b, batNeg, new Set([a]));
      if (fwd1 && fwd2) {
        return {
          ok: true,
          dir: 'forward',
          resistors: [...(fwd1.usedResistors || []), ...(fwd2.usedResistors || [])],
          wires: [...(fwd1.wires || []), ...(fwd2.wires || [])],
        };
      }
      const rev1 = fn(batPos, b, new Set([a]));
      const rev2 = fn(a, batNeg, new Set([b]));
      if (rev1 && rev2) {
        return {
          ok: true,
          dir: 'reverse',
          resistors: [...(rev1.usedResistors || []), ...(rev2.usedResistors || [])],
          wires: [...(rev1.wires || []), ...(rev2.wires || [])],
        };
      }
      return { ok: false, dir: 'none', resistors: [], wires: [] };
    }

    // Helper: check if a power pin (VCC) and ground pin (GND) of a module reach battery + and -
    function checkModulePower(part, vccSide = 'VCC', gndSide = 'GND') {
      const vcc = tid(part.id, vccSide);
      const gnd = tid(part.id, gndSide);
      const p1 = canReachWithResistors(batPos, vcc, new Set([gnd]));
      const p2 = canReachWithResistors(gnd, batNeg, new Set([vcc]));
      if (p1 && p2) {
        return { ok: true, reversed: false, wires: [...p1.wires, ...p2.wires] };
      }
      const r1 = canReachWithResistors(batPos, gnd, new Set([vcc]));
      const r2 = canReachWithResistors(vcc, batNeg, new Set([gnd]));
      if (r1 && r2) {
        return { ok: true, reversed: true, wires: [...r1.wires, ...r2.wires] };
      }
      return { ok: false, reversed: false, wires: [] };
    }

    // Evaluate modules first
    const poweredMcus = new Set();
    for (const mcu of mcus) {
      const p = checkModulePower(mcu, 'VCC', 'GND');
      if (p.ok && p.reversed) {
        highlights.partIds.add(mcu.id);
        p.wires.forEach((w) => highlights.wireIds.add(w));
        componentStates[mcu.id].burned = true;
        effects.push({ type: 'smoke', partId: mcu.id });
        errors.push({
          code: 'REVERSE_POLARITY_MCU',
          title: 'SparkUno Polarity Reversed!',
          message: 'VIN (+) and GND (−) on SparkUno are swapped. Swap them back so the brain stays safe!',
        });
      } else if (p.ok && batVolts > 9) {
        highlights.partIds.add(mcu.id);
        componentStates[mcu.id].burned = true;
        effects.push({ type: 'spark', partId: mcu.id });
        errors.push({
          code: 'OVERVOLTAGE',
          title: 'Incompatible Voltage on SparkUno!',
          message: `SparkUno is rated for 5V–9V, but got ${batVolts}V. Switch your battery to 6V!`,
        });
      } else if (p.ok) {
        poweredMcus.add(mcu.id);
        componentStates[mcu.id].powered = true;
        componentStates[mcu.id].active = true;
        p.wires.forEach((w) => liveWireIds.add(w));
        effects.push({ type: 'glow', partId: mcu.id });
      }
    }

    // Evaluate Motor Drivers
    const poweredDrivers = new Set();
    const mcuControlledDrivers = new Set();
    for (const drv of drivers) {
      const p = checkModulePower(drv, 'VCC', 'GND');
      if (p.ok && p.reversed) {
        highlights.partIds.add(drv.id);
        errors.push({
          code: 'REVERSE_POLARITY_DRIVER',
          title: 'Motor Driver Polarity Reversed',
          message: 'Swap VCC and GND on the Motor Driver so VCC goes to Battery (+).',
        });
      } else if (p.ok && batVolts > 12) {
        highlights.partIds.add(drv.id);
        componentStates[drv.id].burned = true;
        errors.push({
          code: 'OVERVOLTAGE',
          title: 'Motor Driver Overvoltage',
          message: `Motor driver received ${batVolts}V. Use a 6V battery for safe classroom robotics.`,
        });
      } else if (p.ok) {
        poweredDrivers.add(drv.id);
        componentStates[drv.id].powered = true;
        componentStates[drv.id].active = true;
        p.wires.forEach((w) => liveWireIds.add(w));
        // Check if SparkUno D1/D2 sends signal to Driver IN1
        for (const mcuId of poweredMcus) {
          if (findPath(tid(mcuId, 'D1'), tid(drv.id, 'IN1')) || findPath(tid(mcuId, 'D2'), tid(drv.id, 'IN1'))) {
            mcuControlledDrivers.add(drv.id);
          }
        }
      }
    }

    // Evaluate Ultrasonic & IR sensors
    let activeUltrasonic = null;
    for (const u of ultrasonics) {
      const p = checkModulePower(u, 'VCC', 'GND');
      if (p.ok && !p.reversed) {
        if (batVolts > 9) {
          highlights.partIds.add(u.id);
          componentStates[u.id].burned = true;
          effects.push({ type: 'smoke', partId: u.id });
          errors.push({
            code: 'OVERVOLTAGE',
            title: 'Ultrasonic Sensor Overvoltage!',
            message: `Ultrasonic sensor likes 5V–6V, but got ${batVolts}V. Switch to 6V!`,
          });
        } else {
          componentStates[u.id].powered = true;
          componentStates[u.id].active = true;
          p.wires.forEach((w) => liveWireIds.add(w));
          let linkedToMcu = false;
          for (const mcuId of poweredMcus) {
            const sigPath = findPath(tid(u.id, 'TRIG'), tid(mcuId, 'A0')) || findPath(tid(u.id, 'TRIG'), tid(mcuId, 'D2'));
            if (sigPath) {
              linkedToMcu = true;
              sigPath.wires.forEach((w) => liveWireIds.add(w));
            }
          }
          activeUltrasonic = { part: u, linkedToMcu };
        }
      }
    }

    let activeIR = null;
    for (const ir of irSensors) {
      const p = checkModulePower(ir, 'VCC', 'GND');
      if (p.ok && !p.reversed && batVolts <= 9) {
        componentStates[ir.id].powered = true;
        componentStates[ir.id].active = true;
        p.wires.forEach((w) => liveWireIds.add(w));
        activeIR = ir;
      }
    }

    // Evaluate Servo
    let activeServo = null;
    for (const sv of servos) {
      const p = checkModulePower(sv, 'VCC', 'GND');
      if (p.ok && !p.reversed) {
        if (batVolts > 9) {
          highlights.partIds.add(sv.id);
          componentStates[sv.id].burned = true;
          effects.push({ type: 'smoke', partId: sv.id });
          errors.push({
            code: 'OVERVOLTAGE',
            title: 'Servo Motor Burned Out!',
            message: `Servo motors are rated for 5–6V, not ${batVolts}V! Lower the battery voltage.`,
          });
        } else {
          componentStates[sv.id].powered = true;
          componentStates[sv.id].active = true;
          p.wires.forEach((w) => liveWireIds.add(w));
          activeServo = sv;
        }
      }
    }

    // Evaluate DC Motors (either directly powered OR via powered Motor Driver!)
    let anyMotorForward = false;
    let anyMotorReverse = false;
    let anyMotorViaDriver = false;
    let anyMotorBurned = false;

    for (const m of motors) {
      // Direct check
      const direct = checkTwoTerminalLoad(m, 'A', 'B', true);
      if (direct.ok) {
        direct.wires.forEach((w) => liveWireIds.add(w));
        if (batVolts > 9) {
          componentStates[m.id].burned = true;
          anyMotorBurned = true;
          highlights.partIds.add(m.id);
          effects.push({ type: 'smoke', partId: m.id });
          errors.push({
            code: 'OVERVOLTAGE',
            title: 'Motor Burned Out!',
            message: `This DC motor is rated for 6V, but got ${batVolts}V! Always match battery voltage to your motor.`,
          });
        } else {
          componentStates[m.id].powered = true;
          componentStates[m.id].spin = direct.dir;
          componentStates[m.id].reversed = direct.dir === 'reverse';
          if (direct.dir === 'forward') anyMotorForward = true;
          if (direct.dir === 'reverse') anyMotorReverse = true;
        }
        continue;
      }

      // Check via powered Motor Driver
      for (const drvId of poweredDrivers) {
        const out1 = tid(drvId, 'OUT1');
        const out2 = tid(drvId, 'OUT2');
        const mA = tid(m.id, 'A');
        const mB = tid(m.id, 'B');
        const f1 = findPath(out1, mA);
        const f2 = findPath(out2, mB);
        const r1 = findPath(out1, mB);
        const r2 = findPath(out2, mA);

        if ((f1 && f2) || (r1 && r2)) {
          if (batVolts > 9) {
            componentStates[m.id].burned = true;
            anyMotorBurned = true;
            highlights.partIds.add(m.id);
            effects.push({ type: 'smoke', partId: m.id });
            errors.push({
              code: 'OVERVOLTAGE',
              title: 'Motor Overvoltage via Driver!',
              message: `Battery is ${batVolts}V, too strong for this 6V DC motor. Switch to 6V!`,
            });
          } else {
            const isFwd = !!(f1 && f2);
            componentStates[m.id].powered = true;
            componentStates[m.id].spin = isFwd ? 'forward' : 'reverse';
            componentStates[m.id].reversed = !isFwd;
            anyMotorViaDriver = true;
            if (isFwd) anyMotorForward = true;
            else anyMotorReverse = true;
            const pathWires = isFwd ? [...f1.wires, ...f2.wires] : [...r1.wires, ...r2.wires];
            pathWires.forEach((w) => liveWireIds.add(w));
          }
        }
      }
    }

    // Evaluate LEDs
    let anyLedLit = false;
    for (const led of leds) {
      const res = checkTwoTerminalLoad(led, 'A', 'K', true);
      if (res.ok) {
        res.wires.forEach((w) => liveWireIds.add(w));
        if (res.dir === 'reverse') {
          highlights.partIds.add(led.id);
          warnings.push({
            code: 'LED_REVERSED',
            title: 'LED Connected Backwards',
            message: 'LEDs only flow one way! Connect Battery (+) to LED (+) and LED (−) to Battery (−).',
          });
        } else if (batVolts >= 5 && res.resistors.length === 0) {
          componentStates[led.id].burned = true;
          highlights.partIds.add(led.id);
          effects.push({ type: 'spark', partId: led.id });
          errors.push({
            code: 'LED_NO_RESISTOR',
            title: 'LED Burned — Missing Resistor!',
            message: `Without a resistor, ${batVolts}V pushes too much current through the LED! Add a 220Ω resistor in series.`,
          });
        } else if (batVolts > 12) {
          componentStates[led.id].burned = true;
          highlights.partIds.add(led.id);
          effects.push({ type: 'spark', partId: led.id });
          errors.push({
            code: 'OVERVOLTAGE',
            title: 'Voltage Too High for LED!',
            message: `Lower the battery voltage so the LED stays safe.`,
          });
        } else {
          componentStates[led.id].powered = true;
          componentStates[led.id].lit = true;
          anyLedLit = true;
          effects.push({ type: 'glow', partId: led.id });
        }
      }
    }

    // Evaluate Buzzers
    let anyBuzzerOn = false;
    for (const buz of buzzers) {
      const res = checkTwoTerminalLoad(buz, 'A', 'B', true);
      if (res.ok) {
        res.wires.forEach((w) => liveWireIds.add(w));
        if (batVolts > 9) {
          componentStates[buz.id].burned = true;
          highlights.partIds.add(buz.id);
          effects.push({ type: 'smoke', partId: buz.id });
          errors.push({
            code: 'OVERVOLTAGE',
            title: 'Buzzer Overheated!',
            message: `Buzzer is rated for 5–6V, but got ${batVolts}V. Use a 6V battery!`,
          });
        } else if (res.dir === 'reverse') {
          highlights.partIds.add(buz.id);
          warnings.push({
            code: 'BUZZER_REVERSED',
            title: 'Buzzer Polarity Reversed',
            message: 'Swap the wires so Battery (+) goes into Buzzer (+) for a loud clear beep!',
          });
        } else {
          componentStates[buz.id].powered = true;
          componentStates[buz.id].beeping = true;
          anyBuzzerOn = true;
          effects.push({ type: 'beep', partId: buz.id });
        }
      }
    }

    // Detect open switches blocking an otherwise unconnected circuit
    const openSwitches = switches.filter((sw) => !sw.closed);
    const anyLoadPowered =
      anyMotorForward || anyMotorReverse || anyLedLit || anyBuzzerOn ||
      poweredMcus.size > 0 || poweredDrivers.size > 0 || !!activeUltrasonic || !!activeIR || !!activeServo;

    if (!anyLoadPowered && errors.length === 0 && warnings.length === 0) {
      if (validWires.length === 0) {
        errors.push({
          code: 'INCOMPLETE',
          title: 'No wires yet',
          message: 'Click a terminal dot on one part, then click another terminal dot to draw a wire!',
        });
      } else if (openSwitches.length > 0) {
        openSwitches.forEach((s) => highlights.partIds.add(s.id));
        errors.push({
          code: 'OPEN_SWITCH',
          title: 'Switch is Open!',
          message: 'Your switch is OPEN like a raised drawbridge. Click the switch body to close it, then press Run!',
        });
      } else {
        // Check for unconnected parts
        const floating = parts.filter((p) => {
          if (p.type === 'battery') return false;
          return ![...connectedTerminals].some((t) => t.startsWith(p.id + '::'));
        });
        floating.forEach((p) => highlights.partIds.add(p.id));
        errors.push({
          code: 'INCOMPLETE',
          title: 'Circuit Not Complete',
          message: 'Trace the path from Battery (+) through your part(s) and all the way back to Battery (−). Check for missing wires!',
        });
      }
    }

    // Reverse polarity warning on motor
    if (anyMotorReverse && !anyMotorForward && errors.length === 0) {
      warnings.push({
        code: 'REVERSE_POLARITY',
        title: 'Motor Spinning Backward!',
        message: 'Battery (+) is connected to Motor B instead of A. Harmless for a DC motor — great for reversing!',
      });
    }

    // Compute Robot Arena hardware bridge state
    const autonomousReady =
      poweredMcus.size > 0 &&
      !!activeUltrasonic &&
      activeUltrasonic.linkedToMcu &&
      anyMotorViaDriver &&
      errors.length === 0;

    robotState = {
      powered: anyMotorForward || anyMotorReverse || poweredMcus.size > 0,
      motorDir: anyMotorForward ? 'forward' : anyMotorReverse ? 'reverse' : 'stop',
      hasLed: anyLedLit,
      hasBuzzer: anyBuzzerOn,
      hasUltrasonic: !!activeUltrasonic,
      hasIR: !!activeIR,
      hasServo: !!activeServo,
      servoAngle: activeServo ? Number(activeServo.angle ?? 90) : 90,
      hasDriver: anyMotorViaDriver || poweredDrivers.size > 0,
      hasMcu: poweredMcus.size > 0,
      autonomous: autonomousReady,
      sensorDistanceCm: activeUltrasonic ? Number(activeUltrasonic.part.distanceCm ?? 42) : 42,
      summary: autonomousReady
        ? 'Autonomous Mode ready! SparkUno + Ultrasonic + Motor Driver + Motor are all wired!'
        : anyMotorForward
          ? 'Drive Motor wired forward! Add SparkUno + Ultrasonic + Driver for autonomous obstacle avoidance.'
          : anyMotorReverse
            ? 'Drive Motor wired in reverse! Test backward driving in the Arena.'
            : 'No powered drive motor yet — finish your circuit in RoboLab first.',
    };

    // Lesson Goal evaluation
    lessonComplete = false;
    let lessonMessage = null;
    if (goalKey === 'motor_forward' && anyMotorForward && errors.length === 0) {
      lessonComplete = true;
      lessonMessage = 'Woohoo! The motor is spinning forward — Level 1 complete!';
    } else if (goalKey === 'motor_reverse' && anyMotorReverse && !anyMotorForward && errors.length === 0) {
      lessonComplete = true;
      lessonMessage = 'Awesome! You reversed polarity and spun the motor backward — Level 2 complete!';
    } else if (goalKey === 'led_safe' && anyLedLit && errors.length === 0) {
      lessonComplete = true;
      lessonMessage = 'Shine on! Your LED glows safely through the resistor — Level 3 complete!';
    } else if (goalKey === 'safety_trio') {
      if (anyMotorBurned) {
        return finalize('error', 'Motor burned with 12V! Step 2 done! Now switch back to 6V and wire safely.', {
          isOvervolt: true,
        });
      }
      if (safetyProgress.shorted && safetyProgress.overvolted && anyMotorForward && errors.length === 0) {
        lessonComplete = true;
        lessonMessage = 'Safety Hero! You tested a short, saw overvoltage, AND fixed it safely!';
      }
    } else if (goalKey === 'buzzer_on' && anyBuzzerOn && errors.length === 0) {
      lessonComplete = true;
      lessonMessage = 'BEEP BEEP! Your alarm buzzer circuit works — Level complete!';
    } else if (goalKey === 'breadboard_dual' && breadboards.length > 0 && anyMotorForward && anyLedLit && errors.length === 0) {
      lessonComplete = true;
      lessonMessage = 'Clean build! Both your Motor and protected LED share power via the Breadboard!';
    } else if (goalKey === 'driver_motor' && anyMotorViaDriver && errors.length === 0) {
      lessonComplete = true;
      lessonMessage = 'Powerhouse! Your Motor Driver is safely spinning the DC motor!';
    } else if (goalKey === 'sensor_brain' && poweredMcus.size > 0 && activeUltrasonic && activeUltrasonic.linkedToMcu && errors.length === 0) {
      lessonComplete = true;
      lessonMessage = `SparkUno is reading the Ultrasonic Sensor (${activeUltrasonic.part.distanceCm ?? 35} cm)!`;
    } else if (goalKey === 'autonomous_rover' && autonomousReady) {
      lessonComplete = true;
      lessonMessage = 'INCREDIBLE! Your Autonomous Rover circuit is complete — click "Test in Arena"!';
    }

    // Choose headline status & message
    if (errors.length > 0) {
      return finalize('error', errors[0].message, { isOvervolt: anyMotorBurned });
    }
    if (lessonComplete) {
      return finalize('ok', lessonMessage);
    }
    if (warnings.length > 0) {
      return finalize('warn', warnings[0].message);
    }

    const activeBits = [];
    if (anyMotorForward) activeBits.push('motor spinning forward');
    if (anyMotorReverse) activeBits.push('motor spinning backward');
    if (anyLedLit) activeBits.push('LED glowing safely');
    if (anyBuzzerOn) activeBits.push('buzzer beeping');
    if (activeUltrasonic) activeBits.push(`ultrasonic reading ${activeUltrasonic.part.distanceCm ?? 42} cm`);
    if (activeIR) activeBits.push('IR sensor active');
    if (activeServo) activeBits.push(`servo at ${activeServo.angle ?? 90}°`);
    if (poweredMcus.size > 0) activeBits.push('SparkUno brain online');

    const okMsg = activeBits.length
      ? `Circuit running! (${activeBits.join(', ')})`
      : 'Circuit checked — everything looks safe!';
    return finalize('ok', okMsg);

    function finalize(status, message, flags = {}) {
      return {
        status,
        message,
        errors,
        warnings,
        highlights: {
          partIds: [...highlights.partIds],
          wireIds: [...highlights.wireIds],
        },
        liveWireIds: [...liveWireIds],
        effects,
        componentStates,
        robotState,
        lessonComplete: typeof lessonComplete === 'boolean' ? lessonComplete : false,
        flags,
      };
    }
  }

  return { evaluateCircuit, tid };
});
