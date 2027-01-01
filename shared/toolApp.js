// Builds a productivity or utility app (toolKinds.js). It opens without a login; signing in backs the data up (toolBackend.js).
import { defaultProps } from './components.js';
import { TOOL_DESIGNS, TOOL_KINDS, toolDesignOf, toolKindOf } from './toolKinds.js';

export { toolDesignOf, toolKindOf };

// The longest match wins: "budget planner" is a budget, not a day planner.
// The word boundary below only knows Latin letters, so Arabic names are matched on their own.
const clubIn = (s) => (/\b(namaz|namaaz|salah|salat|azaan|azan|adhan|athan|prayer (time|timing)s?|(islamic|muslim|quran) app|qibla|tasbee?h)\b|مواقيت|الصلاة|أذان|اذان/.test(s) ? 'namaz' : /\b(shayari|shayri|shaayari|status (app|maker|sharing)|poetry app)\b/.test(s) ? 'status' : /\b(job (portal|app|board|search|finder)|jobs app|naukri|recruitment (app|portal))\b/.test(s) ? 'jobs' : /\b(matrimon(y|ial)|rishta|marriage bureau|shaadi (bureau|matrimony))\b/.test(s) ? 'matri' : /\b((doodh|dudh|milk) ?(delivery|subscription|wala|dairy|app|hisaa?b)|dairy (app|management)|tiffin (subscription|hisaa?b|billing))\b/.test(s) ? 'milk' : /\b(mandir|temple app|temple (committee|management)|masjid|mosque|gurud?wara|church (app|committee|management))\b/.test(s) ? 'mandir' : /\b((housing|apartment|resident) society|society (management|maintenance|app)|apartment (management|maintenance) app|resident welfare|rwa app)\b/.test(s) ? 'society' : /tournament|league (app|manager)/.test(s) ? 'tourney' : /bedrock|minecraft|gam(er|ing) (friends?|community|squad)/.test(s) ? 'gamers' : /video (sharing|channel|platform)|youtube (like|jaisa|clone)/.test(s) ? 'channel' : /team (management|manager) ?app|club (management|manager)/.test(s) ? 'squad' : '');
const kindIn = (s) => clubIn(s) || (/rent(al)?( property)? (management|manager|collection)|tenant (management|manager)|gestion locative|kira+ya/.test(s) ? 'rent' : '') || (/مونتاج|محرر (ال)?فيديو/.test(s) ? 'videoeditor' : '') || TOOL_KINDS.map((k) => [k.id, new RegExp(`\\b(${k.words})\\b`, 'i').exec(s)?.[0].length || 0]).filter(([, n]) => n).sort((a, b) => b[1] - a[1])[0]?.[0] || '';

export function isToolPrompt(prompt) {
  const s = String(prompt || '').toLowerCase();
  if (clubIn(s)) return true;
  // "rental property management" is the landlord's ledger, not a property listing.
  if (/\b(rent(al)?( property)? (management|manager|collection)|tenant (management|manager)|gestion locative|kira+ya (app|manag\w*|hisaab|hisab))\b/.test(s)) return true;
  // "gym attendance app" or "online shop with inventory" asks for that business, not for the tool.
  if (/\b(online (shop|store)|e-?commerce|food|delivery|restaurant|salon|clinic|hospital|gym|hotel|coaching|school|home ?work|student portal|teacher portal|property|real estate|chat app|social|game|money manager|khata|(wedding|shaadi|marriage) planners?)\b/.test(s)) return false;
  return !!kindIn(s);
}

/** The design named in the words ("design 3", "midnight"), or '' when none is. */
export function toolDesignIn(text) {
  const s = String(text || '').toLowerCase();
  const n = /\bdesign\s*(?:no\.?\s*)?([1-5])\b/.exec(s);
  if (n) return TOOL_DESIGNS[Number(n[1]) - 1].id;
  return TOOL_DESIGNS.find((d) => new RegExp(`\\b${d.id}\\b`).test(s))?.id || '';
}

