// The fixed backend of the learning apps (eduKinds.js). Right answers, scores, who may add content
// and which paid course is open are all decided here, on the server.
import { eduKindOf } from './eduKinds.js';

const text = (name, more = {}) => ({ name, type: 'text', ...more });
const long = (name, more = {}) => ({ name, type: 'long', ...more });
const num = (name, more = {}) => ({ name, type: 'number', ...more });
const need = { required: true };

export const EDU_ROLES = ['teacher'];

export const EDU_TABLES = [
  { name: 'member', fields: [text('uid', need), text('name'), text('email'), text('role')] },
  { name: 'unit', fields: [text('title', need), long('about'), text('tag'), num('price', { min: 0 }), num('minutes', { min: 0 }), num('negative', { min: 0 }), text('maker')] },
  { name: 'piece', fields: [text('unit', need), text('type'), long('title'), long('body'), text('a'), text('b'), text('c'), text('d'), text('url')] },
  { name: 'answer', fields: [text('piece', need), text('unit'), text('right'), long('why')] },
  { name: 'result', fields: [text('uid'), text('unit'), text('title'), text('name'), num('score'), num('total'), num('right'), num('wrong')] },
  { name: 'mark', fields: [text('uid'), text('unit'), text('piece'), text('kind')] },
  { name: 'enrol', fields: [text('uid'), text('name'), text('unit'), text('title'), num('price'), text('ref'), text('status')] },
  { name: 'task', fields: [text('uid'), text('title', need), text('subject'), text('day'), num('minutes', { min: 0 }), text('done')] },
  { name: 'info', fields: [text('upi'), text('phone'), long('about')] },
];

const input = (name, required = false, type = 'text') => ({ name, type, required });
const flow = (name, inputs, steps, access = 'user') => ({ name, op: 'flow', access, inputs, steps });
const where = (field, value, cmp = 'eq') => ({ field, cmp, value });
const find = (table, as, conds = [], more = {}) => ({ type: 'find', table, as, where: conds, limit: 200, ...more });
const one = (table, as, conds = [], more = {}) => find(table, as, conds, { first: true, ...more });
const pairs = (values) => Object.entries(values).map(([field, value]) => ({ field, value }));
const create = (table, values, as = '') => ({ type: 'create', table, values: pairs(values), as });
const update = (table, id, values) => ({ type: 'update', table, id, values: pairs(values) });
const remove = (table, id) => ({ type: 'delete', table, id });
const set = (name, value) => ({ type: 'set', name, value });
const each = (list, as, steps) => ({ type: 'each', list, as, steps });
const when = (cond, then, other) => ({ type: 'if', cond, then, ...(other ? { else: other } : {}) });
const fail = (message) => ({ type: 'fail', message: `"${message}"` });
const done = (message, data = {}) => ({ type: 'return', message: `"${message}"`, data: Object.entries(data).map(([key, value]) => ({ key, value })) });
const oldest = { sort: { field: 'createdAt', dir: 'asc' } };

const STAFF = '(user.role == "admin" || user.role == "teacher")';

