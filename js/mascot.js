/* ============================================================
   RoboSpark — 3D-Styled Brand Logo & Expressive Robot Mascot ("Sparky")
   Rich gradients, glossy visor, electric-blue & saffron highlights,
   and warm Indian-inspired modern innovation personality.
   ============================================================ */
(function (global) {
  function logoSVG(size = 38) {
    return `
      <svg width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">
        <defs>
          <linearGradient id="rsLogoBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#f07b22"/>
            <stop offset="55%" stop-color="#d96b27"/>
            <stop offset="100%" stop-color="#2f855a"/>
          </linearGradient>
          <linearGradient id="rsLogoVisor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#242933"/>
            <stop offset="100%" stop-color="#111419"/>
          </linearGradient>
        </defs>
        <rect x="4" y="4" width="56" height="56" rx="18" fill="url(#rsLogoBg)"/>
        <rect x="13" y="18" width="38" height="28" rx="10" fill="url(#rsLogoVisor)" stroke="#38bdf8" stroke-width="1.4" stroke-opacity="0.65"/>
        <circle cx="25" cy="31" r="4.8" fill="#38bdf8"/>
        <circle cx="39" cy="31" r="4.8" fill="#38bdf8"/>
        <circle cx="26.5" cy="29.5" r="1.6" fill="#fff"/>
        <circle cx="40.5" cy="29.5" r="1.6" fill="#fff"/>
        <circle cx="32" cy="23.5" r="2.2" fill="#f5a623"/>
        <path d="M26 39 Q32 44 38 39" stroke="#68d391" stroke-width="3" fill="none" stroke-linecap="round"/>
        <line x1="32" y1="9" x2="32" y2="18" stroke="#fdf9f0" stroke-width="3.2" stroke-linecap="round"/>
        <circle cx="32" cy="9" r="3.8" fill="#f5a623"/>
      </svg>`;
  }

  const MOODS = {
    wave: {
      text: "Hi! I'm Sparky! Ready to spark your next big robotics invention?",
      eyeL: '<circle cx="62" cy="72" r="9" fill="#38bdf8"/><circle cx="65" cy="68.5" r="3.2" fill="#ffffff"/>',
      eyeR: '<circle cx="98" cy="72" r="9" fill="#38bdf8"/><circle cx="101" cy="68.5" r="3.2" fill="#ffffff"/>',
      mouth: '<path d="M67 91 Q80 102 93 91" stroke="#68d391" stroke-width="4.8" fill="none" stroke-linecap="round"/>',
      antenna: '#f5a623',
      cheek: '#f07b22',
    },
    happy: {
      text: "Awesome! Every great inventor started with one glowing circuit.",
      eyeL: '<path d="M52 74 Q62 63 72 74" stroke="#38bdf8" stroke-width="5.2" fill="none" stroke-linecap="round"/>',
      eyeR: '<path d="M88 74 Q98 63 108 74" stroke="#38bdf8" stroke-width="5.2" fill="none" stroke-linecap="round"/>',
      mouth: '<path d="M65 89 Q80 105 95 89" stroke="#68d391" stroke-width="4.8" fill="none" stroke-linecap="round"/>',
      antenna: '#48a878',
      cheek: '#f07b22',
    },
    thinking: {
      text: "Let's trace the power together — from + all the way back to −!",
      eyeL: '<circle cx="62" cy="72" r="8" fill="#ffd07b"/><circle cx="65" cy="69.5" r="2.6" fill="#fff"/>',
      eyeR: '<circle cx="98" cy="69" r="8" fill="#ffd07b"/><circle cx="101" cy="66.5" r="2.6" fill="#fff"/>',
      mouth: '<path d="M70 93 Q80 89 90 94" stroke="#38bdf8" stroke-width="4.2" fill="none" stroke-linecap="round"/>',
      antenna: '#38bdf8',
      cheek: '#f5a623',
    },
    oops: {
      text: "Whoa, tiny sparks! That's okay — experimenting is how inventors learn!",
      eyeL: '<path d="M55 66 L69 78 M69 66 L55 78" stroke="#fb7185" stroke-width="4.5" stroke-linecap="round"/>',
      eyeR: '<path d="M91 66 L105 78 M105 66 L91 78" stroke="#fb7185" stroke-width="4.5" stroke-linecap="round"/>',
      mouth: '<circle cx="80" cy="93" r="6" fill="none" stroke="#fb7185" stroke-width="4"/>',
      antenna: '#ef4444',
      cheek: '#fb7185',
    },
    proud: {
      text: "Brilliant! You powered it up like a true RoboSpark engineer!",
      eyeL: '<polygon points="62,62 65,68 72,69 67,74 68,81 62,77 56,81 57,74 52,69 59,68" fill="#f5a623"/>',
      eyeR: '<polygon points="98,62 101,68 108,69 103,74 104,81 98,77 92,81 93,74 88,69 95,68" fill="#f5a623"/>',
      mouth: '<path d="M64 88 Q80 107 96 88 Z" fill="#68d391"/>',
      antenna: '#f5a623',
      cheek: '#f07b22',
    },
  };

  function mascotSVG(mood = 'wave', size = 180) {
    const m = MOODS[mood] || MOODS.wave;
    const uid = `m_${mood}_${size}`;
    return `
      <svg width="${size}" height="${size}" viewBox="0 0 160 160" aria-label="Sparky 3D robot mascot (${mood})">
        <defs>
          <radialGradient id="${uid}_head" cx="35%" cy="25%" r="75%">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="65%" stop-color="#f6efe2"/>
            <stop offset="100%" stop-color="#dfd1ba"/>
          </radialGradient>
          <linearGradient id="${uid}_visor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#262c36"/>
            <stop offset="100%" stop-color="#11141a"/>
          </linearGradient>
          <linearGradient id="${uid}_body" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#f5923e"/>
            <stop offset="100%" stop-color="#c95d18"/>
          </linearGradient>
          <linearGradient id="${uid}_ear" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#48a878"/>
            <stop offset="100%" stop-color="#276749"/>
          </linearGradient>
          <radialGradient id="${uid}_glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="${m.antenna}" stop-opacity="0.7"/>
            <stop offset="100%" stop-color="${m.antenna}" stop-opacity="0"/>
          </radialGradient>
        </defs>

        <!-- Antenna glow + stem -->
        <circle cx="80" cy="15" r="16" fill="url(#${uid}_glow)"/>
        <line x1="80" y1="18" x2="80" y2="38" stroke="#b8864b" stroke-width="6" stroke-linecap="round"/>
        <circle cx="80" cy="15" r="8.5" fill="${m.antenna}" stroke="#fff" stroke-width="1.5"/>
        <circle cx="77" cy="12" r="2.6" fill="#fff" opacity="0.9"/>

        <!-- 3D Sage/Emerald Ear Pods -->
        <rect x="15" y="62" width="15" height="34" rx="7.5" fill="url(#${uid}_ear)" stroke="#1d4d35" stroke-width="1.5"/>
        <rect x="130" y="62" width="15" height="34" rx="7.5" fill="url(#${uid}_ear)" stroke="#1d4d35" stroke-width="1.5"/>

        <!-- 3D Ivory Head Shell -->
        <rect x="28" y="38" width="104" height="78" rx="28" fill="url(#${uid}_head)" stroke="#8b5a2b" stroke-width="3"/>
        <!-- Glossy Visor -->
        <rect x="40" y="51" width="80" height="53" rx="18" fill="url(#${uid}_visor)" stroke="#38bdf8" stroke-width="1.6" stroke-opacity="0.55"/>
        <!-- Visor glass reflection -->
        <path d="M48 56 Q80 51 112 56 Q96 63 54 63 Z" fill="#ffffff" opacity="0.09"/>
        <!-- Saffron spark forehead dot -->
        <circle cx="80" cy="45" r="3.4" fill="#f07b22"/>

        <!-- Cheeks -->
        <ellipse cx="53" cy="86" rx="6" ry="3.5" fill="${m.cheek}" opacity="0.55"/>
        <ellipse cx="107" cy="86" rx="6" ry="3.5" fill="${m.cheek}" opacity="0.55"/>

        <!-- Eyes & Mouth -->
        ${m.eyeL}
        ${m.eyeR}
        ${m.mouth}

        <!-- 3D Saffron Body & Sage Collar -->
        <rect x="47" y="120" width="66" height="29" rx="13" fill="url(#${uid}_body)" stroke="#8b3e0d" stroke-width="1.5"/>
        <rect x="57" y="120" width="46" height="6.5" rx="3.2" fill="#2f855a"/>
        <circle cx="80" cy="136" r="8" fill="#fdf9f0" stroke="#f5a623" stroke-width="1.5"/>
        <path d="M82 131 L77 137 H81 L78 142" stroke="#f07b22" stroke-width="2.2" fill="none" stroke-linecap="round"/>

        <!-- Articulated Arms -->
        <rect x="22" y="122" width="19" height="12" rx="6" fill="#deb887" stroke="#8b5a2b" stroke-width="1.8" transform="rotate(-18 31 128)"/>
        <rect x="119" y="122" width="19" height="12" rx="6" fill="#deb887" stroke="#8b5a2b" stroke-width="1.8" transform="rotate(18 128 128)"/>
      </svg>`;
  }

  global.RSBrand = { logoSVG, mascotSVG, MOODS };
})(window);
