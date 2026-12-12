// art.js — original inline-SVG art: the hooded sigil-bearer, one silhouette
// per enemy family (tinted by its hue, eyes always ember-lit), and the
// layered backdrop scenes behind the map and the fights. No image files.

const eye = (x, y, r = 3.4) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffd98a"/><circle cx="${x}" cy="${y}" r="${r * 2.1}" fill="#ff9a3c" opacity=".35"/>`;

const SHAPES = {
  hero: (h) => `
    <path d="M100 18 C70 40 58 84 62 128 L52 232 L148 232 L138 128 C142 84 130 40 100 18Z" fill="hsl(${h} 45% 26%)"/>
    <path d="M100 18 C78 38 70 70 72 104 L128 104 C130 70 122 38 100 18Z" fill="hsl(${h} 55% 16%)"/>
    ${eye(88, 66)}${eye(112, 66)}
    <path d="M62 140 L20 196 L34 206 L66 162Z" fill="hsl(${h} 45% 22%)"/>
    <path d="M138 140 L178 104 L188 114 L146 158Z" fill="hsl(${h} 45% 22%)"/>
    <path d="M178 104 L196 58 L206 62 L190 112Z" fill="#d9d9e2"/>
    <circle cx="100" cy="150" r="13" fill="none" stroke="#ffb35c" stroke-width="3"/>
    <path d="M100 140 L108 156 L92 156Z" fill="#ffb35c"/>
    <path d="M52 232 L148 232 L142 244 L58 244Z" fill="#000" opacity=".35"/>`,
  imp: (h) => `
    <path d="M100 70 C66 70 52 108 58 150 L48 226 L152 226 L142 150 C148 108 134 70 100 70Z" fill="hsl(${h} 70% 34%)"/>
    <path d="M66 78 L38 34 L78 58Z" fill="hsl(${h} 65% 26%)"/>
    <path d="M134 78 L162 34 L122 58Z" fill="hsl(${h} 65% 26%)"/>
    ${eye(84, 112, 4.4)}${eye(116, 112, 4.4)}
    <path d="M78 146 L90 160 L100 148 L110 160 L122 146 L118 168 L82 168Z" fill="#ffe9c4"/>
    <path d="M58 160 L22 210 L36 218 L64 182Z" fill="hsl(${h} 70% 28%)"/>
    <path d="M142 160 L178 210 L164 218 L136 182Z" fill="hsl(${h} 70% 28%)"/>
    <path d="M100 196 C92 182 108 172 100 156 C116 174 114 194 100 206Z" fill="#ffb35c"/>`,
  hound: (h) => `
    <path d="M30 168 C30 128 66 108 112 112 L168 92 L196 118 L160 140 C166 176 150 210 118 222 L44 222 C34 206 30 188 30 168Z" fill="hsl(${h} 40% 24%)"/>
    <path d="M150 96 L140 58 L172 84Z" fill="hsl(${h} 40% 18%)"/>
    ${eye(166, 112, 4)}
    <path d="M176 128 L196 118 L188 140 L168 140Z" fill="#ffe9c4"/>
    <path d="M52 222 L58 246 L76 246 L74 222Z" fill="hsl(${h} 40% 18%)"/>
    <path d="M120 222 L126 246 L144 246 L140 220Z" fill="hsl(${h} 40% 18%)"/>
    <path d="M34 150 C10 138 6 112 18 92 C26 118 38 128 48 134Z" fill="hsl(${h} 55% 32%)"/>
    <path d="M70 130 C84 118 104 116 118 126" stroke="#ffb35c" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  wraith: (h) => `
    <path d="M100 26 C64 44 54 96 60 150 L44 238 L74 216 L92 240 L108 214 L128 238 L142 212 L156 236 L140 150 C146 96 136 44 100 26Z" fill="hsl(${h} 45% 30%)" opacity=".94"/>
    <ellipse cx="100" cy="84" rx="30" ry="36" fill="hsl(${h} 50% 14%)"/>
    ${eye(88, 80)}${eye(112, 80)}
    <ellipse cx="100" cy="108" rx="7" ry="12" fill="#0b0708"/>
    <path d="M100 128 L100 168" stroke="#d9c48a" stroke-width="3"/>
    <path d="M84 168 L116 168 L108 196 L92 196Z" fill="#c9a24d"/>
    <circle cx="100" cy="202" r="7" fill="#8a6a2b"/>
    <path d="M60 150 L24 190 L36 200 L64 172Z" fill="hsl(${h} 45% 24%)"/>
    <path d="M140 150 L176 190 L164 200 L136 172Z" fill="hsl(${h} 45% 24%)"/>`,
  golem: (h) => `
    <path d="M58 84 L142 84 L156 150 L146 238 L54 238 L44 150Z" fill="hsl(${h} 22% 30%)"/>
    <path d="M72 40 L128 40 L138 84 L62 84Z" fill="hsl(${h} 22% 24%)"/>
    ${eye(86, 62)}${eye(114, 62)}
    <path d="M44 96 L8 180 L34 192 L56 130Z" fill="hsl(${h} 22% 26%)"/>
    <path d="M156 96 L192 180 L166 192 L144 130Z" fill="hsl(${h} 22% 26%)"/>
    <path d="M70 120 L96 146 L82 178 L112 204" stroke="#ff9a3c" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M126 112 L112 140 L130 164" stroke="#ffb35c" stroke-width="4" fill="none" stroke-linecap="round"/>
    <circle cx="100" cy="160" r="12" fill="#ffb35c"/><circle cx="100" cy="160" r="22" fill="#ff9a3c" opacity=".3"/>`,
  acolyte: (h) => `
    <path d="M100 34 C72 52 64 96 68 140 L58 236 L142 236 L132 140 C136 96 128 52 100 34Z" fill="hsl(${h} 38% 26%)"/>
    <path d="M100 34 C82 50 76 76 78 100 L122 100 C124 76 118 50 100 34Z" fill="hsl(${h} 42% 15%)"/>
    ${eye(89, 72)}${eye(111, 72)}
    <path d="M132 150 L168 84 L178 90 L146 162Z" fill="#6b4a26"/>
    <circle cx="172" cy="76" r="14" fill="#9fe8d8" opacity=".9"/><circle cx="172" cy="76" r="24" fill="#2ba68c" opacity=".3"/>
    <path d="M68 150 L34 196 L46 206 L72 170Z" fill="hsl(${h} 38% 21%)"/>
    <path d="M84 236 L90 160 L110 160 L116 236Z" fill="hsl(${h} 38% 19%)"/>`,
  revenant: (h) => `
    <path d="M100 44 C70 60 60 104 66 152 L56 238 L144 238 L134 152 C140 104 130 60 100 44Z" fill="hsl(${h} 34% 24%)"/>
    <circle cx="100" cy="66" r="26" fill="#e8dcc0"/>
    <circle cx="90" cy="64" r="6" fill="#17100e"/><circle cx="110" cy="64" r="6" fill="#17100e"/>
    ${eye(90, 64, 2.6)}${eye(110, 64, 2.6)}
    <path d="M66 130 L18 96 L26 82 L72 112Z" fill="hsl(${h} 34% 19%)"/>
    <path d="M134 130 L182 96 L174 82 L128 112Z" fill="hsl(${h} 34% 19%)"/>
    <path d="M30 88 L12 66 M40 98 L24 74 M170 88 L188 66 M160 98 L176 74" stroke="hsl(${h} 45% 32%)" stroke-width="5" stroke-linecap="round"/>
    <path d="M78 170 C90 156 110 156 122 170 L116 206 L84 206Z" fill="hsl(${h} 40% 17%)"/>`,
  knight: (h) => `
    <path d="M62 96 L138 96 L150 238 L50 238Z" fill="hsl(${h} 30% 30%)"/>
    <path d="M74 30 L126 30 L134 96 L66 96Z" fill="hsl(${h} 28% 36%)"/>
    <path d="M100 8 L112 30 L88 30Z" fill="#ffb35c"/>
    <rect x="78" y="56" width="44" height="9" rx="4" fill="#17100e"/>
    ${eye(90, 60, 3)}${eye(110, 60, 3)}
    <path d="M62 110 L18 168 L40 186 L68 142Z" fill="hsl(${h} 30% 25%)"/>
    <path d="M138 110 L182 150 L196 108 L206 112 L194 168 L146 140Z" fill="#c8c8d4"/>
    <path d="M84 130 L116 130 L112 196 L88 196Z" fill="hsl(${h} 45% 20%)"/>
    <path d="M100 142 C92 156 108 164 100 182 C114 166 112 148 100 136Z" fill="#ffb35c"/>
    <path d="M50 238 L150 238 L144 250 L56 250Z" fill="#000" opacity=".35"/>`,
  witch: (h) => `
    <path d="M100 52 C72 68 64 112 70 156 L60 238 L140 238 L130 156 C136 112 128 68 100 52Z" fill="hsl(${h} 42% 28%)"/>
    <path d="M40 62 L160 62 L118 18 L132 52 L84 52 L96 10Z" fill="hsl(${h} 45% 20%)"/>
    <ellipse cx="100" cy="82" rx="24" ry="27" fill="#e8d8c8"/>
    ${eye(91, 80, 3)}${eye(109, 80, 3)}
    <path d="M92 100 Q100 106 108 100" stroke="#7a3b5e" stroke-width="3" fill="none"/>
    <circle cx="152" cy="140" r="30" fill="hsl(${h} 60% 72%)" opacity=".55"/>
    <circle cx="152" cy="140" r="30" fill="none" stroke="#e8c8ff" stroke-width="3"/>
    <path d="M130 156 L116 196 L132 202 L142 168Z" fill="hsl(${h} 42% 22%)"/>
    <path d="M70 156 L36 204 L48 212 L74 176Z" fill="hsl(${h} 42% 22%)"/>`,
  sovereign: (h) => `
    <path d="M100 60 C58 84 44 140 52 238 L148 238 C156 140 142 84 100 60Z" fill="hsl(${h} 38% 22%)"/>
    <path d="M64 66 L52 14 L84 44 L100 6 L116 44 L148 14 L136 66Z" fill="#d9a92b"/>
    <circle cx="100" cy="30" r="7" fill="#ff5a3d"/>
    <ellipse cx="100" cy="92" rx="28" ry="32" fill="hsl(${h} 30% 13%)"/>
    ${eye(88, 88, 4)}${eye(112, 88, 4)}
    <path d="M84 116 L116 116" stroke="#ffb35c" stroke-width="3" stroke-linecap="round"/>
    <path d="M52 150 L6 214 L24 228 L60 182Z" fill="hsl(${h} 38% 17%)"/>
    <path d="M148 150 L194 214 L176 228 L140 182Z" fill="hsl(${h} 38% 17%)"/>
    <circle cx="100" cy="168" r="17" fill="none" stroke="#ffb35c" stroke-width="4"/>
    <path d="M100 154 L112 178 L88 178Z" fill="#ffb35c"/>
    <path d="M60 238 L66 196 M84 238 L88 204 M116 238 L112 204 M140 238 L134 196" stroke="#ffb35c" stroke-width="3" opacity=".55"/>`,
};

export function spriteSvg(shape, hue, height = 250) {
  const body = (SHAPES[shape] || SHAPES.imp)(hue);
  return `<svg viewBox="0 0 200 256" height="${height}" role="img" aria-label="${shape}">${body}</svg>`;
}

// Layered scene: ember sky, a pale moon, ruined towers and a cracked plain.
// `mood` shifts the palette: 'combat' | 'map' | 'boss' | 'calm'.
export function backdropSvg(mood = 'combat') {
  const sky = { combat: ['#2a1208', '#571f0c', '#8a3a10'], map: ['#101826', '#1d2c44', '#3a4a63'],
    boss: ['#1c0508', '#47101a', '#7a1d24'], calm: ['#12241c', '#1f4032', '#35634c'] }[mood] || ['#2a1208', '#571f0c', '#8a3a10'];
  const towers = [60, 210, 390, 880, 1040, 1180].map((x, i) => {
    const hgt = 190 + ((i * 67) % 150);
    return `<path d="M${x} 620 L${x + 8} ${620 - hgt} L${x + 30} ${600 - hgt} L${x + 52} ${620 - hgt + 26} L${x + 58} 620Z" fill="#0d0906" opacity=".82"/>
      <rect x="${x + 22}" y="${650 - hgt}" width="9" height="14" fill="#ffb35c" opacity=".75"/>`;
  }).join('');
  return `<svg viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice">
    <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${sky[0]}"/><stop offset=".55" stop-color="${sky[1]}"/>
      <stop offset="1" stop-color="${sky[2]}"/></linearGradient></defs>
    <rect width="1280" height="800" fill="url(#sky)"/>
    <circle cx="1085" cy="128" r="58" fill="#f3e2c7" opacity=".9"/>
    <circle cx="1062" cy="112" r="52" fill="${sky[0]}" opacity=".55"/>
    ${towers}
    <path d="M0 620 L240 560 L470 612 L720 548 L980 606 L1280 556 L1280 800 L0 800Z" fill="#150c07"/>
    <path d="M0 690 L320 648 L640 684 L960 644 L1280 680 L1280 800 L0 800Z" fill="#0d0705"/>
    <path d="M120 736 L300 716 M520 748 L760 726 M920 740 L1140 720" stroke="#ff7a1a" stroke-width="3" opacity=".4" stroke-linecap="round"/>
  </svg>`;
}

export function cardArtSvg(card) {
  const h = card.hue;
  return `<svg viewBox="0 0 160 92" width="100%" height="100%">
    <defs><linearGradient id="cg${h}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="hsl(${h} 72% 62%)"/><stop offset="1" stop-color="hsl(${h} 78% 30%)"/>
    </linearGradient></defs>
    <rect width="160" height="92" fill="url(#cg${h})"/>
    <circle cx="80" cy="46" r="30" fill="#ffffff" opacity=".18"/>
    <text x="80" y="62" font-size="44" text-anchor="middle">${card.art}</text>
  </svg>`;
}
