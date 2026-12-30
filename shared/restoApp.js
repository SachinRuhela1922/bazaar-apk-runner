// Builds a complete restaurant app (screens) for the fixed backend in restoBackend.js.
import { defaultProps } from './components.js';
import { RESTO_SCREENS, RESTO_VIEWS } from './restoViews.js';

// `color` is for the generic buttons (white text on it); `accent` is what the restaurant screens use.
// A look with a `layout` is one kind of restaurant: its own home screen and its own starting menu.
export const RESTO_LOOKS = [
  { id: 'saffron', label: 'Saffron', hint: 'Warm dark', color: '#B45309', accent: '#FFB020', surface: '#130F0B', card: '#1E1812', ink: '#FFF6E9', mut: '#A2927C', line: '#32291E', soft: '#3A2A0E', hero: ['#FFC94D','#FF9416','#E2560F'], dark: true, on: '#1C1202', hink: '#1C1202' },
  { id: 'olive', label: 'Olive light', hint: 'Cream and green', color: '#2F6B3C', accent: '#2F6B3C', surface: '#F7F4EC', card: '#FFFFFF', ink: '#1D2A1F', mut: '#6F7A6C', line: '#E8E3D5', soft: '#E7F0E2', hero: ['#183D24','#2F6B3C','#7BA35A'], dark: false, on: '#FFFFFF', hink: '#FFFFFF' },
  { id: 'wine', label: 'Wine', hint: 'Deep red', color: '#BE2F55', accent: '#F0607C', surface: '#14080D', card: '#211017', ink: '#FFF0F3', mut: '#AA8A93', line: '#361C26', soft: '#3D1421', hero: ['#4A0720','#A3173F','#F0607C'], dark: true, on: '#FFFFFF', hink: '#FFFFFF' },
  { id: 'fine', label: 'Fine dining', hint: 'Dark and gold', color: '#8A6A24', accent: '#C9A24B', surface: '#120C0E', card: '#1F1719', ink: '#F8F1E7', mut: '#A79C93', line: '#372A2D', soft: '#3A2C17', hero: ['#2A1D16','#5A4020','#A8833A'], dark: true, on: '#1C1305', hink: '#FFFFFF', layout: 'market', serif: true, name: 'My Restaurant', photo: '1414235077428-338989a2e8c0', head: 'An evening worth slowing for', action: 'Reserve a table', to: 'reserve', stat: 'Tonight', statLabel: 'Dinner from 7 PM' },
  { id: 'cafe', label: 'Cafe', hint: 'Coffee and cream', color: '#7B4B2A', accent: '#7B4B2A', surface: '#F6EFE5', card: '#FFFFFF', ink: '#2A1D14', mut: '#7D6E62', line: '#E8DCCB', soft: '#EADBCB', hero: ['#5A3620','#7B4B2A','#B58360'], dark: false, on: '#FFFFFF', hink: '#FFFFFF', layout: 'desk', serif: true, name: 'My Cafe', photo: '1509042239860-f550ce710b93', head: 'Slow coffee, soft mornings', action: 'Order at your table', to: 'menu', stat: 'Slow coffee', statLabel: 'Brewed fresh all day' },
  { id: 'dhaba', label: 'Dhaba', hint: 'Red and hearty', color: '#B91C1C', accent: '#B91C1C', surface: '#FFF6E0', card: '#FFFFFF', ink: '#2B1508', mut: '#85705A', line: '#EFE0BC', soft: '#FBE3D0', hero: ['#7F1212','#B91C1C','#E8590C'], dark: false, on: '#FFFFFF', hink: '#FFFFFF', layout: 'poster', serif: false, name: 'My Dhaba', photo: '1585937421612-70a008356fbe', head: 'Tandoor is hot, come hungry', action: 'See the menu', to: 'menu', stat: 'Hot and fresh', statLabel: 'Straight from the tandoor' },
  { id: 'south', label: 'South Indian', hint: 'Banana leaf green', color: '#2F7A34', accent: '#2F7A34', surface: '#F3F9F0', card: '#FFFFFF', ink: '#142614', mut: '#667866', line: '#DCEAD7', soft: '#DDEFD9', hero: ['#17461B','#2F7A34','#72A83F'], dark: false, on: '#FFFFFF', hink: '#FFFFFF', layout: 'arch', serif: false, name: 'My South Kitchen', photo: '1668236543090-82eba5ee5976', head: 'Crisp dosa, strong filter coffee', action: 'Start an order', to: 'menu', stat: 'Tiffin', statLabel: 'All day' },
  { id: 'sweets', label: 'Sweets and snacks', hint: 'Festive pink', color: '#C2185B', accent: '#C2185B', surface: '#FFF4EC', card: '#FFFFFF', ink: '#33121F', mut: '#8B6B74', line: '#F3DDD8', soft: '#FBDCE6', hero: ['#7A0F3A','#C2185B','#F0719B'], dark: false, on: '#FFFFFF', hink: '#FFFFFF', layout: 'photo', serif: true, name: 'My Sweet House', photo: '1708782343574-b9d0dc6dd112', head: 'Made with desi ghee', action: 'Order a box', to: 'menu', stat: 'Fresh', statLabel: 'Made this morning' },
];

/** True when someone asks for an app for a restaurant where people sit and eat. Delivery is the food app. */
export function isRestoPrompt(prompt) {
  const s = String(prompt || '').toLowerCase();
  if (/\b(delivery|zomato|swiggy|shop|store|game|chat app|social|salon|clinic|gym|coaching|school)\b/.test(s)) return false;
  return /\b(restaurant|restraurant|resturant|restro|dine[ -]?in|dining|caf[eé]|dhaba|table (booking|reservation)|fine dining|south indian|mithai|sweets|halwai)\b/.test(s) || /(रेस्टोरेंट|ढाबा).{0,30}(ऐप|एप)/.test(s);
}

export function readRestoPrompt(prompt) {
  const s = String(prompt || '').slice(0, 1000);
  const low = s.toLowerCase();
  const named = /(?:called|named|naam)\s+["']?([\p{L}\p{N} &'.-]{2,30}?)["']?(?:[,.!]|$|\s+(?:with|in|for|and|color|colour|colou?r|rang|theme|design|me|mein|ka)\b)/iu.exec(s);
  const kind = [
    ['fine', /\b(fine[ -]?dining|luxury|premium dining)\b/], ['dhaba', /\b(dhaba|punjabi)\b|ढाबा/], ['south', /\b(south[ -]indian|dosa|idli|udupi)\b/],
    ['sweets', /\b(sweets|mithai|halwai|namkeen)\b|मिठाई/], ['cafe', /\b(caf[eé]|coffee)(?![\p{L}])/u],
  ].find(([, words]) => words.test(low))?.[0];
  const look = kind || (/\b(wine|red|maroon)\b/.test(low) ? 'wine' : /\b(olive|green|light|white|pure veg)\b/.test(low) ? 'olive' : 'saffron');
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

/** The kind of restaurant an app was made as, so its backend starts with that menu. '' for the plain designs. */
export const restoKind = (schema) => {
  const id = (schema?.screens || []).flatMap((s) => s.components || []).find((c) => c.type === 'rshome')?.props?.look;
  return RESTO_LOOKS.find((l) => l.id === id)?.layout ? id : '';
};

/** True for an app made by buildRestoApp: it wants the restaurant backend. */
export const isRestoApp = (schema) => (schema?.screens || []).some((s) => s.components?.some((c) => c.type === 'rshome'));
