// The fixed backend of the hotel app: room booking, check in and out, room service, housekeeping and bills.
// Availability, prices and tax are worked out here. A guest sees only their own bookings and bills.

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

export const HOTEL_ROLES = ['desk', 'housekeeping'];

export const HOTEL_TABLES = [
  { name: 'member', fields: [text('uid', need), text('name'), text('email'), text('role'), text('phone')] },
  { name: 'kind', fields: [text('title', need), num('price', { required: true, min: 0 }), num('guests', { min: 1, max: 12 }), text('bed'), text('size'), text('about'), text('photo'), text('photo2')] },
  { name: 'room', fields: [text('title', need), text('kind', need), text('floor'), text('status')] },
  { name: 'booking', fields: [text('guest'), text('name'), text('phone'), text('kind', need), text('checkin', need), text('checkout', need), num('nights'), num('adults', { min: 1, max: 24 }), text('arrival'), text('note'), text('extras'), num('amount'), num('extra'), num('discount'), num('tax'), num('total'), num('paid'), text('pay'), text('status'), text('room'), text('paidday')] },
  { name: 'charge', fields: [text('booking', need), text('guest'), text('title', need), num('amount', { required: true, min: 0 }), text('day')] },
  { name: 'ask', fields: [text('booking', need), text('guest'), text('room'), text('title', need), text('detail'), num('amount'), text('charge'), text('kind'), text('status')] },
  { name: 'dish', fields: [text('title', need), text('category'), num('price', { required: true, min: 0 }), text('about'), text('photo'), text('status')] },
  { name: 'extra', fields: [text('title', need), num('price', { required: true, min: 0 }), text('about')] },
  { name: 'offer', fields: [text('title', need), text('code', need), num('percent', { min: 1, max: 90 }), num('nights', { min: 1, max: 30 }), text('status')] },
  { name: 'special', fields: [text('title', need), text('kind', need), text('start', need), text('finish', need), num('price', { required: true, min: 0 })] },
  { name: 'task', fields: [text('title', need), text('room'), text('note'), text('status')] },
  { name: 'review', fields: [text('guest'), text('name'), num('stars', { min: 1, max: 5 }), long('text')] },
  { name: 'info', fields: [text('title', need), long('address'), text('phone'), text('timing'), text('url'), text('wifi'), text('wifipass'), text('photo'), num('tax', { min: 0, max: 50 })] },
  { name: 'expense', fields: [text('title', need), num('amount', { required: true, min: 0 }), text('day')] },
];

const isOwner = 'user.role == "admin"';
const atDesk = 'user.role == "admin" || user.role == "desk"';
const staff = 'user.role == "admin" || user.role == "desk" || user.role == "housekeeping"';
const deskOnly = when('!(' + atDesk + ')', [fail('Only the front desk or owner can do this')]);
const staffOnly = when('!(' + staff + ')', [fail('Only hotel staff can see this')]);
const asMe = [one('member', 'me', [], { mine: true }), when('!me', [fail('Open the home screen once, then try again')])];
const booking = (id = 'input.id') => [one('booking', 'b', [where('id', id)]), when('!b', [fail('This booking was removed')])];
const checkDates = [
  when('len(input.checkin) != 10 || len(input.checkout) != 10', [fail('Choose your dates')]),
  set('nights', 'days(input.checkin, input.checkout)'),
  when('input.checkin < indiaToday()', [fail('Check in cannot be in the past')]),
  when('nights < 1 || nights > 30', [fail('Stay 1 to 30 nights')]),
];
/** Bookings of any room type that overlap the dates asked for. */
const overlap = (more = []) => find('booking', 'taken', [...more, where('status', '"Cancelled"', 'ne'), where('status', '"Checked out"', 'ne'), where('checkin', 'input.checkout', 'lt'), where('checkout', 'input.checkin', 'gt')]);

/** Works a bill out again: room, extras, what was ordered, less the discount, plus tax. */
const recount = [
  one('booking', 'b', [where('id', 'b.id')]),
  set('rate', '12'),
  one('info', 'house'),
  when('house && house.tax != ""', [set('rate', 'house.tax')]),
  find('charge', 'charges', [where('booking', 'b.id')]),
  set('net', 'max(0, number(b.amount) + number(b.extra) + sum(charges, "amount") - number(b.discount))'),
  set('gst', 'round(net * number(rate) / 100, 0)'),
  update('booking', 'b.id', { tax: 'gst', total: 'net + gst' }),
];

