// Builds a complete shop app (screens) for the fixed backend in shopBackend.js.
// A prompt picks the kind of shop, colour and design. Screens differ in look; the API names never do.
import { defaultProps } from './components.js';
import { KINDS } from './kinds.js';
import { shopSample } from './shopSample.js';

// kind: [words that mean it, colour]
export const SHOP_KINDS = {
  grocery: ['grocery kirana sabzi vegetable fruit supermarket ration dairy', '#15803D'],
  jewellery: ['jewellery jewelry jeweller jeweler ornament bangle', '#A16207'],
  fashion: ['fashion cloth clothing kapda garment boutique saree shoe footwear dress apparel wear', '#BE185D'],
  electronics: ['electronic mobile phone laptop gadget appliance computer', '#1D4ED8'],
  food: ['food bakery cake sweet mithai restaurant tiffin meal pizza', '#C2410C'],
  beauty: ['beauty cosmetic makeup skin salon perfume', '#7C3AED'],
  home: ['furniture decor kitchen furnishing', '#92400E'],
  books: ['book stationery school toy gift kids', '#0F766E'],
  pharmacy: ['medical pharmacy medicine health chemist', '#0E7490'],
  general: ['', '#2563EB'],
};

export const SHOP_DESIGNS = [
  { id: 'classic', label: 'Classic', hint: 'Banner on top, two cards per row' },
  { id: 'fresh', label: 'Fresh', hint: 'Categories first, compact list' },
  { id: 'bold', label: 'Bold', hint: 'Large photos, round soft cards' },
];
const COLOURS = { red: '#DC2626', green: '#15803D', blue: '#1D4ED8', purple: '#7C3AED', pink: '#BE185D', orange: '#C2410C', black: '#111827', teal: '#0F766E', brown: '#92400E' };

/** True when someone asks for an app that sells things. A booking or billing app of a shop is not one. */
export function isShopPrompt(prompt) {
  const s = String(prompt || '').toLowerCase();
  // Shops that sell a service or only keep accounts are not online stores.
  if (/\b(booking|appointment|billing|invoice|attendance|khata|inventory only|salon|barber|parlou?r|repair|tailor|garage|laundry)\b/.test(s)) return false;
  return /\b(pharmacy|chemist)\b.{0,20}\b(app|application)\b/.test(s)
    || /\b(e-?commerce|online (shop|store)|online (shopping|selling)|shopping (app|cart)|(shop|store|dukaan|dukan) (app|application)|sell(ing)?\b.{0,40}\bonline)\b/.test(s)
    || /\b(kirana|grocery|sabzi|vegetable|clothing|cloth|fashion|boutique|saree|shoe|footwear|electronics|mobile|furniture|cosmetic|jewell?ery|sweet|bakery|book|toy|gift)s?\b.{0,20}\b(shop|store|dukaan|dukan)\b/.test(s)
    // "my store", "meri dukaan", "dukaan ke liye app"
    || /\b(clothing|jewell?ery|electronics) store\b/.test(s)
    || /\b(my|our|meri|mera|mere|apni|apna|apne|hamari|hamara)\b.{0,20}\b(shop|store|dukaan|dukan)\b/.test(s)
    || /\b(dukaan|dukan)\b.{0,20}\b(app|application)\b/.test(s)
    // "sell shoes", "an app to sell my products", "saree bechne ka app"
    || /^\s*sell(ing)?\b|\b(app|application|website) (to|for) sell(ing)?\b|\bsell(ing)? (my|our) (products?|items?|goods|stuff)\b|\bbech(ne|na|ni)\b/.test(s);
}

export const SHOP_HOME = ['banner', 'categories', 'featured', 'popular', 'new'];

