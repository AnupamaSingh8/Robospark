# RoboSpark — Testing & Hackathon Guide

## 1. Quick Launch
Open `Robospark/index.html` directly by double-clicking it — no build step, no npm install, no server required!
(Or run `python3 -m http.server 8000` inside `Robospark/` and visit `http://localhost:8000`.)

## 2. Automated Circuit Tests
```bash
node Robospark/test/test-circuits.mjs
```
Covers all 12 hardware parts, Levels 1–9, short circuits, overvoltage, open switches, LED resistor checks, reverse polarity, and disconnected wires.

## 3. Beginner Usability Test Checklist
- [ ] First-time student opens Home → understands what RoboSpark does in 5 seconds
- [ ] Plays with Sparky mascot moods on the landing page
- [ ] Clicks **Start Learning** → explores Roadmap → opens Level 1 objectives
- [ ] Flips at least 3 Hardware Flashcards (LED, Resistor, Ultrasonic)
- [ ] In RoboLab: drags components, wires terminals, toggles switch, tests undo/redo & zoom
- [ ] Causes a deliberate fault (e.g., 12V on 6V motor, LED without resistor, or short circuit) and clicks **Ask Sparky**
- [ ] Fixes the error and receives bonus **Bug Fixer** XP + badge
- [ ] Opens **Simulate → Load Autonomous Rover → Start** and watches the robot dodge obstacles to reach the Goal
- [ ] Saves and copies a share link in **Free Build** mode
- [ ] Opens **Schools** tab, switches language (EN/HI/ES), toggles Low-Bandwidth mode, creates a classroom

## 4. 3-Minute Hackathon Pitch & Live Demo Script
1. **Hook (20s):** Show the 3 walls beginners hit — expensive kits, fear of breaking parts, confusing silent errors.
2. **Product Intro (25s):** Home page + **Sparky** mascot + Learn / Build / Simulate separation.
3. **Learn Flow (30s):** Student Dashboard (XP, streaks, badges) → Roadmap (9 levels, quizzes) → flip 1–2 Hardware Flashcards.
4. **Build + Fault + AI Mentor (60s):** Open RoboLab → wire a bare LED (no resistor) → press **Run** → spark animation + red highlight → click **Ask Sparky** → progressive hint → add 220Ω resistor → press **Run** → glows green + earns Bug Fixer badge!
5. **Simulate Arena (35s):** Load **Autonomous Rover** preset → press **Run** → click **Test in Arena** → press **Start** → watch ultrasonic cone sweep & dodge slalom walls to reach `★ GOAL`!
6. **Impact & Schools (10s):** Teacher Dashboard, \$1/student/mo school tier, Hindi/Spanish toggle, and zero-dependency low-bandwidth design.

## 5. Backup Demo Video Checklist
- [ ] Record 1080p screen capture following the 3-minute script above (keep browser zoom at 100%)
- [ ] Clear `localStorage` before recording so XP, badges, and Level 1 celebration trigger freshly on camera
- [ ] Save video offline on desktop + phone in case hackathon Wi-Fi drops
