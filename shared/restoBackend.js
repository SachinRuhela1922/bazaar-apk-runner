// The fixed backend of the restaurant app: table booking, ordering at the table, kitchen and billing.
// Prices, totals and tax are worked out here. A guest sees only their own orders and bookings.

const text = (name, more = {}) => ({ name, type: 'text', ...more });
const long = (name, more = {}) => ({ name, type: 'long', ...more });
const num = (name, more = {}) => ({ name, type: 'number', ...more });
const need = { required: true };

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
const items = [done('', { items: 'items' })];
const listed = (table, conds = [], more = {}) => [find(table, 'items', conds, more), ...items];
// Flows give the newest first; the kitchen and a table's bill want the oldest first.
const oldest = { sort: { field: 'createdAt', dir: 'asc' } };

export const RESTO_ROLES = ['waiter', 'kitchen'];

export const RESTO_TABLES = [
  { name: 'member', fields: [text('uid', need), text('name'), text('email'), text('role'), text('phone')] },
  { name: 'dish', fields: [text('title', need), text('category'), num('price', { required: true, min: 0 }), text('about'), text('veg'), text('tag'), text('photo'), text('status')] },
  { name: 'seat', fields: [text('title', need), num('seats', { min: 1, max: 60 })] },
  { name: 'order', fields: [text('seat', need), text('guest'), text('guestname'), text('status'), num('subtotal'), num('discount', { min: 0 }), num('tax'), num('total'), text('pay'), text('day')] },
  { name: 'item', fields: [text('order', need), text('seat'), text('guest'), text('dish'), text('title'), num('qty', { min: 1, max: 50 }), num('price'), num('amount'), text('note'), text('status')] },
  { name: 'booking', fields: [text('guest', need), text('name'), text('phone'), num('guests', { min: 1, max: 60 }), text('day', need), text('time'), text('area'), text('note'), text('status')] },
  { name: 'ask', fields: [text('seat', need), text('guest'), text('kind'), text('status')] },
  { name: 'offer', fields: [text('title', need), text('code'), text('about')] },
  { name: 'stock', fields: [text('title', need), num('qty', { min: 0 }), num('low', { min: 0 })] },
  { name: 'expense', fields: [text('title', need), num('amount', { required: true, min: 0 }), text('day')] },
  { name: 'review', fields: [text('guest'), text('name'), num('stars', { min: 1, max: 5 }), long('text')] },
  { name: 'info', fields: [text('title', need), long('address'), text('phone'), text('timing'), text('url'), num('tax', { min: 0, max: 50 })] },
];

const isOwner = 'user.role == "admin"';
const floorOnly = when('user.role != "admin" && user.role != "waiter"', [fail('Only the waiter or owner can do this')]);
const staff = 'user.role == "admin" || user.role == "waiter" || user.role == "kitchen"';
const asMe = [one('member', 'me', [], { mine: true }), when('!me', [fail('Open the home screen once, then try again')])];
const open = [where('status', '"Paid"', 'ne'), where('status', '"Cancelled"', 'ne')];

/** Works the bill out again from the order's own lines. */
const recount = [
  set('rate', '5'),
  one('info', 'shop'),
  when('shop && shop.tax != ""', [set('rate', 'shop.tax')]),
  find('item', 'lines', [where('order', 'o.id'), where('status', '"Cancelled"', 'ne')]),
  set('sub', 'sum(lines, "amount")'),
  set('net', 'max(0, sub - number(o.discount))'),
  set('gst', 'round(net * number(rate) / 100, 0)'),
  update('order', 'o.id', { subtotal: 'sub', tax: 'gst', total: 'net + gst' }),
];

const me = flow('me', [], [
  one('member', 'me', [], { mine: true }),
  when('!me', [create('member', { uid: 'user.id', name: 'user.name', email: 'user.email', role: 'user.role' }, 'me')]),
  when('me.role != user.role', [update('member', 'me.id', { role: 'user.role' })]),
  done('ok', { me: 'me' }),
]);
const meSave = flow('me_save', [input('name', true), input('phone')], [...asMe, update('member', 'me.id', { name: 'trim(input.name)', phone: 'input.phone' }), done('Profile saved')]);

