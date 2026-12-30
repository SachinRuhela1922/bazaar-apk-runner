// The list screens of the restaurant app. Read by web/src/RestoLeaves.jsx and, through
// template/lib/resto_views.dart (node scripts/resto-dart.mjs), by the phone app.
// Roles: admin (owner), waiter, kitchen, user (guest).
const ALL = ['user', 'waiter', 'kitchen', 'admin'];
const ADMIN = ['admin'];
const DESK = ['waiter', 'admin'];
const f = (k, label, type = 'text', more = {}) => ({ k, label, type, ...more });
const remove = (api) => ({ label: 'Delete', roles: ADMIN, del: api });
const edit = (api, fields) => ({ label: 'Edit', roles: ADMIN, api, put: true, fill: true, ask: fields });
const crud = (table, fields) => ({ form: { roles: ADMIN, api: `${table}_add`, fields }, actions: [edit(`${table}_edit`, fields), remove(`${table}_remove`)] });
const status = (label, value, only, roles) => ({ label, roles, api: 'booking_status', only: { status: only }, send: { id: '{id}', status: value } });

const dishFields = [f('title', 'Dish name'), f('price', 'Price', 'number'), f('category', 'Category, like Starters'), f('about', 'Short description'), f('veg', 'Type', 'choice', { options: ['Veg', 'Non-veg'] }), f('tag', 'Label, like Bestseller'), f('photo', 'Photo link (optional)')];
const seatFields = [f('title', 'Table number'), f('seats', 'Seats', 'number')];
const offerFields = [f('title', 'Offer'), f('code', 'Code'), f('about', 'Details')];
const stockFields = [f('title', 'Item'), f('qty', 'In stock', 'number'), f('low', 'Warn me below', 'number')];
const expenseFields = [f('title', 'Spent on'), f('amount', 'Amount', 'number'), f('day', 'Date', 'date')];
const infoFields = [f('title', 'Restaurant name'), f('address', 'Address', 'long'), f('phone', 'Phone'), f('timing', 'Open timings'), f('url', 'Google Maps link'), f('tax', 'GST percent', 'number')];

export const RESTO_VIEWS = {
  bookings: {
    title: 'Bookings', icon: 'cal', roles: ALL, api: 'booking_list', head: '{day} · {time}', sub: '{name} · {guests} people · {area}\n{phone}\n{note}', badge: 'status', empty: 'No bookings yet', chips: { field: 'status', values: ['Requested', 'Confirmed', 'Seated', 'Cancelled'] },
    actions: [status('Confirm', 'Confirmed', 'Requested', DESK), status('Seat guests', 'Seated', 'Confirmed', DESK), status('Cancel', 'Cancelled', 'Requested', ALL), status('Cancel', 'Cancelled', 'Confirmed', ALL)],
  },
  orders: { title: 'Orders', icon: 'bill', roles: ALL, api: 'order_list', head: '{seat} · ₹{total}', sub: '{guestname}\n{day} · {pay}', badge: 'status', empty: 'No orders yet', chips: { field: 'status', values: ['Open', 'Billed', 'Paid'] } },
  menuedit: { title: 'Menu editor', icon: 'food', roles: ADMIN, api: 'dish_list', head: '{title} · ₹{price}', sub: '{category} · {veg}\n{about}', badge: 'status', empty: 'Add your dishes', find: true, ...crud('dish', dishFields) },
  tables: { title: 'Tables', icon: 'home', roles: ADMIN, api: 'seat_list', head: '{title}', sub: '{seats} seats', empty: 'Add your tables', ...crud('seat', seatFields) },
  offers: { title: 'Offers', icon: 'gift', roles: ALL, api: 'offer_list', head: '{title}', sub: '{about}\n{code}', empty: 'No offers right now', ...crud('offer', offerFields) },
  stock: { title: 'Stock', icon: 'box', roles: ADMIN, api: 'stock_list', head: '{title}', sub: '{qty} left · warn below {low}', empty: 'No items added', low: true, ...crud('stock', stockFields) },
  expenses: { title: 'Expenses', icon: 'bill', roles: ADMIN, api: 'expense_list', head: '{title} · ₹{amount}', sub: '{day}', empty: 'No expenses noted', ...crud('expense', expenseFields) },
  reviews: {
    title: 'Reviews', icon: 'star', roles: ALL, api: 'review_list', head: '{name} · {stars}★', sub: '{text}', empty: 'No reviews yet',
    form: { roles: ['user'], api: 'review_add', fields: [f('stars', 'Stars', 'choice', { options: ['5', '4', '3', '2', '1'] }), f('text', 'Your words', 'long')] },
    actions: [remove('review_remove')],
  },
  staff: { title: 'People', icon: 'team', roles: ADMIN, api: 'member_list', head: '{name}', sub: '{email}\n{phone}', badge: 'role', empty: 'People show here after they sign up', person: true, find: true, userBadge: 'guest' },
  about: {
    title: 'Contact', icon: 'phone', roles: ALL, api: 'info_list', head: '{title}', sub: '{address}\n{timing}\n{phone}', empty: 'The owner adds the address and timings here',
    form: { roles: ADMIN, api: 'info_add', fields: infoFields, single: true },
    actions: [{ label: 'Directions', roles: ALL, open: 'url' }, edit('info_edit', infoFields), remove('info_remove')],
  },
};

export const RESTO_SCREENS = {
  menu: { title: 'Menu', icon: 'food' }, dish: { title: 'Dish', icon: 'food' }, cart: { title: 'Cart', icon: 'box' }, track: { title: 'My order', icon: 'clock' },
  reserve: { title: 'Book table', icon: 'cal' }, floor: { title: 'Floor', icon: 'home' }, table: { title: 'Table', icon: 'bill' }, kitchen: { title: 'Kitchen', icon: 'flame' },
  soldout: { title: 'Sold out', icon: 'box' }, reports: { title: 'Reports', icon: 'chart' },
};

/** The tiles on the home screen, per role. */
export const RESTO_TILES = {
  user: ['menu', 'reserve', 'track', 'bookings', 'offers', 'orders', 'reviews', 'about'],
  waiter: ['floor', 'bookings', 'orders', 'menu'],
  kitchen: ['kitchen', 'soldout', 'menu', 'about'],
  admin: ['floor', 'kitchen', 'orders', 'menuedit', 'bookings', 'reports', 'tables', 'offers', 'stock', 'expenses', 'staff', 'about'],
};
