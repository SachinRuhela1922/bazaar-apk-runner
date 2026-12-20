// The format guide the AI reads (shared: the editor downloads it, the server sends it to the AI).
// Generated from the component registry, so it is always complete and up to date.
import { COMPONENTS, GROUPS, ACTIONS, ICON_NAMES } from './components.js';

export const APP_KIND = 'oryqen-app';
export const SCREEN_KIND = 'oryqen-screen';

/* ------------------------------------------------------------------ guide text */

const short = (v) => {
  const s = JSON.stringify(v);
  return s === undefined ? 'null' : s.length > 50 ? `${s.slice(0, 47)}…` : s;
};

function typeOf(f) {
  switch (f.type) {
    case 'text': case 'textarea': return `text (max ${f.max})`;
    case 'number': return `number ${f.min} to ${f.max}${f.unit ? ` ${f.unit}` : ''}`;
    case 'bool': return 'true/false';
    case 'color': return f.nullable ? '"#RRGGBB" or null' : '"#RRGGBB"';
    case 'url': return 'link starting with https://';
    case 'upload': return 'always null (uploads are added in the editor)';
    case 'screen': return 'screen id';
    case 'icon': return `icon name (${ICON_NAMES.join(', ')})`;
    case 'select': return `one of: ${f.options.map(([o]) => o).join(' | ')}`;
    case 'textlist': return `list of text (max ${f.maxItems} items)`;
    case 'action': return 'action object or null (see "Actions")';
    case 'api': return 'API name (lowercase letters, digits, _)';
    case 'column': return 'field name (text)';
    case 'objlist': return `list of objects (max ${f.maxItems})`;
    default: return f.type;
  }
}

function fieldLines(fields, indent = '') {
  const out = [];
  for (const [key, f] of Object.entries(fields)) {
    if (f.type === 'objlist') {
      out.push(`${indent}- \`${key}\`: ${typeOf(f)}, each item has:`);
      out.push(...fieldLines(f.fields, `${indent}    `));
    } else {
      out.push(`${indent}- \`${key}\`: ${typeOf(f)}${f.type === 'objlist' ? '' : `, default ${short(f.default)}`}`);
    }
  }
  return out;
}

function componentReference() {
  const out = [];
  for (const [group, title] of GROUPS) {
    const types = Object.entries(COMPONENTS).filter(([, d]) => d.group === group);
    if (!types.length) continue;
    out.push(`### ${title}`, '');
    for (const [type, d] of types) {
      out.push(`#### \`${type}\` (${d.label})`, ...fieldLines(d.fields), '');
    }
  }
  return out.join('\n');
}

const STYLE_TEXT = `Any component except a box can have a \`"style"\` next to its \`"props"\`, to change how it looks. Write only what you change:

\`\`\`json
{ "type": "text", "props": { "text": "Sale today" },
  "style": {
    "typography": { "family": "serif", "size": 22, "weight": 700, "color": "#B91C1C", "align": "center" },
    "background": { "type": "solid", "color": "#FEF3C7" },
    "spacing": { "padding": [12, 12, 12, 12], "margin": [0, 0, 8, 0] },
    "border": { "enabled": true, "width": 1, "color": "#F59E0B", "radius": [12, 12, 12, 12] },
    "shadow": { "enabled": true, "blur": 12, "y": 4 },
    "effects": { "opacity": 100 },
    "visibility": { "devices": ["mobile", "tablet"] }
  } }
\`\`\`

- typography: family (sans|serif|mono|condensed), size, weight (100-900), color, align (left|center|right|justify), italic, transform (uppercase|lowercase|capitalize), letterSpacing, lineHeight, decoration (underline|line-through).
- background: type none|solid|linear (linear uses gradient { from, to, angle }). Colours are "#RRGGBB".`;

const ACTIONS_TEXT = `An action says what happens when something is tapped. It is an object \`{ "type": "...", ... }\`:

${ACTIONS.filter((a) => !a.boxOnly).map((a) => `- \`${a.type}\`: ${a.label}${a.needs ? ` (needs ${a.needs === 'screen' ? '`"screen": "<screen id>"`' : a.needs === 'url' ? '`"url": "https://..."`' : a.needs === 'phone' ? '`"value": "+919876543210"`' : a.needs === 'email' ? '`"value": "name@example.com"`' : a.needs === 'language' ? '`"value": "hi"`' : a.needs === 'api' ? '`"value": "<api name>"`' : 'the Backend set up in the editor'})` : ''}`).join('\n')}