/** One open order per table. A guest cannot add to a table another guest is using. */
const orderAdd = flow('order_add', [input('seat', true), input('dish', true), input('qty', true, 'number'), input('note')], [
  one('dish', 'd', [where('id', 'input.dish')]),
  when('!d', [fail('This dish was removed')]),
  when('d.status == "Sold out"', [fail('A dish in your cart just sold out')]),
  when('input.qty < 1 || input.qty > 20', [fail('Order 1 to 20 at a time')]),
  one('seat', 't', [where('title', 'input.seat')]),
  when('!t', [fail('Choose your table')]),
  one('order', 'o', [where('seat', 't.title'), ...open]),
  when('o && user.role == "user" && o.guest != user.id', [fail('That table has another order. Please ask the waiter')]),
  when('!o', [
    set('who', '""'),
    when('user.role == "user"', [set('who', 'user.id')]),
    create('order', { seat: 't.title', guest: 'who', guestname: 'user.name', status: '"Open"', day: 'indiaToday()' }, 'o'),
  ], [when('o.status == "Billed"', [update('order', 'o.id', { status: '"Open"' })])]),
  create('item', { order: 'o.id', seat: 't.title', guest: 'o.guest', dish: 'd.id', title: 'd.title', qty: 'input.qty', price: 'd.price', amount: 'd.price * input.qty', note: 'input.note', status: '"New"' }),
  ...recount,
  done('Sent to the kitchen'),
]);
const itemStatus = flow('item_status', [input('id', true), input('status', true)], [
  when('input.status != "Cooking" && input.status != "Ready" && input.status != "Served" && input.status != "Cancelled"', [fail('Unknown status')]),
  one('item', 'i', [where('id', 'input.id')]),
  when('!i', [fail('This line was removed')]),
  when('user.role == "user" && (i.guest != user.id || input.status != "Cancelled" || i.status != "New")', [fail('The kitchen has already started on this')]),
  update('item', 'i.id', { status: 'input.status' }),
  one('order', 'o', [where('id', 'i.order')]),
  when('o && o.status != "Paid"', recount),
  done('Saved'),
]);
const kitchenList = flow('kitchen_list', [], [
  when('!(' + staff + ')', [fail('Only restaurant staff can see this')]),
  ...listed('item', [where('status', '"Served"', 'ne'), where('status', '"Cancelled"', 'ne')], oldest),
]);
const orderList = flow('order_list', [], [when(staff, listed('order')), ...listed('order', [where('guest', 'user.id')])]);
const itemList = flow('item_list', [input('order')], [
  when('input.order != ""', [
    one('order', 'o', [where('id', 'input.order')]),
    when('!o || (user.role == "user" && o.guest != user.id)', [fail('This is not your order')]),
    ...listed('item', [where('order', 'o.id')], oldest),
  ]),
  when(staff, listed('item')),
  ...listed('item', [where('guest', 'user.id')]),
]);
const askBill = flow('bill_ask', [input('id', true)], [
  one('order', 'o', [where('id', 'input.id')]),
  when('!o || o.guest != user.id || o.status == "Paid"', [fail('This is not your open order')]),
  update('order', 'o.id', { status: '"Billed"' }),
  create('ask', { seat: 'o.seat', guest: 'user.id', kind: '"Bill"', status: '"Open"' }),
  done('The waiter is coming with your bill'),
]);
const orderBill = flow('order_bill', [input('id', true), input('discount', false, 'number')], [
  floorOnly,
  one('order', 'o', [where('id', 'input.id')]),
  when('!o || o.status == "Paid"', [fail('This bill is already closed')]),
  update('order', 'o.id', { discount: 'input.discount', status: '"Billed"' }),
  one('order', 'o', [where('id', 'input.id')]),
  ...recount,
  done('Bill made'),
]);
const orderPay = flow('order_pay', [input('id', true), input('pay', true)], [
  floorOnly,
  one('order', 'o', [where('id', 'input.id')]),
  when('!o || o.status == "Paid"', [fail('This bill is already closed')]),
  update('order', 'o.id', { status: '"Paid"', pay: 'input.pay', day: 'indiaToday()' }),
  done('Paid. The table is free'),
]);
const callAdd = flow('ask_add', [input('seat', true), input('kind', true)], [
  one('ask', 'old', [where('seat', 'input.seat'), where('kind', 'input.kind'), where('status', '"Open"')]),
  when('old', [fail('Already asked. Someone is on the way')]),
  create('ask', { seat: 'input.seat', guest: 'user.id', kind: 'input.kind', status: '"Open"' }),
  done('The waiter has been told'),
]);
const askList = flow('ask_list', [], [floorOnly, ...listed('ask', [where('status', '"Open"')])]);
const askDone = flow('ask_done', [input('id', true)], [floorOnly, update('ask', 'input.id', { status: '"Done"' }), done('Done')]);

