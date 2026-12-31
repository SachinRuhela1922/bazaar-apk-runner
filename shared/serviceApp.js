// Builds a complete home / vehicle service booking app (screens) for the fixed backend in serviceBackend.js.
import { defaultProps } from './components.js';
import { SERVICE_KINDS, serviceKindOf } from './serviceKinds.js';
import { glassDesignIn, usualDesign, withGlassDesign } from './glass.js';

export { serviceKindOf };

export const SERVICE_LOOKS = SERVICE_KINDS.map((k) => ({ id: k.id, label: k.label, hint: k.label, color: k.color }));
const kindIn = (prompt) => SERVICE_KINDS.find((k) => new RegExp(`\\b(${k.words})\\b`, 'i').test(prompt))?.id || '';

/** True when someone asks for a laundry, car wash, garage, cleaning, electrician, plumber or AC service app. */
export function isServicePrompt(prompt) {
  const s = String(prompt || '').toLowerCase();
  if (/\b(shop|store|food|delivery|game|chat app|social|coaching|school|salon|clinic|gym|hotel|restaurant|expense|budget|khata)\b/.test(s)) return false;
  return !!kindIn(s);
}

export function readServicePrompt(prompt) {
  const s = String(prompt || '').slice(0, 1000);
  const named = /(?:called|named|naam)\s+["']?([\p{L}\p{N} &'.-]{2,30}?)["']?(?:[,.!]|$|\s+(?:with|in|for|and|color|colour|rang|theme|design|me|mein|ka)\b)/iu.exec(s);
  const look = kindIn(s.toLowerCase()) || SERVICE_KINDS[0].id;
  return { name: named?.[1].trim() || '', look, design: glassDesignIn(s) || usualDesign(look) };
}

export function buildServiceApp({ name, color, look: id, design } = {}) {
  const kind = serviceKindOf(id);
  const look = kind.id;
  const place = name || kind.name;
  const theme = color || kind.color;
  let n = 0;
  const c = (type, props = {}) => ({ id: `sv-${type}-${(n += 1)}`, type, props: { ...defaultProps(type), ...(type.startsWith('sv') ? { look } : {}), ...props } });
  const bar = (title, more = {}) => c('appbar', { text: title, style: 'premium', ...more });
  const text = (t, style = 'body') => c('text', { text: t, style });
  const go = (screen) => ({ type: 'screen', screen, url: '' });
  const button = (label, action, variant = 'filled') => c('button', { text: label, action, variant });
  const input = (label, field, more = {}) => c('input', { label, placeholder: label, field, ...more });
  const screen = (sid, title, components) => ({ id: sid, name: title, components });
  const view = (sid, title) => screen(sid, title, [bar(title), c('svview', { view: sid })]);

  const screens = [
    screen('home', 'Home', [c('svhome', { place })]),
    view('book', kind.action),
    view('bookings', 'Bookings'),
    view('services', 'Services and prices'),
    view('offers', 'Offers'),
    view('reviews', 'Reviews'),
    view('reports', 'Reports'),
    view('about', 'Contact us'),
    screen('profile', 'Profile', [bar('My profile'), c('svview', { view: 'profile' })]),
    screen('login', 'Login', [bar(place, { subtitle: 'Welcome back' }), text('Log in to continue', 'title'), text('Book a visit and follow it live.', 'caption'),
      input('Email', 'email', { keyboard: 'email', required: true }), input('Password', 'password', { keyboard: 'password', required: true }),
      button('Log in', { type: 'login' }), button('Forgot password?', go('forgot'), 'text'), button('Create a new account', go('signup'), 'outlined')]),
    screen('signup', 'Sign up', [bar(place, { subtitle: 'It takes less than a minute' }), text('Create your account', 'title'),
      input('Name', 'name', { required: true }), input('Email', 'email', { keyboard: 'email', required: true }), input('Password', 'password', { keyboard: 'password', required: true }),
      button('Sign up', { type: 'signup' }), button('I already have an account', go('login'), 'outlined')]),
    screen('forgot', 'Forgot password', [bar('Reset password'), text('Write your email and tap Send code. Then write the code and a new password.', 'caption'),
      input('Email', 'email', { keyboard: 'email', required: true }), button('Send code', { type: 'forgot' }, 'outlined'),
      input('Code from the email', 'code'), input('New password', 'password', { keyboard: 'password' }), button('Change password', { type: 'reset' })]),
  ];
  return withGlassDesign({ theme: { primary: theme, surface: kind.surface }, design: { mode: kind.dark ? 'dark' : 'light', allowToggle: false, surface: kind.surface, cardBg: kind.card, textColor: kind.ink, radius: 16, font: 'sans' }, screens, backend: { requireLogin: true, loginScreen: 'login', signupScreen: 'signup', homeScreen: 'home' } }, design || usualDesign(look), kind);
}

/** The same app in another design. */
export const withServiceDesign = (schema, id) => withGlassDesign(schema, id, serviceKindOf(serviceKind(schema)));

/** The navbar tabs: [screen id, icon]. */
export const serviceTabs = () => [['home', 'home'], ['book', 'calendar'], ['bookings', 'clock'], ['profile', 'person']];

/** The kind an app was made as, so its backend starts with that kind's services. */
export const serviceKind = (schema) => (schema?.screens || []).flatMap((s) => s.components || []).find((c) => c.type === 'svhome')?.props?.look || 'laundry';

/** True for an app made by buildServiceApp: it wants the service backend. */
export const isServiceApp = (schema) => (schema?.screens || []).some((s) => s.components?.some((c) => c.type === 'svhome'));
