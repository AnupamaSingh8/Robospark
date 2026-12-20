/* ============================================================
   RoboSpark — Brand Logo & Cute Robot Mascot ("Sparky")
   Pure inline SVG so it loads instantaneously at any size.
   ============================================================ */
(function (global) {
  function logoSVG(size = 38) {
    return `
      <svg width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">
        <defs>
          <linearGradient id="rsGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#2563eb"/>
            <stop offset="100%" stop-color="#0d9488"/>
          </linearGradient>
        </defs>
        <rect x="4" y="4" width="56" height="56" rx="18" fill="url(#rsGrad)"/>
        <rect x="14" y="18" width="36" height="28" rx="10" fill="#14213d"/>
        <circle cx="25" cy="31" r="5" fill="#fbbf24"/>
        <circle cx="39" cy="31" r="5" fill="#fbbf24"/>
        <path d="M26 40 Q32 45 38 40" stroke="#5eead4" stroke-width="3" fill="none" stroke-linecap="round"/>
        <line x1="32" y1="10" x2="32" y2="18" stroke="#fde047" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M35 8 L29 14 H33 L30 19" stroke="#fef08a" stroke-width="2" fill="none" stroke-linecap="round"/>
      </svg>`;
  }

  const MOODS = {
    wave: {
      text: "Hi! I'm Sparky! Ready to build real circuits safely — zero magic smoke!",
      eyeL: '<circle cx="62" cy="70" r="8" fill="#38bdf8"/><circle cx="64" cy="67" r="2.6" fill="#fff"/>',
      eyeR: '<circle cx="98" cy="70" r="8" fill="#38bdf8"/><circle cx="100" cy="67" r="2.6" fill="#fff"/>',
      mouth: '<path d="M68 90 Q80 100 92 90" stroke="#5eead4" stroke-width="4.5" fill="none" stroke-linecap="round"/>',
      antenna: '#fbbf24',
      cheek: '#fb7185',
    },
    happy: {
      text: "Awesome! Every great engineer started with one glowing LED.",
      eyeL: '<path d="M53 72 Q62 62 71 72" stroke="#38bdf8" stroke-width="5" fill="none" stroke-linecap="round"/>',
      eyeR: '<path d="M89 72 Q98 62 107 72" stroke="#38bdf8" stroke-width="5" fill="none" stroke-linecap="round"/>',
      mouth: '<path d="M66 88 Q80 104 94 88" stroke="#4ade80" stroke-width="4.5" fill="none" stroke-linecap="round"/>',
      antenna: '#4ade80',
      cheek: '#fb7185',
    },
    thinking: {
      text: "Hmm… trace the wire from + all the way back to −. Is there a gap?",
      eyeL: '<circle cx="62" cy="70" r="7.5" fill="#a78bfa"/><circle cx="65" cy="68" r="2.4" fill="#fff"/>',
      eyeR: '<circle cx="98" cy="67" r="7.5" fill="#a78bfa"/><circle cx="101" cy="65" r="2.4" fill="#fff"/>',
      mouth: '<path d="M70 92 Q80 88 90 93" stroke="#fde047" stroke-width="4" fill="none" stroke-linecap="round"/>',
      antenna: '#a78bfa',
      cheek: '#f9a8d4',
    },
    oops: {
      text: "Whoa, sparks! Don't worry — mistakes are how robot builders learn!",
      eyeL: '<path d="M55 64 L69 76 M69 64 L55 76" stroke="#fb7185" stroke-width="4.5" stroke-linecap="round"/>',
      eyeR: '<path d="M91 64 L105 76 M105 64 L91 76" stroke="#fb7185" stroke-width="4.5" stroke-linecap="round"/>',
      mouth: '<circle cx="80" cy="92" r="6" fill="none" stroke="#fb7185" stroke-width="4"/>',
      antenna: '#fb7185',
      cheek: '#fda4af',
    },
    proud: {
      text: "BOOM! Nailed it! You just earned XP like a true RoboSpark engineer!",
      eyeL: '<polygon points="62,61 65,67 71,68 66,72 68,78 62,75 56,78 58,72 53,68 59,67" fill="#fbbf24"/>',
      eyeR: '<polygon points="98,61 101,67 107,68 102,72 104,78 98,75 92,78 94,72 89,68 95,67" fill="#fbbf24"/>',
      mouth: '<path d="M64 87 Q80 106 96 87 Z" fill="#4ade80"/>',
      antenna: '#fbbf24',
      cheek: '#fb7185',
    },
  };

  function mascotSVG(mood = 'wave', size = 150) {
    const m = MOODS[mood] || MOODS.wave;
    return `
      <svg width="${size}" height="${size}" viewBox="0 0 160 160" aria-label="Sparky robot mascot (${mood})">
        <!-- Antenna -->
        <line x1="80" y1="18" x2="80" y2="38" stroke="#93c5fd" stroke-width="6" stroke-linecap="round"/>
        <circle cx="80" cy="15" r="9" fill="${m.antenna}"/>
        <circle cx="77" cy="12" r="2.8" fill="#fff" opacity="0.8"/>
        <!-- Ears -->
        <rect x="16" y="64" width="14" height="30" rx="7" fill="#3b82f6"/>
        <rect x="130" y="64" width="14" height="30" rx="7" fill="#3b82f6"/>
        <!-- Head shell -->
        <rect x="28" y="38" width="104" height="78" rx="28" fill="#e2e8f0" stroke="#94a3b8" stroke-width="3"/>
        <rect x="40" y="50" width="80" height="54" rx="18" fill="#0f172a"/>
        <!-- Cheeks -->
        <ellipse cx="53" cy="84" rx="6" ry="3.5" fill="${m.cheek}" opacity="0.65"/>
        <ellipse cx="107" cy="84" rx="6" ry="3.5" fill="${m.cheek}" opacity="0.65"/>
        <!-- Eyes & Mouth -->
        ${m.eyeL}
        ${m.eyeR}
        ${m.mouth}
        <!-- Body -->
        <rect x="48" y="120" width="64" height="28" rx="12" fill="#2563eb"/>
        <circle cx="80" cy="134" r="7" fill="#fbbf24"/>
        <path d="M82 129 L77 135 H81 L78 140" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>
        <!-- Little arms -->
        <rect x="24" y="122" width="18" height="12" rx="6" fill="#60a5fa" transform="rotate(-18 33 128)"/>
        <rect x="118" y="122" width="18" height="12" rx="6" fill="#60a5fa" transform="rotate(18 127 128)"/>
      </svg>`;
  }

  global.RSBrand = { logoSVG, mascotSVG, MOODS };
})(window);
