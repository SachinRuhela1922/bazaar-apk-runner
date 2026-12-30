// Builds a complete restaurant app (screens) for the fixed backend in restoBackend.js.
import { defaultProps } from './components.js';
import { RESTO_SCREENS, RESTO_VIEWS } from './restoViews.js';

// `color` is for the generic buttons (white text on it); `accent` is what the restaurant screens use.
export const RESTO_LOOKS = [
  { id: 'saffron', label: 'Saffron', hint: 'Warm dark', color: '#B45309', accent: '#FFB020', surface: '#130F0B', card: '#1E1812', ink: '#FFF6E9', mut: '#A2927C', line: '#32291E', dark: true },
  { id: 'olive', label: 'Olive light', hint: 'Cream and green', color: '#2F6B3C', accent: '#2F6B3C', surface: '#F7F4EC', card: '#FFFFFF', ink: '#1D2A1F', mut: '#6F7A6C', line: '#E8E3D5', dark: false },
  { id: 'wine', label: 'Wine', hint: 'Deep red', color: '#BE2F55', accent: '#F0607C', surface: '#14080D', card: '#211017', ink: '#FFF0F3', mut: '#AA8A93', line: '#361C26', dark: true },
];

/** True when someone asks for an app for a restaurant where people sit and eat. Delivery is the food app. */
export function isRestoPrompt(prompt) {
  const s = String(prompt || '').toLowerCase();
  if (/\b(delivery|zomato|swiggy|shop|store|game|chat app|social|salon|clinic|gym|coaching|school)\b/.test(s)) return false;
  return /\b(restaurant|restraurant|resturant|restro|dine[ -]?in|dining|caf[eé]|dhaba|table (booking|reservation))\b/.test(s) || /(रेस्टोरेंट|ढाबा).{0,30}(ऐप|एप)/.test(s);
}

export function readRestoPrompt(prompt) {
  const s = String(prompt || '').slice(0, 1000);
  const low = s.toLowerCase();
  const named = /(?:called|named|naam)\s+["']?([\p{L}\p{N} &'.-]{2,30}?)["']?(?:[,.!]|$|\s+(?:with|in|for|and|color|colour|colou?r|rang|theme|design|me|mein|ka)\b)/iu.exec(s);
  const look = /\b(wine|red|maroon|fine dining)\b/.test(low) ? 'wine' : /\b(olive|green|light|white|caf[eé]|pure veg)\b/.test(low) ? 'olive' : 'saffron';
  return { name: named?.[1].trim() || '', color: RESTO_LOOKS.find((l) => l.id === look).color, look };
}

export function buildRestoApp({ name = 'Saffron Table', color, look: design = 'saffron' } = {}) {
  const chosen = RESTO_LOOKS.find((l) => l.id === design) || RESTO_LOOKS[0];
  const look = chosen.id;
  let n = 0;
  const c = (type, props = {}) => ({ id: `rs-${type}-${(n += 1)}`, type, props: { ...defaultProps(type), ...(type.startsWith('rs') ? { look } : {}), ...props } });
  const bar = (title, more = {}) => c('appbar', { text: title, style: 'premium', ...more });
  const text = (t, style = 'body') => c('text', { text: t, style });
  const go = (screen) => ({ type: 'screen', screen, url: '' });
  const button = (label, action, variant = 'filled') => c('button', { text: label, action, variant });
  const input = (label, field, more = {}) => c('input', { label, placeholder: label, field, ...more });
  const screen = (id, title, components) => ({ id, name: title, components });
  const view = (id, title) => screen(id, title, [c('rsview', { view: id })]);

  const screens = [
    screen('home', 'Home', [c('rshome', { place: name })]),
    ...Object.entries(RESTO_SCREENS).map(([id, v]) => view(id, v.title)),
    ...Object.entries(RESTO_VIEWS).map(([id, v]) => view(id, v.title)),
    view('profile', 'Profile'),
    screen('login', 'Login', [bar(name, { subtitle: 'Welcome back' }), text('Log in to continue', 'title'), text('Book a table and order from your seat.', 'caption'),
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
    design: { mode: chosen.dark ? 'dark' : 'light', allowToggle: false, surface: chosen.surface, cardBg: chosen.card, textColor: chosen.ink, radius: 16, font: 'sans' },
    screens,
    backend: { requireLogin: true, loginScreen: 'login', signupScreen: 'signup', homeScreen: 'home' },
  };
}

/** The navbar tabs: [screen id, icon]. */
export const restoTabs = () => [['home', 'home'], ['menu', 'file'], ['reserve', 'calendar'], ['track', 'clock'], ['profile', 'person']];

/** True for an app made by buildRestoApp: it wants the restaurant backend. */
export const isRestoApp = (schema) => (schema?.screens || []).some((s) => s.components?.some((c) => c.type === 'rshome'));
