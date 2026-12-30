// Builds a complete property app (screens) for the fixed backend in propBackend.js.
// The five designs are five kinds of property business, each with its own home screen.
import { defaultProps } from './components.js';
import { PROP_SCREENS, PROP_VIEWS } from './propViews.js';

const light = { surface: '#FFFFFF', card: '#FFFFFF', ink: '#131722', mut: '#6A7080', line: '#E6E8EE', dark: false, on: '#FFFFFF' };

export const PROP_LOOKS = [
  { ...light, id: 'dealer', label: 'Property dealer', name: 'Makaan Point', color: '#2447D8', accent: '#2447D8', soft: '#EEF1FD' },
  { ...light, id: 'rental', label: 'Rent and PG', name: 'NestRent', color: '#00796B', accent: '#00796B', soft: '#E0F2EF', surface: '#F5FAF9' },
  { id: 'builder', label: 'Builder project', name: 'Aravali Heights', color: '#8A6D2F', accent: '#D9B465', surface: '#0D241D', card: '#14332A', soft: '#1D4034', ink: '#F3EEDF', mut: '#9DB3AA', line: '#27493D', dark: true, on: '#14210F' },
  { ...light, id: 'commercial', label: 'Commercial space', name: 'Deskline', color: '#FFC400', accent: '#FFC400', soft: '#FFF4C9', ink: '#131313', mut: '#6B6B6B', line: '#E4E4E4', on: '#131313' },
  { ...light, id: 'plots', label: 'Plots and land', name: 'Green Valley', color: '#3F6B22', accent: '#3F6B22', soft: '#E7EDD6', surface: '#F6F4EA', ink: '#222613', mut: '#77755F', line: '#E2DEC9' },
];

/** True when someone asks for an app about property: buying, selling or renting out places. */
export function isPropPrompt(prompt) {
  const s = String(prompt || '').toLowerCase();
  if (/\b(car|bike|scooter|scooty|gaadi|vehicle|two wheeler)s? (on )?(rent|rental)s?\b|\brent a (car|bike|scooter)\b/.test(s)) return false;
  if (/\b(shop|store|game|food|restaurant|hotel|salon|clinic|gym|coaching|school|social media|chat app|expense|budget|khata|app builder)\b/.test(s)) return false;
  return /\b(property|properties|real ?estate|realty|realtor|brokerage|plots? (app|selling|sale|booking|colony)|plotting|land (dealer|sale)|zameen|makaan|builder (project|floor|app)|builders? (ke|ki|ka) |township|housing project|commercial space|office space|pg (app|finder|room)|(flats?|rooms?|houses?) (on |for )?rent|rent(al)? (app|flats?|rooms?|house)|kiraya|kiraye)\b/.test(s)
    || /(प्रॉपर्टी|मकान|प्लॉट|किराया).{0,30}(ऐप|एप)/.test(s);
}

export function readPropPrompt(prompt) {
  const s = String(prompt || '').slice(0, 1000);
  const low = s.toLowerCase();
  const named = /(?:called|named|naam)\s+["']?([\p{L}\p{N} &'.-]{2,30}?)["']?(?:[,.!]|$|\s+(?:with|in|for|and|color|colour|rang|theme|design|me|mein|ka)\b)/iu.exec(s);
  const look = /\b(plots?|plotting|land|zameen|colony)\b/.test(low) ? 'plots'
    : /\b(commercial|office|shop space|warehouse|godown|coworking)\b/.test(low) ? 'commercial'
      : /\b(rent|rental|kiraya|kiraye|pg|flatmates?|किराया)\b/.test(low) ? 'rental'
        : /\b(builder|township|project|tower|housing)\b/.test(low) ? 'builder' : 'dealer';
  return { name: named?.[1].trim() || '', color: PROP_LOOKS.find((l) => l.id === look).color, look };
}

export function buildPropApp({ name, color, look: design = 'dealer' } = {}) {
  const chosen = PROP_LOOKS.find((l) => l.id === design) || PROP_LOOKS[0];
  const look = chosen.id;
  const title = name || chosen.name;
  let n = 0;
  const c = (type, props = {}) => ({ id: `pr-${type}-${(n += 1)}`, type, props: { ...defaultProps(type), ...(type.startsWith('pr') ? { look } : {}), ...props } });
  const bar = (text, more = {}) => c('appbar', { text, style: 'premium', ...more });
  const text = (t, style = 'body') => c('text', { text: t, style });
  const go = (screen) => ({ type: 'screen', screen, url: '' });
  const button = (label, action, variant = 'filled') => c('button', { text: label, action, variant });
  const input = (label, field, more = {}) => c('input', { label, placeholder: label, field, ...more });
  const screen = (id, heading, components) => ({ id, name: heading, components });
  const view = (id, heading) => screen(id, heading, [c('prview', { view: id })]);

  const screens = [
    screen('home', 'Home', [c('prhome', { place: title })]),
    ...Object.entries(PROP_SCREENS).map(([id, v]) => view(id, v.title)),
    ...Object.entries(PROP_VIEWS).map(([id, v]) => view(id, v.title)),
    view('profile', 'Profile'),
    screen('login', 'Login', [bar(title, { subtitle: 'Welcome back' }), text('Log in to continue', 'title'), text('Save properties and book site visits.', 'caption'),
      input('Email', 'email', { keyboard: 'email', required: true }), input('Password', 'password', { keyboard: 'password', required: true }),
      button('Log in', { type: 'login' }), button('Forgot password?', go('forgot'), 'text'), button('Create a new account', go('signup'), 'outlined')]),
    screen('signup', 'Sign up', [bar(title, { subtitle: 'It takes less than a minute' }), text('Create your account', 'title'),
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

/** The kind of business an app was made for, so its backend starts with that kind's listings. */
export const propKind = (schema) => (schema?.screens || []).flatMap((s) => s.components || []).find((c) => c.type === 'prhome')?.props?.look || 'dealer';

/** The navbar tabs: [screen id, icon]. */
export const propTabs = () => [['home', 'home'], ['search', 'search'], ['saved', 'star'], ['visits', 'calendar'], ['profile', 'person']];

/** True for an app made by buildPropApp: it wants the property backend. */
export const isPropApp = (schema) => (schema?.screens || []).some((s) => s.components?.some((c) => c.type === 'prhome'));
