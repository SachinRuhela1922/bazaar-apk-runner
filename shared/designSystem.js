// Shared Design System & Reusable Component Library engine.
// Covers: Color Tokens, Typography Tokens, Spacing Tokens (2..48), Radius Tokens (XS..Full),
// Shadow Tokens (XS..LG), Gradient Library, Theme Presets (Material, Minimal, Modern, Glass),
// Component Variants, Component States, Design Variables, Dark/Light Tokens, Brand Kit,
// Global CSS, Reusable Component Library (Properties, Slots, Variants, Overrides, Detach, Global Updates).

export const SPACING_SCALE = [
  { id: '2', label: '2', value: 2 },
  { id: '4', label: '4', value: 4 },
  { id: '8', label: '8', value: 8 },
  { id: '12', label: '12', value: 12 },
  { id: '16', label: '16', value: 16 },
  { id: '24', label: '24', value: 24 },
  { id: '32', label: '32', value: 32 },
  { id: '48', label: '48', value: 48 },
];

export const RADIUS_ORDER = ['xs', 'sm', 'md', 'lg', 'xl', 'full'];
export const SHADOW_ORDER = ['xs', 'sm', 'md', 'lg'];
export const COMPONENT_VARIANTS = ['default', 'primary', 'secondary', 'outline', 'ghost', 'danger'];
export const COMPONENT_STATES = ['default', 'hover', 'focus', 'pressed', 'disabled', 'loading'];

export const FONT_STACK = {
  default: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  sans: '"Inter", "Plus Jakarta Sans", system-ui, -apple-system, sans-serif',
  serif: 'Georgia, Cambria, "Times New Roman", Times, serif',
  mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
  condensed: '"Oswald", "Roboto Condensed", system-ui, sans-serif',
};

