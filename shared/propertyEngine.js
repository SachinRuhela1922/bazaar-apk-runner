// Unified Common Property Engine for Oryqen components & boxes.
// Organizes every component inspector into 12 standard sections and enriches every
// attribute with validation, conditional visibility, dynamic bindings, responsive
// device values, state overrides, reset, description, and Basic/Advanced mode support.

import { COMPONENTS, defaultProps, propOf } from './components.js';

export const INSPECTOR_SECTIONS = [
  { id: 'content', label: 'Content', description: 'Text, media, icons, and core labels', defaultOpen: true },
  { id: 'appearance', label: 'Appearance', description: 'Colors, gradients, typography, and surface fills', defaultOpen: true },
  { id: 'layout', label: 'Layout', description: 'Width, Height, Padding, Margin, Alignment' },
  { id: 'border', label: 'Border', description: 'Stroke width, style, color, and corner radius' },
  { id: 'effects', label: 'Effects', description: 'Shadows, blur, opacity, and transforms' },
  { id: 'responsive', label: 'Responsive', description: 'Device visibility & Mobile/Tablet/Desktop overrides' },
  { id: 'interactions', label: 'Interactions', description: 'Hover scale, ripple feedback, cursor, and tooltips' },
  { id: 'actions', label: 'Actions', description: 'Tap, double-tap, and long-press triggers' },
  { id: 'data', label: 'Data', description: 'Dynamic variable/API/database bindings & object/array metadata' },
  { id: 'states', label: 'States', description: 'Default, Hover, Focus, Pressed, Disabled & Loading states' },
  { id: 'accessibility', label: 'Accessibility', description: 'ARIA labels, semantic role, tab order & screen reader hints' },
  { id: 'advanced', label: 'Advanced', description: 'Component ID, custom CSS classes, conditional show-if & z-index', advancedOnly: true },
];

export const ATTRIBUTE_TYPES = [
  'text', 'textarea', 'number', 'bool', 'color', 'url', 'upload', 'select', 'radio',
  'icon', 'screen', 'action', 'api', 'column', 'textlist', 'objlist', 'object', 'array',
];

export const STATE_NAMES = ['default', 'hover', 'focus', 'pressed', 'disabled', 'loading'];
export const DEVICES = ['mobile', 'tablet', 'desktop'];

export function defaultComponentAttrs() {
  return {
    bindings: {}, // { [propKey]: '{{vars.title}}' | '{{user.email}}' | ... }
    responsive: { mobile: {}, tablet: {}, desktop: {} },
    interactions: { cursor: 'auto', ripple: true, hoverScale: 100, tooltip: '' },
    actions: { onDoubleTap: null, onLongPress: null },
    data: { sourceType: 'static', collection: '', expression: '', defaultValue: '', customObject: {}, tags: [] },
    states: {
      activeState: 'default',
      disabled: false,
      loading: false,
      hover: { bg: null, textColor: null, borderColor: null, scale: 100 },
      focus: { borderColor: null, ringColor: null },
      pressed: { bg: null, scale: 98 },
      disabledStyle: { opacity: 50 },
    },
    accessibility: { label: '', role: '', hint: '', tabIndex: 0, liveRegion: 'off' },
    advanced: { testId: '', className: '', customCss: '', showIf: '', zIndex: 0 },
  };
}

export function withComponentAttrs(c) {
  const base = defaultComponentAttrs();
  const a = c?.attrs && typeof c.attrs === 'object' ? c.attrs : {};
  return {
    bindings: { ...(a.bindings || {}) },
    responsive: {
      mobile: { ...(a.responsive?.mobile || {}) },
      tablet: { ...(a.responsive?.tablet || {}) },
      desktop: { ...(a.responsive?.desktop || {}) },
    },
    interactions: { ...base.interactions, ...(a.interactions || {}) },
    actions: { ...base.actions, ...(a.actions || {}) },
    data: { ...base.data, ...(a.data || {}), customObject: { ...(a.data?.customObject || {}) }, tags: Array.isArray(a.data?.tags) ? [...a.data.tags] : [] },
    states: {
      ...base.states,
      ...(a.states || {}),
      hover: { ...base.states.hover, ...(a.states?.hover || {}) },
      focus: { ...base.states.focus, ...(a.states?.focus || {}) },
      pressed: { ...base.states.pressed, ...(a.states?.pressed || {}) },
      disabledStyle: { ...base.states.disabledStyle, ...(a.states?.disabledStyle || {}) },
    },
    accessibility: { ...base.accessibility, ...(a.accessibility || {}) },
    advanced: { ...base.advanced, ...(a.advanced || {}) },
  };
}

