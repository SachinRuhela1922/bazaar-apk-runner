// Unified 9-Scope Reactive State Management & Global Events Engine
// Scopes: Local, Screen, App, User, Persistent, Session, URL, Computed, Global Events

export const STATE_SCOPES = [
  { id: 'local', label: 'Local State', desc: 'Component-specific isolated state' },
  { id: 'screen', label: 'Screen State', desc: 'Current screen data only' },
  { id: 'app', label: 'App State', desc: 'Shared across all screens (cartCount, theme, etc.)' },
  { id: 'user', label: 'User State', desc: 'Logged-in user profile, role & session status' },
  { id: 'persistent', label: 'Persistent State', desc: 'Saved in device storage; survives app restart' },
  { id: 'session', label: 'Session State', desc: 'Lives for current tab/session only' },
  { id: 'url', label: 'URL State', desc: 'Query (?coupon=...) & route path parameters' },
  { id: 'computed', label: 'Computed State', desc: 'Derived reactive values auto-updated on changes' },
  { id: 'events', label: 'Global Events', desc: 'Pub/sub event bus between components & screens' },
];

export function defaultStateSystemConfig() {
  return {
    enabled: false,
    showDebugBar: true,
    vars: [
      { key: 'userName', value: 'Alex', label: 'User Name' },
      { key: 'cartCount', value: '3', label: 'Cart Items' },
      { key: 'unitPrice', value: '499', label: 'Unit Price' },
    ],
    screenVars: {},
    persistentVars: [
      { key: 'wishlistCount', value: '4', label: 'Wishlist Count' },
    ],
    sessionVars: [
      { key: 'activeCoupon', value: 'SAVE10', label: 'Session Coupon' },
    ],
    computedVars: [
      { key: 'cartItemsLabel', expr: '{{app.cartCount}} items', label: 'Cart Items Label' },
      { key: 'cartTotal', expr: 'app.cartCount * app.unitPrice', label: 'Cart Total' },
      { key: 'cartTotalLabel', expr: '₹{{computed.cartTotal}}', label: 'Formatted Total' },
    ],
    events: [
      { name: 'cart:add', targetScope: 'app', targetKey: 'cartCount', op: 'increment', value: '1' },
      { name: 'cart:clear', targetScope: 'app', targetKey: 'cartCount', op: 'set', value: '0' },
    ],
  };
}

export function makeCartSyncPreset() {
  return {
    ...defaultStateSystemConfig(),
    enabled: true,
    showDebugBar: true,
  };
}

function coerceScalar(v) {
  if (typeof v !== 'string') return v;
  const s = v.trim();
  if (s === 'true') return true;
  if (s === 'false') return false;
  if (s !== '' && /^-?\d+(\.\d+)?$/.test(s)) return Number(s);
  if ((s.startsWith('[') && s.endsWith(']')) || (s.startsWith('{') && s.endsWith('}'))) {
    try { return JSON.parse(s); } catch { return v; }
  }
  return v;
}

export function lookupPath(obj, path) {
  if (!obj || !path) return undefined;
  return String(path).split('.').reduce((acc, part) => (acc !== null && acc !== undefined && typeof acc === 'object' ? acc[part] : undefined), obj);
}

/**
 * Pure safe recursive-descent expression & template evaluator (no eval / new Function).
 * Supports math (+ - * / %), comparisons (== != >= <= > <), logic (&& || !), len/sum/round, and {{path}} templates.
 */
