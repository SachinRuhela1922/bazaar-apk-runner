// Preflight & Project Validation Engine: catches missing screens, invalid properties,
// broken bindings, API/auth gaps, missing assets, duplicate IDs, and layout overflows.
import { COMPONENTS } from './components.js';
import { compileComponentAttributes } from './propertyEngine.js';

export function validateProjectHealth(project, { backendInfo = null } = {}) {
  const issues = [];
  const schema = project?.schema || {};
  const screens = Array.isArray(schema.screens) ? schema.screens : [];
  const screenIds = new Set(screens.map((s) => s.id));
  const seenCompIds = new Set();
  const seenNames = new Set();

  const push = (severity, category, message, { screenId = null, componentId = null, fixHint = '' } = {}) => {
    issues.push({ id: `v_${issues.length + 1}`, severity, category, message, screenId, componentId, fixHint });
  };

  if (!screens.length) push('error', 'Screens', 'Project has no screens.', { fixHint: 'Add at least one screen.' });

  // Auth validation
  if (schema.backend?.requireLogin && !schema.backend.loginScreen) {
    push('error', 'Auth', 'Login wall is required but no Login Screen is configured.', { fixHint: 'Assign a Login Screen in Backend -> Connection & Auth.' });
  } else if (schema.backend?.loginScreen && !screenIds.has(schema.backend.loginScreen)) {
    push('error', 'Auth', 'Configured Login Screen no longer exists.', { fixHint: 'Pick an existing Login Screen.' });
  }

  // Known state keys for binding verification
  const knownVars = new Set([
    ...((schema.appvars?.vars || []).map((v) => v.key)),
    ...((schema.appvars?.persistentVars || []).map((v) => v.key)),
    ...((schema.appvars?.sessionVars || []).map((v) => v.key)),
    ...((schema.appvars?.computedVars || []).map((v) => v.key)),
    ...((schema.designSystem?.variables || []).map((v) => v.key)),
    'userName', 'cartCount',
  ]);
  const apiNames = new Set([...(backendInfo?.apis || []), ...(project?.schema?.localData?.apis || [])].map((a) => a.name));

  const checkAction = (a, sc, compId, ctxLabel) => {
    if (!a || typeof a !== 'object' || a.type === 'none') return;
    if (['tab', 'screen', 'popup', 'sheet', 'navigate'].includes(a.type)) {
      if (!a.screen) push('error', 'Navigation', `${ctxLabel} has an empty navigation target.`, { screenId: sc.id, componentId: compId, fixHint: 'Choose a destination screen.' });
      else if (!screenIds.has(a.screen)) push('error', 'Navigation', `${ctxLabel} navigates to missing screen "${a.screen}".`, { screenId: sc.id, componentId: compId, fixHint: 'Update target to an active screen.' });
    }
    if (a.type === 'save' && (!a.value || (apiNames.size && !apiNames.has(a.value)))) {
      push('warning', 'API', `${ctxLabel} points to ${a.value ? `unknown API "${a.value}"` : 'an unset API'}.`, { screenId: sc.id, componentId: compId, fixHint: 'Select a valid API in the Backend dialog.' });
    }
    if (a.type === 'url' && a.url && !/^https?:\/\//.test(a.url)) {
      push('error', 'Action', `${ctxLabel} URL must start with http:// or https://`, { screenId: sc.id, componentId: compId });
    }
  };

  const scanTextBindings = (str, sc, compId, fieldLabel) => {
    if (typeof str !== 'string' || !str.includes('{{')) return;
    const matches = str.matchAll(/\{\{\s*([A-Za-z0-9_.]+)\s*\}\}/g);
    for (const m of matches) {
      const path = m[1];
      const [root, key] = path.split('.');
      if (root === 'app' || root === 'computed') {
        if (key && !knownVars.has(key)) {
          push('warning', 'Binding', `{{${path}}} on ${fieldLabel} is not defined in State Management.`, { screenId: sc.id, componentId: compId, fixHint: `Add "${key}" in App State / Computed State.` });
        }
      }
    }
  };

  const walk = (list, sc, isCanvas = false) => {
    for (const c of list || []) {
      if (!c?.id) continue;
      if (seenCompIds.has(c.id)) {
        push('error', 'Identifier', `Duplicate component ID "${c.id}" on screen "${sc.name}".`, { screenId: sc.id, componentId: c.id });
      }
      seenCompIds.add(c.id);

      if (c.type !== 'box') {
        const compiled = compileComponentAttributes(c);
        for (const attr of compiled.attributes) {
          if (attr.visible && !attr.validation.valid) {
            push('error', 'Property', `${COMPONENTS[c.type]?.label || c.type}: ${attr.validation.error}`, { screenId: sc.id, componentId: c.id, fixHint: `Fix "${attr.label}" in Properties.` });
          }
          if (typeof attr.value === 'string') scanTextBindings(attr.value, sc, c.id, attr.label);
        }
        checkAction(c.props?.action, sc, c.id, `${COMPONENTS[c.type]?.label || c.type}`);
        if (c.type === 'button' && c.props?.action && !c.attrs?.accessibility?.label && !c.props?.text) {
          push('warning', 'Accessibility', 'Icon-only button has no ARIA label.', { screenId: sc.id, componentId: c.id, fixHint: 'Add text or Accessibility -> ARIA label.' });
        }
      } else {
        checkAction(c.props?.action, sc, c.id, c.props?.name || 'Container');
        if (isCanvas && c.props?.containerType !== 'canvas' && c.props?.position?.type === 'absolute') {
          const left = Number(c.props.position.left || 0);
          const w = Number(c.props.size?.width?.value || 0);
          if (left + w > 420 || left < -80) {
            push('info', 'Layout', `"${c.props.name}" extends outside mobile canvas width (${left} + ${w}px).`, { screenId: sc.id, componentId: c.id });
          }
        }
        if (c.props?.background?.type === 'image' && !c.props.background.imageUrl && !c.props.background.imageUpload) {
          push('warning', 'Asset', `Image element "${c.props.name}" has no image uploaded or linked.`, { screenId: sc.id, componentId: c.id });
        }
        if (Array.isArray(c.children)) walk(c.children, sc, c.props?.containerType === 'canvas' || isCanvas);
      }
    }
  };

  for (const sc of screens) {
    const nm = String(sc.name || '').trim().toLowerCase();
    if (!nm) push('warning', 'Screens', 'A screen has an empty name.', { screenId: sc.id });
    else if (seenNames.has(nm)) push('info', 'Screens', `Multiple screens share the name "${sc.name}".`, { screenId: sc.id });
    seenNames.add(nm);
    walk(sc.components, sc, false);
  }

  for (const it of schema.navbar?.items || []) {
    if (it.screen && !screenIds.has(it.screen)) {
      push('error', 'Navbar', `Navbar item "${it.label}" points to missing screen "${it.screen}".`);
    }
  }

  return {
    issues,
    errorCount: issues.filter((x) => x.severity === 'error').length,
    warningCount: issues.filter((x) => x.severity === 'warning').length,
    infoCount: issues.filter((x) => x.severity === 'info').length,
    passed: issues.filter((x) => x.severity === 'error').length === 0,
  };
}