Rules: the \`screen\` of an action must be the id of a screen that exists. Data actions (\`save\`, \`login\`, \`signup\`, \`logout\`, \`forgot\`, \`reset\`) only work after the person connects a database with the Backend button in the editor, so use them only when the app really needs login or saved data. Optional extras: \`"message": "text"\` for whatsapp / sms / email / share.`;

const BOX_TEXT = `A **box** is a container that holds other components and lays them out. Use boxes for rows, columns, cards and grids.

\`\`\`json
{
  "type": "box",
  "props": {
    "name": "Stats row",
    "layout": { "type": "flex", "direction": "row", "justify": "between", "align": "center", "wrap": false },
    "spacing": { "padding": [12, 12, 12, 12], "gap": 8 },
    "background": { "type": "solid", "color": "#F1F5F9" },
    "border": { "enabled": true, "width": 1, "color": "#E2E8F0", "radius": [12, 12, 12, 12] },
    "shadow": { "enabled": true, "blur": 12, "y": 4 }
  },
  "children": [ { "type": "text", "props": { "text": "Hello" } } ]
}
\`\`\`

- Write only the settings you want to change. Everything else gets a sensible default.
- \`layout.type\`: \`flex\` (default) | \`grid\` (add \`"grid": { "columns": 2 }\`) | \`stack\`. \`layout.direction\`: \`column\` | \`row\`. \`layout.justify\`: start | center | end | between | around | evenly. \`layout.align\`: stretch | start | center | end.
- \`spacing.padding\` and \`spacing.margin\` are always 4 numbers \`[top, right, bottom, left]\`. \`border.radius\` is 4 numbers too.
- \`background.type\`: none | solid | linear (uses \`gradient: { from, to, angle }\`). Colours are always "#RRGGBB".
- \`size.width\` and \`size.height\` are \`{ "mode": "fill" | "auto" | "px", "value": 100 }\`.
- \`action\` makes the whole box tappable: \`"action": { "type": "screen", "screen": "fees", "trigger": "tap" }\`.
- Boxes can be nested up to 12 levels. An \`appbar\` must be a direct child of a screen, never inside a box.`;

const NAVBAR_TEXT = `The bottom navigation bar of the app (optional, whole-app file only). Write just the items:

\`\`\`json
"navbar": {
  "enabled": true,
  "position": "bottom",
  "items": [
    { "label": "Home", "icon": "home", "screen": "home" },
    { "label": "Fees", "icon": "wallet", "screen": "fees" }
  ]
}
\`\`\`

Up to 8 items. \`position\`: bottom | top | floating. \`icon\` is one of: ${ICON_NAMES.join(', ')}. \`screen\` must be an existing screen id. Colours of the bar follow the theme unless you change them.`;

const SCHOOL_TIPS = `## Tips for big apps (for example a school management system)

1. First ask for a **plan**: the list of screens, what each one contains and how they link. Check it, then ask for the JSON.
2. For a large app, build it in **several files**: first the whole app with only the main screens (Home, Students, Teachers, Attendance, Fees, Marks, Notices), then one **screen file** per extra screen. Each screen file is small and easy to check.
3. This import brings in the **design**: screens, forms, lists, charts, buttons, navigation. Saving real data (students, fees, attendance) needs a database. After import, press the **Backend** button in the editor and connect your own database, then connect your forms and lists to it. Do not put database passwords or keys in the JSON file.
4. Use \`input\`, \`dropdown\`, \`datepicker\` and \`button\` for forms; \`datatable\`, \`datalist\`, \`list\`, \`card\` for lists; \`barchart\`, \`piechart\`, \`statscounter\` for dashboards.
5. If the editor reports an error, copy the message and send it back to the AI: "Fix this error and send the whole JSON again".`;

