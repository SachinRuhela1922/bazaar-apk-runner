// The fixed backend of the community apps (clubKinds.js). Who may read, write and remove is decided here, on the
// server. The app's owner makes one account "admin" in the Backend panel.
import { clubKindOf } from './clubKinds.js';

const text = (name, more = {}) => ({ name, type: 'text', ...more });
const long = (name) => ({ name, type: 'long' });
const num = (name) => ({ name, type: 'number' });
export const CLUB_TABLES = [
  { name: 'member', fields: [text('uid', { required: true }), text('name'), text('role'), text('status')] },
  { name: 'entry', fields: [text('kind', { required: true }), text('parent'), text('uid'), text('who'), text('title'), long('body'), text('extra'), text('link'), text('photo'), text('day'), text('num'), text('num2'), num('likes'), text('status')] },
  { name: 'mark', fields: [text('uid', { required: true }), text('entry', { required: true })] },
];

const flow = (name, inputs, steps) => ({ name, op: 'flow', access: 'user', inputs, steps });
const input = (name, required = false, type = 'text') => ({ name, type, required });
const where = (field, value) => ({ field, cmp: 'eq', value });
const find = (table, as, conds = [], more = {}) => ({ type: 'find', table, as, where: conds, limit: 200, sort: { field: 'createdAt', dir: 'desc' }, ...more });
const one = (table, as, conds = []) => find(table, as, conds, { first: true });
const pairs = (values) => Object.entries(values).map(([field, value]) => ({ field, value }));
const create = (table, values, as = '') => ({ type: 'create', table, values: pairs(values), as });
const update = (table, id, values) => ({ type: 'update', table, id, values: pairs(values) });
const set = (name, value) => ({ type: 'set', name, value });
const when = (cond, then, other) => ({ type: 'if', cond, then, ...(other ? { else: other } : {}) });
const fail = (message) => ({ type: 'fail', message: `"${message}"` });
const done = (data = {}) => ({ type: 'return', message: '""', data: Object.entries(data).map(([key, value]) => ({ key, value })) });

const ADMIN = 'user.role == "admin"';

