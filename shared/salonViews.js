// The list screens of the salon app: what each shows, asks and does. Read by web/src/SalonLeaves.jsx and,
// through template/lib/salon_views.dart (node scripts/salon-dart.mjs), by the phone app.
// Roles: admin (salon owner), stylist, user (customer).
const ALL = ['user', 'stylist', 'admin'];
const STAFF = ['stylist', 'admin'];
const ADMIN = ['admin'];
const f = (k, label, type = 'text', more = {}) => ({ k, label, type, ...more });
const remove = (api, roles = ADMIN) => ({ label: 'Delete', roles, del: api });
const edit = (api, fields, roles = ADMIN) => ({ label: 'Edit', roles, api, put: true, fill: true, ask: fields });

const stylistFields = [f('name', 'Name'), f('title', 'Speciality'), f('email', 'Login email, in small letters'), f('rating', 'Rating'), f('status', 'Status', 'choice', { options: ['Available', 'On leave'] })];
const productFields = [f('title', 'Product'), f('stock', 'In stock', 'number'), f('low', 'Warn me below', 'number'), f('price', 'Cost price', 'number')];
const offerFields = [f('title', 'Title'), f('code', 'Code, in capital letters'), f('percent', 'Discount %', 'number'), f('till', 'Valid till', 'date')];
const planFields = [f('title', 'Plan name'), f('price', 'Price', 'number'), f('period', 'For how long'), f('details', 'What is inside', 'long')];
const infoFields = [f('title', 'Salon name'), f('address', 'Address', 'long'), f('phone', 'Phone'), f('timing', 'Open timings'), f('url', 'Google Maps link')];

