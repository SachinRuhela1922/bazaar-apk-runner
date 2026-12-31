// Builds a complete social and chat app (screens) for the fixed backend in socialBackend.js.
import { defaultProps } from './components.js';
import { KINDS, kindLook } from './kinds.js';
import { glassDesignOf } from './glass.js';

const COLOURS = { red: '#DC2626', green: '#15803D', blue: '#1D4ED8', purple: '#7C3AED', pink: '#BE185D', orange: '#C2410C', black: '#111827', teal: '#0F766E' };
const HERO = 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=800&q=75';

/** The ready designs: each lays the same app out differently. */
export const SOCIAL_LOOKS = [
  { id: 'aurora', label: 'Aurora Glass', hint: 'Stories and glass post cards', color: '#4F7CFF' },
  { id: 'cinema', label: 'Black Gold Cinema', hint: 'Full-screen pictures, video app style', color: '#E8C670' },
  { id: 'bento', label: 'Crystal Bento', hint: 'Light dashboard of tiles', color: '#1D5CFF' },
  { id: 'ocean', label: 'Ocean Circles', hint: 'Chats and circles open first', color: '#2DD4BF' },
  { id: 'royal', label: 'Royal Magazine', hint: 'Editorial layout in ivory, navy and gold', color: '#16265C' },
  { id: 'photo', label: 'Photo', hint: 'Big pictures, like a photo app', color: '#7C3AED' },
  { id: 'timeline', label: 'Timeline', hint: 'Short posts, one under another', color: '#1D4ED8' },
  { id: 'messenger', label: 'Messenger', hint: 'Chats open first', color: '#0F766E' },
  { id: 'pop', label: 'Pop', hint: 'Bright and playful', color: '#BE185D' },
];
/** The colours of the five glass designs. `design` is the lit background behind the screens (glass.js). Copied in template/lib/social_leaves.dart. */
export const SOCIAL_SKINS = {
  aurora: { design: 'aurora', ink: '#F5F7FF', mut: '#A9B4D6', card: '#FFFFFF14', line: '#FFFFFF26', solid: '#1B1738', on: '#FFFFFF', second: '#8B5CF6', radius: 24 },
  cinema: { design: 'obsidian', ink: '#FBF6EA', mut: '#B8B0A0', card: '#FFFFFF10', line: '#E9C98233', solid: '#17130C', on: '#1A1200', second: '#B8892E', radius: 16 },
  bento: { design: 'crystal', ink: '#0F1B33', mut: '#5B6785', card: '#FFFFFFC7', line: '#DCE4F7', solid: '#FFFFFF', on: '#FFFFFF', second: '#0EA5E9', radius: 22 },
  ocean: { design: 'ocean', ink: '#EAFFFB', mut: '#8BB8C2', card: '#7EE8FF17', line: '#7EE8FF2E', solid: '#08252F', on: '#032420', second: '#38BDF8', radius: 30 },
  royal: { design: 'royal', ink: '#171A2C', mut: '#6F6852', card: '#FFFFFFA8', line: '#C9A44C66', solid: '#F8F2E4', on: '#F6E3AB', second: '#C9A44C', radius: 10 },
};
/** The designs that open on the chats. */
const chatFirst = (look) => look === 'messenger' || look === 'ocean';
const PLAIN = { mode: 'light', allowToggle: false, surface: '#FFFFFF', cardBg: '#FFFFFF', textColor: '#0F172A', radius: 16, font: 'sans' };

/** The same app in another design: its parts, background, colour and navbar. */
export function withSocialSkin(schema, look, color) {
  const skin = SOCIAL_SKINS[look];
  const made = SOCIAL_LOOKS.find((l) => l.id === look);
  if (!made) return schema;
  const primary = color || made.color;
  const lit = skin && glassDesignOf(skin.design);
  const screens = schema.screens.map((s) => ({ ...s, components: s.components.map((c) => {
    if (c.type.startsWith('soc')) return { ...c, props: { ...c.props, look, ...(c.type === 'socfeed' && { header: !skin && !!c.props.made && c.props.source === 'all' }) } };
    if (c.type === 'appbar') return { ...c, props: { ...c.props, style: skin ? 'glass' : 'premium' } };
    return c;
  }) }));
  const bar = schema.navbar;
  const paint = skin ? { bg: skin.solid, on: primary, off: skin.mut, line: skin.line.slice(0, 7) } : { bg: '#FFFFFF', on: primary, off: '#64748B', line: '#E7EBF5' };
  const navbar = bar && { ...bar, background: { ...bar.background, type: 'solid', color: paint.bg }, item: { ...bar.item, activeText: paint.on, inactiveText: paint.off }, icon: { ...bar.icon, active: paint.on, inactive: paint.off }, border: { ...bar.border, color: paint.line } };
  const design = skin ? { ...PLAIN, mode: lit.dark ? 'dark' : 'light', surface: lit.surface, cardBg: skin.solid, textColor: skin.ink, radius: skin.radius > 20 ? 20 : 16, backdrop: skin.design } : PLAIN;
  return { ...schema, screens, theme: { ...schema.theme, primary }, design, ...(navbar ? { navbar } : {}) };
}

/** The design named in the words: "design 3", "cinema". '' when none is. */
export function socialDesignIn(text) {
  const s = String(text || '').toLowerCase();
  const n = /\bdesign\s*(?:no\.?\s*)?([1-5])\b/.exec(s);
  if (n) return Object.keys(SOCIAL_SKINS)[Number(n[1]) - 1];
  return SOCIAL_LOOKS.map((l) => l.id).find((id) => new RegExp(`\\b${id}\\b`).test(s)) || '';
}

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
  const base = wanted === 'messenger' ? wanted : kind?.base || wanted; // a chat app stays a chat app
  const made = base === 'messenger' ? null : kind;
  const look = socialDesignIn(low) || (/\b(video|videos|reels?|tiktok|youtube|creators?)\b/.test(low) ? 'cinema' : { photo: 'aurora', timeline: 'royal', messenger: 'ocean', pop: 'bento' }[base]);
  return { name: named?.[1].trim() || '', color: COLOURS[colour] || SOCIAL_LOOKS.find((l) => l.id === look).color, look, ...(made && { kind: made.id }) };
}

export function buildSocialApp({ name = 'My Community', color, look: design = 'aurora', kind = '' } = {}) {
  const made = kindLook('social', kind);
  const look = SOCIAL_LOOKS.some((l) => l.id === design) ? design : 'aurora';
  const messenger = chatFirst(look);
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
  return withSocialSkin({ theme: {}, screens, backend: { requireLogin: true, loginScreen: 'login', signupScreen: 'signup', homeScreen: 'home' } }, look, color);
}

/** The navbar tabs of a design: [screen id, icon]. */
export const socialTabs = (look) => (chatFirst(look)
  ? [['home', 'chat'], ['updates', 'sparkles'], ['explore', 'search'], ['profile', 'person']]
  : [['home', 'home'], ['explore', 'search'], ['create', 'plus'], ['chats', 'chat'], ['profile', 'person']]);
/** The design an app was made with. */
export const socialLook = (schema) => (schema?.screens || []).flatMap((s) => s.components || []).find((c) => c.type === 'socfeed')?.props?.look || 'photo';

/** The community an app was made for, so its backend starts with those posts. */
export const socialKind = (schema) => (schema?.screens || []).flatMap((s) => s.components || []).find((c) => c.type === 'socfeed')?.props?.made || '';

/** True for an app made by buildSocialApp: it wants the social backend. */
export const isSocialApp = (schema) => (schema?.screens || []).some((s) => s.components?.some((c) => c.type === 'socfeed'));
