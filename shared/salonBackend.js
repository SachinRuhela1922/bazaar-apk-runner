// The fixed backend of the salon / spa booking app. Price, discount, token number and double booking are
// decided here, on the server. A customer sees only their own bookings; the queue shows tokens, never names.

const text = (name, more = {}) => ({ name, type: 'text', ...more });
const long = (name, more = {}) => ({ name, type: 'long', ...more });
const num = (name, more = {}) => ({ name, type: 'number', ...more });
const need = { required: true };

export const SALON_ROLES = ['stylist'];

export const SALON_TABLES = [
  { name: 'member', fields: [text('uid', need), text('name'), text('email'), text('role'), text('phone'), text('birthday'), long('notes')] },
  { name: 'service', fields: [text('name', need), text('category'), num('minutes'), num('price', { required: true, min: 0 }), text('icon'), long('details')] },
  { name: 'stylist', fields: [text('name', need), text('title'), text('email'), text('rating'), long('about'), text('status')] },
  { name: 'booking', fields: [text('customer'), text('name'), text('phone'), text('email'), text('service', need), text('title'), text('stylist'), text('who'), text('day', need), text('slot'), num('price'), num('discount'), num('total'), text('token'), text('status'), text('pay'), text('ticket')] },
  // What everyone may see of a booking: the time and the token, no name or phone.
  { name: 'ticket', fields: [text('day', need), text('slot'), text('stylist'), text('who'), text('token'), text('status')] },
  { name: 'review', fields: [text('booking', need), text('name'), text('who'), text('title'), num('stars', { min: 1, max: 5 }), long('text')] },
  { name: 'offer', fields: [text('title', need), text('code'), num('percent', { min: 0, max: 90 }), text('till')] },
  { name: 'plan', fields: [text('title', need), num('price'), text('period'), long('details')] },
  { name: 'request', fields: [text('customer', need), text('name'), text('phone'), text('title'), text('status')] },
  { name: 'look', fields: [text('title', need), text('category'), text('icon'), text('url')] },
  { name: 'product', fields: [text('title', need), num('stock', { min: 0 }), num('low', { min: 0 }), num('price', { min: 0 })] },
  { name: 'expense', fields: [text('title', need), num('amount', { required: true, min: 1 }), text('day')] },
  { name: 'leave', fields: [text('uid', need), text('name'), text('from', need), text('to'), long('reason'), text('status')] },
  { name: 'info', fields: [text('title', need), long('address'), text('phone'), text('timing'), text('url')] },
];

const api = (name, table, op, access, more = {}) => ({ name, table, op, access, ...more });
const flow = (name, inputs, steps, access = 'user') => ({ name, op: 'flow', access, inputs, steps });
const input = (name, required = false, type = 'text') => ({ name, type, required });
const where = (field, value, cmp = 'eq') => ({ field, cmp, value });
const find = (table, as, conds = [], more = {}) => ({ type: 'find', table, as, where: conds, limit: 200, ...more });
const one = (table, as, conds = [], more = {}) => find(table, as, conds, { first: true, ...more });
const pairs = (values) => Object.entries(values).map(([field, value]) => ({ field, value }));
const create = (table, values, as = '') => ({ type: 'create', table, values: pairs(values), as });
const update = (table, id, values) => ({ type: 'update', table, id, values: pairs(values) });
const set = (name, value) => ({ type: 'set', name, value });
const when = (cond, then, other) => ({ type: 'if', cond, then, ...(other ? { else: other } : {}) });
const fail = (message) => ({ type: 'fail', message: `"${message}"` });
const done = (message, data = {}) => ({ type: 'return', message: `"${message}"`, data: Object.entries(data).map(([key, value]) => ({ key, value })) });

const owner = 'user.role == "admin"';
const staff = 'user.role == "admin" || user.role == "stylist"';
const asMe = [one('member', 'me', [], { mine: true }), when('!me', [fail('Open the home screen once, then try again')])];

