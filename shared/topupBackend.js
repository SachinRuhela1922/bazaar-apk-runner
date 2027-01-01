// The fixed backend of the game top-up shop. The price of an order always comes from the database, never the phone.
import { ORDER_STATES, PACK_KINDS } from './topupDesigns.js';

const text = (name, more = {}) => ({ name, type: 'text', ...more });
const long = (name, more = {}) => ({ name, type: 'long', ...more });
const num = (name, more = {}) => ({ name, type: 'number', ...more });
const need = { required: true };

export const TOPUP_TABLES = [
  { name: 'pack', fields: [text('name', need), text('kind', need), num('price', { min: 0 }), text('about'), text('badge'), text('status')] },
  { name: 'purchase', fields: [text('customer'), text('pack'), text('title'), num('price'), text('player', need), text('nick'), text('contact'), long('note'), text('state')] },
  { name: 'info', fields: [text('title', need), text('telegram'), long('about'), long('pay'), text('hours')] },
];

const api = (name, table, op, access, more = {}) => ({ name, table, op, access, ...more });
const flow = (name, inputs, steps, access = 'user') => ({ name, op: 'flow', access, inputs, steps });
const input = (name, required = false) => ({ name, type: 'text', required });
const where = (field, value, cmp = 'eq') => ({ field, cmp, value });
const find = (table, as, conds = [], more = {}) => ({ type: 'find', table, as, where: conds, limit: 200, ...more });
const one = (table, as, conds) => find(table, as, conds, { first: true });
const pairs = (values) => Object.entries(values).map(([field, value]) => ({ field, value }));
const create = (table, values) => ({ type: 'create', table, values: pairs(values), as: '' });
const update = (table, id, values) => ({ type: 'update', table, id, values: pairs(values) });
const when = (cond, then, other) => ({ type: 'if', cond, then, ...(other ? { else: other } : {}) });
const fail = (message) => ({ type: 'fail', message: `"${message}"` });
const done = (message, data = {}) => ({ type: 'return', message: `"${message}"`, data: Object.entries(data).map(([key, value]) => ({ key, value })) });

const ADMIN = 'user.role == "admin"';
const KIND_OK = PACK_KINDS.map(([id]) => `input.kind == "${id}"`).join(' || ');
const STATE_OK = ORDER_STATES.map((s) => `input.state == "${s}"`).join(' || ');

export const TOPUP_APIS = [
  flow('me', [], [done('ok', { role: 'user.role' })]),
  // Everyone sees the packs on sale; the admin also sees the hidden ones.
  flow('pack_list', [], [
    when(ADMIN, [find('pack', 'items'), done('', { items: 'items' })]),
    find('pack', 'items', [where('status', '"Live"')]),
    done('', { items: 'items' }),
  ], 'public'),
  flow('pack_save', [input('id'), input('name', true), input('kind', true), input('price', true), input('about'), input('badge'), input('status')], [
    when('trim(input.name) == ""', [fail('Paket nomini yozing')]),
    when(`!(${KIND_OK})`, [fail('Paket turini tanlang')]),
    when('number(input.price) <= 0', [fail('Narxni to‘g‘ri yozing')]),
    { type: 'set', name: 'status', value: 'if(input.status == "Hidden", "Hidden", "Live")' },
    when('input.id == ""', [create('pack', { name: 'trim(input.name)', kind: 'input.kind', price: 'number(input.price)', about: 'input.about', badge: 'input.badge', status: 'status' })], [
      update('pack', 'input.id', { name: 'trim(input.name)', kind: 'input.kind', price: 'number(input.price)', about: 'input.about', badge: 'input.badge', status: 'status' }),
    ]),
    done('Saqlandi'),
  ], 'role:admin'),
  flow('order_add', [input('pack', true), input('player', true), input('nick'), input('contact', true), input('note')], [
    one('pack', 'p', [where('id', 'input.pack')]),
    when('!p || p.status != "Live"', [fail('Bu paket hozir sotuvda yo‘q')]),
    when('number(input.player) < 100000', [fail('Free Fire ID raqamini to‘g‘ri yozing')]),
    when('trim(input.contact) == ""', [fail('Telegram yoki telefon raqamingizni yozing')]),
    create('purchase', { customer: 'user.id', pack: 'p.id', title: 'p.name', price: 'p.price', player: 'trim(input.player)', nick: 'input.nick', contact: 'trim(input.contact)', note: 'input.note', state: `"${ORDER_STATES[0]}"` }),
    done('Buyurtma qabul qilindi', { title: 'p.name', price: 'p.price' }),
  ]),
  flow('order_list', [], [
    when(ADMIN, [find('purchase', 'items'), done('', { items: 'items' })]),
    find('purchase', 'items', [where('customer', 'user.id')]),
    done('', { items: 'items' }),
  ]),
  flow('order_state', [input('id', true), input('state', true)], [
    when(`!(${STATE_OK})`, [fail('Holat noto‘g‘ri')]),
    update('purchase', 'input.id', { state: 'input.state' }),
    done('Saqlandi'),
  ], 'role:admin'),
  api('info_list', 'info', 'list', 'public', { sort: { field: 'createdAt', dir: 'asc' }, limit: 5 }),
  api('info_add', 'info', 'create', 'role:admin'),
  api('info_edit', 'info', 'update', 'role:admin'),
  api('pack_remove', 'pack', 'delete', 'role:admin'),
];

/** What a new shop starts with. The prices are only examples: the owner changes them in the admin panel. */
export function topupSample() {
  const pack = (name, kind, price, about = '', badge = '') => ({ name, kind, price, about, badge, status: 'Live' });
  return {
    packs: [
      pack('100 olmos', 'olmos', 14000), pack('310 olmos', 'olmos', 42000, '', 'Ommabop'), pack('520 olmos', 'olmos', 68000),
      pack('1060 olmos', 'olmos', 135000, '', 'Foydali'), pack('2180 olmos', 'olmos', 270000), pack('5600 olmos', 'olmos', 680000),
      pack('Haftalik vaucher', 'haftalik', 25000, '7 kun davomida har kuni olmos'),
      pack('Oylik vaucher', 'oylik', 110000, '30 kun davomida har kuni olmos', 'Foydali'),
      pack('Booyah Pass', 'booyah', 35000, 'Joriy mavsum mukofotlari'),
    ],
    info: { title: '24/7 ALMAZ SERVIS', telegram: '', about: 'Olmos va vaucherlar tez va ishonchli. Buyurtma bering, Telegram orqali tasdiqlaymiz.', pay: '', hours: '24/7' },
  };
}