export function evaluateComputed(expr, scope = {}) {
  if (typeof expr !== 'string') return expr;
  const raw = expr.trim();
  if (!raw) return '';

  // Template string with {{path}}
  if (raw.includes('{{')) {
    const single = /^\{\{\s*([\w.]+)\s*\}\}$/.exec(raw);
    if (single) {
      const hit = lookupPath(scope, single[1]) ?? lookupPath(scope.app, single[1]);
      return hit !== undefined ? hit : '';
    }
    return raw.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (_, path) => {
      const v = lookupPath(scope, path) ?? lookupPath(scope.app, path);
      return v === undefined || v === null ? '' : String(v);
    });
  }

  // Recursive descent parser for expressions
  const tokens = [];
  const re = /\s*(?:(\d+(?:\.\d+)?)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(>=|<=|==|!=|&&|\|\|)|([+\-*/%()!><,])|([A-Za-z_][A-Za-z0-9_.]*))/gy;
  let idx = 0;
  while (idx < raw.length) {
    re.lastIndex = idx;
    const m = re.exec(raw);
    if (!m) break;
    idx = re.lastIndex;
    if (m[1] !== undefined) tokens.push({ t: 'num', v: Number(m[1]) });
    else if (m[2] !== undefined) tokens.push({ t: 'str', v: m[2].slice(1, -1) });
    else if (m[3] !== undefined || m[4] !== undefined) tokens.push({ t: 'op', v: m[3] || m[4] });
    else if (m[5] !== undefined) tokens.push({ t: 'id', v: m[5] });
  }
  if (!tokens.length) return '';

  let pos = 0;
  const peek = () => tokens[pos];
  const next = () => tokens[pos++];

  const parsePrimary = () => {
    const tk = peek();
    if (!tk) return 0;
    if (tk.t === 'num' || tk.t === 'str') { next(); return tk.v; }
    if (tk.t === 'op' && tk.v === '(') {
      next();
      const val = parseOr();
      if (peek()?.v === ')') next();
      return val;
    }
    if (tk.t === 'op' && tk.v === '!') { next(); return !parsePrimary(); }
    if (tk.t === 'op' && tk.v === '-') { next(); return -Number(parsePrimary() || 0); }
    if (tk.t === 'id') {
      next();
      if (tk.v === 'true') return true;
      if (tk.v === 'false') return false;
      if (tk.v === 'null') return null;
      // Built-in functions: len(x), round(x), sum(arr, field?), min(a,b), max(a,b)
      if (peek()?.v === '(') {
        next();
        const args = [];
        while (peek() && peek().v !== ')') {
          args.push(parseOr());
          if (peek()?.v === ',') next();
        }
        if (peek()?.v === ')') next();
        if (tk.v === 'len') return Array.isArray(args[0]) || typeof args[0] === 'string' ? args[0].length : 0;
        if (tk.v === 'round') return Math.round(Number(args[0]) || 0);
        if (tk.v === 'min') return Math.min(...args.map(Number));
        if (tk.v === 'max') return Math.max(...args.map(Number));
        if (tk.v === 'sum' && Array.isArray(args[0])) {
          const fld = args[1];
          return args[0].reduce((s, it) => s + (fld ? Number(it?.[fld] || 0) : Number(it || 0)), 0);
        }
        return 0;
      }
      const val = lookupPath(scope, tk.v) ?? lookupPath(scope.app, tk.v);
      return val !== undefined ? coerceScalar(val) : 0;
    }
    return 0;
  };

  const parseMul = () => {
    let left = parsePrimary();
    while (peek()?.t === 'op' && ['*', '/', '%'].includes(peek().v)) {
      const op = next().v;
      const right = Number(parsePrimary() || 0);
      if (op === '*') left = Number(left || 0) * right;
      else if (op === '/') left = right === 0 ? 0 : Number(left || 0) / right;
      else left = right === 0 ? 0 : Number(left || 0) % right;
    }
    return left;
  };

  const parseAdd = () => {
    let left = parseMul();
    while (peek()?.t === 'op' && ['+', '-'].includes(peek().v)) {
      const op = next().v;
      const right = parseMul();
      if (op === '+') {
        left = (typeof left === 'string' || typeof right === 'string') ? `${left ?? ''}${right ?? ''}` : Number(left || 0) + Number(right || 0);
      } else {
        left = Number(left || 0) - Number(right || 0);
      }
    }
    return left;
  };

  const parseCmp = () => {
    let left = parseAdd();
    while (peek()?.t === 'op' && ['==', '!=', '>', '<', '>=', '<='].includes(peek().v)) {
      const op = next().v;
      const right = parseAdd();
      if (op === '==') left = String(left) === String(right);
      else if (op === '!=') left = String(left) !== String(right);
      else if (op === '>') left = Number(left) > Number(right);
      else if (op === '<') left = Number(left) < Number(right);
      else if (op === '>=') left = Number(left) >= Number(right);
      else left = Number(left) <= Number(right);
    }
    return left;
  };

  const parseAnd = () => {
    let left = parseCmp();
    while (peek()?.t === 'op' && peek().v === '&&') { next(); left = Boolean(left) && Boolean(parseCmp()); }
    return left;
  };

  const parseOr = () => {
    let left = parseAnd();
    while (peek()?.t === 'op' && peek().v === '||') { next(); left = Boolean(left) || Boolean(parseAnd()); }
    return left;
  };

  try {
    return parseOr();
  } catch {
    return raw;
  }
}

export function parseQueryString(search = '') {
  const s = String(search || '').replace(/^\?/, '');
  if (!s) return {};
  const out = {};
  for (const [k, v] of new URLSearchParams(s).entries()) out[k] = coerceScalar(v);
  return out;
}

