// Expressive stylized anime-inspired SVG portraits

export function renderPortrait(characterId, mood = 'neutral') {
  const palettes = {
    nora:   { bg1: '#0f766e', bg2: '#1e293b', skin: '#e8be9e', hair: '#1e1b4b', accent: '#f59e0b', outfit: '#0d9488', hijab: '#334155' },
    jason:  { bg1: '#1d4ed8', bg2: '#1e293b', skin: '#f3d2b3', hair: '#0f172a', accent: '#38bdf8', outfit: '#2563eb' },
    hakim:  { bg1: '#7c2d12', bg2: '#1e293b', skin: '#d9a37c', hair: '#1c1917', accent: '#fb923c', outfit: '#334155' },
    meiling:{ bg1: '#4c1d95', bg2: '#1e293b', skin: '#f7dac4', hair: '#1e1b4b', accent: '#c084fc', outfit: '#4338ca', glasses: true },
    faizal: { bg1: '#064e3b', bg2: '#1e293b', skin: '#cfa07a', hair: '#27272a', accent: '#34d399', outfit: '#1f2937', beard: true }
  };

  const p = palettes[characterId] || palettes.hakim;

  // Mood expressions
  let mouth = `<path d="M43 66 Q50 70 57 66" stroke="#3f2718" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  let browL = `<path d="M35 48 Q40 46 45 48" stroke="#1e1b4b" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  let browR = `<path d="M55 48 Q60 46 65 48" stroke="#1e1b4b" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  let badge = '';

  if (mood === 'guarded') {
    mouth = `<path d="M44 68 L56 67" stroke="#3f2718" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    browL = `<path d="M35 46 L45 50" stroke="#1e1b4b" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    browR = `<path d="M65 46 L55 50" stroke="#1e1b4b" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  } else if (mood === 'thinking') {
    mouth = `<path d="M45 67 Q50 65 55 68" stroke="#3f2718" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
    browL = `<path d="M35 49 Q40 46 45 48" stroke="#1e1b4b" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
    browR = `<path d="M55 46 Q60 44 65 47" stroke="#1e1b4b" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
    badge = `<circle cx="80" cy="22" r="9" fill="#f59e0b"/><text x="80" y="26" text-anchor="middle" font-size="11" font-weight="800" fill="#0f172a">!</text>`;
  } else if (mood === 'warm') {
    mouth = `<path d="M41 64 Q50 74 59 64" stroke="#3f2718" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
    browL = `<path d="M35 47 Q40 44 45 47" stroke="#1e1b4b" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
    browR = `<path d="M55 47 Q60 44 65 47" stroke="#1e1b4b" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
    badge = `<circle cx="80" cy="22" r="9" fill="#10b981"/><text x="80" y="26" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">✓</text>`;
  }

  const hijabLayer = p.hijab
    ? `<path d="M22 86 C22 44 26 20 50 20 C74 20 78 44 78 86 Z" fill="${p.hijab}"/>
       <path d="M28 74 C36 82 64 82 72 74 L76 96 L24 96 Z" fill="${p.outfit}"/>`
    : `<path d="M24 96 C26 76 36 72 50 72 C64 72 74 76 76 96 Z" fill="${p.outfit}"/>`;

  const hairLayer = p.hijab
    ? ''
    : characterId === 'meiling'
      ? `<path d="M24 58 C24 24 34 18 50 18 C66 18 76 24 76 58 L72 76 L28 76 Z" fill="${p.hair}"/>`
      : `<path d="M27 48 C27 24 38 19 51 19 C64 19 73 26 73 48 C68 36 58 32 50 32 C41 32 33 36 27 48 Z" fill="${p.hair}"/>`;

  const glassesLayer = p.glasses
    ? `<rect x="33" y="51" width="14" height="9" rx="3" fill="none" stroke="#e2e8f0" stroke-width="1.8"/>
       <rect x="53" y="51" width="14" height="9" rx="3" fill="none" stroke="#e2e8f0" stroke-width="1.8"/>
       <line x1="47" y1="55" x2="53" y2="55" stroke="#e2e8f0" stroke-width="1.8"/>`
    : '';

  const beardLayer = p.beard
    ? `<path d="M36 65 C38 75 62 75 64 65 C61 71 39 71 36 65 Z" fill="#27272a" opacity="0.65"/>`
    : '';

  return `
    <svg viewBox="0 0 100 100" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${characterId} portrait">
      <defs>
        <linearGradient id="bg-${characterId}-${mood}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${p.bg1}"/>
          <stop offset="100%" stop-color="${p.bg2}"/>
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill="url(#bg-${characterId}-${mood})"/>
      <circle cx="50" cy="52" r="38" fill="${p.accent}" opacity="0.14"/>
      ${hijabLayer}
      ${hairLayer}
      <rect x="44" y="68" width="12" height="12" rx="4" fill="${p.skin}"/>
      <ellipse cx="50" cy="54" rx="19" ry="22" fill="${p.skin}"/>
      ${!p.hijab && characterId === 'meiling' ? `<path d="M31 44 Q42 32 56 36 Q66 38 69 45 C69 30 61 24 50 24 C39 24 31 31 31 44 Z" fill="${p.hair}"/>` : ''}
      ${browL}
      ${browR}
      <circle cx="40" cy="55" r="2.6" fill="#0f172a"/>
      <circle cx="60" cy="55" r="2.6" fill="#0f172a"/>
      <circle cx="41" cy="54" r="0.9" fill="#fff"/>
      <circle cx="61" cy="54" r="0.9" fill="#fff"/>
      ${glassesLayer}
      ${beardLayer}
      ${mouth}
      ${badge}
    </svg>
  `;
}
