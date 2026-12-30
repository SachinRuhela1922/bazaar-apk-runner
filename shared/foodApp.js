// Builds a complete food delivery app (screens) for the fixed backend in foodBackend.js.
// A prompt picks the colour and design. Screens differ in layout; the API names never do.
import { defaultProps } from './components.js';
import { KINDS, kindLook } from './kinds.js';
import { foodSample } from './foodSample.js';

/** The ready designs: each lays the same app out differently. */
export const FOOD_LOOKS = [
  { id: 'spice', label: 'Spice', hint: 'Big restaurant photos, offers on top', color: '#E23744' },
  { id: 'quick', label: 'Quick', hint: 'Compact lists, fast to order', color: '#F97316' },
  { id: 'bistro', label: 'Bistro', hint: 'Full photo cards, dishes first', color: '#14532D' },
  { id: 'pop', label: 'Pop', hint: 'Bright tiles, two per row', color: '#7C3AED' },
];
const COLOURS = { red: '#DC2626', green: '#15803D', blue: '#1D4ED8', purple: '#7C3AED', pink: '#BE185D', orange: '#EA580C', black: '#111827', teal: '#0F766E', brown: '#92400E' };
const HERO = 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=75';

/** True when someone asks for an app that takes food orders. A recipe or diet app is not one. */
export function isFoodPrompt(prompt) {
  const s = String(prompt || '').toLowerCase();
  if (/\b(recipe|diet|calorie|nutrition|cooking class|billing|pos|inventory|attendance)\b/.test(s)) return false;
  return /\b(food|meal|tiffin|restaurant|pizza|biryani|khana|cafe|dhaba)s?\b.{0,30}\b(deliver(y|ing)?|order(ing)?|mang(wana|ane|wane))\b/.test(s)
    || /\b(deliver(y|ing)?|order(ing)?)\b.{0,20}\b(food|meals?|tiffin|khana)\b/.test(s)
    || /\b(zomato|swiggy|uber ?eats|foodpanda)\b/.test(s)
    // a food brand by name: "pizza app", "tiffin service app" (a shop of it is an online shop)
    || (/\b(pizza|pizzeria|tiffin|dabba|biryani|biriyani|cake|bakery)\b.{0,20}\b(app|application)\b/.test(s) && !/\b(shop|store|dukaan|dukan)\b/.test(s))
    || /(फूड डिलीवरी|खाना (डिलीवरी|ऑर्डर)|توصيل (الطعام|طعام))/.test(s);
}

const wantedLook = (s) => (/\b(tiffin|quick|fast|canteen|hostel)\b/.test(s) ? 'quick'
  : /\b(fine dining|bistro|cafe|premium|bakery|single restaurant|my restaurant|meri restaurant)\b/.test(s) ? 'bistro'
    : /\b(pop|fun|colou?rful|college|youth|snack|dessert|ice ?cream)\b/.test(s) ? 'pop' : 'spice');

