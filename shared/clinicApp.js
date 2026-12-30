// Builds a complete clinic / doctor appointment app (screens) for the fixed backend in clinicBackend.js.
import { defaultProps } from './components.js';
import { kindIn, kindLooks, kindName, kindOfSchema } from './kinds.js';
import { CLINIC_SCREENS, CLINIC_VIEWS } from './clinicViews.js';

export const CLINIC_LOOKS = [
  { id: 'care', label: 'Care blue', hint: 'Bright medical blue', color: '#1F5EFF', surface: '#F5F7FC' },
  { id: 'calm', label: 'Calm teal', hint: 'Soft teal', color: '#0B8A7A', surface: '#F3F9F8' },
  { id: 'night', label: 'Night', hint: 'Dark, violet glow', color: '#7C8CFF', surface: '#0B0E1C' },
  ...kindLooks('clinic'),
];
const COLOURS = { red: '#DC2626', green: '#15803D', blue: '#1D4ED8', purple: '#7C3AED', pink: '#BE185D', orange: '#EA580C', black: '#111827', teal: '#0F766E' };

/** True when someone asks for an app for a clinic, hospital or doctor. */
export function isClinicPrompt(prompt) {
  const s = String(prompt || '').toLowerCase();
  if (/\b(shop|store|food|delivery|game|chat app|social|salon|parlou?r|coaching|school|medical shop)\b/.test(s)) return false;
  return /\b(clinic|hospital|doctor|doctors|dentist|physio\w*|opd|patient|dental|eye care|vet|veterinar\w*)\b/.test(s) || /(क्लिनिक|अस्पताल|डॉक्टर).{0,30}(ऐप|एप)/.test(s);
}

export function readClinicPrompt(prompt) {
  const s = String(prompt || '').slice(0, 1000);
  const low = s.toLowerCase();
  const colour = Object.keys(COLOURS).find((c) => new RegExp(`\\b${c}\\b`).test(low));
  const named = /(?:called|named|naam)\s+["']?([\p{L}\p{N} &'.-]{2,30}?)["']?(?:[,.!]|$|\s+(?:with|in|for|and|color|colour|colou?r|rang|theme|design|me|mein|ka)\b)/iu.exec(s);
  const look = kindIn('clinic', low) || (/\b(night|dark)\b/.test(low) ? 'night' : /\b(calm|teal|dentist|dental|physio\w*|ayurved\w*)\b/.test(low) ? 'calm' : 'care');
  return { name: named?.[1].trim() || '', color: COLOURS[colour] || CLINIC_LOOKS.find((l) => l.id === look).color, look };
}

export function buildClinicApp({ name = 'MediCare Clinic', color, look: design = 'care' } = {}) {
  const chosen = CLINIC_LOOKS.find((l) => l.id === design) || CLINIC_LOOKS[0];
  const look = chosen.id;
  let n = 0;
  const c = (type, props = {}) => ({ id: `hx-${type}-${(n += 1)}`, type, props: { ...defaultProps(type), ...(type.startsWith('hx') ? { look } : {}), ...props } });
  const bar = (title, more = {}) => c('appbar', { text: title, style: 'premium', ...more });
  const text = (t, style = 'body') => c('text', { text: t, style });
  const go = (screen) => ({ type: 'screen', screen, url: '' });
  const button = (label, action, variant = 'filled') => c('button', { text: label, action, variant });
  const input = (label, field, more = {}) => c('input', { label, placeholder: label, field, ...more });
  const screen = (id, title, components) => ({ id, name: title, components });
  const view = (id, title) => screen(id, title, [bar(title), c('hxview', { view: id })]);

  const screens = [
    screen('home', 'Home', [...(kindName('clinic', look) ? [] : [bar(name, { subtitle: 'Care you can trust' })]), c('hxhome', { place: name })]),
    ...Object.entries(CLINIC_SCREENS).map(([id, v]) => view(id, v.title)),
    view('book', 'Book a visit'),
    view('write', 'Prescription'),
    ...Object.entries(CLINIC_VIEWS).map(([id, v]) => view(id, v.title)),
    screen('profile', 'Profile', [bar('My profile'), c('hxview', { view: 'profile' })]),
    screen('login', 'Login', [bar(name, { subtitle: 'Welcome back' }), text('Log in to continue', 'title'), text('Book your doctor in under a minute.', 'caption'),
      input('Email', 'email', { keyboard: 'email', required: true }), input('Password', 'password', { keyboard: 'password', required: true }),
      button('Log in', { type: 'login' }), button('Forgot password?', go('forgot'), 'text'), button('Create a new account', go('signup'), 'outlined')]),
    screen('signup', 'Sign up', [bar(name, { subtitle: 'It takes less than a minute' }), text('Create your account', 'title'),
      input('Name', 'name', { required: true }), input('Email', 'email', { keyboard: 'email', required: true }), input('Password', 'password', { keyboard: 'password', required: true }),
      button('Sign up', { type: 'signup' }), button('I already have an account', go('login'), 'outlined')]),
    screen('forgot', 'Forgot password', [bar('Reset password'), text('Write your email and tap Send code. Then write the code and a new password.', 'caption'),
      input('Email', 'email', { keyboard: 'email', required: true }), button('Send code', { type: 'forgot' }, 'outlined'),
      input('Code from the email', 'code'), input('New password', 'password', { keyboard: 'password' }), button('Change password', { type: 'reset' })]),
  ];
  return {
    theme: { primary: color || chosen.color, surface: chosen.surface },
    design: { mode: look === 'night' || chosen.dark ? 'dark' : 'light', allowToggle: false, surface: chosen.surface, cardBg: chosen.layout ? chosen.card : look === 'night' ? '#151A30' : '#FFFFFF', textColor: chosen.layout ? chosen.ink : look === 'night' ? '#EEF0FF' : '#0C1633', radius: 16, font: 'sans' },
    screens,
    backend: { requireLogin: true, loginScreen: 'login', signupScreen: 'signup', homeScreen: 'home' },
  };
}

/** The kind an app was made as, so its backend starts with that kind's data. '' for the plain designs. */
export const clinicKind = (schema) => kindOfSchema('clinic', schema, 'hxhome');

/** The navbar tabs: [screen id, icon]. */
export const clinicTabs = () => [['home', 'home'], ['doctors', 'heart'], ['appts', 'calendar'], ['records', 'file'], ['profile', 'person']];

export const clinicLook = (schema) => (schema?.screens || []).flatMap((s) => s.components || []).find((c) => c.type === 'hxhome')?.props?.look || 'care';

/** True for an app made by buildClinicApp: it wants the clinic backend. */
export const isClinicApp = (schema) => (schema?.screens || []).some((s) => s.components?.some((c) => c.type === 'hxhome'));
