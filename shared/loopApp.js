// Builds the loop player app: one full screen with pads, banks, library and settings (no backend, works offline).
import { defaultProps } from './components.js';

export const LOOP_LOOKS = [
  { id: 'neon', label: 'Neon', hint: 'Violet, cyan and pink', color: '#8B5CF6', surface: '#0B0B12' },
  { id: 'amber', label: 'Amber', hint: 'Warm studio orange', color: '#F59E0B', surface: '#100C08' },
  { id: 'mint', label: 'Mint', hint: 'Cool green and blue', color: '#2DD4BF', surface: '#07100F' },
  { id: 'crimson', label: 'Stage red', hint: 'Hard square pads, red and orange', color: '#EF4444', surface: '#0E0708' },
  { id: 'royal', label: 'Black gold', hint: 'Round pads with gold rings', color: '#D4A72C', surface: '#070707' },
  { id: 'wave', label: 'Ocean', hint: 'Soft round pads in blue', color: '#3B82F6', surface: '#060B16' },
  { id: 'candy', label: 'Candy', hint: 'Bright filled pads', color: '#F472B6', surface: '#120A18' },
  { id: 'matrix', label: 'Matrix', hint: 'Green on black, sharp edges', color: '#22C55E', surface: '#020604' },
];

/** True when someone asks for a loop / drum pad app. */
export function isLoopPrompt(prompt) {
  const s = String(prompt || '').toLowerCase();
  return /\b(loop ?(player|pad|station|master|machine|app)|launch ?pad|(drum|sample|performance|rhythm) ?pads?|rhythm (machine|box)|octapad|spd)\b/.test(s)
    || /लूप (प्लेयर|पैड)/.test(s);
}

export function readLoopPrompt(prompt) {
  const s = String(prompt || '').slice(0, 1000);
  const low = s.toLowerCase();
  const named = /(?:called|named|naam)\s+["']?([\p{L}\p{N} &'.-]{2,30}?)["']?(?:[,.!]|$|\s+(?:with|in|for|and|color|colour|theme|design|me|mein|ka)\b)/iu.exec(s);
  // the name must not pick the design ("called Red Beats")
  const rest = named ? low.replace(named[1].trim().toLowerCase(), '') : low;
  return { name: named?.[1].trim() || '', look: loopLookIn(rest) || 'neon' };
}

/** The design a sentence asks for ("make it red"), or ''. */
export function loopLookIn(text) {
  const words = {
    neon: /\b(neon|violet|purple)\b/,
    amber: /\b(amber|orange)\b/,
    mint: /\b(mint|teal)\b/,
    crimson: /\b(crimson|red|stage|laal|lal)\b/,
    royal: /\b(royal|gold|golden|black|kala)\b/,
    wave: /\b(wave|ocean|blue|neela|nila)\b/,
    candy: /\b(candy|pink|gulabi)\b/,
    matrix: /\b(matrix|green|hara|hacker)\b/,
  };
  return Object.keys(words).find((id) => words[id].test(String(text || '').toLowerCase())) || '';
}

export function buildLoopApp({ name = 'Loop Master', look: design = 'neon' } = {}) {
  const look = LOOP_LOOKS.find((l) => l.id === design) || LOOP_LOOKS[0];
  return {
    theme: { primary: look.color, surface: look.surface },
    design: { mode: 'dark', allowToggle: false, surface: look.surface, cardBg: '#15151F', textColor: '#F4F4F8', radius: 16, font: 'sans' },
    screens: [{ id: 'home', name: 'Play', components: [{ id: 'lp-main', type: 'looppad', props: { ...defaultProps('looppad'), title: name.slice(0, 30), look: look.id } }] }],
  };
}

export const isLoopApp = (schema) => (schema?.screens || []).some((s) => s.components?.some((c) => c.type === 'looppad'));
