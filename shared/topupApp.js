// Builds the screens of a game top-up shop (diamonds, vouchers, Booyah Pass), in Uzbek. Backend: topupBackend.js.
import { defaultProps } from './components.js';
import { TOPUP_DESIGNS, topupDesign } from './topupDesigns.js';

const WORDS = /\b(free ?fire|diamonds?|almaz|olmos|booyah|top ?-?up|donat)\b/i;

export const isTopupPrompt = (prompt) => WORDS.test(String(prompt || '')) && !/\b(tournament|turnir|friends)\b/i.test(String(prompt || ''));

/** "design 3", "gold", "neon" and so on. '' when none is named. */
export function topupDesignIn(text) {
  const s = String(text || '').toLowerCase();
  const n = /\bdesign\s*(?:no\.?\s*)?([1-5])\b/.exec(s);
  if (n) return TOPUP_DESIGNS[Number(n[1]) - 1].id;
  const names = { oltin: /\bblack and gold design\b|\boltin\b/, neon: /\bneon\b/, muz: /\bice\b|\bmuz\b/, olov: /\bfire (design|theme|look)\b|\bolov\b/, marmar: /\bwhite (and gold )?(design|theme|look)\b|\bmarmar\b/ };
  return Object.keys(names).find((k) => names[k].test(s)) || '';
}

export function readTopupPrompt(prompt) {
  const s = String(prompt || '').slice(0, 1000);
  const named = /(?:called|named|naam)\s+["']?([\p{L}\p{N} &'./-]{2,30}?)["']?(?:[,.!]|\n|$|\s+(?:with|in|for|and|me|mein|ka)\b)/iu.exec(s);
  return { name: named?.[1].trim() || '', design: topupDesignIn(s) || 'oltin' };
}

function themed(d) {
  const colours = { primary: d.accent, surface: d.bg, card: d.card, text: d.ink, textMuted: d.mut };
  return {
    // theme: the phone's login screens. designSystem: the editor's preview of them.
    theme: { primary: d.accent, surface: d.bg, card: d.card, text: d.ink, muted: d.mut },
    design: { mode: d.dark ? 'dark' : 'light', allowToggle: false, surface: d.bg, cardBg: d.card, textColor: d.ink, radius: 16, font: 'sans' },
    designSystem: { activeMode: d.dark ? 'dark' : 'light', tokens: { colors: { [d.dark ? 'dark' : 'light']: colours } } },
  };
}

export function buildTopupApp({ name, design = 'oltin' } = {}) {
  const d = topupDesign(design);
  const place = name || '24/7 ALMAZ SERVIS';
  let n = 0;
  const c = (type, props = {}) => ({ id: `tu-${type}-${(n += 1)}`, type, props: { ...defaultProps(type), ...(type.startsWith('tu') ? { design: d.id } : {}), ...props } });
  const bar = (title, more = {}) => c('appbar', { text: title, style: 'premium', ...more });
  const text = (t, style = 'body') => c('text', { text: t, style });
  const go = (screen) => ({ type: 'screen', screen, url: '' });
  const button = (label, action, variant = 'filled') => c('button', { text: label, action, variant });
  const input = (label, field, more = {}) => c('input', { label, placeholder: label, field, ...more });
  const screen = (sid, title, components) => ({ id: sid, name: title, components });
  const view = (sid, title) => screen(sid, title, [bar(title), c('tuview', { view: sid })]);

  return {
    ...themed(d),
    screens: [
      screen('home', 'Bosh sahifa', [c('tuhome', { place })]),
      view('orders', 'Tarix'),
      view('contact', 'Aloqa'),
      view('profile', 'Profil'),
      view('admin', 'Admin panel'),
      screen('login', 'Kirish', [bar(place, { subtitle: 'Xush kelibsiz' }),
        input('Email', 'email', { keyboard: 'email', required: true }), input('Parol', 'password', { keyboard: 'password', required: true }),
        button('Kirish', { type: 'login' }), button('Parolni unutdingizmi?', go('forgot'), 'text'), button('Yangi hisob ochish', go('signup'), 'outlined')]),
      screen('signup', 'Ro‘yxatdan o‘tish', [bar(place, { subtitle: 'Bir daqiqa kifoya' }),
        input('Ism', 'name', { required: true }), input('Email', 'email', { keyboard: 'email', required: true }), input('Parol', 'password', { keyboard: 'password', required: true }),
        button('Ro‘yxatdan o‘tish', { type: 'signup' }), button('Hisobim bor', go('login'), 'outlined')]),
      screen('forgot', 'Parolni tiklash', [bar('Parolni tiklash'), text('Emailingizni yozing va kod yuborish tugmasini bosing. So‘ng kod va yangi parolni kiriting.', 'caption'),
        input('Email', 'email', { keyboard: 'email', required: true }), button('Kod yuborish', { type: 'forgot' }, 'outlined'),
        input('Emaildagi kod', 'code'), input('Yangi parol', 'password', { keyboard: 'password' }), button('Parolni almashtirish', { type: 'reset' })]),
    ],
    // Prices are open to everyone; ordering needs an account, so every order stays in the buyer's history.
    backend: { requireLogin: false, loginScreen: 'login', signupScreen: 'signup', homeScreen: 'home' },
  };
}

/** The navbar tabs: [screen id, icon]. */
export const topupTabs = () => [['home', 'home'], ['orders', 'clock'], ['contact', 'phone'], ['profile', 'person']];

const homeOf = (schema) => (schema?.screens || []).flatMap((s) => s.components || []).find((c) => c.type === 'tuhome');

export const isTopupApp = (schema) => !!homeOf(schema);

/** The same app in another design. */
export function withTopupDesign(schema, id) {
  const d = topupDesign(id);
  const look = themed(d);
  const bar = schema.navbar;
  const quiet = d.mut;
  const navbar = bar && { ...bar, background: { ...bar.background, type: 'solid', color: d.card }, item: { ...bar.item, activeText: d.accent, inactiveText: quiet }, icon: { ...bar.icon, active: d.accent, inactive: quiet }, border: { ...bar.border, color: d.line } };
  return {
    ...schema,
    screens: schema.screens.map((s) => ({ ...s, components: s.components.map((c) => (c.type === 'tuhome' || c.type === 'tuview' ? { ...c, props: { ...c.props, design: d.id } } : c)) })),
    theme: { ...schema.theme, ...look.theme },
    design: { ...schema.design, ...look.design },
    designSystem: look.designSystem,
    ...(navbar ? { navbar } : {}),
  };
}
