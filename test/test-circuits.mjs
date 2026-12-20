import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { evaluateCircuit } = require('../js/circuit-engine.js');

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log(`✅ ${name}`);
}

const w = (id, aP, aS, bP, bS) => ({ id, from: { partId: aP, side: aS }, to: { partId: bP, side: bS } });

// 1. Level 1: Forward motor with closed switch
test('Level 1: 6V motor forward spins & completes goal', () => {
  const parts = [
    { id: 'bat', type: 'battery', volts: 6 },
    { id: 'sw', type: 'switch', closed: true },
    { id: 'mot', type: 'motor' },
  ];
  const wires = [
    w('w1', 'bat', 'POS', 'sw', 'A'),
    w('w2', 'sw', 'B', 'mot', 'A'),
    w('w3', 'mot', 'B', 'bat', 'NEG'),
  ];
  const r = evaluateCircuit(parts, wires, { goalKey: 'motor_forward' });
  assert.equal(r.status, 'ok');
  assert.equal(r.lessonComplete, true);
  assert.equal(r.componentStates.mot.spin, 'forward');
  assert.equal(r.robotState.motorDir, 'forward');
});

// 2. Open switch error
test('Open switch is detected and highlighted', () => {
  const parts = [
    { id: 'bat', type: 'battery', volts: 6 },
    { id: 'sw', type: 'switch', closed: false },
    { id: 'mot', type: 'motor' },
  ];
  const wires = [
    w('w1', 'bat', 'POS', 'sw', 'A'),
    w('w2', 'sw', 'B', 'mot', 'A'),
    w('w3', 'mot', 'B', 'bat', 'NEG'),
  ];
  const r = evaluateCircuit(parts, wires, { goalKey: 'motor_forward' });
  assert.equal(r.status, 'error');
  assert.equal(r.errors[0].code, 'OPEN_SWITCH');
  assert.ok(r.highlights.partIds.includes('sw'));
});

// 3. Level 2: Reverse polarity motor
test('Level 2: Reversed polarity spins motor backward & completes goal', () => {
  const parts = [
    { id: 'bat', type: 'battery', volts: 6 },
    { id: 'mot', type: 'motor' },
  ];
  const wires = [
    w('w1', 'bat', 'POS', 'mot', 'B'),
    w('w2', 'mot', 'A', 'bat', 'NEG'),
  ];
  const r = evaluateCircuit(parts, wires, { goalKey: 'motor_reverse' });
  assert.equal(r.status, 'ok');
  assert.equal(r.lessonComplete, true);
  assert.equal(r.componentStates.mot.spin, 'reverse');
});

// 4. Level 3: Safe LED with 220Ω resistor
test('Level 3: LED with resistor glows safely & completes goal', () => {
  const parts = [
    { id: 'bat', type: 'battery', volts: 6 },
    { id: 'res', type: 'resistor', ohms: 220 },
    { id: 'led', type: 'led' },
  ];
  const wires = [
    w('w1', 'bat', 'POS', 'res', 'A'),
    w('w2', 'res', 'B', 'led', 'A'),
    w('w3', 'led', 'K', 'bat', 'NEG'),
  ];
  const r = evaluateCircuit(parts, wires, { goalKey: 'led_safe' });
  assert.equal(r.status, 'ok');
  assert.equal(r.lessonComplete, true);
  assert.equal(r.componentStates.led.lit, true);
});

// 5. LED without resistor burns
test('LED without resistor triggers LED_NO_RESISTOR + spark', () => {
  const parts = [
    { id: 'bat', type: 'battery', volts: 6 },
    { id: 'led', type: 'led' },
  ];
  const wires = [
    w('w1', 'bat', 'POS', 'led', 'A'),
    w('w2', 'led', 'K', 'bat', 'NEG'),
  ];
  const r = evaluateCircuit(parts, wires);
  assert.equal(r.status, 'error');
  assert.equal(r.errors[0].code, 'LED_NO_RESISTOR');
  assert.ok(r.effects.some((e) => e.type === 'spark' && e.partId === 'led'));
});

