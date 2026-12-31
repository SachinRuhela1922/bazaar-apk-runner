// Five glass designs for the service and business apps: see-through cards over a lit background.
// Colours are CSS hex, #RRGGBBAA where see-through. The phone gets them through scripts/glass-dart.mjs.
const dark = { dark: true, ink: '#F5F7FF', mut: '#FFFFFFA8', card: '#FFFFFF12', line: '#FFFFFF2B' };
const light = { dark: false, ink: '#141A2E', mut: '#4B5570', card: '#FFFFFF99', line: '#FFFFFFF2' };
// glows: [colour, across %, down %, size %]
export const GLASS_DESIGNS = [
  { id: 'aurora', label: 'Aurora glass', ...dark, accent: '#8B5CF6', on: '#FFFFFF', tone: '#C4B5FD', soft: '#8B5CF638', bar: '#17122E', surface: '#0B0A1C', base: ['#0B0A1C', '#141033'],
    glows: [['#7C3AED8C', 5, 0, 75], ['#22D3EE57', 100, 38, 70], ['#EC489947', 15, 100, 70]] },
  { id: 'obsidian', label: 'Obsidian gold', ...dark, ink: '#FBF6EA', serif: true, accent: '#D9AE5F', on: '#231803', tone: '#EBCB8B', soft: '#D9AE5F2E', line: '#E9C9824D', bar: '#16120B', surface: '#0A0907', base: ['#0A0907', '#15110A'],
    glows: [['#C9962E66', 90, 0, 70], ['#7C4A1266', 0, 55, 70], ['#F1D9A026', 75, 100, 60]] },
  { id: 'ocean', label: 'Ocean glass', ...dark, accent: '#2DD4BF', on: '#032420', tone: '#7EEBDD', soft: '#2DD4BF2E', bar: '#07222C', surface: '#04131B', base: ['#04131B', '#072633'],
    glows: [['#0D948894', 0, 8, 75], ['#2563EB70', 100, 45, 75], ['#22D3EE38', 30, 100, 70]] },
  { id: 'crystal', label: 'Crystal light', ...light, accent: '#2F5BEA', on: '#FFFFFF', tone: '#2447C2', soft: '#2F5BEA1F', bar: '#FFFFFF', surface: '#EDF2FF', base: ['#EAF0FF', '#F7F9FF'],
    glows: [['#7FB2FF8C', 0, 0, 70], ['#C4A8FF80', 100, 35, 70], ['#8BE8E073', 20, 100, 70]] },
  { id: 'blush', label: 'Rose silk', ...light, serif: true, ink: '#2A1520', mut: '#6E5560', accent: '#D6336C', on: '#FFFFFF', tone: '#B02356', soft: '#D6336C1F', bar: '#FFFFFF', surface: '#FFF1F2', base: ['#FFF0F3', '#FFF8F0'],
    glows: [['#FF9EB58C', 100, 0, 70], ['#FFC48A80', 0, 45, 70], ['#D8B4FE66', 80, 100, 65]] },
];

// Used by the social app only, so it is not one of the five "design 1-5" of the business apps.
export const EXTRA_DESIGNS = [
  { id: 'royal', label: 'Royal ivory', ...light, serif: true, ink: '#171A2C', mut: '#6F6852', accent: '#16265C', on: '#F6E3AB', tone: '#16265C', soft: '#C9A44C33', line: '#C9A44C66', bar: '#F8F2E4', surface: '#F8F2E4', base: ['#FBF7EE', '#F1E8D5'],
    glows: [['#16265C2E', 0, 0, 70], ['#C9A44C59', 100, 40, 70], ['#C9A44C33', 20, 100, 70]] },
];

export const glassDesignOf = (id) => [...GLASS_DESIGNS, ...EXTRA_DESIGNS].find((d) => d.id === id) || null;