function rulesText(kind, screens) {
  const wholeApp = kind === APP_KIND;
  return `# Oryqen: how to write an ${wholeApp ? 'app' : 'screen'} file

You are writing **one JSON file** that the Oryqen app builder imports to ${wholeApp ? 'create a complete Android app' : 'add one screen to an existing app'}. Reply with **only the JSON** in a single code block, no explanation. It must be valid JSON: double quotes, no comments, no trailing commas.

## Rules of the file

${wholeApp ? `- Top level: \`"kind": "${APP_KIND}"\`, \`"name"\` (app name), \`"theme": { "primary": "#RRGGBB" }\`, \`"screens": [ ... ]\`, and optionally \`"navbar"\`.
- At least 1 and at most 50 screens.` : `- Top level: \`"kind": "${SCREEN_KIND}"\`, \`"id"\`, \`"name"\`, \`"components": [ ... ]\`.
- The app already has these screens. Buttons may open only these ids (or this screen's own id):
${screens.map((s) => `  - \`${s.id}\` (${s.name})`).join('\n')}`}
- A screen is \`{ "id": "fees", "name": "Fees", "components": [ ... ] }\`. Ids are short, lowercase, letters, digits, "-" or "_".
- A component is \`{ "type": "text", "props": { ... } }\`. \`id\` is optional (made automatically). **Write only the props you need**; the rest use defaults. Never invent props or types: use only the ones listed below, with exactly these names.
- Start each screen with an \`appbar\` component (the title bar), then the content.
- Pictures: use real \`https://\` links (for example \`https://picsum.photos/seed/school1/800/500\`) or leave empty. Upload fields stay \`null\`.
- Text limits are in the reference. Keep text short and clear. Colours are always "#RRGGBB".
- A screen can have up to 600 components. A list or chart with many items is better as one component than many.

## Minimal example

\`\`\`json
${JSON.stringify(wholeApp ? sampleApp() : sampleScreen(), null, 2)}
\`\`\`

## Boxes (layout containers)

${BOX_TEXT}

## Style of any component

${STYLE_TEXT}

## Actions

${ACTIONS_TEXT}

${wholeApp ? `## Navigation bar\n\n${NAVBAR_TEXT}\n\n` : ''}${SCHOOL_TIPS}

## Component reference

Every component type, with every prop, its allowed values and its default. Types and prop names are exact.

${componentReference()}`;
}

/** Markdown guide to give to an AI. screens = the project's screens (screen guide only). */
export function guideMarkdown(kind, screens = []) {
  return rulesText(kind, screens);
}

/** A ready first message for the AI, to paste together with the guide. */
export function promptText(kind) {
  return kind === APP_KIND
    ? `I attached the Oryqen app format guide. Read it fully. Then build me a complete app: <describe your app here, e.g. "a school management system with students, teachers, attendance, fees, marks and notices">. First give me a short plan of the screens. After I say OK, reply with only the JSON file in one code block.`
    : `I attached the Oryqen screen format guide. Read it fully. Then write one screen: <describe the screen here, e.g. "a fee payment screen with the student's dues, a table of past payments and a Pay now button">. Reply with only the JSON in one code block.`;
}

export function sampleApp() {
  return {
    kind: APP_KIND,
    name: 'Sunrise School',
    theme: { primary: '#2563EB' },
    screens: [
      {
        id: 'home', name: 'Home', components: [
          { type: 'appbar', props: { text: 'Sunrise School' } },
          { type: 'text', props: { text: 'Welcome to Sunrise School', style: 'title' } },
          { type: 'image', props: { src: 'https://picsum.photos/seed/school/800/500' } },
          { type: 'button', props: { text: 'View fees', action: { type: 'tab', screen: 'fees' } } },
        ],
      },
      {
        id: 'fees', name: 'Fees', components: [
          { type: 'appbar', props: { text: 'Fees' } },
          { type: 'input', props: { label: 'Student name', placeholder: 'Enter name' } },
          { type: 'button', props: { text: 'Back to home', action: { type: 'tab', screen: 'home' } } },
        ],
      },
    ],
    navbar: {
      enabled: true,
      items: [{ label: 'Home', icon: 'home', screen: 'home' }, { label: 'Fees', icon: 'wallet', screen: 'fees' }],
    },
  };
}

export function sampleScreen() {
  return {
    kind: SCREEN_KIND,
    id: 'notices',
    name: 'Notices',
    components: [
      { type: 'appbar', props: { text: 'Notices' } },
      {
        type: 'box', props: { name: 'Notice card', spacing: { padding: [16, 16, 16, 16], gap: 6 }, background: { type: 'solid', color: '#F1F5F9' } },
        children: [
          { type: 'text', props: { text: 'Annual day on 20 December', style: 'subtitle' } },
          { type: 'text', props: { text: 'All students must come in uniform.', style: 'caption' } },
        ],
      },
      { type: 'button', props: { text: 'Back', action: { type: 'back' } } },
    ],
  };
}