/** The AI's wishes, kept only where they make sense. Everything else comes from the words of the prompt. */
export function shopWish(prompt, ai = {}) {
  const base = readShopPrompt(prompt);
  const word = (v, max) => (typeof v === 'string' ? v.replace(/[<>{}]/g, '').trim().slice(0, max) : '');
  const home = [...new Set((Array.isArray(ai.home) ? ai.home : []).filter((x) => SHOP_HOME.includes(x)))];
  const titles = {};
  for (const key of ['featured', 'popular', 'new']) if (word(ai.titles?.[key], 30)) titles[key] = word(ai.titles[key], 30);
  const kind = SHOP_KINDS[ai.kind] ? ai.kind : base.kind;
  return {
    name: word(ai.name, 40) || base.name,
    kind,
    color: /^#[0-9a-f]{6}$/i.test(ai.color || '') ? ai.color : SHOP_KINDS[ai.kind] && base.color === SHOP_KINDS[base.kind][1] ? SHOP_KINDS[kind][1] : base.color,
    design: SHOP_DESIGNS.some((d) => d.id === ai.design) ? ai.design : base.design,
    ...(home.length ? { home: [...home, ...SHOP_HOME.filter((x) => !home.includes(x))] } : {}),
    titles,
  };
}

/** What a sentence like "green kirana shop called Sharma Store, fresh design" asks for. */
export function readShopPrompt(prompt) {
  const s = String(prompt || '').slice(0, 1000);
  const low = s.toLowerCase();
  const has = (words) => words.split(' ').filter(Boolean).some((w) => new RegExp(`\\b${w}(s|es)?\\b`).test(low));
  const kind = Object.keys(SHOP_KINDS).find((k) => has(SHOP_KINDS[k][0])) || 'general';
  const colour = Object.keys(COLOURS).find((c) => has(c));
  const design = SHOP_DESIGNS.find((d) => has(d.id))?.id || SHOP_DESIGNS[[...low].reduce((n, ch) => n + ch.charCodeAt(0), 0) % SHOP_DESIGNS.length].id;
  const named = /(?:called|named|naam)\s+["']?([\p{L}\p{N} &'.-]{2,40}?)["']?(?:[,.!]|$|\s+(?:with|in|for|and|color|colour|colou?r|rang|theme|design|me|mein|ka)\b)/iu.exec(s);
  return { kind, design, color: COLOURS[colour] || SHOP_KINDS[kind][1], name: named?.[1].trim() || '' };
}

export function buildShopApp({ name = 'My Shop', kind = 'general', design = 'classic', color, home: order, titles = {}, premium = true } = {}) {
  const theme = color || (SHOP_KINDS[kind] || SHOP_KINDS.general)[1];
  const look = SHOP_DESIGNS.some((d) => d.id === design) ? design : 'classic';
  let n = 0;
  const c = (type, props = {}) => ({ id: `shop-${type}-${(n += 1)}`, type, props: { ...defaultProps(type), ...props } });
  const shop = (type, props = {}) => c(type, { look, kind, ...(premium && ['shopslider', 'shopcategories', 'shopproducts'].includes(type) ? { premium: true } : {}), ...props });
  const bar = (text, more = {}) => c('appbar', { text, ...(premium ? { style: 'premium', ...more } : {}) });
  const text = (t, style = 'body') => c('text', { text: t, style });
  const go = (screen) => ({ type: 'screen', screen, url: '' });
  const save = (value, screen = null) => ({ type: 'save', value, screen, url: '' });
  const button = (label, action, variant = 'filled') => c('button', { text: label, action, variant });
  const input = (label, field, more = {}) => c('input', { label, placeholder: label, field, ...more });
  const pick = (label, field, more) => c('dropdown', { label, placeholder: `Choose ${label.toLowerCase()}`, options: [], field, ...more });
  const list = (collection, more = {}) => c('datalist', {
    collection, title: '', layout: 'list', titleField: 'name', subtitleField: '', imageField: '', badgeField: '',
    editScreen: null, canDelete: false, deleteApi: '', emptyText: 'Nothing here yet', searchBox: false, limit: 50, ...more,
  });
  const screen = (id, title, components, role) => ({ id, name: title, components, ...(role ? { role } : {}) });

  // Premium login and sign up open with a photo of this kind of shop.
  const welcome = (n) => (premium ? [c('image', { src: shopSample(kind).banners[n].image, height: 170, radius: 20 })] : []);
  const styled = premium && KINDS.shop.some((k) => k.id === kind); // this kind has its own home header
  const slider = () => shop('shopslider', styled ? { header: true } : {});
  const categories = () => shop('shopcategories');
  const shelf = (source, title, max = 6) => shop('shopproducts', { source, title, max });
  const home = {
    classic: [slider(), categories(), shelf('products_featured', 'Featured'), shelf('products_popular', 'Best sellers'), shelf('products', 'New arrivals', 12)],
    fresh: [categories(), slider(), shelf('products_popular', 'Best sellers', 4), shelf('products_featured', 'Picked for you', 4), shelf('products', 'New arrivals', 8)],
    bold: [slider(), shelf('products_featured', 'Trending now', 3), categories(), shop('shopproducts', { source: 'products', title: 'Just in', max: 10, compact: true })],
  }[look];
  if (styled && !order) home.splice(0, home.length, slider(), categories(), shelf('products_featured', 'Featured'), shelf('products', 'New arrivals', 12));
  if (order) {
    const part = {
      banner: slider(), categories: categories(),
      featured: shelf('products_featured', titles.featured || 'Featured'),
      popular: shelf('products_popular', titles.popular || 'Best sellers'),
      new: shelf('products', titles.new || 'New arrivals', 10),
    };
    home.splice(0, home.length, ...order.map((key) => part[key]).filter(Boolean));
  }
  home.push(shelf('recommended', 'Recommended for you', 4), shelf('recent', 'Recently viewed', 4));
  // Premium ends the home screen with a long grid of everything, so products keep coming as you scroll.
  if (premium) home.push(shelf('products', 'All products', 20));

  const productFields = (saveApi, label, after) => [
    input('Product name', 'name', { required: true }), input('Price', 'price', { keyboard: 'number', required: true }),
    input('MRP (before discount)', 'mrp', { keyboard: 'number' }), pick('Category', 'category', { optionsFrom: 'category_list' }),
    input('Brand', 'brand'), input('Video link (YouTube or other)', 'video'), input('Description', 'description', { keyboard: 'multiline' }), input('Sizes (like S, M, L)', 'sizes'),
    input('Colours (like Red, Blue)', 'colors'), input('Stock', 'stock', { keyboard: 'number', required: true }), c('switch', { label: 'Show in Featured', description: '', on: false, field: 'featured' }),
    c('photo', { text: 'Add photo', height: 160, field: 'image' }), c('photo', { text: 'Second photo', height: 120, field: 'image2' }), c('photo', { text: 'Third photo', height: 120, field: 'image3' }),
    button(label, save(saveApi, after)),
  ];

  const screens = [
    screen('home', 'Home', [bar(name, { subtitle: 'Fresh picks for you, delivered', search: true, cart: true }), ...home]),
    screen('categories', 'Categories', [bar('Categories', { cart: true }), shop('shopproducts', { source: 'products', title: '', chips: true, filters: true })]),
    screen('search', 'Search', [bar('Search'), shop('shopproducts', { source: 'products', title: '', search: true, filters: true })]),
    screen('product', 'Product', [bar('Product', { cart: true }), shop('shopdetail')]),
    screen('cart', 'Cart', [bar('My cart'), shop('shopcart')]),
    screen('wishlist', 'Wishlist', [bar('Wishlist'), shop('shopproducts', { source: 'wishlist', title: '' })]),
    screen('orders', 'My orders', [bar('My orders'), shop('shoporders')]),
    screen('order', 'Order', [bar('Order details'), shop('shoporder')]),
    screen('addresses', 'Addresses', [
      bar('Addresses'), input('Name', 'name', { required: true }), input('Phone', 'phone', { keyboard: 'phone', required: true }), input('House and street', 'street', { required: true }),
      input('City', 'city', { required: true }), input('State', 'state'), input('Pincode', 'pincode', { keyboard: 'number', required: true }), button('Save address', save('address_add')),
      list('address_mine', { title: 'Saved addresses', titleField: 'name', subtitleField: 'street', badgeField: 'pincode', canDelete: true, deleteApi: 'address_remove', emptyText: 'No address yet' }),
    ]),
    screen('notifications', 'Notifications', [bar('Notifications'), shop('shopnotices')]),
    screen('account', 'Account', [bar('My account'), shop('shopaccount')]),
    screen('recent', 'Recently viewed', [bar('Recently viewed'), shop('shopproducts', { source: 'recent', title: '' })]),
    screen('compare', 'Compare', [bar('Compare'), shop('shopcompare')]),
    screen('subscriptions', 'Reminders', [bar('Reorder reminders'), shop('shopsubscriptions')]),
    screen('privacy', 'Privacy and terms', [
      bar('Privacy and terms'), text('Privacy', 'title'),
      text(`${name} keeps your name, phone, address and orders only to deliver what you buy and to help you. We do not sell your details. You can delete your account from My account at any time.`),
      text('Terms', 'title'),
      text('Prices and stock can change until you order. Payment is Cash on Delivery. You can cancel before the order is packed, and ask for a return or replacement after delivery.'),
      text('Shop owner: change this text to your own terms in the editor.', 'caption'),
    ]),
    screen('forgot', 'Forgot password', [
      bar('Reset password'), text('Write your email and tap Send code. Then write the code and a new password.', 'caption'),
      input('Email', 'email', { keyboard: 'email', required: true }), button('Send code', { type: 'forgot' }, 'outlined'),
      input('Code from the email', 'code'), input('New password', 'password', { keyboard: 'password' }), button('Change password', { type: 'reset' }),
    ]),
    screen('help', 'Help', [bar('Help and support'), shop('shopsupport'), text('Privacy: your details are used only to deliver your orders. Edit this screen to add your terms.', 'caption')]),
    screen('login', 'Login', [
      bar(premium ? name : 'Log in', { subtitle: 'Welcome back' }), ...welcome(0),
      text(premium ? 'Log in to your account' : name, 'title'), text('Log in to shop, track orders and save your wishlist.', 'caption'),
      input('Email', 'email', { keyboard: 'email', required: true }), input('Password', 'password', { keyboard: 'password', required: true }),
      button('Log in', { type: 'login' }), button('Forgot password?', go('forgot'), 'text'), button('Create a new account', go('signup'), premium ? 'outlined' : 'text'),
    ]),
    screen('signup', 'Sign up', [
      bar(premium ? name : 'Create account', { subtitle: 'It takes less than a minute' }), ...welcome(1),
      ...(premium ? [text('Create your account', 'title'), text('Save your addresses, orders and wishlist in one place.', 'caption')] : []),
      input('Name', 'name'), input('Email', 'email', { keyboard: 'email', required: true }), input('Password', 'password', { keyboard: 'password', required: true }),
      button('Sign up', { type: 'signup' }), button('I already have an account', go('login'), premium ? 'outlined' : 'text'),
    ]),
    screen('admin', 'Shop admin', [
      bar('Shop admin'), shop('shopreport'), button('Orders, returns and refunds', go('admin-orders')), button('Add a product', go('admin-add')), button('Products and stock', go('admin-products'), 'outlined'),
      button('Categories', go('admin-categories'), 'outlined'), button('Banners', go('admin-banners'), 'outlined'), button('Coupons', go('admin-coupons'), 'outlined'),
      button('Support and notifications', go('admin-support'), 'outlined'), button('Delivery areas', go('admin-areas'), 'outlined'), button('Gift cards', go('admin-gifts'), 'outlined'),
      button('Reviews', go('admin-reviews'), 'outlined'), button('Reorder reminders', go('admin-reminders'), 'outlined'),
    ], 'admin'),
    screen('admin-areas', 'Delivery areas', [
      bar('Delivery areas'), text('With no area here, you deliver everywhere. Add the first digits of a pincode (like 11 or 110001) to deliver only there.', 'caption'),
      input('Pincode starts with', 'prefix', { keyboard: 'number', required: true }), input('Days to deliver', 'days', { keyboard: 'number' }), input('Delivery charge (blank = 40)', 'charge', { keyboard: 'number' }),
      button('Add area', save('area_add')),
      list('area_list', { titleField: 'prefix', subtitleField: 'days', subtitlePrefix: 'Days: ', canDelete: true, deleteApi: 'area_remove', emptyText: 'Delivering everywhere' }),
    ], 'admin'),
    screen('admin-gifts', 'Gift cards', [
      bar('Gift cards'), text('Sell a card in your shop or give it as a prize: the customer types the code in the cart.', 'caption'),
      input('Code (like GIFT500AB)', 'code', { required: true }), input('Amount in rupees', 'amount', { keyboard: 'number', required: true }),
      c('switch', { label: 'Active', description: '', on: true, field: 'active' }), button('Create gift card', save('gift_add')),
      list('gift_list', { titleField: 'code', subtitleField: 'amount', subtitlePrefix: 'Left: ₹', canDelete: true, deleteApi: 'gift_remove' }),
    ], 'admin'),
    screen('admin-reviews', 'Reviews', [bar('Reviews'), shop('shopreviews')], 'admin'),
    screen('admin-reminders', 'Customer reminders', [bar('Reorder reminders'), shop('shopsubscriptions', { admin: true })], 'admin'),
    screen('admin-add', 'Add product', [bar('Add product'), text('Every product needs a category. Add your categories first.', 'caption'), ...productFields('product_add', 'Save product', 'admin-products')], 'admin'),
    screen('admin-products', 'Manage products', [bar('Products'), list('products', { titleField: 'name', subtitleField: 'stock', subtitlePrefix: 'Stock: ', imageField: 'image', badgeField: 'price', badgePrefix: '₹', searchBox: true, editScreen: 'admin-edit', canDelete: true, deleteApi: 'product_remove', limit: 100 })], 'admin'),
    screen('admin-edit', 'Edit product', [bar('Edit product'), ...productFields('product_edit', 'Update product', 'admin-products')], 'admin'),
    screen('admin-categories', 'Categories admin', [
      bar('Categories'), input('Category name', 'name', { required: true }), c('photo', { text: 'Add photo', height: 120, field: 'image' }), button('Add category', save('category_add')),
      list('category_list', { imageField: 'image', canDelete: true, deleteApi: 'category_remove' }),
    ], 'admin'),
    screen('admin-banners', 'Banners admin', [
      bar('Banners'), input('Banner title', 'title', { required: true }), c('photo', { text: 'Add banner photo', height: 160, field: 'image' }), button('Add banner', save('banner_add')),
      list('banner_list', { titleField: 'title', imageField: 'image', canDelete: true, deleteApi: 'banner_remove' }),
    ], 'admin'),
    screen('admin-coupons', 'Coupons admin', [
      bar('Coupons'), input('Code (capital letters, like DIWALI20)', 'code', { required: true }), input('Percent off', 'percent', { keyboard: 'number', required: true }),
      input('Most off in rupees', 'max_off', { keyboard: 'number' }), input('Smallest order in rupees', 'min_total', { keyboard: 'number' }),
      c('switch', { label: 'Active', description: '', on: true, field: 'active' }), button('Add coupon', save('coupon_add')),
      list('coupon_list', { titleField: 'code', subtitleField: 'percent', subtitlePrefix: 'Percent off: ', canDelete: true, deleteApi: 'coupon_remove' }),
    ], 'admin'),
    screen('admin-support', 'Support admin', [bar('Support and notifications'), shop('shopsupport', { admin: true })], 'admin'),
    screen('admin-orders', 'All orders', [bar('All orders'), shop('shoporders', { admin: true })], 'admin'),
    screen('admin-order', 'Order admin', [bar('Order'), shop('shoporder', { admin: true })], 'admin'),
  ];
  // The shop screens are drawn for a light page, so no dark mode button.
  const light = { mode: 'light', allowToggle: false, surface: '#FFFFFF', cardBg: '#FFFFFF', textColor: '#0F172A', radius: 16, font: 'sans' };
  return { theme: { primary: theme }, design: light, screens, backend: { requireLogin: true, loginScreen: 'login', signupScreen: 'signup', homeScreen: 'home' } };
}

/** The navbar tabs of a shop: [screen id, icon]. */
export const SHOP_TABS = [['home', 'home'], ['categories', 'dashboard'], ['search', 'search'], ['cart', 'cart'], ['account', 'person']];

/** True for an app made by buildShopApp: it wants the shop backend. */
export const isShopApp = (schema) => (schema?.screens || []).some((s) => s.components?.some((c) => c.type === 'shopcart'));

/** The kind of shop an app was made for (it picks the sample products). */
export const shopKind = (schema) => (schema?.screens || []).flatMap((s) => s.components || []).find((c) => c.type === 'shopcart')?.props?.kind || 'general';
