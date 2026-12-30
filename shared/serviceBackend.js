// The fixed backend of the home / vehicle service app. The price, visit charge and coupon are decided
// here, on the server. A customer sees only their own bookings, a technician only the jobs given to them.
import { serviceKindOf } from './serviceKinds.js';

const text = (name, more = {}) => ({ name, type: 'text', ...more });
const long = (name, more = {}) => ({ name, type: 'long', ...more });
const num = (name, more = {}) => ({ name, type: 'number', ...more });
const need = { required: true };

export const SERVICE_ROLES = ['technician'];
export const VISIT_FEE = 49;
export const FREE_VISIT_FROM = 499;

export const SERVICE_TABLES = [
  { name: 'member', fields: [text('uid', need), text('name'), text('email'), text('role'), text('phone'), long('address')] },
  { name: 'service', fields: [text('name', need), text('about'), num('price', { required: true, min: 0 }), text('icon')] },
  { name: 'job', fields: [text('customer'), text('name'), text('phone'), long('address'), text('service', need), text('title'), text('day', need), text('slot'), num('price'), num('fee'), num('discount'), num('total'), num('stage'), text('state'), text('worker'), text('who'), text('pay')] },
  { name: 'review', fields: [text('job', need), text('name'), text('title'), num('stars', { min: 1, max: 5 }), long('text')] },
  { name: 'offer', fields: [text('title', need), text('code'), num('percent', { min: 0, max: 90 })] },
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
const asMe = [one('member', 'me', [], { mine: true }), when('!me', [fail('Open the home screen once, then try again')])];

const me = flow('me', [], [
  one('member', 'me', [], { mine: true }),
  when('!me', [create('member', { uid: 'user.id', name: 'user.name', email: 'user.email', role: 'user.role' }, 'me')]),
  when('me.role != user.role', [update('member', 'me.id', { role: 'user.role' })]),
  done('ok', { me: 'me' }),
]);
const meSave = flow('me_save', [input('name', true), input('phone'), input('address')], [
  ...asMe,
  update('member', 'me.id', { name: 'trim(input.name)', phone: 'input.phone', address: 'input.address' }),
  done('Profile saved'),
]);

const book = flow('book', [input('service', true), input('day', true), input('slot', true), input('name', true), input('phone', true), input('address', true), input('code')], [
  ...asMe,
  when('input.day < indiaToday()', [fail('Pick a date from today')]),
  one('service', 's', [where('id', 'input.service')]),
  when('!s', [fail('This service was removed')]),
  set('fee', '0'),
  when(`s.price < ${FREE_VISIT_FROM}`, [set('fee', `${VISIT_FEE}`)]),
  set('off', '0'),
  when('trim(input.code) != ""', [
    one('offer', 'o', [where('code', 'upper(trim(input.code))')]),
    when('!o', [fail('That coupon code does not exist')]),
    set('off', 'round(s.price * o.percent / 100)'),
  ]),
  create('job', { customer: 'user.id', name: 'trim(input.name)', phone: 'input.phone', address: 'input.address', service: 's.id', title: 's.name', day: 'input.day', slot: 'input.slot', price: 's.price', fee: 'fee', discount: 'off', total: 's.price + fee - off', stage: '0', state: '"Open"' }),
  when('me.phone == ""', [update('member', 'me.id', { phone: 'input.phone', address: 'input.address' })]),
  done('Booking confirmed', { total: 's.price + fee - off' }),
]);

/** Owner: every booking. Technician: the jobs given to them. Customer: their own. */
const jobList = flow('job_list', [], [
  when(owner, [find('job', 'items'), done('', { items: 'items' })]),
  when('user.role == "technician"', [find('job', 'items', [where('worker', 'user.id')]), done('', { items: 'items' })]),
  find('job', 'items', [where('customer', 'user.id')]),
  done('', { items: 'items' }),
]);
const assign = flow('job_assign', [input('id', true), input('worker', true)], [
  one('job', 'j', [where('id', 'input.id')]),
  when('!j', [fail('This booking was removed')]),
  one('member', 'w', [where('uid', 'input.worker')]),
  when('!w || w.role != "technician"', [fail('Make this person a technician in the Control Panel first')]),
  update('job', 'j.id', { worker: 'w.uid', who: 'w.name' }),
  done('Assigned'),
], 'role:admin');
/** One step forward. The last step closes the job; the final amount may differ (per kg, spare parts). */
const next = flow('job_next', [input('id', true), input('amount'), input('pay')], [
  one('job', 'j', [where('id', 'input.id')]),
  when('!j || j.state != "Open"', [fail('This job is already closed')]),
  when(`user.role == "technician" && j.worker != user.id`, [fail('This job is not yours')]),
  set('step', 'j.stage + 1'),
  update('job', 'j.id', { stage: 'step' }),
  when('step >= 3', [
    update('job', 'j.id', { state: '"Done"', pay: 'input.pay' }),
    when('input.amount != ""', [
      when('number(input.amount) < 0', [fail('The amount cannot be negative')]),
      update('job', 'j.id', { total: 'number(input.amount)' }),
    ]),
  ]),
  done('Saved'),
], 'role:technician');
const cancel = flow('job_cancel', [input('id', true)], [
  one('job', 'j', [where('id', 'input.id')]),
  when(`!j || (j.customer != user.id && user.role != "admin")`, [fail('This is not your booking')]),
  when('j.state != "Open" || j.stage > 0', [fail('This booking can no longer be cancelled')]),
  update('job', 'j.id', { state: '"Cancelled"' }),
  done('Booking cancelled'),
]);
const reviewAdd = flow('review_add', [input('job', true), input('stars', true, 'number'), input('text')], [
  ...asMe,
  one('job', 'j', [where('id', 'input.job')]),
  when('!j || j.customer != user.id', [fail('This is not your booking')]),
  when('j.state != "Done"', [fail('You can rate a visit after it is done')]),
  when('input.stars < 1 || input.stars > 5', [fail('Give 1 to 5 stars')]),
  one('review', 'old', [where('job', 'j.id')]),
  when('old', [fail('You already rated this visit')]),
  create('review', { job: 'j.id', name: 'me.name', title: 'j.title', stars: 'input.stars', text: 'input.text' }),
  done('Thank you for your review'),
]);

const list = (table, access = 'user') => api(`${table}_list`, table, 'list', access, { sort: { field: 'createdAt', dir: 'desc' }, limit: 200 });
const writes = (table) => [api(`${table}_add`, table, 'create', 'role:admin'), api(`${table}_edit`, table, 'update', 'role:admin'), api(`${table}_remove`, table, 'delete', 'role:admin')];

export const SERVICE_APIS = [
  api('service_list', 'service', 'list', 'user', { sort: { field: 'createdAt', dir: 'asc' }, limit: 200 }),
  list('offer'), list('review'), list('info'), list('member', 'role:admin'),
  ...writes('service'), ...writes('offer'), ...writes('info'),
  api('review_remove', 'review', 'delete', 'role:admin'),
  me, meSave, book, jobList, assign, next, cancel, reviewAdd,
];

/** The services a new app starts with, so booking works on the first day. The owner changes them in the app. */
export function serviceSample(kind) {
  return {
    services: serviceKindOf(kind).items.map(([name, about, price, icon]) => ({ name, about, price, icon })),
    offers: [{ title: 'Welcome offer', code: 'WELCOME10', percent: 10 }],
  };
}