/** An app kind dressed in a design. 'classic' or nothing leaves the kind as it is. */
export function glassKind(kind, id) {
  const d = glassDesignOf(id);
  if (!d) return kind;
  return { ...kind, glass: true, dark: d.dark, serif: !!d.serif, surface: '#00000000', ink: d.ink, mut: d.mut, card: d.card, line: d.line, soft: d.soft, color: d.accent, on: d.on, tone: d.tone, menu: d.bar };
}

/** The lit background, as CSS. */
export function glassBackdrop(id) {
  const d = glassDesignOf(id);
  if (!d) return '';
  return [...d.glows.map(([c, x, y, size]) => `radial-gradient(circle at ${x}% ${y}%, ${c} 0, ${c.slice(0, 7)}00 ${size}%)`), `linear-gradient(165deg, ${d.base[0]}, ${d.base[1]})`].join(', ');
}

/** Which design suits a kind when none is asked for. */
const USUAL = {
  laundry: 'crystal', carwash: 'ocean', auto: 'obsidian', cleaning: 'crystal', electrician: 'obsidian', plumber: 'ocean', ac: 'crystal',
  carrental: 'obsidian', bikerental: 'aurora', interior: 'blush', event: 'aurora', wedding: 'blush', photo: 'obsidian', travel: 'ocean', appointment: 'crystal', courier: 'ocean', card: 'aurora', directory: 'crystal', market: 'aurora',
};
export const usualDesign = (kind) => USUAL[kind] || 'aurora';

/** The design named in the words: "design 3", "gold", "classic". '' when none is. */
export function glassDesignIn(text) {
  const s = String(text || '').toLowerCase();
  const n = /\bdesign\s*(?:no\.?\s*)?([1-5])\b/.exec(s);
  if (n) return GLASS_DESIGNS[Number(n[1]) - 1].id;
  if (/\bclassic\b/.test(s)) return 'classic';
  const names = { aurora: /\baurora\b/, obsidian: /\bobsidian\b|\bgold(en)? (design|theme|glass|look)\b/, ocean: /\bocean\b/, crystal: /\bcrystal\b|\blight glass\b/, blush: /\bblush\b|\brose silk\b/ };
  return Object.keys(names).find((k) => names[k].test(s)) || '';
}

const PARTS = ['svhome', 'svview', 'bzhome', 'bzview'];

/** The same app in another design. `plain` is the kind it was made as, for going back to classic. */
export function withGlassDesign(schema, id, plain) {
  const d = glassDesignOf(id);
  const usual = [plain.color, ...GLASS_DESIGNS.map((x) => x.accent)];
  // A colour the person chose stays.
  const primary = usual.includes(schema.theme?.primary) ? d?.accent || plain.color : schema.theme.primary;
  const look = d || plain;
  const card = d ? d.bar : plain.card;
  const screens = schema.screens.map((s) => ({ ...s, components: s.components.map((c) => {
    if (PARTS.includes(c.type)) return { ...c, props: { ...c.props, design: d ? d.id : 'classic' } };
    if (c.type === 'appbar') return { ...c, props: { ...c.props, style: d ? 'glass' : 'premium' } };
    return c;
  }) }));
  const bar = schema.navbar;
  const navbar = bar && { ...bar, background: { ...bar.background, type: 'solid', color: card }, item: { ...bar.item, activeText: d ? d.tone : primary, inactiveText: d ? (d.dark ? '#9AA3B8' : '#5B647C') : plain.mut }, icon: { ...bar.icon, active: d ? d.tone : primary, inactive: d ? (d.dark ? '#9AA3B8' : '#5B647C') : plain.mut }, border: { ...bar.border, color: d ? (d.dark ? '#2A2E45' : '#E3E8F6') : plain.line } };
  const { backdrop, ...design } = schema.design;
  return {
    ...schema, screens,
    theme: { ...schema.theme, primary, surface: look.surface },
    design: { ...design, mode: look.dark ? 'dark' : 'light', surface: look.surface, cardBg: card, textColor: look.ink, radius: d ? 20 : 16, ...(d ? { backdrop: d.id } : {}) },
    ...(navbar ? { navbar } : {}),
  };
}