const me = flow('me', [], [
  one('member', 'me', [], { mine: true }),
  when('!me', [create('member', { uid: 'user.id', name: 'user.name', email: 'user.email', role: 'user.role' }, 'me')]),
  when('me.role != user.role', [update('member', 'me.id', { role: 'user.role' })]),
  done('ok', { me: 'me' }),
]);
const meSave = flow('me_save', [input('name', true), input('phone')], [...asMe, update('member', 'me.id', { name: 'trim(input.name)', phone: 'input.phone' }), done('Profile saved')]);

/** Which room types are taken on these dates. Only the type names leave the server. */
const free = flow('free', [input('checkin', true), input('checkout', true)], [
  ...checkDates,
  overlap(),
  find('room', 'open', [where('status', '"Blocked"', 'ne')]),
  done('ok', { taken: 'pluck(taken, "kind")', rooms: 'pluck(open, "kind")' }),
]);

/** Shared by a guest's booking and a walk in: checks the room type is free and prices the stay. */
const priced = [
  ...checkDates,
  one('kind', 'k', [where('title', 'input.kind')]),
  when('!k', [fail('Choose a room type')]),
  when('input.adults < 1 || input.adults > number(k.guests)', [fail('Too many guests for this room')]),
  find('room', 'open', [where('kind', 'k.title'), where('status', '"Blocked"', 'ne')]),
  overlap([where('kind', 'k.title')]),
  when('len(taken) >= len(open)', [fail('That room type is full on these dates')]),
  set('rate', 'k.price'),
  one('special', 'sp', [where('kind', 'k.title'), where('start', 'input.checkin', 'lte'), where('finish', 'input.checkin', 'gte')]),
  when('sp', [set('rate', 'sp.price')]),
  set('amount', 'number(rate) * nights'),
];

const book = flow('book', [input('kind', true), input('checkin', true), input('checkout', true), input('adults', true, 'number'), input('arrival'), input('note'), input('extras'), input('code'), input('phone')], [
  ...asMe,
  find('booking', 'pending', [where('guest', 'user.id'), where('status', '"Requested"')]),
  when('len(pending) >= 5', [fail('You already have 5 requests waiting. Please call the front desk')]),
  ...priced,
  set('extra', '0'),
  set('picked', '""'),
  find('extra', 'addons'),
  { type: 'each', list: 'addons', as: 'x', steps: [when('contains(input.extras, "|" + x.title + "|")', [set('extra', 'extra + number(x.price)'), set('picked', 'picked + x.title + ". "')])] },
  set('discount', '0'),
  when('trim(input.code) != ""', [
    one('offer', 'o', [where('code', 'upper(trim(input.code))'), where('status', '"Off"', 'ne')]),
    when('!o', [fail('This offer code is not valid')]),
    when('nights < number(o.nights)', [fail('This code needs a longer stay')]),
    set('discount', 'round(amount * number(o.percent) / 100, 0)'),
  ]),
  when('input.phone != ""', [update('member', 'me.id', { phone: 'input.phone' })]),
  create('booking', { guest: 'user.id', name: 'me.name', phone: 'input.phone', kind: 'k.title', checkin: 'input.checkin', checkout: 'input.checkout', nights: 'nights', adults: 'input.adults', arrival: 'input.arrival', note: 'input.note', extras: 'picked', amount: 'amount', extra: 'extra', discount: 'discount', paid: '0', status: '"Requested"' }, 'b'),
  ...recount,
  done('Booking sent. The front desk will confirm it'),
]);

const walkin = flow('walkin', [input('name', true), input('phone'), input('room', true), input('checkin', true), input('checkout', true), input('adults', true, 'number'), input('advance', false, 'number'), input('pay')], [
  deskOnly,
  one('room', 'r', [where('title', 'input.room')]),
  when('!r || r.status == "Blocked" || r.status == "Cleaning"', [fail('This room is not ready')]),
  one('booking', 'busy', [where('room', 'r.title'), where('status', '"Checked in"')]),
  when('busy', [fail('Someone is staying in this room')]),
  when('input.checkin != indiaToday()', [fail('A walk in starts today')]),
  set('kindName', 'r.kind'),
  ...priced.map((s) => (s.type === 'find' && s.as === 'k' ? one('kind', 'k', [where('title', 'kindName')]) : s)),
  create('booking', { guest: '""', name: 'trim(input.name)', phone: 'input.phone', kind: 'k.title', checkin: 'input.checkin', checkout: 'input.checkout', nights: 'nights', adults: 'input.adults', amount: 'amount', extra: '0', discount: '0', paid: 'max(0, number(input.advance))', pay: 'input.pay', status: '"Checked in"', room: 'r.title' }, 'b'),
  ...recount,
  done('Checked in'),
]);