export function readFoodPrompt(prompt) {
  const s = String(prompt || '').slice(0, 1000);
  const low = s.toLowerCase();
  const colour = Object.keys(COLOURS).find((c) => new RegExp(`\\b${c}\\b`).test(low));
  const named = /(?:called|named|naam|باسم)\s+["']?([\p{L}\p{N} &'.-]{2,30}?)["']?(?:[,.!،]|$|\s+(?:with|in|for|and|color|colour|colou?r|rang|theme|design|me|mein|ka)\b)/iu.exec(s);
  // A brand only when the words name exactly one: "pizza and biryani delivery" is a marketplace.
  const brands = KINDS.food.filter((k) => new RegExp(`\\b(${k.words})\\b`).test(low));
  const brand = brands.length === 1 ? brands[0] : null;
  const look = FOOD_LOOKS.find((l) => new RegExp(`\\b${l.id} design\\b`).test(low))?.id || brand?.base || wantedLook(low);
  return { name: named?.[1].trim() || '', color: COLOURS[colour] || brand?.color || FOOD_LOOKS.find((l) => l.id === look).color, look, ...(brand && { kind: brand.id }) };
}

export function buildFoodApp({ name = 'My Food', color, look: design = 'spice', kind = '' } = {}) {
  const brand = kindLook('food', kind);
  const look = FOOD_LOOKS.some((l) => l.id === design) ? design : 'spice';
  const theme = color || brand?.color || FOOD_LOOKS.find((l) => l.id === look).color;
  let n = 0;
  const c = (type, props = {}) => ({ id: `fd-${type}-${(n += 1)}`, type, props: { ...defaultProps(type), ...(type.startsWith('fd') ? { look, ...(brand && { kind }) } : {}), ...props } });
  const bar = (title, more = {}) => c('appbar', { text: title, style: 'premium', ...more });
  const text = (t, style = 'body') => c('text', { text: t, style });
  const go = (screen) => ({ type: 'screen', screen, url: '' });
  const save = (value, screen = null) => ({ type: 'save', value, screen, url: '' });
  const button = (label, action, variant = 'filled') => c('button', { text: label, action, variant });
  const input = (label, field, more = {}) => c('input', { label, placeholder: label, field, ...more });
  const number = (label, field, more = {}) => input(label, field, { keyboard: 'number', ...more });
  const pick = (label, field, from) => c('dropdown', { label, placeholder: `Choose ${label.toLowerCase()}`, options: [], field, optionsFrom: from });
  const toggle = (label, field, on = false) => c('switch', { label, description: '', on, field });
  const photo = (field, label = 'Add photo') => c('photo', { text: label, height: 150, field });
  const list = (collection, more = {}) => c('datalist', {
    collection, title: '', layout: 'list', titleField: 'name', subtitleField: '', imageField: '', badgeField: '',
    editScreen: null, canDelete: false, deleteApi: '', emptyText: 'Nothing here yet', searchBox: false, limit: 100, ...more,
  });
  const screen = (id, title, components, role) => ({ id, name: title, components, ...(role ? { role } : {}) });

  const offers = () => c('fdoffers');
  const cuisines = () => c('fdcuisines');
  const places = (source, title = '', more = {}) => c('fdrestaurants', { source, title, max: 20, ...more });
  const dishes = (source, title = '', more = {}) => c('fddishes', { source, title, max: 20, ...more });
  const cartbar = () => c('fdcartbar');

  const home = {
    spice: [offers(), cuisines(), places('featured', 'Top picks for you', { max: 3 }), dishes('popular', 'Loved dishes', { max: 8 }), places('all', 'All restaurants'), cartbar()],
    quick: [cartbar(), cuisines(), places('fast', 'Fastest near you', { max: 4 }), offers(), dishes('popular', 'Order again favourites', { max: 6 }), places('all', 'All restaurants')],
    bistro: [offers(), dishes('popular', "Chef's favourites", { max: 4 }), cuisines(), places('all', 'Our kitchens'), cartbar()],
    pop: [cuisines(), offers(), dishes('popular', 'Trending now', { max: 6 }), places('all', 'Pick a place'), cartbar()],
  }[look];

  // One brand's home: its own header, menu sections, best sellers and kitchen.
  if (brand) home.splice(0, home.length, c('fdoffers', { header: true }), cuisines(), dishes('popular', 'Best sellers', { max: 8 }), places('all', 'Our kitchen'), cartbar());

  const restaurantFields = (api, label) => [
    input('Restaurant name', 'name', { required: true }), photo('image', 'Cover photo'), input('Cuisines (like Pizza, Chinese)', 'cuisines'), input('Address', 'address'),
    input('Offer line (like 20% off)', 'offer'), number('Delivery time in minutes', 'time_min'), number('Cost for two', 'cost_for_two'),
    number('Smallest order', 'min_order'), number('Delivery fee', 'delivery_fee'),
    toggle('Pure veg', 'veg_only'), toggle('Show in top picks', 'featured'), toggle('Closed now', 'closed'),
    button(label, save(api, 'admin-restaurants')),
  ];
  const dishFields = (api, label) => [
    input('Dish name', 'name', { required: true }), pick('Restaurant', 'restaurant', 'restaurant_list'), pick('Category', 'category', 'cat_list'),
    input('Menu section (like Starters)', 'section'), number('Price', 'price', { required: true }), number('Price before discount', 'mrp'),
    input('Description', 'description', { keyboard: 'multiline' }), photo('image'),
    number('Large portion price (empty = one size)', 'large_price'), input('Extra 1 (like Extra cheese)', 'extra1'), number('Extra 1 price', 'extra1_price'),
    input('Extra 2', 'extra2'), number('Extra 2 price', 'extra2_price'),
    toggle('Veg', 'veg', true), toggle('Bestseller', 'bestseller'), toggle('Sold out today', 'sold_out'),
    button(label, save(api, 'admin-dishes')),
  ];
  const legal = (id, title, body) => screen(id, title, [bar(title), text(title, 'title'), text(body), text('Restaurant owner: change this text to your own terms in the editor.', 'caption')]);

  const screens = [
    screen('home', 'Home', [bar(name, { subtitle: look === 'bistro' ? 'Cooked fresh, brought to you' : 'What would you like to eat?', search: true, cart: true }), ...home]),
    screen('search', 'Search', [bar('Search', { cart: true }), dishes('search', ''), places('all', 'Restaurants', { search: true })]),
    screen('cuisine', 'Cuisine', [bar('Dishes', { cart: true }), dishes('cuisine', '', { max: 100 }), cartbar()]),
    screen('restaurants', 'Restaurants', [bar('Restaurants', { cart: true }), places('all', '', { search: true, max: 100 })]),
    screen('veg', 'Pure veg', [bar('Pure veg places'), places('veg', '', { max: 100 }), dishes('veg', 'Veg dishes', { max: 40 })]),
    screen('fast', 'Fast delivery', [bar('Fast delivery'), places('fast', '', { max: 100 })]),
    screen('offers', 'Offers', [bar('Offers and coupons'), offers(), c('fdcoupons'), places('offers', 'Restaurants with offers')]),
    screen('restaurant', 'Restaurant', [bar('Menu', { cart: true }), c('fdmenu')]),
    screen('dish', 'Dish', [bar('Dish', { cart: true }), c('fddish')]),
    screen('cart', 'Cart', [bar('Your cart'), c('fdcart')]),
    screen('favorites', 'Favourites', [bar('Favourites'), places('favorites', '', { max: 100 })]),
    screen('orders', 'My orders', [bar('My orders'), c('fdorders')]),
    screen('order', 'Track order', [bar('Track order'), c('fdorder')]),
    screen('addresses', 'Addresses', [
      bar('Delivery addresses'), input('Name', 'name', { required: true }), input('Phone', 'phone', { keyboard: 'phone', required: true }), input('House and street', 'street', { required: true }),
      input('Landmark', 'landmark'), input('City', 'city', { required: true }), number('Pincode', 'pincode', { required: true }), button('Save address', save('address_add')),
      list('address_mine', { title: 'Saved addresses', subtitleField: 'street', badgeField: 'pincode', canDelete: true, deleteApi: 'address_remove', emptyText: 'No address yet' }),
    ]),
    screen('account', 'Account', [bar('My account'), c('fdaccount')]),
    screen('notifications', 'Notifications', [bar('Notifications'), c('fdnotices')]),
    screen('help', 'Help', [bar('Help and support'), c('fdsupport')]),
    screen('about', 'About', [bar(`About ${name}`), c('image', { src: HERO, height: 180, radius: 20 }), text(name, 'title'), text('We bring hot food from kitchens near you to your door. Order, watch its progress and pay cash when it arrives.')]),
    legal('terms', 'Terms of use', 'Prices and availability can change until you order. Payment is Cash on Delivery. You can cancel before the restaurant accepts your order. Tell the rider your 4 digit code only when you have the food.'),
    legal('refunds', 'Cancellation and refunds', 'You can cancel free of charge before the restaurant accepts the order. If something is missing or wrong, write to us from Help the same day.'),
    legal('privacy', 'Privacy', `${name} keeps your name, phone, address and orders only to deliver your food and to help you. We do not sell your details. You can delete your account from My account at any time.`),
    screen('login', 'Login', [bar(name, { subtitle: 'Welcome back' }), c('image', { src: HERO, height: 190, radius: 20 }), text('Log in and order', 'title'), text('Your favourites, addresses and orders are waiting.', 'caption'),
      input('Email', 'email', { keyboard: 'email', required: true }), input('Password', 'password', { keyboard: 'password', required: true }),
      button('Log in', { type: 'login' }), button('Forgot password?', go('forgot'), 'text'), button('Create a new account', go('signup'), 'outlined')]),
    screen('signup', 'Sign up', [bar(name, { subtitle: 'It takes less than a minute' }), text('Create your account', 'title'), text('Hot food is a few taps away.', 'caption'),
      input('Name', 'name', { required: true }), input('Email', 'email', { keyboard: 'email', required: true }), input('Password', 'password', { keyboard: 'password', required: true }),
      button('Sign up', { type: 'signup' }), button('I already have an account', go('login'), 'outlined')]),
    screen('forgot', 'Forgot password', [bar('Reset password'), text('Write your email and tap Send code. Then write the code and a new password.', 'caption'),
      input('Email', 'email', { keyboard: 'email', required: true }), button('Send code', { type: 'forgot' }, 'outlined'),
      input('Code from the email', 'code'), input('New password', 'password', { keyboard: 'password' }), button('Change password', { type: 'reset' })]),
    screen('rider', 'Deliveries', [bar('Delivery partner'), c('fdrider')], 'rider'),
    screen('admin', 'Admin', [bar('Restaurant admin'), c('fdreport'),
      button('Live orders', go('admin-orders')), button('Add a dish', go('admin-dish-add')), button('Menu and stock', go('admin-dishes'), 'outlined'),
      button('Restaurants', go('admin-restaurants'), 'outlined'), button('Cuisines', go('admin-cuisines'), 'outlined'), button('Banners', go('admin-banners'), 'outlined'),
      button('Coupons', go('admin-coupons'), 'outlined'), button('Delivery areas', go('admin-areas'), 'outlined'), button('Ratings', go('admin-reviews'), 'outlined'),
      button('Support and notifications', go('admin-support'), 'outlined'), button('Contact details', go('admin-contact'), 'outlined')], 'admin'),
    screen('admin-orders', 'Live orders', [bar('Live orders'), c('fdorders', { admin: true })], 'admin'),
    screen('admin-order', 'Order admin', [bar('Order'), c('fdorder', { admin: true })], 'admin'),
    screen('admin-restaurants', 'Restaurants admin', [bar('Restaurants'), button('Add a restaurant', go('admin-restaurant-add')),
      list('restaurant_list', { imageField: 'image', subtitleField: 'cuisines', searchBox: true, editScreen: 'admin-restaurant-edit', canDelete: true, deleteApi: 'restaurant_remove' })], 'admin'),
    screen('admin-restaurant-add', 'Add restaurant', [bar('Add restaurant'), ...restaurantFields('restaurant_add', 'Save restaurant')], 'admin'),
    screen('admin-restaurant-edit', 'Edit restaurant', [bar('Edit restaurant'), ...restaurantFields('restaurant_edit', 'Update restaurant')], 'admin'),
    screen('admin-dishes', 'Menu admin', [bar('Menu'), list('dishes', { imageField: 'image', subtitleField: 'section', badgeField: 'price', badgePrefix: '₹', searchBox: true, editScreen: 'admin-dish-edit', canDelete: true, deleteApi: 'dish_remove' })], 'admin'),
    screen('admin-dish-add', 'Add dish', [bar('Add dish'), text('Add the restaurant and the cuisine first.', 'caption'), ...dishFields('dish_add', 'Save dish')], 'admin'),
    screen('admin-dish-edit', 'Edit dish', [bar('Edit dish'), ...dishFields('dish_edit', 'Update dish')], 'admin'),
    screen('admin-cuisines', 'Cuisines admin', [bar('Cuisines'), input('Cuisine name', 'name', { required: true }), photo('image'), button('Add cuisine', save('cat_add')),
      list('cat_list', { imageField: 'image', canDelete: true, deleteApi: 'cat_remove' })], 'admin'),
    screen('admin-banners', 'Banners admin', [bar('Banners'), input('Banner title', 'title', { required: true }), photo('image', 'Add banner photo'), button('Add banner', save('banner_add')),
      list('banner_list', { titleField: 'title', imageField: 'image', canDelete: true, deleteApi: 'banner_remove' })], 'admin'),
    screen('admin-coupons', 'Coupons admin', [bar('Coupons'), input('Code (capital letters, like TASTY20)', 'code', { required: true }), number('Percent off', 'percent', { required: true }),
      number('Most off in rupees', 'max_off'), number('Smallest order in rupees', 'min_total'), toggle('Active', 'active', true), button('Add coupon', save('coupon_add')),
      list('coupon_list', { titleField: 'code', subtitleField: 'percent', subtitlePrefix: 'Percent off: ', canDelete: true, deleteApi: 'coupon_remove' })], 'admin'),
    screen('admin-areas', 'Delivery areas', [bar('Delivery areas'), text('With no area here, you deliver everywhere. Add the first digits of a pincode (like 11 or 110001) to deliver only there.', 'caption'),
      number('Pincode starts with', 'prefix', { required: true }), button('Add area', save('area_add')),
      list('area_list', { titleField: 'prefix', canDelete: true, deleteApi: 'area_remove', emptyText: 'Delivering everywhere' })], 'admin'),
    screen('admin-reviews', 'Ratings', [bar('Ratings'), c('fdreviews')], 'admin'),
    screen('admin-support', 'Support admin', [bar('Support and notifications'), c('fdsupport', { admin: true })], 'admin'),
    screen('admin-contact', 'Contact details', [bar('Contact details'), text('Shown to customers on the Help screen. Save once.', 'caption'),
      input('Phone', 'phone', { keyboard: 'phone' }), input('WhatsApp', 'whatsapp', { keyboard: 'phone' }), input('Email', 'email', { keyboard: 'email' }), input('Address', 'address'), button('Save', save('setting_add', 'admin'))], 'admin'),
  ];
  // The food screens are drawn for a light page, so no dark mode button.
  const light = { mode: 'light', allowToggle: false, surface: '#FFFFFF', cardBg: '#FFFFFF', textColor: '#0F172A', radius: 16, font: 'sans' };
  return { theme: { primary: theme }, design: light, screens, backend: { requireLogin: true, loginScreen: 'login', signupScreen: 'signup', homeScreen: 'home' } };
}

/** The navbar tabs of a design: [screen id, icon]. */
export const foodTabs = (look) => ({
  spice: [['home', 'home'], ['search', 'search'], ['offers', 'sparkles'], ['orders', 'clock'], ['account', 'person']],
  quick: [['home', 'home'], ['search', 'search'], ['cart', 'cart'], ['orders', 'clock'], ['account', 'person']],
  bistro: [['home', 'home'], ['search', 'search'], ['favorites', 'heart'], ['cart', 'cart'], ['account', 'person']],
  pop: [['home', 'home'], ['restaurants', 'dashboard'], ['cart', 'cart'], ['favorites', 'heart'], ['account', 'person']],
}[look] || [['home', 'home'], ['search', 'search'], ['cart', 'cart'], ['account', 'person']]);

/** The design an app was made with. */
export const foodLook = (schema) => (schema?.screens || []).flatMap((s) => s.components || []).find((c) => c.type === 'fdcart')?.props?.look || 'spice';

/** The brand an app was made for, so its backend starts with that menu. '' for a marketplace. */
export const foodKind = (schema) => (schema?.screens || []).flatMap((s) => s.components || []).find((c) => c.type === 'fdcart')?.props?.kind || '';

/** True for an app made by buildFoodApp: it wants the food backend. */
export const isFoodApp = (schema) => (schema?.screens || []).some((s) => s.components?.some((c) => c.type === 'fdcart'));

export { foodSample };
