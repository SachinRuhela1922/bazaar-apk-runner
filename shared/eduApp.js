// Builds a learning app (eduKinds.js) for the fixed backend in eduBackend.js.
import { defaultProps } from './components.js';
import { EDU_KINDS, eduKindOf } from './eduKinds.js';
import { toolDesignOf } from './toolKinds.js';
import { toolDesignIn } from './toolApp.js';

export { eduKindOf };

// The longest match wins, and plain online learning only when nothing more exact was asked ("coding learning").
const kindIn = (s) => EDU_KINDS.map((k) => [k.id, new RegExp(`(?:\\b|^)(?:${k.words})\\b`, 'i').exec(s)?.[0].length || 0]).map(([id, n]) => [id, id === 'online' && n ? 1 : n]).filter(([, n]) => n).sort((a, b) => b[1] - a[1])[0]?.[0] || '';

export function isEduPrompt(prompt) {
  if (/\bpiano\b/i.test(String(prompt || ''))) return false; // the piano app teaches songs itself
  const s = String(prompt || '').toLowerCase();
  // A school or coaching institute gets the institute app (coachingApp.js), even when it asks for quizzes.
  if (/\b(school (app|management|erp)|coaching|tuition|institute|academy|student portal|teacher portal|homework|gym|salon|clinic|hospital|restaurant|food|delivery|hotel|property|real estate|online (shop|store)|social|chat app|money manager)\b/.test(s)) return false;
  return !!kindIn(s);
}

export function readEduPrompt(prompt) {
  const text = String(prompt || '').slice(0, 1000);
  const named = /(?:called|named|naam)\s+["']?([\p{L}\p{N} &'.-]{2,30}?)["']?(?:[,.!]|$|\s+(?:with|in|for|and|color|colour|rang|theme|design|me|mein|ka)\b)/iu.exec(text);
  const look = kindIn(text.toLowerCase()) || EDU_KINDS[0].id;
  return { name: named?.[1].trim() || '', look, design: toolDesignIn(text) || eduKindOf(look).design };
}

export function buildEduApp({ name, look: id, design: pick, color } = {}) {
  const kind = eduKindOf(id);
  const design = toolDesignOf(pick || kind.design);
  const theme = color || kind.color;
  const place = String(name || kind.name).slice(0, 40);
  let n = 0;
  const c = (type, props = {}) => ({ id: `ed-${type}-${(n += 1)}`, type, props: { ...defaultProps(type), ...(type.startsWith('edu') ? { look: kind.id, design: design.id } : {}), ...props } });
  const bar = (title, more = {}) => c('appbar', { text: title, style: 'premium', ...more });
  const text = (t, style = 'body') => c('text', { text: t, style });
  const go = (screen) => ({ type: 'screen', screen, url: '' });
  const button = (label, action, variant = 'filled') => c('button', { text: label, action, variant });
  const input = (label, field, more = {}) => c('input', { label, placeholder: label, field, ...more });
  const email = () => input('Email', 'email', { keyboard: 'email', required: true });
  const screen = (sid, title, components) => ({ id: sid, name: title, components });
  const screens = [
    screen('home', 'Home', [c('eduhome', { place })]),
    screen('progress', 'Progress', [c('eduview', { view: 'progress' })]),
    screen('profile', 'Profile', [c('eduview', { view: 'profile' })]),
    screen('login', 'Login', [bar(place, { subtitle: 'Welcome back' }), text(kind.tagline, 'title'), email(), input('Password', 'password', { keyboard: 'password', required: true }),
      button('Log in', { type: 'login' }), button('Forgot password?', go('forgot'), 'text'), button('Create a new account', go('signup'), 'outlined')]),
    screen('signup', 'Sign up', [bar(place, { subtitle: 'It takes less than a minute' }), text('Create your account', 'title'),
      input('Name', 'name', { required: true }), email(), input('Password', 'password', { keyboard: 'password', required: true }),
      button('Sign up', { type: 'signup' }), button('I already have an account', go('login'), 'outlined')]),
    screen('forgot', 'Forgot password', [bar('Reset password'), text('Write your email and tap Send code. Then write the code and a new password.', 'caption'), email(),
      button('Send code', { type: 'forgot' }, 'outlined'), input('Code from the email', 'code'), input('New password', 'password', { keyboard: 'password' }), button('Change password', { type: 'reset' })]),
  ];
  return {
    theme: { primary: theme, surface: design.surface },
    design: { mode: design.dark ? 'dark' : 'light', allowToggle: false, surface: design.surface, cardBg: design.card, textColor: design.ink, radius: design.radius, font: 'sans' },
    screens,
    backend: { requireLogin: true, loginScreen: 'login', signupScreen: 'signup', homeScreen: 'home' },
  };
}

const homeOf = (schema) => (schema?.screens || []).flatMap((s) => s.components || []).find((c) => c.type === 'eduhome');
export const isEduApp = (schema) => !!homeOf(schema);
export const eduOf = (schema) => homeOf(schema)?.props || {};

/** The same app in another design. */
export function withEduDesign(schema, id) {
  const design = toolDesignOf(id);
  const screens = schema.screens.map((s) => ({ ...s, components: s.components.map((c) => (c.type === 'eduhome' || c.type === 'eduview' ? { ...c, props: { ...c.props, design: design.id } } : c)) }));
  const nav = schema.navbar;
  const navbar = nav && { ...nav, background: { ...nav.background, type: 'solid', color: design.card }, item: { ...nav.item, inactiveText: design.mut }, icon: { ...nav.icon, inactive: design.mut }, border: { ...nav.border, color: design.line } };
  return { ...schema, screens, theme: { ...schema.theme, surface: design.surface }, design: { ...schema.design, mode: design.dark ? 'dark' : 'light', surface: design.surface, cardBg: design.card, textColor: design.ink, radius: design.radius }, ...(navbar ? { navbar } : {}) };
}