export const SALON_VIEWS = {
  bookings: {
    title: 'Bookings', icon: '📅', roles: ALL, api: 'book_list', head: '{title} · ₹{total}', sub: '{name} {phone}\n{day} · {slot} · {who}\nToken {token} · {pay}', badge: 'status', empty: 'No bookings yet', chips: { field: 'status', values: ['Waiting', 'In chair', 'Done', 'Cancelled'] },
    actions: [
      { label: 'Start', roles: STAFF, api: 'book_status', only: { status: 'Waiting' }, send: { id: '{id}', status: 'In chair' } },
      { label: 'Done and bill', roles: STAFF, api: 'book_status', only: { status: 'In chair' }, send: { id: '{id}', status: 'Done' }, ask: [f('pay', 'Paid by', 'choice', { options: ['Cash', 'UPI at counter', 'Card at counter'] })] },
      { label: 'No show', roles: STAFF, api: 'book_status', only: { status: 'Waiting' }, send: { id: '{id}', status: 'Cancelled' } },
      { label: 'Cancel', roles: ['user'], api: 'book_cancel', only: { status: 'Waiting' }, send: { id: '{id}' } },
      { label: 'Rate visit', roles: ['user'], api: 'review_add', only: { status: 'Done' }, send: { booking: '{id}' }, ask: [f('stars', 'Stars', 'choice', { options: ['5', '4', '3', '2', '1'] }), f('text', 'Your words', 'long')] },
    ],
  },
  offers: {
    title: 'Offers', icon: '🎁', roles: ALL, api: 'offer_list', head: '{title}', sub: 'Use code {code} · till {till}', badge: '{percent}% off', empty: 'No offers now',
    form: { roles: ADMIN, api: 'offer_add', fields: offerFields }, actions: [edit('offer_edit', offerFields), remove('offer_remove')],
  },
  plans: {
    title: 'Memberships', icon: '👑', roles: ALL, api: 'plan_list', head: '{title} · ₹{price}', sub: '{period}\n{details}', empty: 'No memberships yet',
    form: { roles: ADMIN, api: 'plan_add', fields: planFields },
    actions: [{ label: 'I want this', roles: ['user'], api: 'request_add', send: { title: 'Membership: {title}' } }, edit('plan_edit', planFields), remove('plan_remove')],
  },
  requests: {
    title: 'Client requests', icon: '📨', roles: ADMIN, api: 'request_list', head: '{title}', sub: '{name} {phone}', badge: 'status', empty: 'No requests',
    actions: [{ label: 'Mark done', roles: ADMIN, api: 'request_edit', put: true, send: { status: 'Done' }, unless: { status: 'Done' } }],
  },
  reviews: {
    title: 'Reviews', icon: '⭐', roles: ALL, api: 'review_list', head: '{name} · {stars}★', sub: '{title} with {who}\n{text}', empty: 'No reviews yet',
    actions: [remove('review_remove')],
  },
  stylists: {
    title: 'Staff', icon: '👥', roles: ADMIN, api: 'stylist_list', head: '{name}', sub: '{title} · {rating}★\n{email}', badge: 'status', empty: 'Add your stylists',
    form: { roles: ADMIN, api: 'stylist_add', fields: stylistFields }, actions: [edit('stylist_edit', stylistFields), remove('stylist_remove')],
  },
  clients: {
    title: 'Clients', icon: '📇', roles: STAFF, api: 'member_list', head: '{name}', sub: '{email} {phone}\n{birthday}\n{notes}', badge: 'role', empty: 'Clients show here after they sign up',
    actions: [{ label: 'Notes', roles: STAFF, api: 'member_edit', put: true, fill: true, ask: [f('notes', 'Hair type, likes, allergies', 'long')] }],
  },
  stock: {
    title: 'Products & stock', icon: '🧴', roles: STAFF, api: 'product_list', head: '{title}', sub: '{stock} in stock · warn below {low}', empty: 'No products yet', low: true,
    form: { roles: ADMIN, api: 'product_add', fields: productFields }, actions: [edit('product_edit', productFields), remove('product_remove')],
  },
  expenses: {
    title: 'Expenses', icon: '📒', roles: ADMIN, api: 'expense_list', head: '{title} · ₹{amount}', sub: '{day}', empty: 'No expenses added',
    form: { roles: ADMIN, api: 'expense_add', fields: [f('title', 'What for'), f('amount', 'Amount', 'number'), f('day', 'Date', 'date')] }, actions: [remove('expense_remove')],
  },
  leaves: {
    title: 'Leave requests', icon: '🌴', roles: STAFF, api: 'leave_list', head: '{from} to {to}', sub: '{name}\n{reason}', badge: 'status', empty: 'No leave requests',
    form: { roles: ['stylist'], api: 'leave_add', fields: [f('from', 'From', 'date'), f('to', 'To', 'date'), f('reason', 'Reason', 'long')] },
    actions: [
      { label: 'Approve', roles: ADMIN, api: 'leave_edit', put: true, only: { status: 'Waiting' }, send: { status: 'Approved' } },
      { label: 'Reject', roles: ADMIN, api: 'leave_edit', put: true, only: { status: 'Waiting' }, send: { status: 'Rejected' } },
    ],
  },
  salon: {
    title: 'Our salon', icon: '🏪', roles: ALL, api: 'info_list', head: '{title}', sub: '{address}\n{timing}\n{phone}', empty: 'The owner adds the address and timings here',
    form: { roles: ADMIN, api: 'info_add', fields: infoFields, single: true },
    actions: [{ label: 'Directions', roles: ALL, open: 'url' }, edit('info_edit', infoFields), remove('info_remove')],
  },
  menu: {
    title: 'Service menu', icon: '🧾', roles: ADMIN, api: 'service_list', head: '{name} · ₹{price}', sub: '{category} · {minutes} minutes\n{details}', empty: 'Add your services',
    form: { roles: ADMIN, api: 'service_add', fields: [f('name', 'Service'), f('category', 'Category'), f('minutes', 'Minutes', 'number'), f('price', 'Price', 'number'), f('icon', 'Emoji'), f('details', 'About', 'long')] },
    actions: [edit('service_edit', [f('name', 'Service'), f('category', 'Category'), f('minutes', 'Minutes', 'number'), f('price', 'Price', 'number'), f('icon', 'Emoji')]), remove('service_remove')],
  },
  lookbook: {
    title: 'Lookbook', icon: '💇', roles: ALL, api: 'look_list', head: '{title}', sub: '{category}', empty: 'No looks added yet',
    form: { roles: ADMIN, api: 'look_add', fields: [f('title', 'Style name'), f('category', 'Category'), f('icon', 'Emoji'), f('url', 'Photo link (optional)')] },
    actions: [{ label: 'View photo', roles: ALL, open: 'url' }, remove('look_remove')],
  },
};

/** The tiles on the home screen, per role. A tile that is not a list is a screen of its own. */
export const SALON_TILES = {
  user: ['services', 'team', 'queue', 'bookings', 'offers', 'rewards', 'plans', 'lookbook', 'reviews', 'salon'],
  stylist: ['bookings', 'queue', 'walkin', 'clients', 'stock', 'leaves', 'reviews', 'services'],
  admin: ['bookings', 'walkin', 'queue', 'reports', 'menu', 'stylists', 'clients', 'stock', 'expenses', 'offers', 'plans', 'requests', 'leaves', 'lookbook', 'reviews', 'salon'],
};
export const SALON_SCREENS = {
  services: { title: 'Services', icon: '✂️' }, team: { title: 'Stylists', icon: '💁' }, queue: { title: 'Live queue', icon: '⏳' },
  rewards: { title: 'Rewards', icon: '🏆' }, walkin: { title: 'Walk-in', icon: '🚶' }, reports: { title: 'Reports', icon: '📊' },
};