export const THEME_PRESETS = {
  material: {
    id: 'material',
    name: 'Material',
    desc: 'Elevated cards, vivid indigo surfaces & tactile depth',
    light: {
      primary: '#2563EB',
      secondary: '#4F46E5',
      accent: '#0EA5E9',
      surface: '#F8FAFC',
      surfaceAlt: '#EEF2FF',
      card: '#FFFFFF',
      border: '#E2E8F0',
      text: '#0F172A',
      textMuted: '#475569',
      success: '#16A34A',
      warning: '#D97706',
      error: '#DC2626',
      info: '#0284C7',
    },
    dark: {
      primary: '#60A5FA',
      secondary: '#818CF8',
      accent: '#38BDF8',
      surface: '#0B1120',
      surfaceAlt: '#1E293B',
      card: '#111827',
      border: '#1F2937',
      text: '#F8FAFC',
      textMuted: '#94A3B8',
      success: '#22C55E',
      warning: '#F59E0B',
      error: '#EF4444',
      info: '#38BDF8',
    },
    radius: { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, full: 9999 },
    shadows: {
      xs: { x: 0, y: 1, blur: 3, spread: 0, color: '#0F172A', opacity: 8 },
      sm: { x: 0, y: 2, blur: 8, spread: 0, color: '#0F172A', opacity: 10 },
      md: { x: 0, y: 6, blur: 18, spread: -2, color: '#0F172A', opacity: 14 },
      lg: { x: 0, y: 14, blur: 32, spread: -4, color: '#0F172A', opacity: 20 },
    },
    headingWeight: 700,
    font: 'sans',
  },
  minimal: {
    id: 'minimal',
    name: 'Minimal',
    desc: 'Crisp hairline borders, monochrome contrast & zero clutter',
    light: {
      primary: '#111827',
      secondary: '#374151',
      accent: '#2563EB',
      surface: '#FFFFFF',
      surfaceAlt: '#F9FAFB',
      card: '#FFFFFF',
      border: '#E5E7EB',
      text: '#111827',
      textMuted: '#6B7280',
      success: '#15803D',
      warning: '#B45309',
      error: '#B91C1C',
      info: '#1D4ED8',
    },
    dark: {
      primary: '#F9FAFB',
      secondary: '#D1D5DB',
      accent: '#60A5FA',
      surface: '#09090B',
      surfaceAlt: '#18181B',
      card: '#111113',
      border: '#27272A',
      text: '#FAFAFA',
      textMuted: '#A1A1AA',
      success: '#22C55E',
      warning: '#F59E0B',
      error: '#F87171',
      info: '#60A5FA',
    },
    radius: { xs: 2, sm: 4, md: 6, lg: 10, xl: 14, full: 9999 },
    shadows: {
      xs: { x: 0, y: 1, blur: 2, spread: 0, color: '#000000', opacity: 4 },
      sm: { x: 0, y: 1, blur: 4, spread: 0, color: '#000000', opacity: 6 },
      md: { x: 0, y: 4, blur: 10, spread: 0, color: '#000000', opacity: 8 },
      lg: { x: 0, y: 8, blur: 20, spread: 0, color: '#000000', opacity: 10 },
    },
    headingWeight: 600,
    font: 'default',
  },
  modern: {
    id: 'modern',
    name: 'Modern',
    desc: 'Vibrant violet-emerald gradients & rounded geometry',
    light: {
      primary: '#7C3AED',
      secondary: '#EC4899',
      accent: '#10B981',
      surface: '#FAFAFF',
      surfaceAlt: '#F3E8FF',
      card: '#FFFFFF',
      border: '#E9D5FF',
      text: '#1E1B4B',
      textMuted: '#64748B',
      success: '#10B981',
      warning: '#F59E0B',
      error: '#F43F5E',
      info: '#6366F1',
    },
    dark: {
      primary: '#A78BFA',
      secondary: '#F472B6',
      accent: '#34D399',
      surface: '#0F0A1E',
      surfaceAlt: '#1E1638',
      card: '#16102B',
      border: '#2E2252',
      text: '#F5F3FF',
      textMuted: '#A5B4FC',
      success: '#34D399',
      warning: '#FBBF24',
      error: '#FB7185',
      info: '#818CF8',
    },
    radius: { xs: 6, sm: 10, md: 16, lg: 22, xl: 30, full: 9999 },
    shadows: {
      xs: { x: 0, y: 2, blur: 6, spread: 0, color: '#4C1D95', opacity: 8 },
      sm: { x: 0, y: 4, blur: 14, spread: 0, color: '#4C1D95', opacity: 12 },
      md: { x: 0, y: 10, blur: 24, spread: -3, color: '#4C1D95', opacity: 18 },
      lg: { x: 0, y: 18, blur: 40, spread: -6, color: '#4C1D95', opacity: 24 },
    },
    headingWeight: 800,
    font: 'sans',
  },
  glass: {
    id: 'glass',
    name: 'Glass',
    desc: 'Frosted translucent layers, icy borders & soft ambient glow',
    light: {
      primary: '#0284C7',
      secondary: '#6366F1',
      accent: '#14B8A6',
      surface: '#EFF6FF',
      surfaceAlt: '#E0F2FE',
      card: '#FFFFFF',
      border: '#BAE6FD',
      text: '#0F172A',
      textMuted: '#475569',
      success: '#059669',
      warning: '#D97706',
      error: '#E11D48',
      info: '#0284C7',
    },
    dark: {
      primary: '#38BDF8',
      secondary: '#818CF8',
      accent: '#2DD4BF',
      surface: '#061224',
      surfaceAlt: '#0D213F',
      card: '#0F2747',
      border: '#1E3A5F',
      text: '#F0F9FF',
      textMuted: '#93C5FD',
      success: '#34D399',
      warning: '#FBBF24',
      error: '#FB7185',
      info: '#38BDF8',
    },
    radius: { xs: 8, sm: 12, md: 18, lg: 24, xl: 32, full: 9999 },
    shadows: {
      xs: { x: 0, y: 2, blur: 10, spread: 0, color: '#0284C7', opacity: 10 },
      sm: { x: 0, y: 6, blur: 18, spread: 0, color: '#0284C7', opacity: 14 },
      md: { x: 0, y: 12, blur: 28, spread: -2, color: '#0284C7', opacity: 18 },
      lg: { x: 0, y: 20, blur: 48, spread: -4, color: '#0284C7', opacity: 24 },
    },
    headingWeight: 700,
    font: 'sans',
  },
};

export function defaultGradients() {
  return [
    { id: 'grad_ocean', name: 'Ocean Blue', type: 'linear', angle: 135, from: '#2563EB', via: '#0EA5E9', to: '#14B8A6' },
    { id: 'grad_sunset', name: 'Sunset Glow', type: 'linear', angle: 135, from: '#F97316', via: '#EC4899', to: '#8B5CF6' },
    { id: 'grad_aurora', name: 'Aurora Violet', type: 'linear', angle: 120, from: '#4F46E5', via: '#7C3AED', to: '#EC4899' },
    { id: 'grad_emerald', name: 'Mint Emerald', type: 'linear', angle: 135, from: '#059669', via: null, to: '#34D399' },
    { id: 'grad_midnight', name: 'Midnight Glass', type: 'radial', angle: 180, from: '#1E293B', via: '#0F172A', to: '#020617' },
  ];
}