const me = flow('me', [], [
  one('member', 'me', [], { mine: true }),
  when('!me', [create('member', { uid: 'user.id', name: 'user.name', email: 'user.email', role: 'user.role' }, 'me')]),
  when('me.role != user.role', [update('member', 'me.id', { role: 'user.role' })]),
  done('ok', { me: 'me' }),
]);
const meSave = flow('me_save', [input('name', true), input('phone'), input('birthday')], [
  ...asMe,
  update('member', 'me.id', { name: 'trim(input.name)', phone: 'input.phone', birthday: 'input.birthday' }),
  done('Profile saved'),
]);

/** The token is the next number of that day; the price and discount come from the salon's own rows. */
const bookSteps = (who) => [
  one('service', 's', [where('id', 'input.service')]),
  when('!s', [fail('This service was removed')]),
  set('staffName', '"Anyone free"'),
  when('input.stylist != ""', [
    one('stylist', 'st', [where('id', 'input.stylist')]),
    when('!st', [fail('This stylist was removed')]),
    set('staffName', 'st.name'),
    one('ticket', 'busy', [where('day', 'input.day'), where('slot', 'input.slot'), where('stylist', 'input.stylist'), where('status', '"Cancelled"', 'ne')]),
    when('busy && input.slot != ""', [fail('That time was just taken. Pick another one')]),
  ]),
  find('ticket', 'sameDay', [where('day', 'input.day')]),
  set('token', '"A-" + (len(sameDay) + 1)'),
  set('off', '0'),
  when('trim(input.code) != ""', [
    one('offer', 'o', [where('code', 'upper(trim(input.code))')]),
    when('!o', [fail('That coupon code does not exist')]),
    when('o.till != "" && o.till < today()', [fail('That coupon has ended')]),
    set('off', 'round(s.price * o.percent / 100)'),
  ]),
  create('ticket', { day: 'input.day', slot: 'input.slot', stylist: 'input.stylist', who: 'staffName', token: 'token', status: '"Waiting"' }, 't'),
  create('booking', { ...who, service: 's.id', title: 's.name', stylist: 'input.stylist', who: 'staffName', day: 'input.day', slot: 'input.slot', price: 's.price', discount: 'off', total: 's.price - off', token: 'token', status: '"Waiting"', ticket: 't.id' }),
  done('Booking confirmed', { token: 'token', total: 's.price - off', off: 'off' }),
];
const book = flow('book', [input('service', true), input('stylist'), input('day', true), input('slot', true), input('code')], [
  ...asMe,
  when('input.day < today()', [fail('Pick a date from today')]),
  ...bookSteps({ customer: 'user.id', name: 'me.name', phone: 'me.phone', email: 'me.email' }),
]);
const walkin = flow('walkin', [input('name', true), input('phone'), input('service', true), input('stylist'), input('day', true), input('slot'), input('code')], bookSteps({ name: 'trim(input.name)', phone: 'input.phone' }), 'role:stylist');

const status = flow('book_status', [input('id', true), input('status', true), input('pay')], [
  when('input.status != "Waiting" && input.status != "In chair" && input.status != "Done" && input.status != "Cancelled"', [fail('Unknown status')]),
  one('booking', 'b', [where('id', 'input.id')]),
  when('!b', [fail('This booking was removed')]),
  update('booking', 'b.id', { status: 'input.status' }),
  when('input.pay != ""', [update('booking', 'b.id', { pay: 'input.pay' })]),
  when('b.ticket != ""', [update('ticket', 'b.ticket', { status: 'input.status' })]),
  done('Saved'),
], 'role:stylist');
const cancel = flow('book_cancel', [input('id', true)], [
  one('booking', 'b', [where('id', 'input.id')]),
  when('!b || b.customer != user.id', [fail('This is not your booking')]),
  when('b.status != "Waiting"', [fail('This visit can no longer be cancelled')]),
  update('booking', 'b.id', { status: '"Cancelled"' }),
  when('b.ticket != ""', [update('ticket', 'b.ticket', { status: '"Cancelled"' })]),
  done('Booking cancelled'),
]);

