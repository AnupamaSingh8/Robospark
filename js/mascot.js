/* ============================================================
   RoboSpark — Brand Logo & Cute Robot Mascot ("Sparky")
   Modern Indian-inspired personality: warm cream shell,
   muted saffron spark, sage green trim & charcoal visor.
   ============================================================ */
(function (global) {
  function logoSVG(size = 38) {
    return `
      <svg width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">
        <defs>
          <linearGradient id="rsGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#d96b27"/>
            <stop offset="100%" stop-color="#4e7a5b"/>
          </linearGradient>
        </defs>
        <rect x="4" y="4" width="56" height="56" rx="18" fill="url(#rsGrad)"/>
        <rect x="14" y="19" width="36" height="27" rx="10" fill="#1f2328"/>
        <circle cx="25" cy="31" r="4.8" fill="#fef3dc"/>
        <circle cx="39" cy="31" r="4.8" fill="#fef3dc"/>
        <circle cx="32" cy="24" r="2.2" fill="#e59a38"/>
        <path d="M26 39 Q32 44 38 39" stroke="#8ecaa0" stroke-width="3" fill="none" stroke-linecap="round"/>
        <line x1="32" y1="9" x2="32" y2="19" stroke="#fef3dc" stroke-width="3.2" stroke-linecap="round"/>
        <circle cx="32" cy="9" r="3.8" fill="#e59a38"/>
      </svg>`;
  }

  const MOODS = {
    wave: {
      text: "Hello, young innovator! I'm Sparky. Ready to build cool robots safely?",
      eyeL: '<circle cx="62" cy="72" r="8" fill="#fef3dc"/><circle cx="64" cy="69" r="2.6" fill="#d96b27"/>',
      eyeR: '<circle cx="98" cy="72" r="8" fill="#fef3dc"/><circle cx="100" cy="69" r="2.6" fill="#d96b27"/>',
      mouth: '<path d="M68 91 Q80 101 92 91" stroke="#8ecaa0" stroke-width="4.5" fill="none" stroke-linecap="round"/>',
      antenna: '#e59a38',
      cheek: '#e07a5f',
    },
    happy: {
      text: "Well done! Every great engineer started with one glowing light.",
      eyeL: '<path d="M53 74 Q62 64 71 74" stroke="#fef3dc" stroke-width="5" fill="none" stroke-linecap="round"/>',
      eyeR: '<path d="M89 74 Q98 64 107 74" stroke="#fef3dc" stroke-width="5" fill="none" stroke-linecap="round"/>',
      mouth: '<path d="M66 89 Q80 104 94 89" stroke="#8ecaa0" stroke-width="4.5" fill="none" stroke-linecap="round"/>',
      antenna: '#4e7a5b',
      cheek: '#e07a5f',
    },
    thinking: {
      text: "Let's check together! Trace the wire from + all the way back to −.",
      eyeL: '<circle cx="62" cy="72" r="7.5" fill="#e59a38"/><circle cx="65" cy="70" r="2.4" fill="#fff"/>',
      eyeR: '<circle cx="98" cy="69" r="7.5" fill="#e59a38"/><circle cx="101" cy="67" r="2.4" fill="#fff"/>',
      mouth: '<path d="M70 93 Q80 89 90 94" stroke="#fef3dc" stroke-width="4" fill="none" stroke-linecap="round"/>',
      antenna: '#e59a38',
      cheek: '#f2b5a4',
    },
    oops: {
      text: "Whoa, tiny sparks! That is okay — mistakes help us learn faster!",
      eyeL: '<path d="M55 66 L69 78 M69 66 L55 78" stroke="#f28482" stroke-width="4.5" stroke-linecap="round"/>',
      eyeR: '<path d="M91 66 L105 78 M105 66 L91 78" stroke="#f28482" stroke-width="4.5" stroke-linecap="round"/>',
      mouth: '<circle cx="80" cy="93" r="6" fill="none" stroke="#f28482" stroke-width="4"/>',
      antenna: '#c93b3b',
      cheek: '#f28482',
    },
    proud: {
      text: "Amazing! You built it like a true RoboSpark inventor!",
      eyeL: '<polygon points="62,63 65,69 71,70 66,74 68,80 62,77 56,80 58,74 53,70 59,69" fill="#e59a38"/>',
      eyeR: '<polygon points="98,63 101,69 107,70 102,74 104,80 98,77 92,80 94,74 89,70 95,69" fill="#e59a38"/>',
      mouth: '<path d="M64 88 Q80 106 96 88 Z" fill="#8ecaa0"/>',
      antenna: '#e59a38',
      cheek: '#e07a5f',
    },
  };

  function mascotSVG(mood = 'wave', size = 150) {
    const m = MOODS[mood] || MOODS.wave;
    return `
      <svg width="${size}" height="${size}" viewBox="0 0 160 160" aria-label="Sparky robot mascot (${mood})">
        <!-- Antenna -->
        <line x1="80" y1="18" x2="80" y2="38" stroke="#deb887" stroke-width="6" stroke-linecap="round"/>
        <circle cx="80" cy="15" r="9" fill="${m.antenna}"/>
        <circle cx="77" cy="12" r="2.8" fill="#fff" opacity="0.85"/>
        <!-- Sage-green ear pods -->
        <rect x="16" y="64" width="14" height="30" rx="7" fill="#4e7a5b"/>
        <rect x="130" y="64" width="14" height="30" rx="7" fill="#4e7a5b"/>
        <!-- Warm cream head shell -->
        <rect x="28" y="38" width="104" height="78" rx="28" fill="#faf6ee" stroke="#9c6b3b" stroke-width="3.5"/>
        <!-- Charcoal visor -->
        <rect x="40" y="51" width="80" height="53" rx="18" fill="#1f2328"/>
        <!-- Subtle saffron spark dot on forehead -->
        <circle cx="80" cy="45" r="3.2" fill="#d96b27"/>
        <!-- Cheeks -->
        <ellipse cx="53" cy="86" rx="6" ry="3.5" fill="${m.cheek}" opacity="0.65"/>
        <ellipse cx="107" cy="86" rx="6" ry="3.5" fill="${m.cheek}" opacity="0.65"/>
        <!-- Eyes & Mouth -->
        ${m.eyeL}
        ${m.eyeR}
        ${m.mouth}
        <!-- Body in muted saffron & sage collar -->
        <rect x="48" y="120" width="64" height="28" rx="12" fill="#d96b27"/>
        <rect x="58" y="120" width="44" height="6" rx="3" fill="#4e7a5b"/>
        <circle cx="80" cy="136" r="7.5" fill="#fef3dc"/>
        <path d="M82 131 L77 137 H81 L78 142" stroke="#d96b27" stroke-width="2" fill="none" stroke-linecap="round"/>
        <!-- Little arms -->
        <rect x="24" y="122" width="18" height="12" rx="6" fill="#deb887" stroke="#9c6b3b" stroke-width="1.5" transform="rotate(-18 33 128)"/>
        <rect x="118" y="122" width="18" height="12" rx="6" fill="#deb887" stroke="#9c6b3b" stroke-width="1.5" transform="rotate(18 127 128)"/>
      </svg>`;
  }

  global.RSBrand = { logoSVG, mascotSVG, MOODS };
})(window);
