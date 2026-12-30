// Builds a complete coaching / school app (screens) for the fixed backend in coachingBackend.js.
import { defaultProps } from './components.js';
import { kindIn, kindLooks, kindName, kindOfSchema } from './kinds.js';
import { COACHING_VIEWS } from './coachingViews.js';

export const COACHING_LOOKS = [
  { id: 'aurora', label: 'Aurora', hint: 'Bright violet, glowing cards', color: '#5B4CF5' },
  { id: 'emerald', label: 'Emerald', hint: 'Calm green campus', color: '#0B8F6B' },
  { id: 'midnight', label: 'Midnight gold', hint: 'Deep navy with gold', color: '#B7791F' },
  ...kindLooks('coaching'),
];
const COLOURS = { red: '#DC2626', green: '#15803D', blue: '#1D4ED8', purple: '#7C3AED', pink: '#BE185D', orange: '#EA580C', black: '#111827', teal: '#0F766E' };

const PORTAL = /\b(student|teacher) portal\b|\bhome ?work (manager|app|tracker)\b|\bschool management\b/i;

/** True when someone asks for an app to run a school, coaching or tuition. */
export function isCoachingPrompt(prompt) {
  const s = String(prompt || '').toLowerCase();
  // "college community app" is a social app, not a class or a gym.
  if (/\bcommunity\b(?! (college|hall|cent(er|re)))|\bsocial (media|network|app)\b/.test(s)) return false;
  if (/\b(shop|store|food|delivery|game|chat app|social)\b/.test(s)) return false;
  if (PORTAL.test(s)) return true;
  if (/\b(computer (institute|class(es)?)|(music|dance) (class(es)?|academy|school)|tuition|coaching)\b/.test(s)) return true;
  return /\b(coaching|tuition|school|institute|academy|college)\b.{0,40}\b(app|management|erp|system)\b/.test(s)
    || /\b(app|management|erp)\b.{0,40}\b(coaching|tuition|school|institute|academy|coaching class(es)?)\b/.test(s)
    || /\b(student|attendance|fees) management\b/.test(s)
    || /(कोचिंग|स्कूल|ट्यूशन).{0,30}(ऐप|एप)/.test(s);
}

export function readCoachingPrompt(prompt) {
  const s = String(prompt || '').slice(0, 1000);
  const low = s.toLowerCase();
  const colour = Object.keys(COLOURS).find((c) => new RegExp(`\\b${c}\\b`).test(low));
  const named = /(?:called|named|naam)\s+["']?([\p{L}\p{N} &'.-]{2,30}?)["']?(?:[,.!]|$|\s+(?:with|in|for|and|color|colour|colou?r|rang|theme|design|me|mein|ka)\b)/iu.exec(s);
  const look = kindIn('coaching', low) || (COACHING_LOOKS.find((l) => new RegExp(`\\b${l.id}\\b`).test(low))?.id
    || (/\b(school|play ?school|kids)\b/.test(low) ? 'emerald' : /\b(premium|gold|jee|neet|upsc)\b/.test(low) ? 'midnight' : 'aurora'));
  const portal = PORTAL.exec(low)?.[0].replace(/\b\w/g, (x) => x.toUpperCase());
  return { name: named?.[1].trim() || portal || '', color: COLOURS[colour] || COACHING_LOOKS.find((l) => l.id === look).color, look };
}

export function buildCoachingApp({ name = 'My Academy', color, look: design = 'aurora' } = {}) {
  const look = COACHING_LOOKS.some((l) => l.id === design) ? design : 'aurora';
  const theme = color || COACHING_LOOKS.find((l) => l.id === look).color;
  let n = 0;
  const c = (type, props = {}) => ({ id: `cx-${type}-${(n += 1)}`, type, props: { ...defaultProps(type), ...(type.startsWith('cx') ? { look } : {}), ...props } });
  const bar = (title, more = {}) => c('appbar', { text: title, style: 'premium', ...more });
  const text = (t, style = 'body') => c('text', { text: t, style });
  const go = (screen) => ({ type: 'screen', screen, url: '' });
  const button = (label, action, variant = 'filled') => c('button', { text: label, action, variant });
  const input = (label, field, more = {}) => c('input', { label, placeholder: label, field, ...more });
  const screen = (id, title, components) => ({ id, name: title, components });
  const view = (id, title) => screen(id, title, [bar(title), c('cxview', { view: id })]);

  const screens = [
    screen('home', 'Home', [...(kindName('coaching', look) ? [] : [bar(name, { subtitle: 'Learn. Practise. Grow.' })]), c('cxhome', { place: name })]),
    ...Object.entries(COACHING_VIEWS).map(([id, v]) => view(id, v.title)),
    screen('mark', 'Take attendance', [bar('Take attendance'), c('cxview', { view: 'mark' })]),
    screen('take', 'Test', [bar('Test'), c('cxview', { view: 'take' })]),
    screen('profile', 'Profile', [bar('My profile'), c('cxview', { view: 'profile' })]),
    screen('login', 'Login', [bar(name, { subtitle: 'Welcome back' }), text('Log in to continue', 'title'), text('Classes, tests, attendance and fees in one place.', 'caption'),
      input('Email', 'email', { keyboard: 'email', required: true }), input('Password', 'password', { keyboard: 'password', required: true }),
      button('Log in', { type: 'login' }), button('Forgot password?', go('forgot'), 'text'), button('Create a new account', go('signup'), 'outlined')]),
    screen('signup', 'Sign up', [bar(name, { subtitle: 'It takes less than a minute' }), text('Create your account', 'title'), text('Your institute sets your batch after you sign up.', 'caption'),
      input('Name', 'name', { required: true }), input('Email', 'email', { keyboard: 'email', required: true }), input('Password', 'password', { keyboard: 'password', required: true }),
      button('Sign up', { type: 'signup' }), button('I already have an account', go('login'), 'outlined')]),
    screen('forgot', 'Forgot password', [bar('Reset password'), text('Write your email and tap Send code. Then write the code and a new password.', 'caption'),
      input('Email', 'email', { keyboard: 'email', required: true }), button('Send code', { type: 'forgot' }, 'outlined'),
      input('Code from the email', 'code'), input('New password', 'password', { keyboard: 'password' }), button('Change password', { type: 'reset' })]),
  ];
  const kind = COACHING_LOOKS.find((l) => l.id === look && l.layout);
  return { theme: { primary: theme, ...(kind && { surface: kind.surface }) }, ...(kind && { design: { mode: 'light', allowToggle: false, surface: kind.surface, cardBg: kind.card, textColor: kind.ink, radius: 16, font: 'sans' } }), screens, backend: { requireLogin: true, loginScreen: 'login', signupScreen: 'signup', homeScreen: 'home' } };
}

/** The kind an app was made as, so its backend starts with that kind's data. '' for the plain designs. */
export const coachingKind = (schema) => kindOfSchema('coaching', schema, 'cxhome');

/** The navbar tabs: [screen id, icon]. */
export const coachingTabs = () => [['home', 'home'], ['batches', 'clock'], ['tests', 'sparkles'], ['notices', 'chat'], ['profile', 'person']];

export const coachingLook = (schema) => (schema?.screens || []).flatMap((s) => s.components || []).find((c) => c.type === 'cxhome')?.props?.look || 'aurora';

/** True for an app made by buildCoachingApp: it wants the coaching backend. */
export const isCoachingApp = (schema) => (schema?.screens || []).some((s) => s.components?.some((c) => c.type === 'cxhome'));