export function inferSection(key, field = {}) {
  if (field.section && INSPECTOR_SECTIONS.some((s) => s.id === field.section)) return field.section;
  if (field.type === 'action' || /^(action|on[A-Z])/.test(key)) return 'actions';
  if (['api', 'column'].includes(field.type) || /^(field|collection|from|optionsFrom|validate|minLength|maxLength|errorText|required|dataSource)$/.test(key)) return 'data';
  if (/^(width|height|padding|margin|align|columns|gap|rows|aspect|space|indent|fullWidth|size)$/.test(key) && field.type !== 'color') {
    return key === 'size' && field.options ? 'layout' : (key === 'size' && field.unit === 'px' && field.nullable ? 'appearance' : 'layout');
  }
  if (/^(radius|border|thickness)/.test(key)) return 'border';
  if (/^(shadow|blur|opacity|animate|elevation)/.test(key)) return 'effects';
  if (/^(color|textColor|solidColor|bg|background|variant|gradient|style|bold|italic|fit|shape|theme|tint|accent)/.test(key)) return 'appearance';
  if (/^(disabled|loading|hover|pressed|state)/.test(key)) return 'states';
  if (/^(aria|a11y|role|tabIndex|semantic)/.test(key)) return 'accessibility';
  if (/^(responsive|hideOn|stackOnMobile)/.test(key)) return 'responsive';
  return 'content';
}

export function evaluateCondition(field, mergedProps = {}, component = null) {
  if (typeof field?.show === 'function') {
    try { return Boolean(field.show(mergedProps, component)); } catch { return true; }
  }
  const vw = field?.visibleWhen;
  if (!vw || typeof vw !== 'object') return true;
  const cur = mergedProps[vw.key];
  if (vw.eq !== undefined && cur !== vw.eq) return false;
  if (vw.neq !== undefined && cur === vw.neq) return false;
  if (Array.isArray(vw.in) && !vw.in.includes(cur)) return false;
  if (Array.isArray(vw.notIn) && vw.notIn.includes(cur)) return false;
  if (vw.truthy && !cur) return false;
  return true;
}

export function validateAttribute(attr, value) {
  if (attr.required) {
    const empty = value === undefined || value === null || value === '' || (Array.isArray(value) && value.length === 0);
    if (empty) return { valid: false, error: `${attr.label || attr.key} is required` };
  }
  if (value === undefined || value === null || value === '') return { valid: true, error: '' };

  if (attr.type === 'number') {
    const n = Number(value);
    if (!Number.isFinite(n)) return { valid: false, error: 'Must be a valid number' };
    if (attr.min !== undefined && n < attr.min) return { valid: false, error: `Minimum is ${attr.min}${attr.unit || ''}` };
    if (attr.max !== undefined && n > attr.max) return { valid: false, error: `Maximum is ${attr.max}${attr.unit || ''}` };
  }
  if ((attr.type === 'text' || attr.type === 'textarea') && typeof value === 'string') {
    if (attr.minLength !== undefined && value.length < attr.minLength) return { valid: false, error: `At least ${attr.minLength} characters` };
    if (attr.max !== undefined && value.length > attr.max) return { valid: false, error: `Max ${attr.max} characters` };
    if (attr.pattern && !(new RegExp(attr.pattern).test(value))) return { valid: false, error: attr.patternMessage || 'Format does not match' };
  }
  if (attr.type === 'color' && typeof value === 'string' && !/^#[0-9a-fA-F]{6}$/.test(value)) {
    return { valid: false, error: 'Color must be #RRGGBB' };
  }
  if (attr.type === 'object' && (typeof value !== 'object' || Array.isArray(value))) {
    return { valid: false, error: 'Must be a key-value object' };
  }
  if (attr.type === 'array' && !Array.isArray(value)) {
    return { valid: false, error: 'Must be an array' };
  }
  return { valid: true, error: '' };
}

/**
 * Compile normalized property schema for any component across the 12 unified sections.
 */
