// The fixed backend of the rental, project, courier, visiting card, directory and marketplace apps (bizKinds.js).
// Prices, the deposit, double bookings and who may see what are decided here, on the server.
import { bizKindOf } from './bizKinds.js';

const text = (name, more = {}) => ({ name, type: 'text', ...more });
const long = (name, more = {}) => ({ name, type: 'long', ...more });
const num = (name, more = {}) => ({ name, type: 'number', ...more });
const need = { required: true };

export const bizRoles = (id) => (bizKindOf(id).staff ? ['staff'] : []);

export const BIZ_TABLES = [
  { name: 'member', fields: [text('uid', need), text('name'), text('email'), text('role'), text('phone'), long('address')] },
  { name: 'item', fields: [text('name', need), long('about'), num('price', { min: 0 }), text('tag'), text('area'), text('phone'), text('photo'), text('seller'), text('status')] },
  { name: 'booking', fields: [text('customer'), text('seller'), text('name'), text('phone'), text('item'), text('title'), long('pickup'), long('dropat'), text('day'), num('qty'), long('note'), long('reply'), num('price'), num('fee'), num('total'), num('stage'), text('state'), text('worker'), text('who')] },
  { name: 'info', fields: [text('title', need), text('role'), long('about'), text('phone'), text('email'), long('address'), text('timing'), text('url'), text('photo')] },
  { name: 'fav', fields: [text('uid', need), text('item', need)] },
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
const remove = (table, id) => ({ type: 'delete', table, id });
const set = (name, value) => ({ type: 'set', name, value });
const when = (cond, then, other) => ({ type: 'if', cond, then, ...(other ? { else: other } : {}) });
const fail = (message) => ({ type: 'fail', message: `"${message}"` });
const done = (message, data = {}) => ({ type: 'return', message: `"${message}"`, data: Object.entries(data).map(([key, value]) => ({ key, value })) });
const items = (table, conds = []) => [find(table, 'items', conds), done('', { items: 'items' })];

const ADMIN = 'user.role == "admin"';

export function bizApis(id) {
  const kind = bizKindOf(id);
  const { engine } = kind;
  const listing = engine === 'listing';
  const open = engine === 'card' ? 'public' : 'user';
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

  // What is on offer. In a directory or marketplace anyone may post; the admin approves before others see it.
  const itemList = flow('item_list', [], items('item', [where('status', '"Live"')]), open);
  const fields = { name: 'trim(input.name)', about: 'input.about', price: 'number(input.price)', tag: 'input.tag', area: 'input.area', phone: 'input.phone', photo: 'input.photo' };
  const itemSave = flow('item_save', [input('id'), input('name', true), input('about'), input('price'), input('tag'), input('area'), input('phone'), input('photo')], [
    when('trim(input.name) == ""', [fail('Write a name')]),
    when('number(input.price) < 0', [fail('The price cannot be negative')]),
    set('status', listing ? `if(${ADMIN}, "Live", "Waiting")` : '"Live"'),
    when('input.id == ""', [create('item', { ...fields, seller: 'user.id', status: 'status' })], [
      one('item', 'it', [where('id', 'input.id')]),
      when(`!it || (it.seller != user.id && user.role != "admin")`, [fail('This is not yours to change')]),
      when(ADMIN, [set('status', 'it.status')]),
      update('item', 'it.id', { ...fields, status: 'status' }),
    ]),
    done(listing ? 'Saved. It shows after approval.' : 'Saved'),
  ], listing ? 'user' : 'role:admin');
  const itemRemove = flow('item_remove', [input('id', true)], [
    one('item', 'it', [where('id', 'input.id')]),
    when(`!it || (it.seller != user.id && user.role != "admin")`, [fail('This is not yours to remove')]),
    remove('item', 'it.id'),
    done('Removed'),
  ], listing ? 'user' : 'role:admin');

  // A booking, trip, enquiry, parcel or message. The amount always comes from the item in the database.
  const who = { customer: 'user.id', name: 'trim(input.name)', phone: 'input.phone', stage: '0', state: '"Open"' };
  const named = [when('trim(input.name) == "" || trim(input.phone) == ""', [fail('Write your name and mobile number')])];
  const chosen = [one('item', 'it', [where('id', 'input.item')]), when('!it || it.status != "Live"', [fail('This is no longer available')])];
  const booked = { ...who, item: 'it.id', title: 'it.name', price: 'it.price' };
  const add = {
    rent: [
      ...named, ...chosen,
      when('input.day == "" || input.day < indiaToday()', [fail('Pick a pickup date from today')]),
      set('qty', 'floor(number(input.qty))'),
      when('qty < 1 || qty > 30', [fail('Choose 1 to 30 days')]),
      find('booking', 'taken', [where('item', 'it.id'), where('state', '"Open"')]),
      { type: 'each', list: 'taken', as: 'b', steps: [when('input.day < addDays(b.day, b.qty) && b.day < addDays(input.day, qty)', [fail('This one is already booked on those days')])] },
      create('booking', { ...booked, day: 'input.day', qty: 'qty', fee: `${kind.deposit}`, total: `it.price * qty + ${kind.deposit}` }),
      done('Booking requested', { total: `it.price * qty + ${kind.deposit}` }),
    ],
    project: [
      ...named, ...chosen,
      ...(kind.slots.length ? [
        when('input.day == "" || input.day < indiaToday()', [fail('Pick a date from today')]),
        when('input.pickup == ""', [fail('Pick a time')]),
        find('booking', 'taken', [where('day', 'input.day'), where('state', '"Open"')]),
        { type: 'each', list: 'taken', as: 'b', steps: [when('b.pickup == input.pickup', [fail('That time is already booked')])] },
      ] : []),
      create('booking', { ...booked, day: 'input.day', pickup: 'input.pickup', note: 'input.note', total: 'it.price' }),
      done('Request sent', { total: 'it.price' }),
    ],
    courier: [
      ...named, ...chosen,
      when('trim(input.pickup) == "" || trim(input.dropat) == ""', [fail('Write both addresses')]),
      create('booking', { ...booked, day: 'indiaToday()', pickup: 'input.pickup', dropat: 'input.dropat', note: 'input.note', total: 'it.price' }),
      done('Pickup booked', { total: 'it.price' }),
    ],
    card: [
      ...named,
      when('trim(input.note) == ""', [fail('Write your message')]),
      create('booking', { ...who, title: '"Message"', day: 'indiaToday()', note: 'input.note', total: '0' }),
      done('Message sent'),
    ],
    listing: [
      ...named, ...chosen,
      when('trim(input.note) == ""', [fail('Write your message')]),
      when('it.seller == user.id', [fail('This is your own post')]),
      create('booking', { ...who, item: 'it.id', title: 'it.name', seller: 'it.seller', day: 'indiaToday()', note: 'input.note', total: '0' }),
      done('Message sent'),
    ],
  }[engine];
  const addInputs = ['item', 'name', 'phone', 'day', 'qty', 'note', 'pickup', 'dropat'].map((n) => input(n));
  const orderAdd = flow('booking_add', addInputs, add, open);

  /** Owner: everything. Team member or rider: what was given to them. Anyone else: their own. */
  const orderList = flow('booking_list', [], [
    when(ADMIN, items('booking')),
    when('user.role == "staff"', items('booking', [where('worker', 'user.id')])),
    ...items('booking', [where('customer', 'user.id')]),
  ]);

  const list = (table, access) => api(`${table}_list`, table, 'list', access, { sort: { field: 'createdAt', dir: 'desc' }, limit: 200 });
  const apis = [
    me, meSave, itemList, itemSave, itemRemove, orderAdd, orderList,
    list('info', open), list('member', 'role:admin'),
    api('info_add', 'info', 'create', 'role:admin'), api('info_edit', 'info', 'update', 'role:admin'), api('info_remove', 'info', 'delete', 'role:admin'),
    api('booking_remove', 'booking', 'delete', 'role:admin'),
  ];

  if (kind.flow.length) {
    const last = kind.flow.length - 1;
    apis.push(
      flow('booking_assign', [input('id', true), input('worker', true)], [
        one('booking', 'b', [where('id', 'input.id')]),
        when('!b', [fail('This was removed')]),
        one('member', 'w', [where('uid', 'input.worker')]),
        when('!w || w.role != "staff"', [fail('Give this person the staff role in the Control Panel first')]),
        update('booking', 'b.id', { worker: 'w.uid', who: 'w.name' }),
        done('Assigned'),
      ], 'role:admin'),
      flow('booking_next', [input('id', true)], [
        one('booking', 'b', [where('id', 'input.id')]),
        when('!b || b.state != "Open"', [fail('This is already closed')]),
        when('user.role == "staff" && b.worker != user.id', [fail('This is not given to you')]),
        set('step', 'b.stage + 1'),
        update('booking', 'b.id', { stage: 'step' }),
        when(`step >= ${last}`, [update('booking', 'b.id', { state: '"Done"' })]),
        done('Saved'),
      ], 'role:staff'),
      flow('booking_cancel', [input('id', true)], [
        one('booking', 'b', [where('id', 'input.id')]),
        when('!b || (b.customer != user.id && user.role != "admin")', [fail('This is not yours')]),
        when('b.state != "Open" || b.stage > 0', [fail('This can no longer be cancelled')]),
        update('booking', 'b.id', { state: '"Cancelled"' }),
        done('Cancelled'),
      ]),
    );
  }

  if (listing) {
    apis.push(
      flow('item_mine', [], items('item', [where('seller', 'user.id')])),
      flow('item_all', [], items('item'), 'role:admin'),
      flow('item_approve', [input('id', true)], [
        one('item', 'it', [where('id', 'input.id')]),
        when('!it', [fail('This was removed')]),
        update('item', 'it.id', { status: '"Live"' }),
        done('Approved'),
      ], 'role:admin'),
      flow('booking_in', [], items('booking', [where('seller', 'user.id')])),
      flow('booking_reply', [input('id', true), input('reply', true)], [
        one('booking', 'b', [where('id', 'input.id')]),
        when('!b || (b.seller != user.id && user.role != "admin")', [fail('This message is not for you')]),
        update('booking', 'b.id', { reply: 'input.reply' }),
        done('Reply sent'),
      ]),
      flow('fav_list', [], [find('fav', 'items', [], { mine: true }), done('', { items: 'items' })]),
      flow('fav_toggle', [input('item', true)], [
        one('fav', 'f', [where('item', 'input.item')], { mine: true }),
        when('!f', [create('fav', { uid: 'user.id', item: 'input.item' }), done('Saved to your list')]),
        remove('fav', 'f.id'),
        done('Removed from your list'),
      ]),
    );
  }
  return apis;
}

/** What a new app starts with, so it does not open empty. The owner changes all of it in the app. */
export function bizSample(id) {
  const kind = bizKindOf(id);
  return {
    items: kind.items.map(([name, about, price, tag]) => ({ name, about, price, tag, status: 'Live', seller: '', area: kind.engine === 'listing' ? 'Main Market' : '', phone: '', photo: '' })),
    info: [{ title: kind.engine === 'card' ? 'Your Name' : kind.name, role: kind.engine === 'card' ? 'Your work' : kind.tagline, about: kind.engine === 'card' ? 'Write two lines about what you do.' : '', phone: '', email: '', address: '', timing: '', url: '', photo: '' }],
  };
}
