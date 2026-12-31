// Builds the screens of a rental, project, courier, visiting card, directory or marketplace app (bizBackend.js).
import { glassDesignIn, usualDesign, withGlassDesign } from './glass.js';
import { defaultProps } from './components.js';
import { BIZ_KINDS, bizKindOf } from './bizKinds.js';

export { bizKindOf };

const kindIn = (prompt) => BIZ_KINDS.find((k) => new RegExp(`\\b(${k.words})\\b`, 'i').test(prompt))?.id || '';

export function isBizPrompt(prompt) {
  const s = String(prompt || '').toLowerCase();
  if (/\b(online shop|store|food|game|chat app|social|coaching|school|salon|saloon|parlou?r|barber|spa|doctor|dentist|clinic|gym|hotel|restaurant|expense|budget|khata|property)\b/.test(s)) return false;
  return !!kindIn(s);
}

export function readBizPrompt(prompt) {
  const s = String(prompt || '').slice(0, 1000);
  const named = /(?:called|named|naam)\s+["']?([\p{L}\p{N} &'.-]{2,30}?)["']?(?:[,.!]|$|\s+(?:with|in|for|and|color|colour|rang|theme|design|me|mein|ka)\b)/iu.exec(s);
  const look = kindIn(s.toLowerCase()) || BIZ_KINDS[0].id;
  return { name: named?.[1].trim() || '', look, design: glassDesignIn(prompt) || usualDesign(look) };
}

/** The screens of each engine: [id, title]. */
const SCREENS = {
  rent: (k) => [['orders', 'My trips'], ['items', 'Vehicles'], ['reports', 'Reports'], ['about', 'Contact us']],
  project: (k) => [['items', k.slots.length ? 'Services' : 'Packages'], ['orders', k.slots.length ? 'My appointments' : 'My project'], ['reports', 'Reports'], ['about', 'Contact us']],
  courier: () => [['orders', 'Track parcels'], ['items', 'Rates'], ['reports', 'Reports'], ['about', 'Contact us']],
  card: () => [['items', 'My services'], ['contact', 'Send a message'], ['orders', 'Messages'], ['about', 'Edit my card']],
  listing: (k) => [['saved', 'Saved'], ['post', k.action], ['orders', 'Messages'], ['items', 'All posts'], ['about', 'Contact us']],
};

const TABS = {
  rent: [['home', 'home'], ['orders', 'clock'], ['about', 'phone'], ['profile', 'person']],
  project: [['home', 'home'], ['items', 'list'], ['orders', 'clock'], ['profile', 'person']],
  courier: [['home', 'home'], ['orders', 'clock'], ['items', 'list'], ['profile', 'person']],
  card: [['home', 'home'], ['items', 'list'], ['contact', 'mail'], ['profile', 'person']],
  listing: [['home', 'home'], ['saved', 'heart'], ['post', 'plus'], ['orders', 'mail'], ['profile', 'person']],
};

export function buildBizApp({ name, color, look: id, design } = {}) {
  const kind = bizKindOf(id);
  const look = kind.id;
  const place = name || kind.name;
  let n = 0;
  const c = (type, props = {}) => ({ id: `bz-${type}-${(n += 1)}`, type, props: { ...defaultProps(type), ...(type.startsWith('bz') ? { look } : {}), ...props } });
  const bar = (title, more = {}) => c('appbar', { text: title, style: 'premium', ...more });
  const text = (t, style = 'body') => c('text', { text: t, style });
  const go = (screen) => ({ type: 'screen', screen, url: '' });
  const button = (label, action, variant = 'filled') => c('button', { text: label, action, variant });
  const input = (label, field, more = {}) => c('input', { label, placeholder: label, field, ...more });
  const screen = (sid, title, components) => ({ id: sid, name: title, components });

  const screens = [
    screen('home', 'Home', [c('bzhome', { place })]),
    ...SCREENS[kind.engine](kind).map(([sid, title]) => screen(sid, title, [bar(title), c('bzview', { view: sid })])),
    screen('profile', 'Profile', [bar('My profile'), c('bzview', { view: 'profile' })]),
    screen('login', 'Login', [bar(place, { subtitle: 'Welcome back' }), text('Log in to continue', 'title'),
      input('Email', 'email', { keyboard: 'email', required: true }), input('Password', 'password', { keyboard: 'password', required: true }),
      button('Log in', { type: 'login' }), button('Forgot password?', go('forgot'), 'text'), button('Create a new account', go('signup'), 'outlined')]),
    screen('signup', 'Sign up', [bar(place, { subtitle: 'It takes less than a minute' }), text('Create your account', 'title'),
      input('Name', 'name', { required: true }), input('Email', 'email', { keyboard: 'email', required: true }), input('Password', 'password', { keyboard: 'password', required: true }),
      button('Sign up', { type: 'signup' }), button('I already have an account', go('login'), 'outlined')]),
    screen('forgot', 'Forgot password', [bar('Reset password'), text('Write your email and tap Send code. Then write the code and a new password.', 'caption'),
      input('Email', 'email', { keyboard: 'email', required: true }), button('Send code', { type: 'forgot' }, 'outlined'),
      input('Code from the email', 'code'), input('New password', 'password', { keyboard: 'password' }), button('Change password', { type: 'reset' })]),
  ];
  return withGlassDesign({
    theme: { primary: color || kind.color, surface: kind.surface },
    design: { mode: kind.dark ? 'dark' : 'light', allowToggle: false, surface: kind.surface, cardBg: kind.card, textColor: kind.ink, radius: 16, font: 'sans' },
    screens,
    // A visiting card opens for anyone, without an account.
    backend: { requireLogin: kind.engine !== 'card', loginScreen: 'login', signupScreen: 'signup', homeScreen: 'home' },
  }, design || usualDesign(look), kind);
}

/** The same app in another design. */
export const withBizDesign = (schema, id) => withGlassDesign(schema, id, bizKindOf(bizKind(schema)));

const homeOf = (schema) => (schema?.screens || []).flatMap((s) => s.components || []).find((c) => c.type === 'bzhome');

/** The navbar tabs: [screen id, icon]. */
export const bizTabs = (id) => TABS[bizKindOf(id).engine];

export const bizKind = (schema) => homeOf(schema)?.props?.look || BIZ_KINDS[0].id;

export const isBizApp = (schema) => !!homeOf(schema);