const bookingList = flow('booking_list', [], [when(staff, listed('booking')), ...listed('booking', [where('guest', 'user.id')])]);
const bookingStatus = flow('booking_status', [input('id', true), input('status', true)], [
  ...booking(),
  when('input.status != "Confirmed" && input.status != "Cancelled"', [fail('Unknown status')]),
  when('b.status != "Requested" && b.status != "Confirmed"', [fail('This booking can no longer be changed')]),
  when('!(' + atDesk + ') && (b.guest != user.id || input.status != "Cancelled")', [fail('You can only cancel your own booking')]),
  update('booking', 'b.id', { status: 'input.status' }),
  done('Saved'),
]);
const checkIn = flow('check_in', [input('id', true), input('room', true), input('advance', false, 'number'), input('pay')], [
  deskOnly,
  ...booking(),
  when('b.status != "Requested" && b.status != "Confirmed"', [fail('This guest is not waiting to check in')]),
  one('room', 'r', [where('title', 'input.room')]),
  when('!r || r.status == "Blocked" || r.status == "Cleaning"', [fail('This room is not ready')]),
  one('booking', 'busy', [where('room', 'r.title'), where('status', '"Checked in"')]),
  when('busy', [fail('Someone is staying in this room')]),
  update('booking', 'b.id', { status: '"Checked in"', room: 'r.title', paid: 'number(b.paid) + max(0, number(input.advance))', pay: 'input.pay' }),
  done('Checked in'),
]);
const checkOut = flow('check_out', [input('id', true), input('pay', true)], [
  deskOnly,
  ...booking(),
  when('b.status != "Checked in"', [fail('This guest is not staying now')]),
  ...recount,
  one('booking', 'b', [where('id', 'input.id')]),
  update('booking', 'b.id', { status: '"Checked out"', paid: 'b.total', pay: 'input.pay', paidday: 'indiaToday()' }),
  one('room', 'r', [where('title', 'b.room')]),
  when('r', [update('room', 'r.id', { status: '"Cleaning"' })]),
  create('task', { title: '"Full clean, guest left"', room: 'b.room', status: '"To do"' }),
  done('Checked out. Housekeeping has been told'),
]);

const stayingNow = [
  one('booking', 'b', [where('guest', 'user.id'), where('status', '"Checked in"')]),
  when('!b', [fail('You can ask once you have checked in')]),
];
const orderFood = flow('order_food', [input('id', true), input('qty', true, 'number')], [
  ...stayingNow,
  one('dish', 'd', [where('id', 'input.id')]),
  when('!d || d.status == "Sold out"', [fail('This is not available right now')]),
  when('input.qty < 1 || input.qty > 20', [fail('Order 1 to 20 at a time')]),
  create('charge', { booking: 'b.id', guest: 'user.id', title: 'd.title + " x" + text(input.qty)', amount: 'd.price * input.qty', day: 'indiaToday()' }, 'c'),
  create('ask', { booking: 'b.id', guest: 'user.id', room: 'b.room', title: 'd.title + " x" + text(input.qty)', amount: 'd.price * input.qty', charge: 'c.id', kind: '"Food"', status: '"New"' }),
  ...recount,
  done('Order sent to the kitchen'),
]);
const askAdd = flow('ask_add', [input('title', true), input('detail')], [
  ...stayingNow,
  one('ask', 'old', [where('booking', 'b.id'), where('title', 'input.title'), where('status', '"New"')]),
  when('old', [fail('Already asked. Someone is on the way')]),
  create('ask', { booking: 'b.id', guest: 'user.id', room: 'b.room', title: 'input.title', detail: 'input.detail', kind: '"Service"', status: '"New"' }),
  done('The front desk has been told'),
]);
const askList = flow('ask_list', [], [when(staff, listed('ask')), ...listed('ask', [where('guest', 'user.id')])]);
const askStatus = flow('ask_status', [input('id', true), input('status', true)], [
  one('ask', 'a', [where('id', 'input.id')]),
  when('!a || a.status != "New"', [fail('This request is already closed')]),
  when('input.status != "Done" && input.status != "Cancelled"', [fail('Unknown status')]),
  when('!(' + staff + ') && (a.guest != user.id || input.status != "Cancelled")', [fail('You can only cancel your own request')]),
  update('ask', 'a.id', { status: 'input.status' }),
  when('input.status == "Cancelled" && a.charge != ""', [
    { type: 'delete', table: 'charge', id: 'a.charge' },
    one('booking', 'b', [where('id', 'a.booking')]),
    when('b', recount),
  ]),
  done('Saved'),
]);
const chargeList = flow('charge_list', [input('booking', true)], [
  ...booking('input.booking'),
  when('!(' + atDesk + ') && b.guest != user.id', [fail('This is not your bill')]),
  ...listed('charge', [where('booking', 'b.id')], { sort: { field: 'createdAt', dir: 'asc' } }),
]);
const chargeAdd = flow('charge_add', [input('booking', true), input('title', true), input('amount', true, 'number')], [
  deskOnly,
  ...booking('input.booking'),
  when('b.status != "Checked in"', [fail('Charges can be added while the guest is staying')]),
  when('input.amount <= 0', [fail('Write the amount')]),
  create('charge', { booking: 'b.id', guest: 'b.guest', title: 'input.title', amount: 'input.amount', day: 'indiaToday()' }),
  ...recount,
  done('Added to the bill'),
]);

