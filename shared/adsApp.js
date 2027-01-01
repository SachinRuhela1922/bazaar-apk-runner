// An Arabic, right-to-left classified ads app ("سوق"): navy and purple, five designs.
// The backend is the marketplace one (bizBackend.js, kind 'market').
// Mirrors: web/src/AdsLeaves.jsx draws it in the editor, template/lib/ads_leaves.dart on the phone.
import { defaultProps } from './components.js';
import { NAVY, NAVY2, PURPLE, LILAC, ADS_DESIGNS, adsDesign } from './adsKinds.js';

export { NAVY, NAVY2, PURPLE, LILAC, ADS_DESIGNS, adsDesign };

const pic = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&q=70&w=800`;

export const ADS_CATS = [['سيارات', 'car'], ['عقارات', 'home'], ['هواتف', 'phone'], ['أثاث', 'sofa'], ['وظائف', 'bag'], ['خدمات', 'tool']];
export const ADS_CITIES = ['الخرطوم', 'أم درمان', 'بحري', 'بورتسودان', 'ود مدني'];

export const ADS_SAMPLE = [
  ['تويوتا كورولا 2018', 'حالة ممتازة، ماشية قليل، مكيف بارد', 18500000, 'سيارات', 'الخرطوم', 'photo-1722088386429-3c5a5afa77e5'],
  ['شقة للإيجار 3 غرف', 'الطابق الثاني، قريبة من الخدمات', 450000, 'عقارات', 'أم درمان', 'photo-1616137422495-1e9e46e2aa77'],
  ['هاتف ذكي مستعمل سنة', 'مع العلبة والشاحن، بدون خدوش', 320000, 'هواتف', 'بحري', 'photo-1585060544812-6b45742d762f'],
  ['طاولة مكتب خشبية', 'خشب أصلي، استعمال خفيف', 95000, 'أثاث', 'بورتسودان', 'photo-1679309981674-cef0e23a7864'],
  ['غسالة أوتوماتيك', 'تعمل بشكل ممتاز', 280000, 'أثاث', 'ود مدني', 'photo-1626806819282-2c1dc01a5e0c'],
  ['مطلوب سائق توصيل', 'دوام كامل، رخصة سارية', 150000, 'وظائف', 'الخرطوم', 'photo-1617347454431-f49d7ff5c3b1'],
].map(([name, about, price, tag, area, img]) => ({ name, about, price, tag, area, photo: pic(img) }));

/** What a new app starts with. The owner removes these from the admin page. */
export const adsSample = () => ({ items: ADS_SAMPLE.map((a) => ({ ...a, name: `مثال: ${a.name}`, status: 'Live', seller: '', phone: '' })) });

export const isAdsPrompt = (prompt) => /سوق|[إا]علانات|\bsouq\b|\bclassified ads?( app)?\b|\bads (app|market)\b/i.test(String(prompt || ''));

/** "design 3" in the words. */
export function adsDesignIn(text) {
  const n = /(?:\bdesign|تصميم)\s*(?:no\.?\s*)?([1-5])(?!\d)/i.exec(String(text || ''));
  return n ? ADS_DESIGNS[Number(n[1]) - 1].id : '';
}

export function readAdsPrompt(prompt) {
  const s = String(prompt || '').slice(0, 4000);
  const named = /["“«']\s*(سوق[^"”»'\n]{0,40}?)\s*["”»']/.exec(s) || /(?:called|named|naam)\s+["']?([\p{L}\p{N} &'.-]{2,30}?)["']?(?:[,.!]|$|\s+(?:with|in|for|and|design)\b)/iu.exec(s);
  return { name: named?.[1].trim() || '', design: adsDesignIn(s) || 'royal' };
}

const SCREENS = [['saved', 'المفضلة'], ['post', 'نشر'], ['orders', 'الرسائل'], ['profile', 'حسابي'], ['ad', 'تفاصيل الإعلان'], ['admin', 'لوحة الإدارة']];
export const adsTabs = () => [['home', 'home'], ['saved', 'heart'], ['post', 'plus'], ['orders', 'mail'], ['profile', 'person']];

export function buildAdsApp({ name, design } = {}) {
  const d = adsDesign(design);
  const place = name || 'سوق السودان';
  let n = 0;
  const c = (type, props = {}) => ({ id: `ad-${type}-${(n += 1)}`, type, props: { ...defaultProps(type), ...props } });
  const go = (screen) => ({ type: 'screen', screen, url: '' });
  const bar = (title) => c('appbar', { text: title, style: 'premium' });
  const input = (label, field, more = {}) => c('input', { label, placeholder: label, field, ...more });
  const button = (label, action, variant = 'filled') => c('button', { text: label, action, variant });
  const screen = (id, title, components) => ({ id, name: title, components });
  const screens = [
    screen('home', 'الرئيسية', [c('adhome', { place, design: d.id })]),
    ...SCREENS.map(([id, title]) => screen(id, title, [c('adview', { view: id, design: d.id })])),
    screen('login', 'دخول', [bar(place), c('text', { text: 'سجّل الدخول للمتابعة', style: 'title' }),
      input('البريد الإلكتروني', 'email', { keyboard: 'email', required: true }), input('كلمة المرور', 'password', { keyboard: 'password', required: true }),
      button('دخول', { type: 'login' }), button('نسيت كلمة المرور؟', go('forgot'), 'text'), button('إنشاء حساب جديد', go('signup'), 'outlined')]),
    screen('signup', 'حساب جديد', [bar(place), c('text', { text: 'أنشئ حسابك', style: 'title' }),
      input('الاسم', 'name', { required: true }), input('البريد الإلكتروني', 'email', { keyboard: 'email', required: true }), input('كلمة المرور', 'password', { keyboard: 'password', required: true }),
      button('تسجيل', { type: 'signup' }), button('لدي حساب بالفعل', go('login'), 'outlined')]),
    screen('forgot', 'استعادة كلمة المرور', [bar('استعادة كلمة المرور'), c('text', { text: 'اكتب بريدك واضغط إرسال الرمز، ثم اكتب الرمز وكلمة مرور جديدة.', style: 'caption' }),
      input('البريد الإلكتروني', 'email', { keyboard: 'email', required: true }), button('إرسال الرمز', { type: 'forgot' }, 'outlined'),
      input('الرمز', 'code'), input('كلمة المرور الجديدة', 'password', { keyboard: 'password' }), button('تغيير كلمة المرور', { type: 'reset' })]),
  ];
  return {
    theme: { primary: PURPLE, surface: d.surface },
    design: { mode: d.dark ? 'dark' : 'light', allowToggle: false, surface: d.surface, cardBg: d.card, textColor: d.ink, radius: 18, font: 'sans', rtl: true },
    screens,
    backend: { requireLogin: true, loginScreen: 'login', signupScreen: 'signup', homeScreen: 'home' },
  };
}

const PARTS = ['adhome', 'adview'];
export const isAdsApp = (schema) => (schema?.screens || []).some((s) => (s.components || []).some((c) => c.type === 'adhome'));

/** The navy bottom bar, the same in every design. */
export const adsNavbar = (navbar) => navbar && {
  ...navbar,
  background: { ...navbar.background, type: 'solid', color: NAVY },
  item: { ...navbar.item, activeText: LILAC, inactiveText: '#AEB4D6' },
  icon: { ...navbar.icon, active: LILAC, inactive: '#AEB4D6' },
  border: { ...navbar.border, color: NAVY2 },
};

/** The same app in another design. */
export function withAdsDesign(schema, id) {
  const d = adsDesign(id);
  return {
    ...schema,
    screens: schema.screens.map((s) => ({ ...s, components: s.components.map((c) => (PARTS.includes(c.type) ? { ...c, props: { ...c.props, design: d.id } } : c)) })),
    theme: { ...schema.theme, surface: d.surface },
    design: { ...schema.design, mode: d.dark ? 'dark' : 'light', surface: d.surface, cardBg: d.card, textColor: d.ink },
  };
}
