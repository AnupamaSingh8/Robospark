# ⚡ RoboSpark

**Little Sparks. Big Innovations.**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-2563eb?style=for-the-badge&logo=github)](https://anupamasingh8.github.io/Robospark/)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-Zero%20(Vanilla%20JS)-0d9488?style=for-the-badge)](#5-technology-stack)
[![Tests](https://img.shields.io/badge/Circuit%20Tests-14%20Passing-16a34a?style=for-the-badge)](#running-locally--tests)
[![AWS Architecture](https://img.shields.io/badge/AWS%20Cloud-Proposed%20Architecture-f59e0b?style=for-the-badge&logo=amazonaws)](#aws-cloud-integration)

> **RoboSpark** is a gamified virtual robotics education platform designed for young Indian students and absolute beginners — making hands-on circuit building, debugging, and robotics experimentation accessible, safe, and engaging without expensive physical hardware.

---

## 1. Project Overview

**RoboSpark** turns any browser into a safe, interactive robotics laboratory. Students learn electronics fundamentals through flip-card hardware guides, follow a 9-level Duolingo-inspired roadmap, wire 12 virtual components on an interactive canvas, receive safe fault feedback (sparks and smoke instead of burned parts), and get progressive hints from **Sparky**, an AI robotics mentor.

- **Live Project:** [https://anupamasingh8.github.io/Robospark/](https://anupamasingh8.github.io/Robospark/)
- **Tagline:** *Little Sparks. Big Innovations.*

---

## 2. Problem Statement

Many schools across India lack the budget, dedicated robotics laboratories, and physical hardware kits needed to give every student hands-on electronics and robotics experience. As a result:

- Students memorize theory without ever wiring a circuit, testing a sensor, or debugging a motor.
- Fear of breaking expensive components or causing short circuits discourages experimentation.
- Many students enter higher education without foundational intuition for electronics, polarity, or robotics systems.

---

## 3. Our Solution

RoboSpark removes the hardware barrier by combining:

- **Duolingo-Inspired Gamification:** Bite-sized levels, XP rewards, daily streaks, achievement badges, mini quizzes, and celebratory feedback.
- **Safe Virtual Hardware Workbench (RoboLab):** An interactive HTML5 Canvas lab with 12 vector-illustrated components where students can freely wire, break, and fix circuits with zero physical risk.
- **Interactive Hardware Flashcards:** Visual flip cards explaining pins, real-world uses, example circuits, common mistakes, and safety rules.
- **Progressive AI Mentorship (Sparky):** Context-aware hints that read the student's active circuit and errors without spoiling the full solution.
- **Low-Bandwidth & Offline-Ready Design:** Runs with zero external build tools or heavy frameworks, and works even by opening `index.html` directly.

---

## 4. Key Features

Below is an accurate breakdown of what is **currently implemented** in the repository versus what is **planned** for future iterations:

### Implemented Features
| Feature | Status | Implementation Details |
| :--- | :---: | :--- |
| **Gamified Robotics Learning** | ✅ Implemented | XP system, daily streaks, explorer level calculation, confetti celebrations, and bonus XP for fixing circuit errors (`js/state.js`, `js/app.js`). |
| **Level-Based Challenges** | ✅ Implemented | 9 structured levels across **Beginner**, **Intermediate**, and **Advanced** tiers, each with starter circuits, objectives, and mini quizzes (`js/data.js`). |
| **Interactive Virtual Robotics Lab** | ✅ Implemented | Full-screen **RoboLab** with Guided Lesson and Free Build modes, pan/zoom, undo/redo, and a Properties inspector (`js/robolab.js`). |
| **Drag-and-Drop Hardware Components** | ✅ Implemented | 12 parts: Battery Pack, Toggle Switch, DC Motor, LED, Resistor, Mini Breadboard, Buzzer, L298N Motor Driver, Ultrasonic Sensor, IR Sensor, Servo Motor, and SparkUno (`js/data.js`, `js/robolab.js`). |
| **Virtual Circuit Building & Wiring** | ✅ Implemented | Terminal snapping, live preview wires, 7 selectable wire colors, and local save + URL-hash project sharing (`js/robolab.js`, `js/state.js`). |
| **Hardware Flashcards** | ✅ Implemented | 12 interactive 3D-flip flashcards with SVG diagrams, category filters, and search (`js/views.js`, `js/data.js`). |
| **Circuit Validation & Error Detection** | ✅ Implemented | Pure graph/BFS circuit evaluation engine (`RSCircuit.evaluateCircuit`) supporting both browser and Node.js testing (`js/circuit-engine.js`). |
| **Simulated Electrical Faults** | ✅ Implemented | Detects short circuits (sparks), 12V motor overvoltage (smoke), missing LED resistors, reversed LED/MCU/driver polarity, and open switches (`js/circuit-engine.js`, `js/robolab.js`). |
| **AI-Powered Robotics Mentor** | ✅ Implemented | **Sparky AI** inspects live parts, wires, and errors to give progressive Socratic hints with kid-safe guardrails; works offline via local rule engine plus optional user-provided Gemini 2.0 Flash API key (`js/mentor.js`). |
| **Progress Tracking & Achievements** | ✅ Implemented | Persistent `localStorage` tracking for completed levels, quizzes passed, bugs fixed, badges, and saved custom projects (`js/state.js`). |
| **Beginner-Friendly Interface** | ✅ Implemented | Clean Home / Learn / Build navigation, responsive mobile layout, low-bandwidth mode, and EN / HI / ES dictionary support (`js/app.js`, `css/theme.css`). |

### Planned / Future Features
| Feature | Status | Notes |
| :--- | :---: | :--- |
| **Virtual Robot Testing Environments** | 🟡 Planned | `circuit-engine.js` already outputs `robotState` (`motorDir`, `autonomous`, `sensorDistanceCm`), while dedicated 2D environment arenas (farms, city streets, classrooms) are planned for the next release. |
| **Modern Indian-Inspired Visual Identity** | 🟡 Planned | Current UI uses a blueprint-navy & sky-light theme; a warm Indian innovation theme (saffron, sage, wood textures, and Indian problem-solving missions) is planned. |
| **Cloud Sync & Serverless Backend** | 🟡 Planned | Currently uses browser `localStorage` and URL-hash sharing; AWS cloud persistence and backend APIs are proposed below. |

---

## 5. Technology Stack

### Currently Implemented Stack
- **Frontend:** HTML5, CSS3 (custom CSS variables, responsive grid/flexbox, 3D card flip & keyframe animations), Vanilla JavaScript (ES6+ IIFE modules, zero external runtime dependencies).
- **Graphics & Simulation:** HTML5 2D Canvas API (high-DPI vector rendering, animated current flow, particle sparks/smoke) + inline SVG illustrations (`js/mascot.js`, `js/data.js`, `js/robolab.js`).
- **Circuit Engine:** Custom graph & BFS circuit evaluator (`js/circuit-engine.js`) shared between browser and Node.js.
- **AI Integration:** Local rule-based mentor engine + optional browser `fetch` integration with **Google Gemini 2.0 Flash** (`generativelanguage.googleapis.com`) when a user supplies an API key (`js/mentor.js`).
- **Persistence:** Browser `localStorage` (`robospark_v3_state`) and Base64 URL-hash sharing (`js/state.js`).
- **Testing:** Node.js ES module test suite (`test/test-circuits.mjs`) with 14 automated circuit validation tests.
- **Hosting / Deployment:** GitHub Pages (static hosting).

### AWS Cloud Integration

> **Implementation Status:** **0 AWS services are currently implemented in the codebase.** All AWS services listed below are **proposed for future cloud integration** to scale RoboSpark from a client-side static app into a multi-device classroom platform.

| AWS Service | Status | Proposed Role in RoboSpark |
| :--- | :---: | :--- |
| **AWS Lambda** | 🔵 Proposed | Serverless backend compute for server-side circuit validation, anti-cheat XP verification, and personalized learning path recommendations. |
| **Amazon API Gateway** | 🔵 Proposed | Managed REST/HTTP API layer connecting the RoboSpark static frontend to AWS Lambda and DynamoDB. |
| **Amazon DynamoDB** | 🔵 Proposed | NoSQL cloud storage for student profiles, XP, daily streaks, completed levels, quiz scores, badges, and saved circuit projects across devices. |
| **Amazon Bedrock** | 🔵 Proposed | Managed foundation-model backend for Sparky AI Mentor, providing contextual, curriculum-aligned, age-safe robotics tutoring without requiring students to supply API keys. |
| **Amazon S3** | 🔵 Proposed | Scalable cloud object storage for hardware illustrations, downloadable lesson resources, simulation assets, and static frontend hosting (with optional CloudFront CDN). |

---

## 6. System Architecture

The diagram below distinguishes between **existing client-side components** (solid) and **proposed AWS cloud infrastructure** (dashed):

```mermaid
flowchart TB
    subgraph Existing["Implemented Client-Side Platform (Browser / GitHub Pages)"]
        UI["Frontend UI & Router\n(index.html, css/theme.css, js/app.js, js/views.js)"]
        Learn["Learning System\n9 Levels · 12 Flashcards · Quizzes\n(js/data.js, js/mascot.js)"]
        Lab["RoboLab 2D Canvas Workbench\nDrag & Drop · Wiring · Sparks/Smoke\n(js/robolab.js)"]
        Engine["Circuit Validation Engine\nGraph / BFS Evaluation\n(js/circuit-engine.js)"]
        Mentor["Sparky AI Mentor\nLocal Hint Brain + Optional Gemini Key\n(js/mentor.js)"]
        LocalStore["Browser localStorage\nXP · Streaks · Badges · Projects\n(js/state.js)"]

        UI --> Learn
        UI --> Lab
        Lab --> Engine
        Lab --> Mentor
        Engine --> Mentor
        UI --> LocalStore
        Lab --> LocalStore
    end

    subgraph Proposed["Proposed AWS Cloud Infrastructure (Future Integration)"]
        APIGW["Amazon API Gateway\nREST / HTTP Endpoints"]
        Lambda["AWS Lambda\nCircuit Validation & Recommendations"]
        DDB["Amazon DynamoDB\nStudent Progress, XP & Saved Projects"]
        Bedrock["Amazon Bedrock\nContextual AI Robotics Mentorship"]
        S3["Amazon S3\nIllustrations, Lessons & Simulation Assets"]

        APIGW --> Lambda
        Lambda --> DDB
        Lambda --> Bedrock
        Lambda --> S3
    end

    UI -. "Planned HTTPS Sync" .-> APIGW
    Mentor -. "Planned Cloud AI" .-> APIGW
    Learn -. "Planned Asset Fetch" .-> S3

    style Existing fill:#f8fafd,stroke:#2563eb,stroke-width:2px
    style Proposed fill:#fffbeb,stroke:#f59e0b,stroke-width:2px,stroke-dasharray: 6 4
```

---

## 7. How RoboSpark Works

RoboSpark guides absolute beginners through a structured, confidence-building loop:

1. **Learn:** Students start with interactive **Hardware Flashcards** and the **9-Level Roadmap** to understand what parts like batteries, resistors, LEDs, motors, and sensors do.
2. **Build:** Inside **RoboLab**, students drag components onto the virtual bench and click terminals to draw color-coded wires.
3. **Experiment:** Students toggle switches, adjust battery voltage (6V / 9V / 12V), and tune sensor sliders (ultrasonic distance, IR detection, servo angle).
4. **Debug:** If a circuit has a short circuit, reversed polarity, or missing resistor, RoboLab highlights the fault with safe sparks/smoke, and **Sparky AI** gives step-by-step hints.
5. **Simulate:** Pressing **Run** animates live electrical current flow, spinning motors, glowing LEDs, and buzzing alarms, while evaluating sensor-to-brain-to-actuator signals.
6. **Earn Rewards:** Completing levels, passing mini quizzes, and fixing bugs earns **XP**, **Achievement Badges**, and **Daily Streaks**.

---

## 8. Innovation and USP

- **Zero-Cost Virtual Lab:** Replaces expensive physical robotics kits with an interactive browser workbench that runs on low-end school laptops and mobile devices.
- **Safe Failure by Design:** Students can intentionally or accidentally cause short circuits and overvoltage faults in Level 4 (*Safety Lab: Break & Fix!*) to learn *why* safety rules matter — without damaging hardware.
- **Gamification Meets Real Engineering:** Combines Duolingo-style streaks, XP, and unlockable tiers with real electronics concepts (series resistors, polarity, breadboard rails, L298N motor drivers, and Sense → Think → Act loops).
- **Socratic AI Mentorship:** Sparky guides students step-by-step using their live circuit state instead of handing out answers, fostering genuine problem-solving skills.
- **Built for Accessibility:** Zero build dependencies, offline-capable local mentor and storage, and a dedicated low-bandwidth mode designed for young Indian learners.

---

## Running Locally & Tests

Because RoboSpark uses zero external build dependencies, you can run it immediately:

```bash
# 1. Clone the repository
git clone https://github.com/anupamasingh8/Robospark.git
cd Robospark

# 2. Run automated circuit engine unit tests (requires Node.js)
node test/test-circuits.mjs

# 3. Open index.html directly in your browser, or serve locally:
python3 -m http.server 8000
```

---

## Project Structure

```text
RoboSpark/
├── index.html              # App shell & ordered script loader
├── css/
│   └── theme.css           # Design system, responsive layout & animations
├── js/
│   ├── app.js              # Navigation, modals, toasts & confetti
│   ├── circuit-engine.js   # Graph/BFS circuit validator & fault detector
│   ├── data.js             # 12 hardware parts, 9 levels, quizzes & badges
│   ├── mascot.js           # SVG brand logo & Sparky mascot moods
│   ├── mentor.js           # Sparky AI Mentor (offline brain + optional Gemini)
│   ├── robolab.js          # HTML5 Canvas interactive circuit workbench
│   ├── state.js            # localStorage persistence, XP, streaks & share links
│   └── views.js            # Home, Dashboard, Roadmap & Flashcards views
└── test/
    └── test-circuits.mjs   # 14 automated circuit engine tests
```