const roomBoard = flow('room_board', [], [staffOnly, ...listed('room', [], { sort: { field: 'title', dir: 'asc' } })]);
const roomStatus = flow('room_status', [input('id', true), input('status', true)], [
  staffOnly,
  when('input.status != "Free" && input.status != "Cleaning" && input.status != "Blocked"', [fail('Unknown status')]),
  one('room', 'r', [where('id', 'input.id')]),
  when('!r', [fail('This room was removed')]),
  when('(input.status == "Blocked" || r.status == "Blocked") && !(' + atDesk + ')', [fail('Only the front desk can block a room')]),
  update('room', 'r.id', { status: 'input.status' }),
  done('Saved'),
]);
const taskList = flow('task_list', [], [staffOnly, ...listed('task', [where('status', '"Done"', 'ne')], { sort: { field: 'createdAt', dir: 'asc' } })]);
const taskDone = flow('task_done', [input('id', true)], [
  staffOnly,
  one('task', 't', [where('id', 'input.id')]),
  when('!t', [fail('This task was removed')]),
  update('task', 't.id', { status: '"Done"' }),
  one('room', 'r', [where('title', 't.room'), where('status', '"Cleaning"')]),
  when('r', [update('room', 'r.id', { status: '"Free"' })]),
  done('Room is ready'),
]);
const reviewAdd = flow('review_add', [input('stars', true, 'number'), input('text')], [
  ...asMe,
  one('booking', 'b', [where('guest', 'user.id'), where('status', '"Checked out"')]),
  one('booking', 'now', [where('guest', 'user.id'), where('status', '"Checked in"')]),
  when('!b && !now', [fail('You can review after your stay')]),
  when('input.stars < 1 || input.stars > 5', [fail('Give 1 to 5 stars')]),
  one('review', 'old', [where('guest', 'user.id')]),
  when('old', [update('review', 'old.id', { stars: 'input.stars', text: 'input.text' })], [create('review', { guest: 'user.id', name: 'me.name', stars: 'input.stars', text: 'input.text' })]),
  done('Thank you'),
]);
const memberList = flow('member_list', [], [when('!(' + isOwner + ')', [fail('Only the owner can see this')]), ...listed('member')]);

const list = (table, access = 'user') => api(`${table}_list`, table, 'list', access, { sort: { field: 'createdAt', dir: 'asc' }, limit: 200 });
const writes = (table) => [api(`${table}_add`, table, 'create', 'role:admin'), api(`${table}_edit`, table, 'update', 'role:admin'), api(`${table}_remove`, table, 'delete', 'role:admin')];

export const HOTEL_APIS = [
  ...['kind', 'dish', 'extra', 'offer', 'special', 'review', 'info'].map((t) => list(t)), list('expense', 'role:admin'), list('room', 'role:admin'),
  ...['kind', 'room', 'dish', 'extra', 'offer', 'special', 'info', 'expense'].flatMap(writes),
  api('review_remove', 'review', 'delete', 'role:admin'),
  me, meSave, memberList, free, book, walkin, bookingList, bookingStatus, checkIn, checkOut, orderFood, askAdd, askList, askStatus, chargeList, chargeAdd, roomBoard, roomStatus, taskList, taskDone, reviewAdd,
];
