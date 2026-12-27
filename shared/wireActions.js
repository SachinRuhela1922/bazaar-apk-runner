// Makes a generated app work when tapped: forms save on the phone (list, edit, delete), and buttons whose label
// clearly says where they go are connected. Anything unclear is left alone (the build window warns about it).
// The saved records live on the user's phone: schema.localData = { id, apis } (see appdata.js / data.dart).

const INPUTS = new Set(['input', 'floatinginput', 'dropdown', 'datepicker', 'switch', 'checkbox']);
const slug = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 24);
const STOP = new Set(['the', 'and', 'for', 'all', 'my', 'new', 'add', 'view', 'see', 'open', 'go', 'to', 'now', 'your', 'more', 'create', 'manage']);
const words = (s) => String(s || '').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 2 && !STOP.has(w)).map((w) => w.replace(/s$/, ''));
const dead = (a) => !a || a.type === 'none';

function walk(list, visit, parent = null) {
  for (const n of list || []) {
    if (!n || typeof n !== 'object') continue;
    visit(n, list, parent);
    walk(n.children, visit, n);
  }
}

/** The words a person reads on a button or card. */
function labelOf(node) {
  const out = [];
  walk([node], (n) => {
    for (const k of ['text', 'label', 'title']) if (typeof n.props?.[k] === 'string') { out.push(n.props[k]); break; }
  });
  return out.join(' ').slice(0, 120);
}

/** Something that looks tappable: a button, or a box made with a tap action. */
const tappable = (n) => n.type === 'button' || (n.type === 'box' && n.props && 'action' in n.props);

const filled = (n) => n.type === 'box' && !!n.props?.background?.type && n.props.background.type !== 'none';
const iconDot = (n) => filled(n) && n.children?.length === 1 && n.children[0].type === 'icon';

/** Reads as a button or card: a filled card, or a tile (icon in a circle above a word), with nothing else to press inside. */
function looksTappable(box) {
  const kids = box.children || [];
  const tile = kids.some(iconDot) && kids.some((c) => c.type === 'text');
  if (!tile && !filled(box)) return false;
  let texts = 0;
  let inner = false; // inputs, buttons, or a smaller card or tile: then this box only holds them
  walk(kids, (c) => {
    if (c.type === 'text') texts += 1;
    else if (c.type === 'button' || INPUTS.has(c.type) || c.type === 'datalist') inner = true;
    else if (c.type === 'box' && !iconDot(c) && looksTappable(c)) inner = true;
  });
  return !inner && texts >= 1 && texts <= 4;
}

/** How many buttons and cards do nothing when tapped. */
export function countDeadButtons(schema) {
  let n = 0;
  for (const s of schema?.screens || []) {
    walk(s.components, (node) => {
      if (!tappable(node) || !dead(node.props?.action)) return;
      if (node.type === 'box' && !looksTappable(node)) return;
      n += 1;
    });
  }
  return n;
}