const book = flow('book', [input('guests', true, 'number'), input('when', true), input('time', true), input('area'), input('note')], [
  ...asMe,
  set('date', 'indiaToday()'), when('input.when == "Tomorrow"', [set('date', 'addDays(indiaToday(), 1)')]), when('input.when == "Day after"', [set('date', 'addDays(indiaToday(), 2)')]),
  when('input.guests < 1 || input.guests > 30', [fail('For more than 30 people, please call us')]),
  one('booking', 'old', [where('guest', 'user.id'), where('day', 'date'), where('time', 'input.time'), where('status', '"Cancelled"', 'ne')]),
  when('old', [fail('You already asked for this time')]),
  create('booking', { guest: 'user.id', name: 'me.name', phone: 'me.phone', guests: 'input.guests', day: 'date', time: 'input.time', area: 'input.area', note: 'input.note', status: '"Requested"' }),
  done('Table requested. We will confirm it'),
]);
const bookingList = flow('booking_list', [], [when(staff, listed('booking')), ...listed('booking', [where('guest', 'user.id')])]);
const bookingStatus = flow('booking_status', [input('id', true), input('status', true)], [
  when('input.status != "Confirmed" && input.status != "Seated" && input.status != "Cancelled"', [fail('Unknown status')]),
  one('booking', 'b', [where('id', 'input.id')]),
  when('!b', [fail('This booking was removed')]),
  when('user.role != "admin" && user.role != "waiter" && (b.guest != user.id || input.status != "Cancelled")', [fail('You can only cancel your own booking')]),
  update('booking', 'b.id', { status: 'input.status' }),
  done('Saved'),
]);
const dishStatus = flow('dish_status', [input('id', true), input('status', true)], [
  when('user.role != "admin" && user.role != "kitchen"', [fail('Only the kitchen or owner can do this')]),
  when('input.status != "Available" && input.status != "Sold out"', [fail('Unknown status')]),
  update('dish', 'input.id', { status: 'input.status' }),
  done('Saved'),
]);
const reviewAdd = flow('review_add', [input('stars', true, 'number'), input('text')], [
  ...asMe,
  when('input.stars < 1 || input.stars > 5', [fail('Give 1 to 5 stars')]),
  one('review', 'old', [where('guest', 'user.id')]),
  when('old', [update('review', 'old.id', { stars: 'input.stars', text: 'input.text' })], [create('review', { guest: 'user.id', name: 'me.name', stars: 'input.stars', text: 'input.text' })]),
  done('Thank you'),
]);
const memberList = flow('member_list', [], [when('!(' + isOwner + ')', [fail('Only the owner can see this')]), ...listed('member')]);

const list = (table, access = 'user') => api(`${table}_list`, table, 'list', access, { sort: { field: 'createdAt', dir: 'asc' }, limit: 200 });
const writes = (table) => [api(`${table}_add`, table, 'create', 'role:admin'), api(`${table}_edit`, table, 'update', 'role:admin'), api(`${table}_remove`, table, 'delete', 'role:admin')];

export const RESTO_APIS = [
  ...['dish', 'seat', 'offer', 'review', 'info'].map((t) => list(t)), list('stock', 'role:admin'), list('expense', 'role:admin'),
  ...['dish', 'seat', 'offer', 'info', 'stock', 'expense'].flatMap(writes),
  api('review_remove', 'review', 'delete', 'role:admin'),
  me, meSave, memberList, orderAdd, itemStatus, kitchenList, orderList, itemList, askBill, orderBill, orderPay, callAdd, askList, askDone, book, bookingList, bookingStatus, dishStatus, reviewAdd,
];