// 6. LED reversed polarity warns
test('LED wired backward gives LED_REVERSED warning', () => {
  const parts = [
    { id: 'bat', type: 'battery', volts: 6 },
    { id: 'res', type: 'resistor', ohms: 220 },
    { id: 'led', type: 'led' },
  ];
  const wires = [
    w('w1', 'bat', 'POS', 'res', 'A'),
    w('w2', 'res', 'B', 'led', 'K'),
    w('w3', 'led', 'A', 'bat', 'NEG'),
  ];
  const r = evaluateCircuit(parts, wires);
  assert.equal(r.status, 'warn');
  assert.equal(r.warnings[0].code, 'LED_REVERSED');
});

// 7. Short circuit detection & sparks
test('Short circuit directly across battery triggers SHORT_CIRCUIT + spark', () => {
  const parts = [{ id: 'bat', type: 'battery', volts: 6 }];
  const wires = [w('w1', 'bat', 'POS', 'bat', 'NEG')];
  const r = evaluateCircuit(parts, wires);
  assert.equal(r.status, 'error');
  assert.equal(r.errors[0].code, 'SHORT_CIRCUIT');
  assert.ok(r.highlights.wireIds.includes('w1'));
  assert.ok(r.effects.some((e) => e.type === 'spark'));
});

// 8. Overvoltage burns 6V motor on 12V battery
test('12V battery burns 6V DC motor', () => {
  const parts = [
    { id: 'bat', type: 'battery', volts: 12 },
    { id: 'mot', type: 'motor' },
  ];
  const wires = [
    w('w1', 'bat', 'POS', 'mot', 'A'),
    w('w2', 'mot', 'B', 'bat', 'NEG'),
  ];
  const r = evaluateCircuit(parts, wires);
  assert.equal(r.status, 'error');
  assert.equal(r.errors[0].code, 'OVERVOLTAGE');
  assert.equal(r.componentStates.mot.burned, true);
  assert.ok(r.effects.some((e) => e.type === 'smoke'));
});

// 9. Disconnected wire warning
test('Disconnected wire referencing missing part is flagged', () => {
  const parts = [{ id: 'bat', type: 'battery', volts: 6 }, { id: 'mot', type: 'motor' }];
  const wires = [w('bad', 'bat', 'POS', 'ghost', 'A')];
  const r = evaluateCircuit(parts, wires);
  assert.ok(r.warnings.some((x) => x.code === 'DISCONNECTED_WIRE'));
  assert.ok(r.highlights.wireIds.includes('bad'));
});

// 10. Level 5: Buzzer circuit
test('Level 5: Buzzer rings with 6V battery', () => {
  const parts = [
    { id: 'bat', type: 'battery', volts: 6 },
    { id: 'buz', type: 'buzzer' },
  ];
  const wires = [
    w('w1', 'bat', 'POS', 'buz', 'A'),
    w('w2', 'buz', 'B', 'bat', 'NEG'),
  ];
  const r = evaluateCircuit(parts, wires, { goalKey: 'buzzer_on' });
  assert.equal(r.status, 'ok');
  assert.equal(r.lessonComplete, true);
  assert.equal(r.componentStates.buz.beeping, true);
});

// 11. Level 6: Breadboard powers both Motor & protected LED
test('Level 6: Mini Breadboard dual load completes goal', () => {
  const parts = [
    { id: 'bat', type: 'battery', volts: 6 },
    { id: 'bb', type: 'breadboard' },
    { id: 'mot', type: 'motor' },
    { id: 'res', type: 'resistor', ohms: 220 },
    { id: 'led', type: 'led' },
  ];
  const wires = [
    w('w1', 'bat', 'POS', 'bb', 'R1'),
    w('w2', 'bat', 'NEG', 'bb', 'B1'),
    w('w3', 'bb', 'R2', 'mot', 'A'),
    w('w4', 'mot', 'B', 'bb', 'B2'),
    w('w5', 'bb', 'R3', 'res', 'A'),
    w('w6', 'res', 'B', 'led', 'A'),
    w('w7', 'led', 'K', 'bb', 'B3'),
  ];
  const r = evaluateCircuit(parts, wires, { goalKey: 'breadboard_dual' });
  assert.equal(r.status, 'ok');
  assert.equal(r.lessonComplete, true);
  assert.equal(r.componentStates.mot.spin, 'forward');
  assert.equal(r.componentStates.led.lit, true);
});