/** Owner: all bookings. Stylist: their own chair and the walk-ins. Customer: their own. */
const bookList = flow('book_list', [], [
  when(owner, [find('booking', 'items'), done('', { items: 'items' })]),
  when('user.role == "stylist"', [
    one('stylist', 'st', [where('email', 'lower(user.email)')]),
    set('chair', '"none"'),
    when('st', [set('chair', 'st.id')]),
    find('booking', 'items', [where('stylist', 'chair')]),
    done('', { items: 'items' }),
  ]),
  find('booking', 'items', [where('customer', 'user.id')]),
  done('', { items: 'items' }),
]);

const reviewAdd = flow('review_add', [input('booking', true), input('stars', true, 'number'), input('text')], [
  ...asMe,
  one('booking', 'b', [where('id', 'input.booking')]),
  when('!b || b.customer != user.id', [fail('This is not your visit')]),
  when('b.status != "Done"', [fail('You can rate a visit after it is done')]),
  when('input.stars < 1 || input.stars > 5', [fail('Give 1 to 5 stars')]),
  one('review', 'old', [where('booking', 'b.id')]),
  when('old', [fail('You already rated this visit')]),
  create('review', { booking: 'b.id', name: 'me.name', who: 'b.who', title: 'b.title', stars: 'input.stars', text: 'input.text' }),
  done('Thank you for your review'),
]);
const requestAdd = flow('request_add', [input('title', true)], [
  ...asMe,
  create('request', { customer: 'user.id', name: 'me.name', phone: 'me.phone', title: 'input.title', status: '"New"' }),
  done('Sent to the salon'),
]);
const leaveAdd = flow('leave_add', [input('from', true), input('to'), input('reason')], [
  ...asMe,
  create('leave', { uid: 'user.id', name: 'me.name', from: 'input.from', to: 'input.to', reason: 'input.reason', status: '"Waiting"' }),
  done('Leave request sent'),
], 'role:stylist');
const leaveList = flow('leave_list', [], [
  when(owner, [find('leave', 'items'), done('', { items: 'items' })]),
  find('leave', 'items', [where('uid', 'user.id')]),
  done('', { items: 'items' }),
], 'role:stylist');

const list = (table, access = 'user') => api(`${table}_list`, table, 'list', access, { sort: { field: 'createdAt', dir: 'desc' }, limit: 200 });
const writes = (table, by = 'role:admin') => [api(`${table}_add`, table, 'create', by), api(`${table}_edit`, table, 'update', by), api(`${table}_remove`, table, 'delete', by)];

export const SALON_APIS = [
  list('service'), list('stylist'), list('offer'), list('plan'), list('look'), list('review'), list('info'),
  api('ticket_list', 'ticket', 'list', 'user', { sort: { field: 'createdAt', dir: 'asc' }, filters: [{ field: 'day', cmp: 'eq', fromApp: true }], limit: 200 }),
  list('member', 'role:stylist'), list('product', 'role:stylist'), list('expense', 'role:admin'), list('request', 'role:admin'),
  ...writes('service'), ...writes('stylist'), ...writes('offer'), ...writes('plan'), ...writes('look'), ...writes('info'),
  ...writes('product'), ...writes('expense'),
  api('member_edit', 'member', 'update', 'role:stylist'),
  api('request_edit', 'request', 'update', 'role:admin'),
  api('leave_edit', 'leave', 'update', 'role:admin'),
  api('review_remove', 'review', 'delete', 'role:admin'),
  me, meSave, book, walkin, status, cancel, bookList, reviewAdd, requestAdd, leaveAdd, leaveList,
];