export function clubApis(id) {
  const kind = clubKindOf(id);
  const any = (list) => (list.length ? `(${list.map((p) => `input.kind == "${p.id}"`).join(' || ')})` : 'false');
  const known = any(kind.parts);
  const byAdmin = any(kind.parts.filter((p) => p.by === 'admin'));
  const review = any(kind.parts.filter((p) => p.review));
  const own = any(kind.parts.filter((p) => p.own));
  const personal = kind.parts.filter((p) => p.forMember);
  const forMember = any(personal);
  const personalRow = personal.length ? `(${personal.map((p) => `it.kind == "${p.id}"`).join(' || ')})` : 'false';
  const adults = kind.parts.filter((p) => p.adult).map((p) => when(`input.kind == "${p.id}" && number(input.${p.adult}) < 18`, [fail('Only for people aged 18 or older')]));
  // Every call but the first needs an account the admin has let in.
  const inside = [one('member', 'me', [where('uid', 'user.id')]), when(`!(${ADMIN}) && (!me || me.status != "Live")`, [fail('Your account is waiting for approval')])];
  return [
    flow('club_me', [], [
      one('member', 'me', [where('uid', 'user.id')]),
      when('!me', [set('status', kind.wait ? `if(${ADMIN}, "Live", "Waiting")` : '"Live"'), create('member', { uid: 'user.id', name: 'user.name', role: 'user.role', status: 'status' }, 'me')], [
        when('me.role != user.role', [update('member', 'me.id', { role: 'user.role' })]),
      ]),
      one('member', 'me', [where('uid', 'user.id')]),
      done({ me: 'me' }),
    ]),
    flow('club_list', [input('kind', true)], [
      ...inside,
      when(`!${known}`, [fail('Unknown list')]),
      when(ADMIN, [find('entry', 'items', [where('kind', 'input.kind')])], [
        when(own, [find('entry', 'items', [where('kind', 'input.kind'), where('uid', 'user.id')])], [find('entry', 'items', [where('kind', 'input.kind'), where('status', '"Live"')])]),
      ]),
      find('entry', 'waiting', [where('kind', 'input.kind'), where('uid', 'user.id'), where('status', '"Waiting"')]),
      find('mark', 'marks', [where('uid', 'user.id')]),
      done({ items: 'items', waiting: 'waiting', marks: 'marks' }),
    ]),
    flow('club_save', [input('id'), input('kind', true), input('parent'), input('title'), input('body', false, 'long'), input('extra'), input('link'), input('photo'), input('day'), input('num'), input('num2'), input('member')], [
      ...inside,
      when(`!${known}`, [fail('Unknown list')]),
      when(`${byAdmin} && !(${ADMIN})`, [fail('Only the admin can add this')]),
      when(`${forMember} && !(${ADMIN})`, [fail('Only the admin can change this')]),
      when('trim(input.title) == "" && trim(input.body) == "" && input.day == ""', [fail('Write something first')]),
      ...adults,
      // A day off cannot be written after the delivery, or the bill could be cut afterwards.
      ...(kind.meter ? [when(`input.kind == "${kind.meter.skip}" && !(${ADMIN}) && input.day < indiaToday()`, [fail('Choose today or a later date')])] : []),
      when('input.id == ""', [
        set('status', `if(${review} && !(${ADMIN}), "Waiting", "Live")`),
        set('owner', 'user.id'),
        set('name', 'me.name'),
        when(forMember, [
          one('member', 'them', [where('uid', 'input.member')]),
          when('!them', [fail('Choose a member')]),
          set('owner', 'them.uid'),
          set('name', 'them.name'),
        ]),
        create('entry', { kind: 'input.kind', parent: 'input.parent', uid: 'owner', who: 'name', title: 'trim(input.title)', body: 'trim(input.body)', extra: 'input.extra', link: 'trim(input.link)', photo: 'trim(input.photo)', day: 'input.day', num: 'input.num', num2: 'input.num2', likes: '0', status: 'status' }),
      ], [
        one('entry', 'it', [where('id', 'input.id')]),
        when(`!it || it.kind != input.kind || (it.uid != user.id && !(${ADMIN}))`, [fail('This is not yours to change')]),
        set('status', `if(${review} && !(${ADMIN}), "Waiting", it.status)`),
        update('entry', 'it.id', { title: 'trim(input.title)', body: 'trim(input.body)', extra: 'input.extra', link: 'trim(input.link)', photo: 'trim(input.photo)', day: 'input.day', num: 'input.num', num2: 'input.num2', status: 'status' }),
      ]),
      done(),
    ]),
    flow('club_remove', [input('id', true)], [
      ...inside,
      one('entry', 'it', [where('id', 'input.id')]),
      when(`!it || (it.uid != user.id && !(${ADMIN})) || (${personalRow} && !(${ADMIN}))`, [fail('This is not yours to remove')]),
      { type: 'delete', table: 'entry', id: 'it.id' },
      done(),
    ]),
    flow('club_mark', [input('id', true)], [
      ...inside,
      one('entry', 'it', [where('id', 'input.id')]),
      when(`!it || (it.status != "Live" && !(${ADMIN}))`, [fail('This is not there any more')]),
      one('mark', 'mine', [where('uid', 'user.id'), where('entry', 'it.id')]),
      when('!mine', [create('mark', { uid: 'user.id', entry: 'it.id' }), update('entry', 'it.id', { likes: 'number(it.likes) + 1' })], [
        { type: 'delete', table: 'mark', id: 'mine.id' },
        update('entry', 'it.id', { likes: 'number(it.likes) - 1' }),
      ]),
      done(),
    ]),
    flow('club_approve', [input('id', true), input('table', true), input('status', true)], [
      when(`!(${ADMIN})`, [fail('Only the admin can do this')]),
      when('input.status != "Live" && input.status != "Waiting" && input.status != "Blocked"', [fail('Unknown status')]),
      when('input.table == "member"', [update('member', 'input.id', { status: 'input.status' })], [update('entry', 'input.id', { status: 'input.status' })]),
      done(),
    ]),
    flow('club_members', [], [
      ...inside,
      // In the new community apps only the admin may list who else is a member.
      ...(kind.sample ? [when(`!(${ADMIN})`, [fail('Only the admin can see members')])] : []),
      when(ADMIN, [find('member', 'items')], [find('member', 'items', [where('status', '"Live"')])]),
      done({ items: 'items' }),
    ]),
  ];
}
