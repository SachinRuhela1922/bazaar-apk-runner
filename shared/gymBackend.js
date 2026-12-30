// The fixed backend of the gym / fitness app. Fees, plan dates, class seats and bookings are decided here.
// A member's workout, diet, measurements and chat reach only that member, their own trainer and the owner.

const text = (name, more = {}) => ({ name, type: 'text', ...more });
const long = (name, more = {}) => ({ name, type: 'long', ...more });
const num = (name, more = {}) => ({ name, type: 'number', ...more });
const need = { required: true };

export const GYM_ROLES = ['trainer'];

export const GYM_TABLES = [
  { name: 'member', fields: [text('uid', need), text('name'), text('email'), text('role'), text('phone'), text('goal'), num('height', { min: 0, max: 250 }), text('trainer'), text('trainername'), text('planname'), text('start'), text('end')] },
  { name: 'plan', fields: [text('title', need), num('price', { required: true, min: 0 }), num('days', { required: true, min: 1, max: 3650 }), text('about')] },
  { name: 'payment', fields: [text('member', need), text('name'), text('plan'), text('planname'), num('days'), num('amount'), num('discount', { min: 0 }), num('total'), text('status'), text('pay'), text('day')] },
  { name: 'checkin', fields: [text('member', need), text('name'), text('day', need)] },
  { name: 'workout', fields: [text('member', need), text('weekday', need), text('title'), long('items')] },
  { name: 'diet', fields: [text('member', need), long('meals')] },
  { name: 'measure', fields: [text('member', need), text('day'), num('weight', { min: 0, max: 400 }), num('chest', { min: 0, max: 100 }), num('waist', { min: 0, max: 100 }), num('arms', { min: 0, max: 40 })] },
  { name: 'msg', fields: [text('member', need), text('sender'), text('name'), long('text', need)] },
  { name: 'gymclass', fields: [text('title', need), text('time'), text('days'), num('spots', { required: true, min: 1, max: 500 }), text('coach'), text('about')] },
  { name: 'booking', fields: [text('member', need), text('name'), text('cls', need), text('title'), text('time'), text('day', need)] },
  { name: 'trainer', fields: [text('name', need), text('speciality'), text('email'), text('experience'), text('rating'), num('fee', { min: 0 }), text('about'), text('status')] },
  { name: 'session', fields: [text('member', need), text('name'), text('trainer', need), text('trainername'), text('day'), text('time'), text('status')] },
  { name: 'product', fields: [text('title', need), num('price', { min: 0 }), num('qty', { min: 0 }), num('low', { min: 0 })] },
  { name: 'lead', fields: [text('name', need), text('phone'), text('interest'), text('status')] },
  { name: 'expense', fields: [text('title', need), num('amount', { required: true, min: 0 }), text('day')] },
  { name: 'notice', fields: [text('title', need), long('text')] },
  { name: 'review', fields: [text('member'), text('name'), num('stars', { min: 1, max: 5 }), long('text')] },
  { name: 'water', fields: [text('member', need), text('day', need), num('ml', { min: 0, max: 20000 })] },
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
const items = [done('', { items: 'items' })];
const listed = (table, conds = []) => [find(table, 'items', conds), ...items];

const isOwner = 'user.role == "admin"';
const staffOnly = when('user.role != "admin" && user.role != "trainer"', [fail('Only gym staff can do this')]);
const asMe = [one('member', 'me', [], { mine: true }), when('!me', [fail('Open the home screen once, then try again')])];
/** `who` is the member the call is about: yourself, or (for the owner and that member's own trainer) input.member. */
const whose = [
  set('who', 'user.id'),
  when('input.member != "" && input.member != user.id', [
    staffOnly,
    one('member', 'm', [where('uid', 'input.member')]),
    when('!m', [fail('This member was removed')]),
    when('user.role == "trainer"', [
      one('trainer', 't', [where('email', 'lower(user.email)')]),
      when('!t || m.trainer != t.id', [fail('This is not your member')]),
    ]),
    set('who', 'm.uid'),
  ]),
];
const member = input('member');

const me = flow('me', [], [
  one('member', 'me', [], { mine: true }),
  when('!me', [create('member', { uid: 'user.id', name: 'user.name', email: 'user.email', role: 'user.role' }, 'me')]),
  when('me.role != user.role', [update('member', 'me.id', { role: 'user.role' })]),
  done('ok', { me: 'me' }),
]);
const meSave = flow('me_save', [input('name', true), input('phone'), input('goal'), input('height', false, 'number')], [
  ...asMe,
  update('member', 'me.id', { name: 'trim(input.name)', phone: 'input.phone', goal: 'input.goal', height: 'input.height' }),
  done('Profile saved'),
]);
const memberList = flow('member_list', [], [
  staffOnly,
  when('user.role == "trainer"', [
    one('trainer', 't', [where('email', 'lower(user.email)')]),
    set('chair', '"none"'),
    when('t', [set('chair', 't.id')]),
    ...listed('member', [where('trainer', 'chair')]),
  ]),
  ...listed('member'),
]);
const assign = flow('assign', [input('member', true), input('trainer', true)], [
  one('member', 'm', [where('uid', 'input.member')]),
  one('trainer', 't', [where('name', 'input.trainer')]),
  when('!m || !t', [fail('Choose a member and a trainer')]),
  update('member', 'm.id', { trainer: 't.id', trainername: 't.name' }),
  done('Trainer set'),
], 'role:admin');

/** Once a day, and only with a running plan. */
const checkIn = flow('check_in', [member], [
  ...whose,
  one('member', 'p', [where('uid', 'who')]),
  when('!p || p.end < indiaToday()', [fail('There is no running plan. Renew it first')]),
  one('checkin', 'old', [where('member', 'who'), where('day', 'indiaToday()')]),
  when('old', [fail('Already checked in today')]),
  create('checkin', { member: 'who', name: 'p.name', day: 'indiaToday()' }),
  done('Checked in'),
]);
const checkinList = flow('checkin_list', [], [when(isOwner, listed('checkin')), ...listed('checkin', [where('member', 'user.id')])]);

/** A plan starts today, or the day after the running one ends. */
const extend = (who, planname, days) => [
  one('member', 'p', [where('uid', who)]),
  when('!p', [fail('This member was removed')]),
  set('base', 'indiaToday()'),
  when('p.end >= indiaToday()', [set('base', 'p.end')]),
  update('member', 'p.id', { planname: planname, start: 'indiaToday()', end: `addDays(base, ${days})` }),
];
const join = flow('join', [input('plan', true)], [
  ...asMe,
  one('plan', 'pl', [where('id', 'input.plan')]),
  when('!pl', [fail('This plan was removed')]),
  one('payment', 'old', [where('member', 'user.id'), where('status', '"Requested"')]),
  when('old', [fail('You already asked. Pay at the desk to start it')]),
  create('payment', { member: 'user.id', name: 'me.name', plan: 'pl.id', planname: 'pl.title', days: 'pl.days', amount: 'pl.price', total: 'pl.price', status: '"Requested"', day: 'indiaToday()' }),
  done('Request sent. Pay at the front desk to start your plan'),
]);
const collect = flow('collect', [input('member', true), input('plan', true), input('discount', false, 'number'), input('pay')], [
  one('plan', 'pl', [where('title', 'input.plan')]),
  when('!pl', [fail('Choose a plan')]),
  ...extend('input.member', 'pl.title', 'pl.days'),
  create('payment', { member: 'p.uid', name: 'p.name', plan: 'pl.id', planname: 'pl.title', days: 'pl.days', amount: 'pl.price', discount: 'input.discount', total: 'max(0, pl.price - number(input.discount))', status: '"Paid"', pay: 'input.pay', day: 'indiaToday()' }),
  done('Fee collected and plan started'),
], 'role:admin');
const payMark = flow('pay_mark', [input('id', true), input('pay')], [
  one('payment', 'y', [where('id', 'input.id')]),
  when('!y || y.status == "Paid"', [fail('This payment is already done')]),
  ...extend('y.member', 'y.planname', 'y.days'),
  update('payment', 'y.id', { status: '"Paid"', pay: 'input.pay', day: 'indiaToday()' }),
  done('Paid. The plan has started'),
], 'role:admin');
const paymentList = flow('payment_list', [], [when(isOwner, listed('payment')), ...listed('payment', [where('member', 'user.id')])]);

const reads = (name, table) => flow(name, [member], [...whose, ...listed(table, [where('member', 'who')])]);
const workoutSave = flow('workout_save', [input('member', true), input('weekday', true), input('title', true), input('items', false, 'long')], [
  staffOnly, ...whose,
  one('workout', 'old', [where('member', 'who'), where('weekday', 'input.weekday')]),
  when('old',
    [update('workout', 'old.id', { title: 'input.title', items: 'input.items' })],
    [create('workout', { member: 'who', weekday: 'input.weekday', title: 'input.title', items: 'input.items' })]),
  done('Workout saved'),
]);
const dietSave = flow('diet_save', [input('member', true), input('meals', true, 'long')], [
  staffOnly, ...whose,
  one('diet', 'old', [where('member', 'who')]),
  when('old', [update('diet', 'old.id', { meals: 'input.meals' })], [create('diet', { member: 'who', meals: 'input.meals' })]),
  done('Diet saved'),
]);
const measureAdd = flow('measure_add', [member, input('weight', false, 'number'), input('chest', false, 'number'), input('waist', false, 'number'), input('arms', false, 'number')], [
  ...whose,
  create('measure', { member: 'who', day: 'indiaToday()', weight: 'input.weight', chest: 'input.chest', waist: 'input.waist', arms: 'input.arms' }),
  done('Saved'),
]);
const msgSend = flow('msg_send', [member, input('text', true, 'long')], [
  ...whose,
  create('msg', { member: 'who', sender: 'user.id', name: 'user.name', text: 'trim(input.text)' }),
  done('Sent'),
]);

const waterAdd = flow('water_add', [input('ml', true, 'number')], [
  when('input.ml < 1 || input.ml > 2000', [fail('Add up to 2 litres at a time')]),
  one('water', 'w', [where('member', 'user.id'), where('day', 'indiaToday()')]),
  when('w', [update('water', 'w.id', { ml: 'number(w.ml) + input.ml' })], [create('water', { member: 'user.id', day: 'indiaToday()', ml: 'input.ml' })]),
  done('Added'),
]);
const waterList = flow('water_list', [], [...listed('water', [where('member', 'user.id')])]);

const dayInput = [set('date', 'indiaToday()'), when('input.when == "Tomorrow"', [set('date', 'addDays(indiaToday(), 1)')]), when('input.when == "Day after"', [set('date', 'addDays(indiaToday(), 2)')])];
const classBook = flow('class_book', [input('cls', true), input('when', true)], [
  ...asMe, ...dayInput,
  when('me.end < date', [fail('Your plan is not running on that day')]),
  one('gymclass', 'k', [where('id', 'input.cls')]),
  when('!k', [fail('This class was removed')]),
  one('booking', 'old', [where('member', 'user.id'), where('cls', 'k.id'), where('day', 'date')]),
  when('old', [fail('You are already booked')]),
  find('booking', 'taken', [where('cls', 'k.id'), where('day', 'date')]),
  when('len(taken) >= k.spots', [fail('This class is full')]),
  create('booking', { member: 'user.id', name: 'me.name', cls: 'k.id', title: 'k.title', time: 'k.time', day: 'date' }),
  done('Spot booked'),
]);
const bookingList = flow('booking_list', [], [when('user.role == "admin" || user.role == "trainer"', listed('booking')), ...listed('booking', [where('member', 'user.id')])]);
const bookingCancel = flow('booking_cancel', [input('id', true)], [
  one('booking', 'b', [where('id', 'input.id')]),
  when('!b || b.member != user.id', [fail('This is not your booking')]),
  { type: 'delete', table: 'booking', id: 'b.id' },
  done('Booking cancelled'),
]);
const ptBook = flow('pt_book', [input('trainer', true), input('when', true), input('time', true)], [
  ...asMe, ...dayInput,
  one('trainer', 't', [where('id', 'input.trainer')]),
  when('!t || t.status == "Off"', [fail('This trainer is not taking sessions')]),
  one('session', 'busy', [where('trainer', 't.id'), where('day', 'date'), where('time', 'input.time'), where('status', '"Cancelled"', 'ne')]),
  when('busy', [fail('That time is taken. Pick another one')]),
  create('session', { member: 'user.id', name: 'me.name', trainer: 't.id', trainername: 't.name', day: 'date', time: 'input.time', status: '"Booked"' }),
  done('Session booked'),
]);
const sessionList = flow('session_list', [], [
  when(isOwner, listed('session')),
  when('user.role == "trainer"', [
    one('trainer', 't', [where('email', 'lower(user.email)')]),
    set('chair', '"none"'),
    when('t', [set('chair', 't.id')]),
    ...listed('session', [where('trainer', 'chair')]),
  ]),
  ...listed('session', [where('member', 'user.id')]),
]);
const sessionStatus = flow('session_status', [input('id', true), input('status', true)], [
  when('input.status != "Done" && input.status != "Cancelled"', [fail('Unknown status')]),
  one('session', 's', [where('id', 'input.id')]),
  when('!s', [fail('This session was removed')]),
  when('user.role == "trainer"', [one('trainer', 't', [where('email', 'lower(user.email)')]), when('!t || s.trainer != t.id', [fail('This is not your session')])],
    [when('user.role != "admin" && (s.member != user.id || input.status != "Cancelled")', [fail('You can only cancel your own session')])]),
  update('session', 's.id', { status: 'input.status' }),
  done('Saved'),
]);
const reviewAdd = flow('review_add', [input('stars', true, 'number'), input('text')], [
  ...asMe,
  when('input.stars < 1 || input.stars > 5', [fail('Give 1 to 5 stars')]),
  one('review', 'old', [where('member', 'user.id')]),
  when('old',
    [update('review', 'old.id', { stars: 'input.stars', text: 'input.text' })],
    [create('review', { member: 'user.id', name: 'me.name', stars: 'input.stars', text: 'input.text' })]),
  done('Thank you for your feedback'),
]);

const list = (table, access = 'user') => api(`${table}_list`, table, 'list', access, { sort: { field: 'createdAt', dir: 'desc' }, limit: 200 });
const writes = (table) => [api(`${table}_add`, table, 'create', 'role:admin'), api(`${table}_edit`, table, 'update', 'role:admin'), api(`${table}_remove`, table, 'delete', 'role:admin')];

export const GYM_APIS = [
  ...['plan', 'gymclass', 'trainer', 'notice', 'review', 'info'].map((t) => list(t)),
  list('product'), list('lead', 'role:admin'), list('expense', 'role:admin'),
  ...['plan', 'gymclass', 'trainer', 'notice', 'info', 'product', 'lead', 'expense'].flatMap(writes),
  api('review_remove', 'review', 'delete', 'role:admin'),
  me, meSave, memberList, assign, checkIn, checkinList, join, collect, payMark, paymentList,
  reads('workout_list', 'workout'), reads('diet_list', 'diet'), reads('measure_list', 'measure'), reads('msg_list', 'msg'),
  waterAdd, waterList, workoutSave, dietSave, measureAdd, msgSend, classBook, bookingList, bookingCancel, ptBook, sessionList, sessionStatus, reviewAdd,
];
