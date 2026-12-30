// Builds a complete money manager app (screens) for the fixed backend in moneyBackend.js.
import { defaultProps } from './components.js';
import { KINDS, kindLook } from './kinds.js';

/** The ready designs: each lays the same app out differently. */
export const MONEY_LOOKS = [
  { id: 'vault', label: 'Vault', hint: 'A bank-card balance on top', color: '#4F46E5' },
  { id: 'passbook', label: 'Passbook', hint: 'Clean lines, like a bank passbook', color: '#0F766E' },
  { id: 'rings', label: 'Rings', hint: 'Charts first: see where money goes', color: '#DB2777' },
  { id: 'blocks', label: 'Blocks', hint: 'Big bold tiles', color: '#EA580C' },
];
const COLOURS = { red: '#DC2626', green: '#15803D', blue: '#1D4ED8', purple: '#7C3AED', pink: '#BE185D', orange: '#EA580C', black: '#111827', teal: '#0F766E' };

/** True when someone asks for an app to keep track of money. A payment or loan-giving app is not one. */
export function isMoneyPrompt(prompt) {
  const s = String(prompt || '').toLowerCase();
  if (/\b(upi|payment gateway|trading|stock market|crypto|loan app|billing|invoice|pos)\b/.test(s)) return false;
  // A shop or food app that also mentions money stays what it is.
  if (/\b(shop|store|e-?commerce|food|delivery|chat|social)\s+app\b/.test(s)) return false;
  return /\b((expense|spending|money|budget|finance|savings?|kharch[ae]?|hisaab|hisab|paisa|paise|udhaar|udhar|khata)\s*(tracker|manager|management|app|book|diary)|personal finance|(track|manage)\b.{0,20}\b(expenses|spending|money|budget))\b/.test(s)
    || /\b(kharch[ae]?|hisaab|hisab|udhaar|udhar|paise|paisa|expenses?)\b.{0,40}\bapp\b/.test(s)
    || /\bapp\b.{0,40}\b(kharch[ae]?|hisaab|hisab|udhaar|udhar|expenses?)\b/.test(s)
    || /(खर्च|हिसाब|مصاريف|ميزانية)/.test(s);
}