export function defaultDesignSystem(primaryColor = '#2563EB') {
  const preset = THEME_PRESETS.material;
  return {
    preset: 'material',
    activeMode: 'light', // light | dark
    tokens: {
      colors: {
        light: { ...preset.light, primary: primaryColor || preset.light.primary },
        dark: { ...preset.dark },
      },
      typography: {
        heading: { family: 'sans', size: 22, weight: 700, lineHeight: 1.25, letterSpacing: -0.3 },
        body: { family: 'sans', size: 14, weight: 400, lineHeight: 1.5, letterSpacing: 0 },
        caption: { family: 'sans', size: 12, weight: 500, lineHeight: 1.4, letterSpacing: 0.2 },
        button: { family: 'sans', size: 14, weight: 600, lineHeight: 1.2, letterSpacing: 0.1 },
      },
      spacing: { 2: 2, 4: 4, 8: 8, 12: 12, 16: 16, 24: 24, 32: 32, 48: 48 },
      radius: { ...preset.radius },
      shadows: structuredClone(preset.shadows),
      gradients: defaultGradients(),
    },
    variants: {
      primary: { bg: 'token:primary', color: '#FFFFFF', borderColor: 'token:primary', borderWidth: 0 },
      secondary: { bg: 'token:secondary', color: '#FFFFFF', borderColor: 'token:secondary', borderWidth: 0 },
      outline: { bg: 'transparent', color: 'token:primary', borderColor: 'token:primary', borderWidth: 1.5 },
      ghost: { bg: 'transparent', color: 'token:text', borderColor: 'transparent', borderWidth: 0 },
      danger: { bg: 'token:error', color: '#FFFFFF', borderColor: 'token:error', borderWidth: 0 },
    },
    states: {
      default: { opacity: 100, scale: 100, lift: 0, ringWidth: 0 },
      hover: { opacity: 95, scale: 101, lift: 2, ringWidth: 0 },
      focus: { opacity: 100, scale: 100, lift: 0, ringWidth: 2 },
      pressed: { opacity: 90, scale: 97, lift: 0, ringWidth: 0 },
      disabled: { opacity: 45, scale: 100, lift: 0, ringWidth: 0 },
      loading: { opacity: 75, scale: 100, lift: 0, ringWidth: 0 },
    },
    variables: [
      { id: 'var_brand', key: 'brand_name', label: 'Brand Name', type: 'text', value: 'Oryqen', description: 'Main app / brand title' },
      { id: 'var_cta', key: 'cta_label', label: 'Primary CTA', type: 'text', value: 'Get Started', description: 'Default call-to-action label' },
      { id: 'var_gap', key: 'section_gap', label: 'Section Gap', type: 'spacing', value: '16', description: 'Standard spacing between sections (px)' },
      { id: 'var_radius', key: 'card_radius', label: 'Card Radius', type: 'radius', value: '12', description: 'Default card corner radius (px)' },
    ],
    brandKit: {
      brandName: 'Oryqen',
      tagline: 'Build native apps faster',
      logoUpload: null,
      logoUrl: '',
      colors: [primaryColor || '#2563EB', '#4F46E5', '#10B981', '#0F172A', '#F8FAFC'],
      fonts: {
        heading: 'sans',
        body: 'sans',
        mono: 'mono',
      },
    },
    customCss: '/* Custom rules apply inside the app screen */\n.glass-card {\n  backdrop-filter: blur(14px);\n  border: 1px solid rgba(255,255,255,0.22);\n}\n',
    components: [], // Reusable Master Components saved in this project
  };
}

