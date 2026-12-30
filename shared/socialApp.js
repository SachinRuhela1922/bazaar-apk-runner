// Builds a complete social and chat app (screens) for the fixed backend in socialBackend.js.
import { defaultProps } from './components.js';
import { KINDS, kindLook } from './kinds.js';

const COLOURS = { red: '#DC2626', green: '#15803D', blue: '#1D4ED8', purple: '#7C3AED', pink: '#BE185D', orange: '#C2410C', black: '#111827', teal: '#0F766E' };
const HERO = 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=800&q=75';

/** The ready designs: each lays the same app out differently. */
export const SOCIAL_LOOKS = [
  { id: 'photo', label: 'Photo', hint: 'Big pictures, like a photo app', color: '#7C3AED' },
  { id: 'timeline', label: 'Timeline', hint: 'Short posts, one under another', color: '#1D4ED8' },
  { id: 'messenger', label: 'Messenger', hint: 'Chats open first', color: '#0F766E' },
  { id: 'pop', label: 'Pop', hint: 'Bright and playful', color: '#BE185D' },
];
const wantedLook = (s) => (/\b(whatsapp|telegram|messenger|messaging|chat(ting)? (app|application))\b|चैट|دردشة/.test(s) ? 'messenger'
  : /\b(twitter|threads|timeline|forum|discussion|community|news)\b/.test(s) ? 'timeline'
    : /\b(friends|college|school|fun|youth|party|pop|colou?rful)\b/.test(s) ? 'pop' : 'photo');

/** True when someone asks for an app where people post or message each other. An AI chatbot is not one. */
export function isSocialPrompt(prompt) {
  const s = String(prompt || '').toLowerCase();
  if (/\b(ai|a\.i\.|chat ?bot|bot|assistant|gpt)\b/.test(s)) return false;
  // "college community app", "society app"
  if (/\b(college|campus|fitness|running|artists?|creators?|society|neighbou?rhood|colony|mohalla)\b.{0,20}\b(community|network|circle)\b|\b(society|mohalla|neighbou?rhood|colony)\b.{0,20}\b(app|application)\b/.test(s)) return true;
  return /\b(social (media|network|networking|app)|chat(ting)? (app|application)|messag(ing|enger) (app|application)|(like|clone of) (instagram|whatsapp|facebook|twitter|telegram|messenger)|(instagram|whatsapp|facebook|twitter|telegram) (jaisa|jaisi|like|clone)|community app|friends app)\b/.test(s)
    || /(تواصل اجتماعي|تطبيق دردشة|सोशल मीडिया|चैट ऐप)/.test(s);
}

