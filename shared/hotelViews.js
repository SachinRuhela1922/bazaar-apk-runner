// The list screens of the hotel app. Read by web/src/HotelLeaves.jsx and, through
// template/lib/hotel_views.dart (node scripts/hotel-dart.mjs), by the phone app.
// Roles: admin (owner), desk (front desk), housekeeping, user (guest).
const ALL = ['user', 'desk', 'housekeeping', 'admin'];
const ADMIN = ['admin'];
const f = (k, label, type = 'text', more = {}) => ({ k, label, type, ...more });
const remove = (api) => ({ label: 'Delete', roles: ADMIN, del: api });
const edit = (api, fields) => ({ label: 'Edit', roles: ADMIN, api, put: true, fill: true, ask: fields });
const crud = (table, fields) => ({ form: { roles: ADMIN, api: `${table}_add`, fields }, actions: [edit(`${table}_edit`, fields), remove(`${table}_remove`)] });

const kindFields = [f('title', 'Room type name'), f('price', 'Price a night', 'number'), f('guests', 'Guests allowed', 'number'), f('bed', 'Bed'), f('size', 'Size'), f('about', 'Description', 'long'), f('photo', 'Photo link'), f('photo2', 'Second photo link')];
const roomFields = [f('title', 'Room number'), f('kind', 'Room type, exactly as named'), f('floor', 'Floor')];
const dishFields = [f('title', 'Dish name'), f('price', 'Price', 'number'), f('category', 'Category'), f('about', 'Short description'), f('photo', 'Photo link'), f('status', 'Status', 'choice', { options: ['Available', 'Sold out'] })];
const extraFields = [f('title', 'Extra'), f('price', 'Price', 'number'), f('about', 'Details')];
const offerFields = [f('title', 'Offer name'), f('code', 'Code, in capitals'), f('percent', 'Percent off', 'number'), f('nights', 'Least nights', 'number'), f('status', 'Status', 'choice', { options: ['Live', 'Off'] })];
const specialFields = [f('title', 'Occasion'), f('kind', 'Room type, exactly as named'), f('start', 'From date', 'date'), f('finish', 'To date', 'date'), f('price', 'Price a night', 'number')];
const expenseFields = [f('title', 'Spent on'), f('amount', 'Amount', 'number'), f('day', 'Date', 'date')];
const infoFields = [f('title', 'Hotel name'), f('address', 'Address', 'long'), f('phone', 'Front desk phone'), f('timing', 'Check in and check out times'), f('url', 'Google Maps link'), f('wifi', 'Wifi name'), f('wifipass', 'Wifi password'), f('photo', 'Cover photo link'), f('tax', 'GST percent', 'number')];

export const HOTEL_VIEWS = {
  trips: { title: 'Bookings', icon: 'cal', roles: ALL, api: 'booking_list', head: '{name} · {kind}', sub: '{checkin} to {checkout}\n₹{total} · Room {room}', badge: 'status', empty: 'No bookings yet', chips: { field: 'status', values: ['Requested', 'Confirmed', 'Checked in', 'Checked out', 'Cancelled'] }, actions: [{ label: 'Open', roles: ALL, goto: 'manage' }] },
  kinds: { title: 'Room types', icon: 'bed', roles: ADMIN, api: 'kind_list', head: '{title} · ₹{price}', sub: '{bed} · {size} · {guests} guests', empty: 'Add your room types', ...crud('kind', kindFields) },
  numbers: { title: 'Room numbers', icon: 'home', roles: ADMIN, api: 'room_list', head: 'Room {title}', sub: '{kind} · {floor}', badge: 'status', empty: 'Add your rooms', find: true, ...crud('room', roomFields) },
  dishes: { title: 'Food menu', icon: 'food', roles: ADMIN, api: 'dish_list', head: '{title} · ₹{price}', sub: '{category}\n{about}', badge: 'status', empty: 'Add your dishes', ...crud('dish', dishFields) },
  extras: { title: 'Extras', icon: 'gift', roles: ADMIN, api: 'extra_list', head: '{title} · ₹{price}', sub: '{about}', empty: 'Add extras guests can book', ...crud('extra', extraFields) },
  offers: { title: 'Offers', icon: 'star', roles: ALL, api: 'offer_list', head: '{title} · {percent}% off', sub: 'Code {code} · {nights} nights or more', badge: 'status', empty: 'No offers right now', ...crud('offer', offerFields) },
  rates: { title: 'Special prices', icon: 'bill', roles: ADMIN, api: 'special_list', head: '{title} · ₹{price}', sub: '{kind}\n{start} to {finish}', empty: 'No special dates', ...crud('special', specialFields) },
  expenses: { title: 'Expenses', icon: 'file', roles: ADMIN, api: 'expense_list', head: '{title} · ₹{amount}', sub: '{day}', empty: 'No expenses noted', ...crud('expense', expenseFields) },
  reviews: {
    title: 'Reviews', icon: 'chat', roles: ALL, api: 'review_list', head: '{name} · {stars}★', sub: '{text}', empty: 'No reviews yet',
    form: { roles: ['user'], api: 'review_add', fields: [f('stars', 'Stars', 'choice', { options: ['5', '4', '3', '2', '1'] }), f('text', 'Tell others', 'long')] },
    actions: [remove('review_remove')],
  },
  staff: { title: 'People', icon: 'team', roles: ADMIN, api: 'member_list', head: '{name}', sub: '{email}\n{phone}', badge: 'role', empty: 'People show here after they sign up', person: true, find: true, userBadge: 'guest' },
  about: {
    title: 'Hotel info', icon: 'phone', roles: ALL, api: 'info_list', head: '{title}', sub: '{address}\n{phone}\n{timing}\nWifi {wifi} · {wifipass}', empty: 'The owner adds the address and wifi here',
    form: { roles: ADMIN, api: 'info_add', fields: infoFields, single: true },
    actions: [{ label: 'Directions', roles: ALL, open: 'url' }, edit('info_edit', infoFields), remove('info_remove')],
  },
};

export const HOTEL_SCREENS = {
  rooms: { title: 'Rooms', icon: 'bed' }, room: { title: 'Room', icon: 'bed' }, book: { title: 'Reserve', icon: 'check' }, stay: { title: 'My stay', icon: 'key' },
  dining: { title: 'Room service', icon: 'food' }, service: { title: 'Ask for service', icon: 'bell' }, bill: { title: 'My bill', icon: 'bill' },
  manage: { title: 'Booking', icon: 'user' }, walkin: { title: 'Walk in', icon: 'walk' }, board: { title: 'Room map', icon: 'home' },
  requests: { title: 'Requests', icon: 'bell' }, tasks: { title: 'Cleaning', icon: 'check' }, reports: { title: 'Reports', icon: 'chart' },
};

/** The quick links on the home screen, per role. */
export const HOTEL_TILES = {
  user: ['dining', 'service', 'trips', 'about'],
  desk: ['board', 'walkin', 'requests', 'trips'],
  housekeeping: ['tasks', 'board', 'requests', 'about'],
  admin: ['kinds', 'numbers', 'rates', 'offers', 'dishes', 'extras', 'trips', 'board', 'staff', 'expenses', 'reports', 'about'],
};