export function withDesignSystemDefaults(raw, primaryColor = '#2563EB') {
  const base = defaultDesignSystem(primaryColor);
  if (!raw || typeof raw !== 'object') return base;
  const ds = structuredClone(base);
  if (raw.preset && THEME_PRESETS[raw.preset]) ds.preset = raw.preset;
  if (raw.activeMode === 'dark' || raw.activeMode === 'light') ds.activeMode = raw.activeMode;

  const t = raw.tokens || {};
  if (t.colors?.light) ds.tokens.colors.light = { ...ds.tokens.colors.light, ...t.colors.light };
  if (t.colors?.dark) ds.tokens.colors.dark = { ...ds.tokens.colors.dark, ...t.colors.dark };
  if (t.typography) {
    for (const k of ['heading', 'body', 'caption', 'button']) {
      if (t.typography[k]) ds.tokens.typography[k] = { ...ds.tokens.typography[k], ...t.typography[k] };
    }
  }
  if (t.spacing) ds.tokens.spacing = { ...ds.tokens.spacing, ...t.spacing };
  if (t.radius) ds.tokens.radius = { ...ds.tokens.radius, ...t.radius };
  if (t.shadows) {
    for (const k of SHADOW_ORDER) {
      if (t.shadows[k]) ds.tokens.shadows[k] = { ...ds.tokens.shadows[k], ...t.shadows[k] };
    }
  }
  if (Array.isArray(t.gradients)) ds.tokens.gradients = t.gradients.map((g) => ({ via: null, ...g }));
  if (raw.variants) {
    for (const v of ['primary', 'secondary', 'outline', 'ghost', 'danger']) {
      if (raw.variants[v]) ds.variants[v] = { ...ds.variants[v], ...raw.variants[v] };
    }
  }
  if (raw.states) {
    for (const st of COMPONENT_STATES) {
      if (raw.states[st]) ds.states[st] = { ...ds.states[st], ...raw.states[st] };
    }
  }
  if (Array.isArray(raw.variables)) ds.variables = raw.variables.map((v) => ({ ...v }));
  if (raw.brandKit) {
    ds.brandKit = {
      ...ds.brandKit,
      ...raw.brandKit,
      colors: Array.isArray(raw.brandKit.colors) && raw.brandKit.colors.length ? [...raw.brandKit.colors] : ds.brandKit.colors,
      fonts: { ...ds.brandKit.fonts, ...(raw.brandKit.fonts || {}) },
    };
  }
  if (typeof raw.customCss === 'string') ds.customCss = raw.customCss;
  if (Array.isArray(raw.components)) ds.components = raw.components.map((m) => structuredClone(m));
  return ds;
}

export function applyThemePreset(ds, presetId) {
  const p = THEME_PRESETS[presetId];
  if (!p) return ds;
  const next = withDesignSystemDefaults(ds);
  next.preset = p.id;
  next.tokens.colors.light = { ...p.light };
  next.tokens.colors.dark = { ...p.dark };
  next.tokens.radius = { ...p.radius };
  next.tokens.shadows = structuredClone(p.shadows);
  next.tokens.typography.heading = { ...next.tokens.typography.heading, family: p.font, weight: p.headingWeight };
  next.tokens.typography.body = { ...next.tokens.typography.body, family: p.font };
  return next;
}