export function readToolPrompt(prompt) {
  const text = String(prompt || '').slice(0, 1000);
  const named = /(?:called|named|naam)\s+["']?([\p{L}\p{N} &'.-]{2,30}?)["']?(?:[,.!]|$|\s+(?:with|in|for|and|color|colour|rang|theme|design|me|mein|ka)\b)/iu.exec(text);
  const look = kindIn(text.toLowerCase()) || TOOL_KINDS[0].id;
  return { name: named?.[1].trim() || '', look, design: toolDesignIn(text) || toolKindOf(look).design };
}

export function buildToolApp({ name, look: id, design: pick, color } = {}) {
  const kind = toolKindOf(id);
  const design = toolDesignOf(pick || kind.design);
  const theme = color || kind.color;
  const place = String(name || kind.name).slice(0, 40);
  const part = (type, more) => ({ id: `tl-${type}`, type, props: { ...defaultProps(type), look: kind.id, design: design.id, ...more } });
  const screens = [{ id: 'home', name: 'Home', components: [part('tlhome', { place })] }];
  // Lists and the till have a second screen that adds them up.
  if (['list', 'pos'].includes(kind.engine)) screens.push({ id: 'stats', name: 'Insights', components: [part('tlview', { view: 'stats' })] });
  let n = 0;
  const c = (type, props) => ({ id: `tl-${type}-${(n += 1)}`, type, props: { ...defaultProps(type), ...props } });
  const go = (screen) => ({ type: 'screen', screen, url: '' });
  const button = (text, action, variant = 'filled') => c('button', { text, action, variant });
  const input = (label, field, more = {}) => c('input', { label, placeholder: label, field, ...more });
  const email = () => input('Email', 'email', { keyboard: 'email', required: true });
  const account = (id, title, components) => screens.push({ id, name: title, components: [c('appbar', { text: title, style: 'premium' }), ...components] });
  account('login', 'Sign in', [c('text', { text: 'Sign in to back up your data and use it on another phone.', style: 'caption' }), email(), input('Password', 'password', { keyboard: 'password', required: true }),
    button('Log in', { type: 'login' }), button('Forgot password?', go('forgot'), 'text'), button('Create a new account', go('signup'), 'outlined')]);
  account('signup', 'Sign up', [input('Name', 'name', { required: true }), email(), input('Password', 'password', { keyboard: 'password', required: true }),
    button('Sign up', { type: 'signup' }), button('I already have an account', go('login'), 'outlined')]);
  account('forgot', 'Reset password', [c('text', { text: 'Write your email and tap Send code. Then write the code and a new password.', style: 'caption' }), email(),
    button('Send code', { type: 'forgot' }, 'outlined'), input('Code from the email', 'code'), input('New password', 'password', { keyboard: 'password' }), button('Change password', { type: 'reset' })]);
  return {
    backend: { requireLogin: false, loginScreen: 'login', signupScreen: 'signup', homeScreen: 'home' },
    theme: { primary: theme, surface: design.surface },
    design: { mode: design.dark ? 'dark' : 'light', allowToggle: false, surface: design.surface, cardBg: design.card, textColor: design.ink, radius: design.radius, font: 'sans' },
    screens,
  };
}

const homeOf = (schema) => (schema?.screens || []).flatMap((s) => s.components || []).find((c) => c.type === 'tlhome');

export const isToolApp = (schema) => !!homeOf(schema);
export const toolOf = (schema) => homeOf(schema)?.props || {};

/** The same app in another design. */
export function withToolDesign(schema, id) {
  const design = toolDesignOf(id);
  const screens = schema.screens.map((s) => ({ ...s, components: s.components.map((c) => (c.type === 'tlhome' || c.type === 'tlview' ? { ...c, props: { ...c.props, design: design.id } } : c)) }));
  const bar = schema.navbar;
  const navbar = bar && { ...bar, background: { ...bar.background, type: 'solid', color: design.card }, item: { ...bar.item, inactiveText: design.mut }, icon: { ...bar.icon, inactive: design.mut }, border: { ...bar.border, color: design.line } };
  return { ...schema, screens, theme: { ...schema.theme, surface: design.surface }, design: { ...schema.design, mode: design.dark ? 'dark' : 'light', surface: design.surface, cardBg: design.card, textColor: design.ink, radius: design.radius }, ...(navbar ? { navbar } : {}) };
}
