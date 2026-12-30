// Builds a complete gym / fitness app (screens) for the fixed backend in gymBackend.js.
import { defaultProps } from './components.js';
import { kindIn, kindLooks, kindOfSchema } from './kinds.js';
import { GYM_SCREENS, GYM_VIEWS } from './gymViews.js';

// `color` is for the generic buttons (white text on it); `accent` is what the gym screens use.
export const GYM_LOOKS = [
  { id: 'volt', label: 'Volt', hint: 'Black and lime', color: '#4D7C0F', accent: '#C6F432', surface: '#0B0D0C', card: '#161A18', ink: '#F4F7F2', mut: '#8D968F', line: '#252B27', dark: true },
  { id: 'ember', label: 'Ember', hint: 'Dark red and orange', color: '#E0421F', accent: '#FF5A36', surface: '#100B0C', card: '#1C1315', ink: '#FFF4F1', mut: '#A08C8C', line: '#2F2023', dark: true },
  { id: 'pulse', label: 'Pulse light', hint: 'Clean violet', color: '#5B4BFF', accent: '#5B4BFF', surface: '#F4F5FB', card: '#FFFFFF', ink: '#141633', mut: '#6F7391', line: '#E6E8F4', dark: false },
  ...kindLooks('gym'),
];
const COLOURS = { red: '#DC2626', green: '#15803D', blue: '#1D4ED8', purple: '#7C3AED', pink: '#BE185D', orange: '#EA580C', teal: '#0F766E' };

/** True when someone asks for an app for a gym or fitness studio. */
export function isGymPrompt(prompt) {
  const s = String(prompt || '').toLowerCase();
  // "college community app" is a social app, not a class or a gym.
  if (/\bcommunity\b(?! (college|hall|cent(er|re)))|\bsocial (media|network|app)\b/.test(s)) return false;
  if (/\b(shop|store|food|delivery|game|chat app|social|salon|parlou?r|coaching|school|clinic|hospital)\b/.test(s)) return false;
  return /\b(gym|gymnasium|fitness|workout|crossfit|zumba|karate|taekwondo|martial arts|kick ?boxing|yoga (studio|class|cent(er|re)|app))\b/.test(s) || /(जिम|फिटनेस).{0,30}(ऐप|एप)/.test(s);
}

export function readGymPrompt(prompt) {
  const s = String(prompt || '').slice(0, 1000);
  const low = s.toLowerCase();
  const colour = Object.keys(COLOURS).find((c) => new RegExp(`\\b${c}\\b`).test(low));
  const named = /(?:called|named|naam)\s+["']?([\p{L}\p{N} &'.-]{2,30}?)["']?(?:[,.!]|$|\s+(?:with|in|for|and|color|colour|colou?r|rang|theme|design|me|mein|ka)\b)/iu.exec(s);
  const look = kindIn('gym', low) || (/\b(ember|red|orange)\b/.test(low) ? 'ember' : /\b(light|white|yoga|pulse)\b/.test(low) ? 'pulse' : 'volt');
  return { name: named?.[1].trim() || '', color: colour && colour !== 'red' && colour !== 'orange' ? COLOURS[colour] : GYM_LOOKS.find((l) => l.id === look).color, look };
}

export function buildGymApp({ name = 'IronPeak Gym', color, look: design = 'volt' } = {}) {
  const chosen = GYM_LOOKS.find((l) => l.id === design) || GYM_LOOKS[0];
  const look = chosen.id;
  let n = 0;
  const c = (type, props = {}) => ({ id: `gx-${type}-${(n += 1)}`, type, props: { ...defaultProps(type), ...(type.startsWith('gx') ? { look } : {}), ...props } });
  const bar = (title, more = {}) => c('appbar', { text: title, style: 'premium', ...more });
  const text = (t, style = 'body') => c('text', { text: t, style });
  const go = (screen) => ({ type: 'screen', screen, url: '' });
  const button = (label, action, variant = 'filled') => c('button', { text: label, action, variant });
  const input = (label, field, more = {}) => c('input', { label, placeholder: label, field, ...more });
  const screen = (id, title, components) => ({ id, name: title, components });
  // The gym screens draw their own header, like the design.
  const view = (id, title) => screen(id, title, [c('gxview', { view: id })]);

  const screens = [
    screen('home', 'Home', [c('gxhome', { gym: name })]),
    ...Object.entries(GYM_SCREENS).map(([id, v]) => view(id, v.title)),
    ...Object.entries(GYM_VIEWS).map(([id, v]) => view(id, v.title)),
    view('profile', 'Profile'),
    screen('login', 'Login', [bar(name, { subtitle: 'Welcome back' }), text('Log in to continue', 'title'), text('Workouts, diet and attendance in one place.', 'caption'),
      input('Email', 'email', { keyboard: 'email', required: true }), input('Password', 'password', { keyboard: 'password', required: true }),
      button('Log in', { type: 'login' }), button('Forgot password?', go('forgot'), 'text'), button('Create a new account', go('signup'), 'outlined')]),
    screen('signup', 'Sign up', [bar(name, { subtitle: 'Join the gym' }), text('Create your account', 'title'),
      input('Name', 'name', { required: true }), input('Email', 'email', { keyboard: 'email', required: true }), input('Password', 'password', { keyboard: 'password', required: true }),
      button('Sign up', { type: 'signup' }), button('I already have an account', go('login'), 'outlined')]),
    screen('forgot', 'Forgot password', [bar('Reset password'), text('Write your email and tap Send code. Then write the code and a new password.', 'caption'),
      input('Email', 'email', { keyboard: 'email', required: true }), button('Send code', { type: 'forgot' }, 'outlined'),
      input('Code from the email', 'code'), input('New password', 'password', { keyboard: 'password' }), button('Change password', { type: 'reset' })]),
  ];
  return {
    theme: { primary: color || chosen.color, surface: chosen.surface },
    design: { mode: chosen.dark ? 'dark' : 'light', allowToggle: false, surface: chosen.surface, cardBg: chosen.card, textColor: chosen.ink, radius: 16, font: 'sans' },
    screens,
    backend: { requireLogin: true, loginScreen: 'login', signupScreen: 'signup', homeScreen: 'home' },
  };
}

/** The kind an app was made as, so its backend starts with that kind's data. '' for the plain designs. */
export const gymKind = (schema) => kindOfSchema('gym', schema, 'gxhome');

/** The navbar tabs: [screen id, icon]. */
export const gymTabs = () => [['home', 'home'], ['workout', 'heart'], ['pass', 'check'], ['diet', 'file'], ['profile', 'person']];

/** True for an app made by buildGymApp: it wants the gym backend. */
export const isGymApp = (schema) => (schema?.screens || []).some((s) => s.components?.some((c) => c.type === 'gxhome'));