// 12. Level 7: Motor driver drives motor
test('Level 7: Motor Driver drives DC Motor', () => {
  const parts = [
    { id: 'bat', type: 'battery', volts: 6 },
    { id: 'drv', type: 'motor_driver' },
    { id: 'mot', type: 'motor' },
  ];
  const wires = [
    w('w1', 'bat', 'POS', 'drv', 'VCC'),
    w('w2', 'bat', 'NEG', 'drv', 'GND'),
    w('w3', 'drv', 'OUT1', 'mot', 'A'),
    w('w4', 'drv', 'OUT2', 'mot', 'B'),
  ];
  const r = evaluateCircuit(parts, wires, { goalKey: 'driver_motor' });
  assert.equal(r.status, 'ok');
  assert.equal(r.lessonComplete, true);
  assert.equal(r.robotState.hasDriver, true);
});

// 13. Level 9: Full Autonomous Rover (MCU + Ultrasonic + Driver + Motor + LED + IR + Servo)
test('Level 9: Autonomous Rover powers all modules & enables Arena Autonomy', () => {
  const parts = [
    { id: 'bat', type: 'battery', volts: 6 },
    { id: 'mcu', type: 'mcu' },
    { id: 'ult', type: 'ultrasonic', distanceCm: 28 },
    { id: 'ir', type: 'ir_sensor' },
    { id: 'sv', type: 'servo', angle: 120 },
    { id: 'drv', type: 'motor_driver' },
    { id: 'mot', type: 'motor' },
    { id: 'res', type: 'resistor', ohms: 220 },
    { id: 'led', type: 'led' },
  ];
  const wires = [
    w('w1', 'bat', 'POS', 'mcu', 'VCC'), w('w2', 'bat', 'NEG', 'mcu', 'GND'),
    w('w3', 'bat', 'POS', 'ult', 'VCC'), w('w4', 'bat', 'NEG', 'ult', 'GND'),
    w('w5', 'bat', 'POS', 'ir', 'VCC'),  w('w6', 'bat', 'NEG', 'ir', 'GND'),
    w('w7', 'bat', 'POS', 'sv', 'VCC'),  w('w8', 'bat', 'NEG', 'sv', 'GND'),
    w('w9', 'bat', 'POS', 'drv', 'VCC'), w('w10', 'bat', 'NEG', 'drv', 'GND'),
    w('w11', 'ult', 'TRIG', 'mcu', 'A0'),
    w('w12', 'mcu', 'D1', 'drv', 'IN1'),
    w('w13', 'drv', 'OUT1', 'mot', 'A'), w('w14', 'drv', 'OUT2', 'mot', 'B'),
    w('w15', 'bat', 'POS', 'res', 'A'), w('w16', 'res', 'B', 'led', 'A'), w('w17', 'led', 'K', 'bat', 'NEG'),
  ];
  const r = evaluateCircuit(parts, wires, { goalKey: 'autonomous_rover' });
  assert.equal(r.status, 'ok');
  assert.equal(r.lessonComplete, true);
  assert.equal(r.robotState.autonomous, true);
  assert.equal(r.robotState.hasUltrasonic, true);
  assert.equal(r.robotState.hasIR, true);
  assert.equal(r.robotState.hasServo, true);
  assert.equal(r.robotState.servoAngle, 120);
  assert.equal(r.robotState.hasLed, true);
});

// 14. Reversed polarity on SparkUno MCU is caught
test('Reversed polarity on SparkUno is caught safely', () => {
  const parts = [
    { id: 'bat', type: 'battery', volts: 6 },
    { id: 'mcu', type: 'mcu' },
  ];
  const wires = [
    w('w1', 'bat', 'POS', 'mcu', 'GND'),
    w('w2', 'bat', 'NEG', 'mcu', 'VCC'),
  ];
  const r = evaluateCircuit(parts, wires);
  assert.equal(r.status, 'error');
  assert.equal(r.errors[0].code, 'REVERSE_POLARITY_MCU');
});

console.log(`\n🎉 All ${passed} RoboSpark circuit engine tests passed!`);
