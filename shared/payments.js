// The ready-made payment module: locked payment fields on a table, plus "pay" and "check" logic for one row.
// Used by the editor's "Add online payment" button.

const freeName = (base, taken) => {
  let name = base;
  for (let n = 2; taken.includes(name); n += 1) name = `${base}_${n}`;
  return name;
};

const say = (message, data = []) => ({ type: 'return', message: `'${message}'`, data });
const fail = (message) => ({ type: 'fail', message: `'${message}'` });
const when = (cond, then) => ({ type: 'if', cond, then, else: [] });

export function paymentModule(tables, apis, tableName, amountField) {
  const taken = apis.map((a) => a.name);
  const [pay, check] = [freeName(`pay_${tableName}`, taken), freeName(`check_${tableName}`, taken)];
  const paid = { key: 'pay_status', value: "'paid'" };
  const find = [
    { type: 'find', table: tableName, as: 'row', first: true, mine: true, where: [{ field: 'id', cmp: 'eq', value: 'input.id' }] },
    when('!row', [fail('Not found')]),
    when("row.pay_status == 'paid'", [say('Already paid', [paid])]),
  ];
  const markPaid = [
    { type: 'update', table: tableName, id: 'row.id', values: [{ field: 'pay_status', value: "'paid'" }] },
    say('Payment received', [paid]),
  ];
  const base = { table: '', op: 'flow', access: 'user', inputs: [{ name: 'id', type: 'text', required: true }] };

  return {
    // The amount and the payment fields are locked: app users cannot write them, only rules and logic.
    tables: tables.map((t) => (t.name !== tableName ? t : {
      ...t,
      fields: [
        ...t.fields.map((f) => (f.name === amountField ? { ...f, locked: true } : f)),
        ...[{ name: 'pay_id' }, { name: 'pay_status', default: 'unpaid' }]
          .filter((add) => !t.fields.some((f) => f.name === add.name))
          .map((add) => ({ type: 'text', required: false, locked: true, ...add })),
      ],
    })),
    apis: [...apis,
      { ...base, name: pay, steps: [
        ...find,
        // An earlier link is used again, so tapping "Pay" twice cannot charge twice.
        when('row.pay_id', [
          { type: 'paycheck', id: 'row.pay_id', as: 'old' },
          when(`old.paid && old.amount >= row.${amountField}`, markPaid),
          when(`old.status == 'created' && old.due == row.${amountField}`, [say('Complete your payment', [{ key: 'open', value: 'old.url' }])]),
        ]),
        { type: 'pay', amount: `row.${amountField}`, note: `'${tableName} ' + row.id`, as: 'link', table: tableName, row: 'row.id' },
        { type: 'update', table: tableName, id: 'row.id', values: [{ field: 'pay_id', value: 'link.id' }] },
        say('Pay on the page that opens, then tap Check payment', [{ key: 'open', value: 'link.url' }]),
      ] },
      { ...base, name: check, steps: [
        ...find,
        when('!row.pay_id', [fail('No payment was started')]),
        { type: 'paycheck', id: 'row.pay_id', as: 'payment' },
        when(`!payment.paid || payment.amount < row.${amountField}`, [fail('Payment not received yet')]),
        ...markPaid,
      ] },
    ],
    pay,
    check,
  };
}