export function eduApis(id) {
  const { engine } = eduKindOf(id);
  const own = engine === 'cards'; // learners may keep their own decks
  const asMe = [one('member', 'me', [], { mine: true }), when('!me', [fail('Open the home screen once, then try again')])];
  const unitById = [one('unit', 'u', [where('id', 'input.unit')]), when('!u', [fail('This was removed')])];
  const mayEdit = when(`!${STAFF} && u.maker != user.id`, [fail('You cannot change this')]);
  // A paid unit opens for staff and for someone whose payment the admin has accepted.
  const locked = [
    set('locked', '0'),
    when(`number(u.price) > 0 && !${STAFF}`, [
      one('enrol', 'e', [where('unit', 'u.id'), where('status', '"Active"')], { mine: true }),
      when('!e', [set('locked', '1')]),
    ]),
  ];

  const apis = [
    flow('me', [], [
      one('member', 'me', [], { mine: true }),
      when('!me', [create('member', { uid: 'user.id', name: 'user.name', email: 'user.email', role: 'user.role' }, 'me')]),
      when('me.role != user.role', [update('member', 'me.id', { role: 'user.role' })]),
      done('ok', { me: 'me' }),
    ]),
  ];

  if (engine === 'planner') {
    apis.push(
      flow('task_list', [], [find('task', 'items', [], { mine: true }), done('', { items: 'items' })]),
      flow('task_save', [input('id'), input('title', true), input('subject'), input('day'), input('minutes'), input('done')], [
        when('trim(input.title) == ""', [fail('Write what you will study')]),
        when('input.id == ""', [create('task', { uid: 'user.id', title: 'trim(input.title)', subject: 'input.subject', day: 'input.day', minutes: 'number(input.minutes)', done: 'input.done' })], [
          one('task', 't', [where('id', 'input.id')], { mine: true }),
          when('!t', [fail('This was removed')]),
          update('task', 't.id', { title: 'trim(input.title)', subject: 'input.subject', day: 'input.day', minutes: 'number(input.minutes)', done: 'input.done' }),
        ]),
        done('Saved'),
      ]),
      flow('task_remove', [input('id', true)], [
        one('task', 't', [where('id', 'input.id')], { mine: true }),
        when('!t', [fail('This was removed')]),
        remove('task', 't.id'),
        done('Removed'),
      ]),
    );
    return apis;
  }

  const unitFields = { title: 'trim(input.title)', about: 'input.about', tag: 'input.tag', price: 'number(input.price)', minutes: 'number(input.minutes)', negative: 'number(input.negative)' };
  apis.push(
    flow('unit_list', [], [
      find('unit', 'items', [where('maker', '""')], oldest),
      find('unit', 'mine', [where('maker', 'user.id')], oldest),
      done('', { items: 'items', mine: 'mine' }),
    ]),
    flow('unit_save', [input('id'), input('title', true), input('about'), input('tag'), input('price'), input('minutes'), input('negative')], [
      when('trim(input.title) == ""', [fail('Write a title')]),
      when('number(input.price) < 0', [fail('The price cannot be negative')]),
      when('input.id == ""', [
        when(STAFF, [create('unit', { ...unitFields, maker: '""' })], own ? [create('unit', { ...unitFields, price: '0', maker: 'user.id' })] : [fail('Only the teacher can add this')]),
      ], [
        one('unit', 'u', [where('id', 'input.id')]),
        when('!u', [fail('This was removed')]),
        mayEdit,
        update('unit', 'u.id', unitFields),
      ]),
      done('Saved'),
    ]),
    flow('unit_remove', [input('unit', true)], [
      ...unitById, mayEdit,
      find('piece', 'pieces', [where('unit', 'u.id')], { limit: 100 }),
      each('pieces', 'p', [remove('piece', 'p.id')]),
      find('answer', 'keys', [where('unit', 'u.id')], { limit: 100 }),
      each('keys', 'k', [remove('answer', 'k.id')]),
      remove('unit', 'u.id'),
      done('Removed'),
    ]),
    flow('piece_list', [input('unit', true)], [
      ...unitById,
      when(`u.maker != "" && u.maker != user.id && !${STAFF}`, [fail('This is private')]),
      ...locked,
      when('locked == 1', [done('', { items: '""', locked: '1' })]),
      find('piece', 'items', [where('unit', 'u.id')], oldest),
      done('', { items: 'items', locked: '0' }),
    ]),
    flow('piece_save', [input('unit', true), input('type', true), input('title', true, 'long'), input('body', false, 'long'), input('a'), input('b'), input('c'), input('d'), input('url'), input('right'), input('why', false, 'long')], [
      ...unitById, mayEdit,
      when('trim(input.title) == ""', [fail('Fill the first box')]),
      find('piece', 'have', [where('unit', 'u.id')]),
      when('len(have) >= 100', [fail('100 is the most for one. Make another.')]),
      when('input.type == "Q" && (trim(input.a) == "" || trim(input.b) == "" || (input.right != "a" && input.right != "b" && input.right != "c" && input.right != "d"))', [fail('Write two options or more and choose the right one')]),
      create('piece', { unit: 'u.id', type: 'input.type', title: 'input.title', body: 'input.body', a: 'input.a', b: 'input.b', c: 'input.c', d: 'input.d', url: 'input.url' }, 'p'),
      when('input.type == "Q"', [create('answer', { piece: 'p.id', unit: 'u.id', right: 'input.right', why: 'input.why' })]),
      done('Added'),
    ]),
    flow('piece_remove', [input('unit', true), input('id', true)], [
      ...unitById, mayEdit,
      one('piece', 'p', [where('id', 'input.id')]),
      when('!p || p.unit != u.id', [fail('This was removed')]),
      one('answer', 'k', [where('piece', 'p.id')]),
      when('k', [remove('answer', 'k.id')]),
      remove('piece', 'p.id'),
      done('Removed'),
    ]),
    // Which lessons are done, cards known and pages bookmarked.
    flow('mark_list', [], [find('mark', 'items', [], { mine: true }), done('', { items: 'items' })]),
    flow('mark_set', [input('unit', true), input('piece', true), input('kind', true), input('on')], [
      one('mark', 'm', [where('piece', 'input.piece'), where('kind', 'input.kind')], { mine: true }),
      when('input.on == "1"', [when('!m', [create('mark', { uid: 'user.id', unit: 'input.unit', piece: 'input.piece', kind: 'input.kind' })])], [when('m', [remove('mark', 'm.id')])]),
      done('Saved'),
    ]),
  );

  if (engine === 'course' || engine === 'quiz') {
    apis.push(
      // answers looks like |questionId:b|questionId:d|
      flow('quiz_submit', [input('unit', true), input('answers', false, 'long')], [
        ...asMe, ...unitById, ...locked,
        when('locked == 1', [fail('Buy this first')]),
        find('answer', 'keys', [where('unit', 'u.id')]),
        when('len(keys) == 0', [fail('There are no questions yet')]),
        set('right', '0'),
        set('wrong', '0'),
        each('keys', 'k', [
          when('contains(input.answers, "|" + k.piece + ":" + k.right + "|")', [set('right', 'right + 1')], [
            when('contains(input.answers, "|" + k.piece + ":")', [set('wrong', 'wrong + 1')]),
          ]),
        ]),
        set('score', 'right - wrong * number(u.negative)'),
        create('result', { uid: 'user.id', unit: 'u.id', title: 'u.title', name: 'me.name', score: 'score', total: 'len(keys)', right: 'right', wrong: 'wrong' }),
        done('Submitted', { score: 'score', total: 'len(keys)', right: 'right', wrong: 'wrong', keys: 'keys' }),
      ]),
      flow('result_list', [], [find('result', 'items', [], { mine: true }), done('', { items: 'items' })]),
      flow('board', [input('unit', true)], [find('result', 'items', [where('unit', 'input.unit')], { sort: { field: 'score', dir: 'desc' }, limit: 100 }), done('', { items: 'items' })]),
    );
  }

  if (engine === 'course') {
    apis.push(
      flow('enrol_add', [input('unit', true), input('ref', true)], [
        ...asMe, ...unitById,
        when('number(u.price) <= 0', [fail('This one is free')]),
        when('len(trim(input.ref)) < 6', [fail('Write the UPI reference number of your payment')]),
        one('enrol', 'e', [where('unit', 'u.id')], { mine: true }),
        when('e && e.status == "Active"', [fail('You already have this')]),
        when('!e', [create('enrol', { uid: 'user.id', name: 'me.name', unit: 'u.id', title: 'u.title', price: 'u.price', ref: 'trim(input.ref)', status: '"Waiting"' })], [
          update('enrol', 'e.id', { ref: 'trim(input.ref)', status: '"Waiting"' }),
        ]),
        done('Sent. It opens once the payment is checked.'),
      ]),
      flow('enrol_list', [], [
        when('user.role == "admin"', [find('enrol', 'items'), done('', { items: 'items' })]),
        find('enrol', 'items', [], { mine: true }),
        done('', { items: 'items' }),
      ]),
      flow('enrol_decide', [input('id', true), input('ok')], [
        one('enrol', 'e', [where('id', 'input.id')]),
        when('!e', [fail('This was removed')]),
        update('enrol', 'e.id', { status: 'if(input.ok == "1", "Active", "Rejected")' }),
        done('Saved'),
      ], 'role:admin'),
      flow('info_get', [], [find('info', 'items'), done('', { items: 'items' })]),
      flow('info_save', [input('upi'), input('phone')], [
        one('info', 'i'),
        when('!i', [create('info', { upi: 'input.upi', phone: 'input.phone' })], [update('info', 'i.id', { upi: 'input.upi', phone: 'input.phone' })]),
        done('Saved'),
      ], 'role:admin'),
    );
  }
  return apis;
}