export function hexToRgba(hex, opacity = 100) {
  if (!/^#[0-9a-fA-F]{6}$/.test(hex || '')) return `rgba(15, 23, 42, ${opacity / 100})`;
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${opacity / 100})`;
}

export function shadowCss(s) {
  if (!s) return 'none';
  return `${s.x ?? 0}px ${s.y ?? 2}px ${s.blur ?? 8}px ${s.spread ?? 0}px ${hexToRgba(s.color, s.opacity ?? 12)}`;
}

export function gradientCss(g) {
  if (!g) return '';
  const stops = [g.from, g.via, g.to].filter(Boolean).join(', ');
  if (g.type === 'radial') return `radial-gradient(circle at center, ${stops})`;
  return `linear-gradient(${g.angle ?? 135}deg, ${stops})`;
}

export function resolveColorToken(ds, val, mode) {
  if (!val || typeof val !== 'string') return val;
  const m = mode || ds?.activeMode || 'light';
  const palette = ds?.tokens?.colors?.[m] || ds?.tokens?.colors?.light || {};
  if (val.startsWith('token:')) {
    const key = val.slice(6);
    return palette[key] || '#2563EB';
  }
  return val;
}

export function resolveDesignVariables(str, ds) {
  if (typeof str !== 'string' || !str.includes('{{')) return str;
  const vars = ds?.variables || [];
  const brand = ds?.brandKit || {};
  return str
    .replace(/\{\{var:([a-zA-Z0-9_-]+)\}\}/g, (full, key) => {
      const hit = vars.find((v) => v.key === key);
      return hit ? String(hit.value ?? '') : full;
    })
    .replace(/\{\{brand:([a-zA-Z0-9_-]+)\}\}/g, (full, key) => {
      if (key === 'name') return brand.brandName || '';
      if (key === 'tagline') return brand.tagline || '';
      return full;
    });
}

/** Sanitizes and scopes user custom CSS so selectors apply inside `.phone-screen`. */
export function scopeCustomCss(css) {
  if (typeof css !== 'string' || !css.trim()) return '';
  const cleaned = css
    .replace(/<\/style/gi, '')
    .replace(/@import\b[^;]*;?/gi, '')
    .replace(/expression\s*\(/gi, '')
    .replace(/\/\*[\s\S]*?\*\//g, '');
  const lines = [];
  const blocks = cleaned.split('}');
  for (const rawBlock of blocks) {
    const idx = rawBlock.indexOf('{');
    if (idx === -1) continue;
    const rawSel = rawBlock.slice(0, idx).trim();
    const body = rawBlock.slice(idx + 1).trim();
    if (!rawSel || !body) continue;
    if (rawSel.startsWith('@')) {
      lines.push(`${rawSel} { ${body} }`);
      continue;
    }
    const scopedSel = rawSel
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s) => (s.startsWith('.phone-screen') ? s : `.phone-screen ${s}`))
      .join(', ');
    if (scopedSel) lines.push(`${scopedSel} { ${body} }`);
  }
  return lines.join('\n');
}

export function compileDesignVars(ds, modeOverride = null) {
  const safe = withDesignSystemDefaults(ds);
  const mode = modeOverride || safe.activeMode || 'light';
  const colors = safe.tokens.colors[mode] || safe.tokens.colors.light;
  const vars = {};
  for (const [k, v] of Object.entries(colors)) vars[`--ds-${k}`] = v;
  for (const sp of SPACING_SCALE) vars[`--ds-space-${sp.id}`] = `${safe.tokens.spacing[sp.id] ?? sp.value}px`;
  for (const r of RADIUS_ORDER) vars[`--ds-radius-${r}`] = `${safe.tokens.radius[r] ?? 8}px`;
  for (const sh of SHADOW_ORDER) vars[`--ds-shadow-${sh}`] = shadowCss(safe.tokens.shadows[sh]);
  for (const g of safe.tokens.gradients || []) vars[`--ds-grad-${g.id}`] = gradientCss(g);
  for (const [tk, tv] of Object.entries(safe.tokens.typography || {})) {
    vars[`--ds-font-${tk}-size`] = `${tv.size}px`;
    vars[`--ds-font-${tk}-weight`] = String(tv.weight);
    vars[`--ds-font-${tk}-lh`] = String(tv.lineHeight);
    vars[`--ds-font-${tk}-family`] = FONT_STACK[tv.family] || FONT_STACK.default;
  }
  for (const v of safe.variables || []) {
    if (v.key) vars[`--ds-var-${v.key}`] = String(v.value ?? '');
  }
  vars['--ds-focus-ring'] = colors.primary;
  return { vars, colors, mode, safe };
}

export function variantInlineStyle(ds, variant, modeOverride = null) {
  if (!variant || variant === 'default') return {};
  const safe = withDesignSystemDefaults(ds);
  const def = safe.variants?.[variant];
  if (!def) return {};
  const mode = modeOverride || safe.activeMode || 'light';
  const bg = resolveColorToken(safe, def.bg, mode);
  const color = resolveColorToken(safe, def.color, mode);
  const borderColor = resolveColorToken(safe, def.borderColor, mode);
  const st = {};
  if (bg) st.background = bg;
  if (color) st.color = color;
  if (def.borderWidth > 0 && borderColor) st.border = `${def.borderWidth}px solid ${borderColor}`;
  else if (variant === 'outline') st.border = `1.5px solid ${borderColor}`;
  return st;
}

export function stateInlineStyle(ds, state, modeOverride = null) {
  if (!state || state === 'default') return {};
  const safe = withDesignSystemDefaults(ds);
  const mod = safe.states?.[state];
  if (!mod) return {};
  const mode = modeOverride || safe.activeMode || 'light';
  const primary = safe.tokens.colors[mode]?.primary || '#2563EB';
  const st = {};
  if (typeof mod.opacity === 'number' && mod.opacity < 100) st.opacity = mod.opacity / 100;
  const tfs = [];
  if (mod.lift) tfs.push(`translateY(${-mod.lift}px)`);
  if (mod.scale && mod.scale !== 100) tfs.push(`scale(${mod.scale / 100})`);
  if (tfs.length) st.transform = tfs.join(' ');
  if (mod.ringWidth > 0) st.boxShadow = `0 0 0 ${mod.ringWidth}px ${hexToRgba(primary, 45)}`;
  if (state === 'disabled') st.pointerEvents = 'none';
  st.transition = 'transform 140ms ease, opacity 140ms ease, box-shadow 140ms ease';
  return st;
}

/* ================= Reusable Component Library Engine ================= */

const genId = (prefix = 'cmp') => `${prefix}_${Math.random().toString(36).slice(2, 8)}`;

function cloneTreeWithFreshIds(node, prefix = 'i') {
  const out = structuredClone(node);
  const remap = (n, idx) => {
    n.id = `${prefix}_${Math.random().toString(36).slice(2, 7)}${idx}`;
    if (Array.isArray(n.children)) n.children = n.children.map((c, j) => remap(c, j));
    return n;
  };
  return remap(out, 0);
}

/** Strips screen-navigation actions inside reusable components so templates stay portable. */
function scrubScreenActions(node) {
  const clean = (n) => {
    if (n.type === 'box' && n.props?.action && ['screen', 'tab', 'popup', 'sheet'].includes(n.props.action.type)) {
      n.props.action = { type: 'none', screen: null, url: '', trigger: 'tap' };
    } else if (n.props?.action && ['screen', 'tab', 'popup', 'sheet', 'navigate'].includes(n.props.action.type)) {
      n.props.action = null;
    }
    if (Array.isArray(n.children)) n.children.forEach(clean);
    return n;
  };
  return clean(structuredClone(node));
}

function setAtPath(obj, path, value) {
  const parts = path.split('.');
  let cur = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    if (!cur || typeof cur !== 'object') return;
    cur = cur[parts[i]];
  }
  if (cur && typeof cur === 'object') cur[parts[parts.length - 1]] = value;
}

function findNodeBySourceId(root, targetSourceId) {
  if (!root) return null;
  if (root._masterNodeId === targetSourceId || root.id === targetSourceId) return root;
  if (Array.isArray(root.children)) {
    for (const c of root.children) {
      const hit = findNodeBySourceId(c, targetSourceId);
      if (hit) return hit;
    }
  }
  return null;
}

/**
 * Extracts editable Properties and Named Slots from any selected Box or Leaf component tree
 * and returns a Master Component definition ready for the Reusable Component Library.
 */
export function createMasterFromNode(node, { name, category = 'Custom', description = '' } = {}) {
  const masterId = genId('mc');
  const tree = scrubScreenActions(node);
  const props = [];
  const slots = [];
  let propIdx = 1;
  let slotIdx = 1;

  const walk = (n, depth) => {
    n._masterNodeId = n.id;
    if (n.type !== 'box') {
      const p = n.props || {};
      if (typeof p.text === 'string' && props.length < 10) {
        props.push({
          id: `p_${propIdx++}`,
          key: `text_${props.length + 1}`,
          label: `${n.props?.label || n.type} text`,
          type: 'text',
          defaultValue: p.text,
          targetNodeId: n.id,
          propPath: 'props.text',
        });
      }
      if (typeof p.src === 'string' && !p.src.includes('{{') && props.length < 10) {
        props.push({
          id: `p_${propIdx++}`,
          key: `image_${props.length + 1}`,
          label: `${n.type} source`,
          type: 'text',
          defaultValue: p.src,
          targetNodeId: n.id,
          propPath: 'props.src',
        });
      }
      if (typeof p.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(p.color) && props.length < 10) {
        props.push({
          id: `p_${propIdx++}`,
          key: `color_${props.length + 1}`,
          label: `${n.type} color`,
          type: 'color',
          defaultValue: p.color,
          targetNodeId: n.id,
          propPath: 'props.color',
        });
      }
    } else {
      if (depth >= 1 && slots.length < 4 && (n.children.length === 0 || /slot|body|content|actions|footer/i.test(n.props?.name || ''))) {
        slots.push({
          id: `slot_${slotIdx++}`,
          key: `slot_${slots.length + 1}`,
          label: n.props?.name || `Slot ${slots.length + 1}`,
          targetBoxId: n.id,
        });
      }
      if (depth === 0 && n.props?.background?.type === 'solid' && props.length < 10) {
        props.push({
          id: `p_${propIdx++}`,
          key: 'surface_bg',
          label: 'Container background',
          type: 'color',
          defaultValue: n.props.background.color,
          targetNodeId: n.id,
          propPath: 'props.background.color',
        });
      }
      if (Array.isArray(n.children)) n.children.forEach((c) => walk(c, depth + 1));
    }
  };
  walk(tree, 0);

  if (tree.type === 'box' && slots.length === 0) {
    slots.push({ id: 'slot_main', key: 'children', label: 'Extra content slot', targetBoxId: tree.id });
  }

  return {
    id: masterId,
    name: (name || node.props?.name || node.props?.text || node.type || 'Component').slice(0, 40),
    category: category || 'Custom',
    description,
    variant: node.ds?.variant || 'default',
    props,
    slots,
    tree,
    updatedAt: Date.now(),
  };
}

/**
 * Instantiates a Master Component into a live node ready for any screen, preserving
 * variant, exposed property values, named slot children, and per-instance overrides.
 */
export function instantiateMaster(master, existingMeta = null, existingRootId = null) {
  const base = cloneTreeWithFreshIds(master.tree, 'inst');
  if (existingRootId) base.id = existingRootId;
  const meta = {
    masterId: master.id,
    masterName: master.name,
    variant: existingMeta?.variant || master.variant || 'default',
    statePreview: existingMeta?.statePreview || 'default',
    propValues: { ...(existingMeta?.propValues || {}) },
    slotChildren: { ...(existingMeta?.slotChildren || {}) },
    overrides: { ...(existingMeta?.overrides || {}) },
  };

  // Apply exposed property defaults + per-instance propValues
  for (const def of master.props || []) {
    const val = def.key in meta.propValues ? meta.propValues[def.key] : def.defaultValue;
    const target = findNodeBySourceId(base, def.targetNodeId);
    if (target && def.propPath) setAtPath(target, def.propPath, val);
  }

  // Apply slot children (appended cleanly inside matching target box)
  for (const sl of master.slots || []) {
    const items = meta.slotChildren?.[sl.key];
    if (Array.isArray(items) && items.length > 0) {
      const box = findNodeBySourceId(base, sl.targetBoxId);
      if (box && box.type === 'box') {
        const cloned = items.map((x) => cloneTreeWithFreshIds(x, 'sl'));
        box.children = [...(box.children || []), ...cloned];
      }
    }
  }

  // Apply explicit root-level style overrides if present
  if (meta.overrides?.className) {
    base.ds = { ...(base.ds || {}), className: meta.overrides.className };
  }
  if (meta.overrides?.bgColor && base.type === 'box' && base.props?.background) {
    base.props.background.type = 'solid';
    base.props.background.color = meta.overrides.bgColor;
  }

  // Strip internal marker before saving into screen JSON
  const stripMarker = (n) => {
    delete n._masterNodeId;
    if (Array.isArray(n.children)) n.children.forEach(stripMarker);
  };
  stripMarker(base);

  base.ds = {
    ...(base.ds || {}),
    variant: meta.variant,
    state: meta.statePreview || 'default',
    instance: meta,
  };
  return base;
}

/** Propagates Master updates to every linked instance across all screens in a project. */
export function syncAllComponentInstances(schema) {
  const masters = schema?.designSystem?.components || [];
  if (!masters.length) return { updated: 0 };
  const map = new Map(masters.map((m) => [m.id, m]));
  let updated = 0;

  const visitList = (list) => list.map((node) => {
    const masterId = node?.ds?.instance?.masterId;
    if (masterId && map.has(masterId)) {
      updated += 1;
      return instantiateMaster(map.get(masterId), node.ds.instance, node.id);
    }
    if (Array.isArray(node?.children)) {
      return { ...node, children: visitList(node.children) };
    }
    return node;
  });

  for (const sc of schema.screens || []) {
    sc.components = visitList(sc.components || []);
  }
  return { updated };
}

/** Detaches a component instance so it becomes an independent editable component tree. */
export function detachComponentInstance(node) {
  const copy = structuredClone(node);
  if (copy.ds) {
    delete copy.ds.instance;
    if (Object.keys(copy.ds).length === 0) delete copy.ds;
  }
  return copy;
}
