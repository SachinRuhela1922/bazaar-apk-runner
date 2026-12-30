// The fixed backend of the productivity and utility apps: a private backup of what each person keeps in the app.
// The app works without it; signing in copies the data here, in parts, and back to another phone.
const need = { required: true };
export const TOOL_TABLES = [
  { name: 'backup', fields: [{ name: 'uid', type: 'text', ...need }, { name: 'part', type: 'number' }, { name: 'data', type: 'long' }, { name: 'at', type: 'number' }] },
];

const input = (name, type = 'text') => ({ name, type, required: true });
const flow = (name, inputs, steps) => ({ name, op: 'flow', access: 'user', inputs, steps });
const where = (field, value) => ({ field, cmp: 'eq', value });
const pairs = (values) => Object.entries(values).map(([field, value]) => ({ field, value }));
const done = (data = {}) => ({ type: 'return', message: '""', data: Object.entries(data).map(([key, value]) => ({ key, value })) });
const fail = (message) => ({ type: 'fail', message: `"${message}"` });
const when = (cond, then, other) => ({ type: 'if', cond, then, ...(other ? { else: other } : {}) });

export const TOOL_APIS = [
  flow('backup_get', [], [
    { type: 'find', table: 'backup', as: 'items', mine: true, where: [], sort: { field: 'part', dir: 'asc' }, limit: 200 },
    done({ items: 'items' }),
  ]),
  flow('backup_put', [input('part', 'number'), input('parts', 'number'), input('data', 'long'), input('at', 'number')], [
    when('number(input.parts) < 1 || number(input.parts) > 150', [fail('There is too much data to back up')]),
    { type: 'find', table: 'backup', as: 'row', mine: true, first: true, where: [where('part', 'number(input.part)')] },
    when('!row', [{ type: 'create', table: 'backup', values: pairs({ uid: 'user.id', part: 'number(input.part)', data: 'input.data', at: 'number(input.at)' }) }], [
      { type: 'update', table: 'backup', id: 'row.id', values: pairs({ data: 'input.data', at: 'number(input.at)' }) },
    ]),
    // After the last part, parts left over from a bigger backup go.
    when('number(input.part) == number(input.parts) - 1', [
      { type: 'find', table: 'backup', as: 'extra', mine: true, where: [{ field: 'part', cmp: 'gte', value: 'number(input.parts)' }], limit: 150 },
      { type: 'each', list: 'extra', as: 'x', steps: [{ type: 'delete', table: 'backup', id: 'x.id' }] },
    ]),
    done(),
  ]),
];