export function readMoneyPrompt(prompt) {
  const s = String(prompt || '').slice(0, 1000);
  const low = s.toLowerCase();
  const colour = Object.keys(COLOURS).find((c) => new RegExp(`\\b${c}\\b`).test(low));
  const named = /(?:called|named|naam|باسم)\s+["']?([\p{L}\p{N} &'.-]{2,30}?)["']?(?:[,.!،]|$|\s+(?:with|in|for|and|color|colour|colou?r|rang|theme|design|me|mein|ka)\b)/iu.exec(s);
  const kind = KINDS.money.find((k) => new RegExp(`\\b(${k.words})\\b`).test(low));
  const look = MONEY_LOOKS.find((l) => new RegExp(`\\b${l.id} design\\b`).test(low))?.id
    || kind?.base
    || (/\b(udhaar|udhar|khata|passbook|simple)\b/.test(low) ? 'passbook' : /\b(chart|report|budget|analytics)\b/.test(low) ? 'rings' : /\b(student|college|pocket|fun)\b/.test(low) ? 'blocks' : 'vault');
  return { name: named?.[1].trim() || '', color: COLOURS[colour] || kind?.color || MONEY_LOOKS.find((l) => l.id === look).color, look, ...(kind && { kind: kind.id }) };
}

export function buildMoneyApp({ name = 'My Money', color, look: design = 'vault', kind = '' } = {}) {
  const made = kindLook('money', kind);
  const look = MONEY_LOOKS.some((l) => l.id === design) ? design : 'vault';
  const theme = color || made?.color || MONEY_LOOKS.find((l) => l.id === look).color;
  let n = 0;
  const c = (type, props = {}) => ({ id: `mn-${type}-${(n += 1)}`, type, props: { ...defaultProps(type), ...(type.startsWith('mn') ? { look, ...(made && { made: kind }) } : {}), ...props } });
  const bar = (title, more = {}) => c('appbar', { text: title, style: 'premium', ...more });
  const text = (t, style = 'body') => c('text', { text: t, style });
  const go = (screen) => ({ type: 'screen', screen, url: '' });
  const button = (label, action, variant = 'filled') => c('button', { text: label, action, variant });
  const input = (label, field, more = {}) => c('input', { label, placeholder: label, field, ...more });
  const screen = (id, title, components, role) => ({ id, name: title, components, ...(role ? { role } : {}) });
  const balance = () => c('mnbalance');
  const quick = () => c('mnquick');
  const txns = (source, title, max) => c('mntxns', { source, title, max });

  const home = {
    vault: [balance(), quick(), c('mnaccounts', { compact: true }), c('mnbudgets', { max: 3 }), txns('recent', 'Recent', 6)],
    passbook: [balance(), quick(), txns('recent', 'Latest entries', 12), c('mnbills', { max: 3 })],
    rings: [balance(), c('mnreport', { compact: true }), quick(), c('mnbudgets', { max: 4 }), txns('recent', 'Recent', 5)],
    blocks: [balance(), quick(), c('mngoals', { max: 2 }), c('mnbills', { max: 3 }), txns('recent', 'Recent', 5)],
  }[look];
  // A kind of money app: its own header, then what that person opens it for.
  if (made) {
    const top = c('mnbalance', { header: true });
    home.splice(0, home.length, ...{
      family: [top, quick(), c('mnbudgets', { max: 4 }), c('mnbills', { max: 3 }), txns('recent', 'Recent', 5)],
      student: [top, quick(), c('mnbudgets', { max: 3 }), c('mngoals', { max: 2 }), txns('recent', 'Recent', 5)],
      khata: [top, quick(), c('mndebts'), txns('recent', 'Recent', 5)],
      trip: [top, quick(), txns('recent', 'Trip spends', 8), c('mndebts')],
    }[kind]);
  }
  const entry = (id, title, kind) => screen(id, title, [bar(title), c('mnadd', { kind })]);
  const legal = (id, title, body) => screen(id, title, [bar(title), text(title, 'title'), text(body), text('App owner: change this text to your own terms in the editor.', 'caption')]);

  const screens = [
    screen('home', 'Home', [bar(name, { subtitle: look === 'passbook' ? 'Every rupee written down' : 'Your money at a glance' }), ...home]),
    entry('add', 'Add spending', 'out'),
    entry('income', 'Add income', 'in'),
    entry('transfer', 'Transfer', 'move'),
    screen('history', 'History', [bar('All entries'), txns('all', '', 100)]),
    screen('reports', 'Reports', [bar('Reports'), c('mnreport')]),
    screen('accounts', 'Accounts', [bar('My accounts'), c('mnaccounts')]),
    screen('budgets', 'Budgets', [bar('Monthly budgets'), c('mnbudgets', { max: 50 })]),
    screen('goals', 'Goals', [bar('Savings goals'), c('mngoals', { max: 50 })]),
    screen('bills', 'Bills', [bar('Monthly bills'), c('mnbills', { max: 100 })]),
    screen('udhaar', 'Udhaar', [bar('Udhaar khata'), c('mndebts')]),
    screen('more', 'More', [bar('My account'), c('mnaccount')]),
    screen('notifications', 'Notifications', [bar('Notifications'), c('mnnotices')]),
    screen('help', 'Help', [bar('Help and support'), c('mnsupport')]),
    screen('about', 'About', [bar(`About ${name}`), text(name, 'title'), text('Write what you earn and spend, set monthly budgets, save for goals, remember bills and udhaar. It keeps records only: it never holds or moves your money.')]),
    legal('terms', 'Terms of use', 'This app keeps the records you write. It is not a bank and gives no financial advice. Check your own bank statements for exact figures.'),
    legal('privacy', 'Privacy', `${name} keeps your entries so you can see them on your phone. Other members cannot see them. They are stored on this app's server, so whoever runs that server can. You can delete your account from My account at any time.`),
    screen('login', 'Login', [bar(name, { subtitle: 'Welcome back' }), text('Log in to your money diary', 'title'), text('Your entries, budgets and goals are waiting.', 'caption'),
      input('Email', 'email', { keyboard: 'email', required: true }), input('Password', 'password', { keyboard: 'password', required: true }),
      button('Log in', { type: 'login' }), button('Forgot password?', go('forgot'), 'text'), button('Create a new account', go('signup'), 'outlined')]),
    screen('signup', 'Sign up', [bar(name, { subtitle: 'It takes less than a minute' }), text('Create your account', 'title'), text('Start knowing where your money goes.', 'caption'),
      input('Name', 'name', { required: true }), input('Email', 'email', { keyboard: 'email', required: true }), input('Password', 'password', { keyboard: 'password', required: true }),
      button('Sign up', { type: 'signup' }), button('I already have an account', go('login'), 'outlined')]),
    screen('forgot', 'Forgot password', [bar('Reset password'), text('Write your email and tap Send code. Then write the code and a new password.', 'caption'),
      input('Email', 'email', { keyboard: 'email', required: true }), button('Send code', { type: 'forgot' }, 'outlined'),
      input('Code from the email', 'code'), input('New password', 'password', { keyboard: 'password' }), button('Change password', { type: 'reset' })]),
    screen('admin', 'Admin', [bar('App admin', { subtitle: 'Notifications and questions' }), c('mnsupport', { admin: true })], 'admin'),
  ];
  // The money screens are drawn for a light page, so no dark mode button.
  const light = { mode: 'light', allowToggle: false, surface: '#FFFFFF', cardBg: '#FFFFFF', textColor: '#0F172A', radius: 16, font: 'sans' };
  return { theme: { primary: theme }, design: light, screens, backend: { requireLogin: true, loginScreen: 'login', signupScreen: 'signup', homeScreen: 'home' } };
}

/** The navbar tabs of a design: [screen id, icon]. */
export const moneyTabs = (look) => ({
  vault: [['home', 'home'], ['history', 'clock'], ['add', 'plus'], ['reports', 'sparkles'], ['more', 'person']],
  passbook: [['home', 'home'], ['add', 'plus'], ['udhaar', 'chat'], ['reports', 'sparkles'], ['more', 'person']],
  rings: [['home', 'home'], ['budgets', 'dashboard'], ['add', 'plus'], ['history', 'clock'], ['more', 'person']],
  blocks: [['home', 'home'], ['goals', 'heart'], ['add', 'plus'], ['bills', 'clock'], ['more', 'person']],
}[look] || [['home', 'home'], ['add', 'plus'], ['history', 'clock'], ['more', 'person']]);

export const moneyLook = (schema) => (schema?.screens || []).flatMap((s) => s.components || []).find((c) => c.type === 'mnbalance')?.props?.look || 'vault';

/** True for an app made by buildMoneyApp: it wants the money backend. */
export const isMoneyApp = (schema) => (schema?.screens || []).some((s) => s.components?.some((c) => c.type === 'mnbalance'));