/** Forms save on the phone. Returns the APIs made. Login and password screens are left alone. */
function wireForms(app) {
  const apis = [];
  const extra = [];
  const formScreens = [];
  for (const screen of [...app.screens]) {
    const inputs = [];
    const buttons = [];
    let secret = false;
    walk(screen.components, (n, list) => {
      if (INPUTS.has(n.type)) {
        if (n.props?.keyboard === 'password') secret = true;
        inputs.push(n);
      } else if (n.type === 'button' && inputs.length) buttons.push({ n, list });
    });
    const submit = buttons[0];
    if (secret || !inputs.length || !submit) continue;
    if (/\b(log ?in|sign ?in|sign ?up|search|filter|pay|checkout)\b/i.test(submit.n.props.text || '')) continue;

    const table = `t${formScreens.length + 1}_${slug(screen.id) || 'form'}`;
    const used = new Set(['id']);
    const fields = inputs.map((input, i) => {
      const base = slug(input.props.label) || `field_${i + 1}`;
      let name = base;
      for (let k = 2; used.has(name); k += 1) name = `${base}_${k}`;
      used.add(name);
      input.props = { ...input.props, field: name };
      return name;
    });
    for (const op of ['list', 'create', 'update', 'delete']) apis.push({ name: `${op}_${table}`, table, op, params: [], links: [] });
    submit.n.props = { ...submit.n.props, action: { type: 'save', value: `create_${table}`, screen: null, url: '' } };

    const editId = `edit-${table.replace(/_/g, '-')}`;
    const copy = (node, id) => ({ ...JSON.parse(JSON.stringify(node)), id });
    extra.push({
      id: editId,
      name: `Edit ${screen.name}`.slice(0, 40),
      components: [
        { id: `${editId}-bar`, type: 'appbar', props: { text: 'Edit' } },
        ...inputs.map((input, i) => copy(input, `${editId}-f${i}`)),
        { id: `${editId}-save`, type: 'button', props: { text: 'Update', action: { type: 'save', value: `update_${table}`, screen: null, url: '' } } },
        { id: `${editId}-del`, type: 'button', props: { text: 'Delete', variant: 'outlined', action: { type: 'save', value: `delete_${table}`, screen: null, url: '' } } },
      ],
    });
    screen.components.push({
      id: `${screen.id}-saved`,
      type: 'datalist',
      props: {
        collection: `list_${table}`, title: 'Saved', layout: 'list', titleField: fields[0], subtitleField: fields[1] || '',
        badgeField: fields[2] || '', editScreen: editId, canDelete: true, deleteApi: `delete_${table}`, emptyText: 'Nothing saved yet', limit: 50,
      },
    });
    formScreens.push(screen);
  }
  app.screens.push(...extra);
  return { apis, formScreens };
}

/** Connects tappables whose label names a screen, asks to add something, or means back or share. */
function wireTaps(app, formScreens) {
  const screens = app.screens.filter((s) => !s.id.startsWith('edit-'));
  const tabs = new Set((app.navbar?.items || []).map((i) => i.screen));
  const go = (id) => ({ type: tabs.has(id) ? 'tab' : 'screen', screen: id, url: '' });
  const best = (list, label) => {
    const have = new Set(words(label));
    let found = null;
    let top = 0;
    for (const s of list) {
      const name = words(s.name);
      const hit = name.filter((w) => have.has(w)).length;
      const score = name.length ? hit / name.length : 0;
      if (score > top) { top = score; found = s; }
    }
    return top >= 0.5 ? found : null;
  };
  for (const screen of screens) {
    walk(screen.components, (n) => {
      if (!tappable(n) || !dead(n.props?.action)) return;
      const label = labelOf(n);
      const others = screens.filter((s) => s.id !== screen.id);
      let action = null;
      if (/^\s*(back|cancel)\s*$/i.test(label)) action = { type: 'back' };
      else if (/^\s*share\b/i.test(label)) action = { type: 'share', message: app.name || '' };
      else if (/^\s*(\+|add|new|create|register|record|book)\b/i.test(label)) {
        const target = best(formScreens.filter((s) => s.id !== screen.id), label) || (formScreens.length === 1 && formScreens[0].id !== screen.id ? formScreens[0] : null);
        if (target) action = go(target.id);
      }
      if (!action) {
        const target = best(others, label);
        if (target) action = go(target.id);
      }
      // "Book", "Order", "Add to cart": the screen where that is done. A card with a few lines: the details screen.
      if (!action && /^\s*(book|reserve|buy|order|add to cart)\b/i.test(label)) {
        const buying = /cart|add to|buy|order/i.test(label) ? /cart|basket|checkout|order/i : /book|reserv|slot|schedul|appointment|visit/i;
        const target = others.find((s) => buying.test(s.name));
        if (target) action = go(target.id);
      }
      if (!action && n.type === 'box' && !/detail/i.test(screen.name)) {
        let lines = 0;
        walk(n.children, (c) => { if (c.type === 'text') lines += 1; });
        const details = others.filter((s) => /\bdetails?\b/i.test(s.name));
        if (lines >= 2 && details.length === 1) action = go(details[0].id);
      }
      if (!action) return;
      n.props = { ...n.props, action: n.type === 'box' ? { ...action, trigger: 'tap' } : action };
    });
  }
}

/** Changes `app` (the assembled app) in place. */
export function wireApp(app, id = 'app') {
  const { apis, formScreens } = wireForms(app);
  wireTaps(app, formScreens);
  if (apis.length) app.localData = { id: slug(id) || 'app', apis };
  return app;
}