export function compileComponentAttributes(component, { device = 'mobile', advancedMode = false } = {}) {
  if (!component) return { sections: [], attributes: [] };
  const def = COMPONENTS[component.type];
  const defs = def ? defaultProps(component.type) : {};
  const attrs = withComponentAttrs(component);
  const devOverrides = attrs.responsive[device] || {};
  const mergedProps = { ...defs, ...(component.props || {}), ...devOverrides };

  const rawEntries = def ? Object.entries(def.fields) : [];
  const attributes = rawEntries.map(([key, field]) => {
    const section = inferSection(key, field);
    const value = component.props?.[key] !== undefined ? component.props[key] : defs[key];
    const effectiveValue = devOverrides[key] !== undefined ? devOverrides[key] : value;
    const isModified = JSON.stringify(value) !== JSON.stringify(field.default);
    const visibleByCond = evaluateCondition(field, mergedProps, component);
    const isAdvanced = Boolean(field.advanced || section === 'advanced');
    const visible = visibleByCond && (!isAdvanced || advancedMode);
    const validation = validateAttribute({ ...field, key }, effectiveValue);

    return {
      key,
      type: field.renderAs === 'radio' ? 'radio' : field.type,
      label: field.label || key,
      description: field.description || field.hint || '',
      section,
      default: field.default,
      required: Boolean(field.required),
      min: field.min,
      max: field.max,
      minLength: field.minLength,
      maxLength: field.maxLength,
      step: field.step,
      unit: field.unit || '',
      options: field.options || null,
      nullable: Boolean(field.nullable),
      i18n: Boolean(field.i18n),
      bindable: field.bindable !== undefined ? Boolean(field.bindable) : ['text', 'textarea', 'number', 'bool', 'color', 'url'].includes(field.type),
      responsive: field.responsive !== undefined ? Boolean(field.responsive) : ['number', 'select', 'bool', 'text'].includes(field.type),
      advanced: isAdvanced,
      visibleByCond,
      visible,
      binding: attrs.bindings[key] || '',
      deviceOverride: devOverrides[key],
      hasDeviceOverride: devOverrides[key] !== undefined,
      value,
      effectiveValue,
      isModified,
      validation,
      rawField: field,
    };
  });

  const sections = INSPECTOR_SECTIONS.map((sec) => ({
    ...sec,
    attributes: attributes.filter((a) => a.section === sec.id),
  })).filter((sec) => !sec.advancedOnly || advancedMode);

  return { sections, attributes, mergedProps, attrs };
}

/** Resolve dynamic {{path}} template bindings against runtime scope. */
export function resolveDynamicBinding(expr, scope = {}) {
  if (typeof expr !== 'string' || !expr.trim()) return undefined;
  const trimmed = expr.trim();
  const single = /^\{\{\s*([\w.]+)\s*\}\}$/.exec(trimmed);
  const lookup = (path) => path.split('.').reduce((acc, part) => (acc && typeof acc === 'object' ? acc[part] : undefined), scope);
  if (single) {
    const val = lookup(single[1]);
    return val !== undefined ? val : trimmed;
  }
  return trimmed.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (_, path) => {
    const v = lookup(path);
    return v === undefined || v === null ? '' : String(v);
  });
}

/** Evaluate simple conditional showIf expressions such as "{{user.role}} == admin" or "{{vars.loggedIn}}". */
export function evaluateShowIf(expr, scope = {}) {
  if (!expr || typeof expr !== 'string' || !expr.trim()) return true;
  const s = expr.trim();
  if (s === 'false' || s === '0') return false;
  if (s === 'true' || s === '1') return true;
  const cmp = /^(.+?)\s*(==|!=)\s*(.+)$/.exec(s);
  if (cmp) {
    const left = resolveDynamicBinding(cmp[1], scope);
    const lVal = left !== undefined ? String(left).trim() : cmp[1].trim();
    const rVal = cmp[3].trim().replace(/^['"]|['"]$/g, '');
    return cmp[2] === '==' ? lVal === rVal : lVal !== rVal;
  }
  const resolved = resolveDynamicBinding(s, scope);
  return Boolean(resolved && resolved !== 'false' && resolved !== '0');
}

/**
 * Runtime resolver combining base props, responsive device overrides,
 * dynamic bindings, state overrides, accessibility, and conditional visibility.
 */
export function resolveComponentRuntime(c, { device = 'mobile', scope = {}, preview = true } = {}) {
  if (!c) return { props: {}, visible: true, state: 'default', attrs: defaultComponentAttrs() };
  const attrs = withComponentAttrs(c);
  const devProps = attrs.responsive[device] || {};
  const merged = { ...(c.props || {}), ...devProps };

  for (const [k, expr] of Object.entries(attrs.bindings || {})) {
    if (!expr) continue;
    const val = resolveDynamicBinding(expr, scope);
    if (val !== undefined) merged[k] = val;
  }

  const visible = preview ? evaluateShowIf(attrs.advanced?.showIf, scope) : true;
  const isDisabled = Boolean(merged.disabled || attrs.states.disabled);
  const isLoading = Boolean(merged.loading || attrs.states.loading);
  const activeState = isLoading ? 'loading' : isDisabled ? 'disabled' : (attrs.states.activeState || 'default');

  return {
    props: merged,
    visible,
    state: activeState,
    disabled: isDisabled,
    loading: isLoading,
    attrs,
  };
}