export function createStateStore({
  appId = 'default',
  config = {},
  localStorageRef = null,
  sessionStorageRef = null,
  initialSearch = '',
  initialParams = {},
  initialUser = null,
} = {}) {
  const persistKey = `oryqen.state.persist.${appId}`;
  const sessionKey = `oryqen.state.session.${appId}`;

  const state = {
    local: {}, // compId -> { k: v }
    screen: {}, // screenId -> { k: v }
    app: {}, // global shared across screens
    user: { id: '', email: '', name: '', role: 'guest', loggedIn: false, tenantId: '', ...(initialUser || {}) },
    persistent: {},
    session: {},
    url: { query: parseQueryString(initialSearch), params: { ...(initialParams || {}) } },
    computed: {},
  };

  let eventDefs = [];
  let computedDefs = [];
  const recentEvents = [];
  const listeners = new Set();
  const eventHandlers = new Map();
  let version = 0;

  const readJsonStore = (storage, k) => {
    if (!storage) return {};
    try {
      const raw = storage.getItem(k);
      return raw ? JSON.parse(raw) : {};
    } catch { return {}; }
  };
  const writeJsonStore = (storage, k, val) => {
    if (!storage) return;
    try { storage.setItem(k, JSON.stringify(val)); } catch { /* ignore */ }
  };

  const recompute = () => {
    const out = {};
    for (let pass = 0; pass < 2; pass += 1) {
      for (const c of computedDefs) {
        if (!c?.key) continue;
        const baseScope = {
          ...state.app,
          local: {},
          screen: {},
          app: state.app,
          user: state.user,
          persistent: state.persistent,
          session: state.session,
          url: state.url,
          computed: out,
          vars: state.app,
        };
        out[c.key] = evaluateComputed(c.expr, baseScope);
      }
    }
    state.computed = out;
  };

  const notify = () => {
    recompute();
    version += 1;
    listeners.forEach((fn) => fn(version));
  };

  const configure = (nextCfg = {}) => {
    const arr = (x) => (Array.isArray(x) ? x : []);
    const defVars = arr(nextCfg.vars);
    const nextApp = { ...state.app };
    for (const v of defVars) {
      if (v?.key && nextApp[v.key] === undefined) nextApp[v.key] = coerceScalar(v.value ?? '');
    }
    state.app = nextApp;

    if (nextCfg.screenVars && typeof nextCfg.screenVars === 'object' && !Array.isArray(nextCfg.screenVars)) {
      for (const [sid, list] of Object.entries(nextCfg.screenVars)) {
        state.screen[sid] = state.screen[sid] || {};
        for (const v of arr(list)) if (v?.key && state.screen[sid][v.key] === undefined) state.screen[sid][v.key] = coerceScalar(v.value ?? '');
      }
    }

    const savedPersist = readJsonStore(localStorageRef, persistKey);
    const pDefaults = {};
    for (const v of arr(nextCfg.persistentVars)) if (v?.key) pDefaults[v.key] = coerceScalar(v.value ?? '');
    state.persistent = { ...pDefaults, ...savedPersist, ...state.persistent };

    const savedSession = readJsonStore(sessionStorageRef, sessionKey);
    const sDefaults = {};
    for (const v of arr(nextCfg.sessionVars)) if (v?.key) sDefaults[v.key] = coerceScalar(v.value ?? '');
    state.session = { ...sDefaults, ...savedSession, ...state.session };

    computedDefs = Array.isArray(nextCfg.computedVars) ? nextCfg.computedVars : [];
    eventDefs = Array.isArray(nextCfg.events) ? nextCfg.events : [];
    recompute();
  };

  const seedDefaultsFromConfig = (nextCfg = {}) => {
    const nextApp = {};
    for (const v of (Array.isArray(nextCfg.vars) ? nextCfg.vars : [])) if (v?.key) nextApp[v.key] = coerceScalar(v.value ?? '');
    state.app = { ...nextApp };
    configure(nextCfg);
    notify();
  };

  configure(config);

  const setState = (scope, key, value, { screenId = '', compId = '' } = {}) => {
    const val = coerceScalar(value);
    if (scope === 'local') {
      const cid = compId || '_default';
      state.local[cid] = { ...(state.local[cid] || {}), [key]: val };
    } else if (scope === 'screen') {
      const sid = screenId || '_default';
      state.screen[sid] = { ...(state.screen[sid] || {}), [key]: val };
    } else if (scope === 'persistent') {
      state.persistent = { ...state.persistent, [key]: val };
      writeJsonStore(localStorageRef, persistKey, state.persistent);
    } else if (scope === 'session') {
      state.session = { ...state.session, [key]: val };
      writeJsonStore(sessionStorageRef, sessionKey, state.session);
    } else if (scope === 'user') {
      state.user = { ...state.user, [key]: val };
    } else if (scope === 'url') {
      state.url = { ...state.url, query: { ...state.url.query, [key]: val } };
    } else {
      state.app = { ...state.app, [key]: val };
    }
    notify();
    return val;
  };

  const getState = (scope, key, { screenId = '', compId = '' } = {}) => {
    if (scope === 'local') return state.local[compId || '_default']?.[key];
    if (scope === 'screen') return state.screen[screenId || '_default']?.[key];
    if (scope === 'url') return state.url.query[key] ?? state.url.params[key];
    return state[scope]?.[key];
  };

  const incrementState = (scope, key, delta = 1, ctx = {}) => {
    const cur = Number(getState(scope, key, ctx) ?? 0);
    const step = delta === undefined || delta === null || delta === '' || !Number.isFinite(Number(delta)) ? 1 : Number(delta);
    return setState(scope, key, (Number.isFinite(cur) ? cur : 0) + step, ctx);
  };

  const toggleState = (scope, key, ctx = {}) => setState(scope, key, !getState(scope, key, ctx), ctx);

  const setUserState = (u) => {
    state.user = u && u.email
      ? { id: u.id || '', email: u.email, name: u.name || '', role: u.role || 'user', loggedIn: true, tenantId: u.tenantId || '' }
      : { id: '', email: '', name: '', role: 'guest', loggedIn: false, tenantId: '' };
    notify();
  };

  const setUrlState = ({ search, query, params } = {}) => {
    state.url = {
      query: query ? { ...query } : (search !== undefined ? parseQueryString(search) : state.url.query),
      params: params ? { ...params } : state.url.params,
    };
    notify();
  };

  const emitEvent = (eventName, payload = {}, ctx = {}) => {
    const ev = { name: String(eventName || ''), payload, at: Date.now() };
    recentEvents.unshift(ev);
    if (recentEvents.length > 50) recentEvents.length = 50;

    for (const rule of eventDefs.filter((r) => r && r.name === ev.name && r.targetKey)) {
      const sc = rule.targetScope || 'app';
      if (rule.op === 'increment') incrementState(sc, rule.targetKey, Number(rule.value || 1), ctx);
      else if (rule.op === 'toggle') toggleState(sc, rule.targetKey, ctx);
      else setState(sc, rule.targetKey, rule.value !== undefined && rule.value !== '' ? rule.value : payload?.value, ctx);
    }
    const handlers = eventHandlers.get(ev.name);
    if (handlers) handlers.forEach((h) => h(payload, ev));
    notify();
    return ev;
  };

  const onEvent = (name, fn) => {
    if (!eventHandlers.has(name)) eventHandlers.set(name, new Set());
    eventHandlers.get(name).add(fn);
    return () => eventHandlers.get(name)?.delete(fn);
  };

  const getSnapshot = ({ screenId = '', compId = '' } = {}) => ({
    ...state.app,
    vars: state.app,
    app: state.app,
    local: (compId && state.local[compId]) || {},
    screen: (screenId && state.screen[screenId]) || {},
    user: state.user,
    persistent: state.persistent,
    session: state.session,
    url: state.url,
    computed: state.computed,
    events: { last: recentEvents[0] || null, recent: recentEvents },
  });

  const resolveText = (txt, ctx = {}) => {
    if (typeof txt !== 'string' || !txt.includes('{{')) return txt;
    const snap = getSnapshot(ctx);
    return txt.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (match, path) => {
      const val = lookupPath(snap, path);
      // A bare name that is not app state may be a column of the row tapped in a list: leave it.
      if (val === undefined && ctx.keepUnknown && !path.includes('.')) return match;
      return val === undefined || val === null ? '' : String(val);
    });
  };

  const resolveValue = (keyOrPath, fallback = 0, ctx = {}) => {
    if (!keyOrPath) return fallback;
    const snap = getSnapshot(ctx);
    const val = lookupPath(snap, keyOrPath);
    return val !== undefined && val !== '' ? val : fallback;
  };

  return {
    getVersion: () => version,
    subscribe: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
    configure,
    seedDefaultsFromConfig,
    getState,
    setState,
    incrementState,
    toggleState,
    setUserState,
    setUrlState,
    emitEvent,
    onEvent,
    getSnapshot,
    resolveText,
    resolveValue,
    recentEvents: () => [...recentEvents],
  };
}