export function readSocialPrompt(prompt) {
  const s = String(prompt || '').slice(0, 1000);
  const low = s.toLowerCase();
  const colour = Object.keys(COLOURS).find((c) => new RegExp(`\\b${c}\\b`).test(low));
  const named = /(?:called|named|naam|باسم)\s+["']?([\p{L}\p{N} &'.-]{2,30}?)["']?(?:[,.!،]|$|\s+(?:with|in|for|and|color|colour|colou?r|rang|theme|design|me|mein|ka)\b)/iu.exec(s);
  const kind = KINDS.social.find((k) => new RegExp(`\\b(${k.words})\\b`).test(low));
  const wanted = wantedLook(low);
  const look = wanted === 'messenger' ? wanted : kind?.base || wanted; // a chat app stays a chat app
  const made = look === 'messenger' ? null : kind;
  return { name: named?.[1].trim() || '', color: COLOURS[colour] || made?.color || SOCIAL_LOOKS.find((l) => l.id === look).color, look, ...(made && { kind: made.id }) };
}

export function buildSocialApp({ name = 'My Community', color, look: design = 'photo', kind = '' } = {}) {
  const made = kindLook('social', kind);
  const look = SOCIAL_LOOKS.some((l) => l.id === design) ? design : 'photo';
  const messenger = look === 'messenger';
  let n = 0;
  const c = (type, props = {}) => ({ id: `soc-${type}-${(n += 1)}`, type, props: { ...defaultProps(type), ...(type.startsWith('soc') ? { look } : {}), ...props } });
  const bar = (title, more = {}) => c('appbar', { text: title, style: 'premium', ...more });
  const text = (t, style = 'body') => c('text', { text: t, style });
  const go = (screen) => ({ type: 'screen', screen, url: '' });
  const button = (label, action, variant = 'filled') => c('button', { text: label, action, variant });
  const input = (label, field, more = {}) => c('input', { label, placeholder: label, field, ...more });
  const screen = (id, title, components, role) => ({ id, name: title, components, ...(role ? { role } : {}) });
  const feed = (source) => c('socfeed', { source, ...(made && { made: kind, header: source === 'all' }) });
  const people = (source) => c('socpeople', { source });
  const welcome = () => c('image', { src: HERO, height: 180, radius: 20 });

  const screens = [
    ...(messenger
      ? [screen('home', 'Chats', [bar(name, { subtitle: 'Your conversations' }), c('socchats')]), screen('updates', 'Updates', [bar('Updates'), feed('all')])]
      : [screen('home', 'Home', [bar(name, { subtitle: look === 'timeline' ? 'What is happening' : 'See what is new' }), feed('all')])]),
    screen('explore', 'Explore', [bar('Explore', { subtitle: 'Find people' }), people('search')]),
    screen('create', 'New post', [bar('New post'), c('soccompose')]),
    screen('chats', 'Chats', [bar('Chats'), c('socchats')]),
    screen('profile', 'My profile', [bar('My profile'), c('socprofile', { mine: true })]),
    screen('post', 'Post', [bar('Post'), feed('one'), c('soccomments')]),
    screen('user', 'Profile', [bar('Profile'), c('socprofile', { mine: false })]),
    screen('chat', 'Chat', [c('socchat')]),
    screen('following-feed', 'Following', [bar('Following'), feed('following')]),
    screen('saved', 'Saved posts', [bar('Saved posts'), feed('saved')]),
    screen('followers', 'Followers', [bar('Followers'), people('followers')]),
    screen('following', 'People you follow', [bar('You follow'), people('following')]),
    screen('blocked', 'Blocked people', [bar('Blocked people'), people('blocked')]),
    screen('alerts', 'Notifications', [bar('Notifications'), c('socalerts')]),
    screen('edit-profile', 'Edit profile', [bar('Edit profile'), c('socedit')]),
    screen('settings', 'Settings', [bar('Settings'), c('socsettings')]),
    screen('guidelines', 'Community rules', [bar('Community rules'), text('Be kind', 'title'), text('No abuse, threats, adult content or spam. Do not share other people\'s private details. Report a post or a person from the menu, and block anyone who bothers you. The admin can remove posts and accounts.')]),
    screen('privacy', 'Privacy', [bar('Privacy'), text('Privacy', 'title'), text('Your posts and profile can be seen by signed-in members. Chats can be read only by the two people in them and by whoever runs this app\'s server. You can delete your account in Settings. Edit this screen to add your own contact details and terms.')]),
    screen('login', 'Login', [bar(name, { subtitle: 'Welcome back' }), welcome(), text('Log in to your account', 'title'),
      input('Email', 'email', { keyboard: 'email', required: true }), input('Password', 'password', { keyboard: 'password', required: true }),
      button('Log in', { type: 'login' }), button('Forgot password?', go('forgot'), 'text'), button('Create a new account', go('signup'), 'outlined')]),
    screen('signup', 'Sign up', [bar(name, { subtitle: 'It takes less than a minute' }), text('Create your account', 'title'), text('By signing up you agree to the community rules.', 'caption'),
      input('Name', 'name', { required: true }), input('Email', 'email', { keyboard: 'email', required: true }), input('Password', 'password', { keyboard: 'password', required: true }),
      button('Sign up', { type: 'signup' }), button('Community rules', go('guidelines'), 'text'), button('I already have an account', go('login'), 'outlined')]),
    screen('forgot', 'Forgot password', [bar('Reset password'), text('Write your email and tap Send code. Then write the code and a new password.', 'caption'),
      input('Email', 'email', { keyboard: 'email', required: true }), button('Send code', { type: 'forgot' }, 'outlined'),
      input('Code from the email', 'code'), input('New password', 'password', { keyboard: 'password' }), button('Change password', { type: 'reset' })]),
    screen('admin', 'Moderation', [bar('Moderation', { subtitle: 'Reports from members' }), c('socadmin')], 'admin'),
  ];
  // Every component takes the app's colour from the theme.
  // The social screens are drawn for a light page, so no dark mode button.
  const light = { mode: 'light', allowToggle: false, surface: '#FFFFFF', cardBg: '#FFFFFF', textColor: '#0F172A', radius: 16, font: 'sans' };
  return { theme: { primary: color || made?.color || SOCIAL_LOOKS.find((l) => l.id === look).color }, design: light, screens, backend: { requireLogin: true, loginScreen: 'login', signupScreen: 'signup', homeScreen: 'home' } };
}

/** The navbar tabs of a design: [screen id, icon]. */
export const socialTabs = (look) => (look === 'messenger'
  ? [['home', 'chat'], ['updates', 'sparkles'], ['explore', 'search'], ['profile', 'person']]
  : [['home', 'home'], ['explore', 'search'], ['create', 'plus'], ['chats', 'chat'], ['profile', 'person']]);
/** The design an app was made with. */
export const socialLook = (schema) => (schema?.screens || []).flatMap((s) => s.components || []).find((c) => c.type === 'socfeed')?.props?.look || 'photo';

/** The community an app was made for, so its backend starts with those posts. */
export const socialKind = (schema) => (schema?.screens || []).flatMap((s) => s.components || []).find((c) => c.type === 'socfeed')?.props?.made || '';

/** True for an app made by buildSocialApp: it wants the social backend. */
export const isSocialApp = (schema) => (schema?.screens || []).some((s) => s.components?.some((c) => c.type === 'socfeed'));
