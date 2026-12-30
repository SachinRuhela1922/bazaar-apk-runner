// Builds a complete salon / spa booking app (screens) for the fixed backend in salonBackend.js.
import { defaultProps } from './components.js';
import { kindIn, kindLooks, kindName, kindOfSchema } from './kinds.js';
import { SALON_SCREENS, SALON_VIEWS } from './salonViews.js';

export const SALON_LOOKS = [
  { id: 'rose', label: 'Rose luxe', hint: 'Plum and rose, soft and premium', color: '#8E3B5E' },
  { id: 'noir', label: 'Black gold', hint: 'Black with gold', color: '#A67C1B' },
  { id: 'sage', label: 'Sage spa', hint: 'Calm green, for spas', color: '#3F6B5A' },
  ...kindLooks('salon'),
];
const COLOURS = { red: '#DC2626', green: '#15803D', blue: '#1D4ED8', purple: '#7C3AED', pink: '#BE185D', orange: '#EA580C', black: '#111827', teal: '#0F766E' };

/** True when someone asks for an app for a salon, parlour, spa or barber shop. */
export function isSalonPrompt(prompt) {
  const s = String(prompt || '').toLowerCase();
  if (/\b(food|delivery|game|chat app|social|coaching|school)\b/.test(s)) return false;
  return /\b(salon|saloon|parlou?r|barber|spa|hair ?dresser|nail studio|makeup studio|bridal makeup|makeup artist|mehendi)\b/.test(s) || /(सैलून|सलून|पार्लर).{0,30}(ऐप|एप)/.test(s);
}

export function readSalonPrompt(prompt) {
  const s = String(prompt || '').slice(0, 1000);
  const low = s.toLowerCase();
  const colour = Object.keys(COLOURS).find((c) => new RegExp(`\\b${c}\\b`).test(low));
  const named = /(?:called|named|naam)\s+["']?([\p{L}\p{N} &'.-]{2,30}?)["']?(?:[,.!]|$|\s+(?:with|in|for|and|color|colour|colou?r|rang|theme|design|me|mein|ka)\b)/iu.exec(s);
  const look = kindIn('salon', low) || (SALON_LOOKS.find((l) => new RegExp(`\\b${l.id}\\b`).test(low))?.id
    || (/\b(spa|ayurved\w*|wellness)\b/.test(low) ? 'sage' : /\b(men|gents|barber|gold|black)\b/.test(low) ? 'noir' : 'rose'));
  return { name: named?.[1].trim() || '', color: COLOURS[colour] || SALON_LOOKS.find((l) => l.id === look).color, look };
}

export function buildSalonApp({ name = 'Luxe Salon', color, look: design = 'rose' } = {}) {
  const look = SALON_LOOKS.some((l) => l.id === design) ? design : 'rose';
  const theme = color || SALON_LOOKS.find((l) => l.id === look).color;
  let n = 0;
  const c = (type, props = {}) => ({ id: `sx-${type}-${(n += 1)}`, type, props: { ...defaultProps(type), ...(type.startsWith('sx') ? { look } : {}), ...props } });
  const bar = (title, more = {}) => c('appbar', { text: title, style: 'premium', ...more });
  const text = (t, style = 'body') => c('text', { text: t, style });
  const go = (screen) => ({ type: 'screen', screen, url: '' });
  const button = (label, action, variant = 'filled') => c('button', { text: label, action, variant });
  const input = (label, field, more = {}) => c('input', { label, placeholder: label, field, ...more });
  const screen = (id, title, components) => ({ id, name: title, components });
  const view = (id, title) => screen(id, title, [bar(title), c('sxview', { view: id })]);

  const screens = [
    screen('home', 'Home', [...(kindName('salon', look) ? [] : [bar(name, { subtitle: 'Look good. Feel good.' })]), c('sxhome', { place: name })]),
    ...Object.entries(SALON_SCREENS).map(([id, v]) => view(id, v.title)),
    view('book', 'Book a visit'),
    ...Object.entries(SALON_VIEWS).map(([id, v]) => view(id, v.title)),
    screen('profile', 'Profile', [bar('My profile'), c('sxview', { view: 'profile' })]),
    screen('login', 'Login', [bar(name, { subtitle: 'Welcome back' }), text('Log in to continue', 'title'), text('Book in seconds and skip the waiting.', 'caption'),
      input('Email', 'email', { keyboard: 'email', required: true }), input('Password', 'password', { keyboard: 'password', required: true }),
      button('Log in', { type: 'login' }), button('Forgot password?', go('forgot'), 'text'), button('Create a new account', go('signup'), 'outlined')]),
    screen('signup', 'Sign up', [bar(name, { subtitle: 'It takes less than a minute' }), text('Create your account', 'title'),
      input('Name', 'name', { required: true }), input('Email', 'email', { keyboard: 'email', required: true }), input('Password', 'password', { keyboard: 'password', required: true }),
      button('Sign up', { type: 'signup' }), button('I already have an account', go('login'), 'outlined')]),
    screen('forgot', 'Forgot password', [bar('Reset password'), text('Write your email and tap Send code. Then write the code and a new password.', 'caption'),
      input('Email', 'email', { keyboard: 'email', required: true }), button('Send code', { type: 'forgot' }, 'outlined'),
      input('Code from the email', 'code'), input('New password', 'password', { keyboard: 'password' }), button('Change password', { type: 'reset' })]),
  ];
  const kind = SALON_LOOKS.find((l) => l.id === look && l.layout);
  return { theme: { primary: theme, ...(kind && { surface: kind.surface }) }, ...(kind && { design: { mode: 'light', allowToggle: false, surface: kind.surface, cardBg: kind.card, textColor: kind.ink, radius: 16, font: 'sans' } }), screens, backend: { requireLogin: true, loginScreen: 'login', signupScreen: 'signup', homeScreen: 'home' } };
}

/** The kind an app was made as, so its backend starts with that kind's data. '' for the plain designs. */
export const salonKind = (schema) => kindOfSchema('salon', schema, 'sxhome');

/** The navbar tabs: [screen id, icon]. */
export const salonTabs = () => [['home', 'home'], ['services', 'sparkles'], ['bookings', 'clock'], ['queue', 'bell'], ['profile', 'person']];

export const salonLook = (schema) => (schema?.screens || []).flatMap((s) => s.components || []).find((c) => c.type === 'sxhome')?.props?.look || 'rose';

/** True for an app made by buildSalonApp: it wants the salon backend. */
export const isSalonApp = (schema) => (schema?.screens || []).some((s) => s.components?.some((c) => c.type === 'sxhome'));
