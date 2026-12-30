// Builds a complete hotel app (screens) for the fixed backend in hotelBackend.js.
import { defaultProps } from './components.js';
import { kindIn, kindLooks, kindOfSchema } from './kinds.js';
import { HOTEL_SCREENS, HOTEL_VIEWS } from './hotelViews.js';

export const HOTEL_LOOKS = [
  { id: 'lake', label: 'Lake', hint: 'White and teal', color: '#0E5A63', accent: '#0E5A63', surface: '#FFFFFF', card: '#FFFFFF', soft: '#EEF3F2', ink: '#10262A', mut: '#667A7D', line: '#E3EAE9', brass: '#A8834A', dark: false },
  { id: 'dusk', label: 'Dusk', hint: 'Night blue and brass', color: '#9A7434', accent: '#D9AE66', surface: '#101A2B', card: '#101A2B', soft: '#1A2740', ink: '#F1EDE4', mut: '#94A0B4', line: '#243352', brass: '#D9AE66', dark: true },
  { id: 'stone', label: 'Rose stone', hint: 'Warm sandstone', color: '#9C3D4E', accent: '#9C3D4E', surface: '#FFFAF9', card: '#FFFAF9', soft: '#F7EAE8', ink: '#2E191D', mut: '#86696D', line: '#EFDEDC', brass: '#B07A52', dark: false },
  ...kindLooks('hotel'),
];

/** True when someone asks for an app for a hotel or other place to stay. */
export function isHotelPrompt(prompt) {
  const s = String(prompt || '').toLowerCase();
  if (/\b(food delivery|zomato|swiggy|shop|store|game|chat app|social|salon|clinic|gym|coaching|school)\b/.test(s)) return false;
  // "Hotel" often means a place to eat: with table words and no room words, it is the restaurant app.
  if (/\b(restaurant|resto|dhaba|dine[ -]?in|table booking)\b/.test(s) && !/\b(rooms?|stay|resort|lodge|hostel|check[ -]?in)\b/.test(s)) return false;
  return /\b(hotel|resort|guest ?house|home ?stay|lodge|hostel|dharamshala|room booking)\b/.test(s) || /(होटल|धर्मशाला).{0,30}(ऐप|एप)/.test(s);
}

export function readHotelPrompt(prompt) {
  const s = String(prompt || '').slice(0, 1000);
  const low = s.toLowerCase();
  const named = /(?:called|named|naam)\s+["']?([\p{L}\p{N} &'.-]{2,30}?)["']?(?:[,.!]|$|\s+(?:with|in|for|and|color|colour|rang|theme|design|me|mein|ka)\b)/iu.exec(s);
  const look = kindIn('hotel', low) || (/\b(dusk|dark|night|black|gold)\b/.test(low) ? 'dusk' : /\b(rose|pink|heritage|haveli|sandstone|maroon)\b/.test(low) ? 'stone' : 'lake');
  return { name: named?.[1].trim() || '', color: HOTEL_LOOKS.find((l) => l.id === look).color, look };
}

export function buildHotelApp({ name = 'Aravali House', color, look: design = 'lake' } = {}) {
  const chosen = HOTEL_LOOKS.find((l) => l.id === design) || HOTEL_LOOKS[0];
  const look = chosen.id;
  let n = 0;
  const c = (type, props = {}) => ({ id: `ht-${type}-${(n += 1)}`, type, props: { ...defaultProps(type), ...(type.startsWith('ht') ? { look } : {}), ...props } });
  const bar = (title, more = {}) => c('appbar', { text: title, style: 'premium', ...more });
  const text = (t, style = 'body') => c('text', { text: t, style });
  const go = (screen) => ({ type: 'screen', screen, url: '' });
  const button = (label, action, variant = 'filled') => c('button', { text: label, action, variant });
  const input = (label, field, more = {}) => c('input', { label, placeholder: label, field, ...more });
  const screen = (id, title, components) => ({ id, name: title, components });
  const view = (id, title) => screen(id, title, [c('htview', { view: id })]);

  const screens = [
    screen('home', 'Home', [c('hthome', { place: name })]),
    ...Object.entries(HOTEL_SCREENS).map(([id, v]) => view(id, v.title)),
    ...Object.entries(HOTEL_VIEWS).map(([id, v]) => view(id, v.title)),
    view('profile', 'Profile'),
    screen('login', 'Login', [bar(name, { subtitle: 'Welcome back' }), text('Log in to continue', 'title'), text('See your stay and ask for anything.', 'caption'),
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
    design: { mode: chosen.dark ? 'dark' : 'light', allowToggle: false, surface: chosen.surface, cardBg: chosen.card, textColor: chosen.ink, radius: 14, font: 'sans' },
    screens,
    backend: { requireLogin: true, loginScreen: 'login', signupScreen: 'signup', homeScreen: 'home' },
  };
}

/** The kind an app was made as, so its backend starts with that kind's data. '' for the plain designs. */
export const hotelKind = (schema) => kindOfSchema('hotel', schema, 'hthome');

/** The navbar tabs: [screen id, icon]. */
export const hotelTabs = () => [['home', 'home'], ['rooms', 'calendar'], ['stay', 'file'], ['profile', 'person']];

/** True for an app made by buildHotelApp: it wants the hotel backend. */
export const isHotelApp = (schema) => (schema?.screens || []).some((s) => s.components?.some((c) => c.type === 'hthome'));
