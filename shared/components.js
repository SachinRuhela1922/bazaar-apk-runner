// Component registry shared by the web editor and the backend.
// One entry per component type: palette group, label, the settings (fields) it has and their defaults.
// The editor builds its settings form from `fields`, the backend validates saved props with them,
// and the Flutter runtime (template/lib/leaves.dart) reads the same keys.
//
// Field types:
//   text / textarea  { max, i18n }        i18n: the text can be translated (multi-language apps)
//   number           { min, max, step, unit }
//   bool, color, url, upload, screen, icon
//   select           { options: [[value, label]] }
//   textlist         { maxItems, max, i18n }   array of strings
//   objlist          { maxItems, fields }      array of objects (images, tabs…)
//   action           tap action (see ACTIONS)
// `show(props)` hides a field in the editor when it doesn't apply. Missing props fall back to `default`.

import { COUNTRIES, CURRENCIES } from './countries.js';

export const ICON_NAMES = ['home', 'search', 'heart', 'person', 'settings', 'cart', 'bell', 'chat', 'menu', 'star', 'calendar', 'location', 'info', 'list', 'camera', 'mail',
  'dashboard', 'users', 'chart', 'wallet', 'file', 'folder', 'box', 'truck', 'help', 'logout', 'lock', 'globe', 'tag', 'grid', 'book', 'briefcase'];

/** Tap actions for buttons and boxes. `needs` says which extra setting the action uses. */
export const ACTIONS = [
  { value: 'none', label: 'Do nothing' },
  { value: 'tab', label: 'Switch to screen (tab)', needs: 'screen' },
  { value: 'screen', label: 'Open screen', needs: 'screen' },
  { value: 'popup', label: 'Show screen as popup', needs: 'screen' },
  { value: 'sheet', label: 'Show screen as bottom sheet', needs: 'screen' },
  { value: 'back', label: 'Go back' },
  { value: 'url', label: 'Open website', needs: 'url' },
  { value: 'call', label: 'Phone call', needs: 'phone' },
  { value: 'whatsapp', label: 'WhatsApp message', needs: 'phone', message: true },
  { value: 'sms', label: 'SMS', needs: 'phone', message: true },
  { value: 'email', label: 'Send email', needs: 'email', message: true },
  { value: 'share', label: 'Share text / link', message: true },
  { value: 'language', label: 'Change app language', needs: 'language' },
  { value: 'toggle', label: 'Collapse / expand this box', boxOnly: true },
  { value: 'save', label: 'Run API (add / update / delete)', needs: 'api' },
  { value: 'login', label: 'Log in', needs: 'auth' },
  { value: 'signup', label: 'Create account (sign up)', needs: 'auth' },
  { value: 'logout', label: 'Log out', needs: 'auth' },
  { value: 'forgot', label: 'Email a password reset code', needs: 'auth' },
  { value: 'reset', label: 'Set the new password (with code)', needs: 'auth' },
];
/** Actions that use the connected database; their screen is where to go afterwards (optional). */
export const DATA_ACTIONS = ['save', 'login', 'signup', 'logout', 'forgot', 'reset'];
export const ACTION_TYPES = ACTIONS.map((a) => a.value);

const opts = (...pairs) => pairs.map((p) => (Array.isArray(p) ? p : [p, p[0].toUpperCase() + p.slice(1)]));
const ALIGN = { type: 'select', options: opts('start', 'center', 'end'), default: 'start', label: 'Align' };
const COUNTRY_OPTIONS = COUNTRIES.map(([iso, name]) => [iso, name]);
const CURRENCY_OPTIONS = CURRENCIES.map(([code, sym, name]) => [code, `${name} (${sym})`]);
const ACTION_FIELD = { type: 'action', default: null, label: 'When tapped' };
const RADIUS = (d = 12) => ({ type: 'number', min: 0, max: 60, unit: 'px', default: d, label: 'Corner radius' });

/* Shared fields of the charts. */
const COLOR = () => ({ type: 'color', default: null, label: 'Colour (empty = theme)', nullable: true });
const HEIGHT = (d) => ({ type: 'number', min: 120, max: 600, unit: 'px', default: d, label: 'Height' });
const PREFIX = { type: 'text', max: 6, default: '', label: 'Before numbers (₹, $)' };
const SUFFIX = { type: 'text', max: 8, default: '', label: 'After numbers (%, kg)' };
const VALUES = () => ({ type: 'text', max: 600, default: '', label: 'Values', hint: 'Numbers separated by commas, one per label: 12, 18, 9' });
const AMOUNT = (d, label = 'Value') => ({ type: 'number', min: -1e12, max: 1e12, step: 0.01, default: d, label });
const LABELS = (d) => ({ type: 'textlist', maxItems: 24, max: 30, i18n: true, default: d, label: 'Labels (along the bottom)' });
const SERIES = (max, d) => ({
  type: 'objlist', maxItems: max, label: max > 3 ? 'Series (colours in a fixed order)' : `Series (up to ${max})`, itemLabel: 'Series',
  fields: { name: { type: 'text', max: 40, i18n: true, default: 'Series', label: 'Name' }, values: VALUES() },
  default: d,
});
const CHART_HEAD = () => ({ title: { type: 'text', max: 80, i18n: true, default: '', label: 'Title' } });
const CHART_TAIL = (h) => ({ prefix: PREFIX, suffix: SUFFIX, color: { ...COLOR(), label: 'Colour of a single series (empty = theme)' }, height: HEIGHT(h) });

export const COMPONENTS = {
  /* ---------- basic (existing types keep their prop names) ---------- */
  appbar: { group: 'basic', label: 'App bar', fields: { text: { type: 'text', max: 60, i18n: true, default: 'Title', label: 'Title' } } },
  text: {
    group: 'basic', label: 'Text',
    fields: {
      text: { type: 'textarea', max: 5000, i18n: true, default: 'Write something here', label: 'Text' },
      style: { type: 'select', options: opts('body', 'title', 'subtitle', 'caption'), default: 'body', label: 'Style' },
      size: { type: 'number', min: 10, max: 72, unit: 'px', default: null, nullable: true, label: 'Font size (empty = from style)' },
      bold: { type: 'bool', default: false, label: 'Bold' },
      align: { type: 'select', options: [['left', 'Left'], ['center', 'Center'], ['right', 'Right'], ['justify', 'Justify']], default: 'left', label: 'Align' },
      color: { type: 'color', default: null, label: 'Colour', nullable: true },
    },
  },
  image: {
    group: 'media', label: 'Image',
    fields: {
      src: { type: 'url', default: '', label: 'Image link' },
      srcUpload: { type: 'upload', default: null, label: 'Or upload an image' },
      height: { type: 'number', min: 40, max: 800, unit: 'px', default: 180, label: 'Height' },
      fit: { type: 'select', options: opts('cover', 'contain', 'fill'), default: 'cover', label: 'Fit' },
      radius: RADIUS(14),
    },
  },
  button: {
    group: 'basic', label: 'Button',
    fields: {
      text: { type: 'text', max: 60, i18n: true, default: 'Continue', label: 'Text' },
      variant: { type: 'select', options: opts('filled', 'outlined', 'tonal', 'text'), default: 'filled', label: 'Style' },
      icon: { type: 'icon', default: '', label: 'Icon' },
      action: { type: 'action', default: null, label: 'When tapped' },
    },
  },
  input: {
    group: 'form', label: 'Input field',
    fields: {
      label: { type: 'text', max: 60, i18n: true, default: '', label: 'Label' },
      placeholder: { type: 'text', max: 80, i18n: true, default: 'Enter text', label: 'Placeholder' },
      keyboard: { type: 'select', options: [['text', 'Text'], ['number', 'Number'], ['email', 'Email'], ['phone', 'Phone'], ['multiline', 'Long text'], ['password', 'Password']], default: 'text', label: 'Keyboard' },
      required: { type: 'bool', default: false, label: 'Required' },
      validate: { type: 'select', options: [['none', 'Anything'], ['email', 'Email address'], ['phone', 'Phone number'], ['number', 'Number'], ['url', 'Website link'], ['pincode', 'Indian PIN code']], default: 'none', label: 'Must be' },
      minLength: { type: 'number', min: 0, max: 500, default: 0, label: 'Fewest characters (0 = any)' },
      maxLength: { type: 'number', min: 0, max: 5000, default: 0, label: 'Most characters (0 = any)' },
      errorText: { type: 'text', max: 120, i18n: true, default: '', label: 'Error message (empty = automatic)' },
      field: { type: 'column', default: '', label: 'Database field', hint: 'Which field this input fills, like name, phone, email or password.' },
    },
  },
  card: {
    group: 'basic', label: 'Card',
    fields: {
      text: { type: 'text', max: 80, i18n: true, default: 'Card title', label: 'Title' },
      subtitle: { type: 'text', max: 200, i18n: true, default: 'Card description', label: 'Description' },
    },
  },
  list: {
    group: 'basic', label: 'List',
    fields: {
      text: { type: 'text', max: 80, i18n: true, default: 'List title', label: 'Title' },
      items: { type: 'textlist', maxItems: 50, max: 200, i18n: true, default: ['Item 1', 'Item 2', 'Item 3'], label: 'Items' },
    },
  },
  spacer: { group: 'small', label: 'Spacer', fields: { height: { type: 'number', min: 4, max: 200, unit: 'px', default: 24, label: 'Height' } } },

  /* ---------- media ---------- */
  video: {
    group: 'media', label: 'Video', feature: 'video',
    fields: {
      url: { type: 'url', default: '', label: 'Video link (.mp4)', hint: 'A direct link to an MP4 file. YouTube pages can’t play here: use a Website view for those.' },
      aspect: { type: 'select', options: [['16:9', '16:9 wide'], ['4:3', '4:3'], ['1:1', 'Square'], ['9:16', '9:16 tall']], default: '16:9', label: 'Shape' },
      autoplay: { type: 'bool', default: false, label: 'Play automatically' },
      loop: { type: 'bool', default: false, label: 'Loop' },
      muted: { type: 'bool', default: false, label: 'Muted' },
      controls: { type: 'bool', default: true, label: 'Show controls' },
      radius: RADIUS(14),
    },
  },
  carousel: {
    group: 'media', label: 'Image slider',
    fields: {
      images: {
        type: 'objlist', maxItems: 20, label: 'Slides', itemLabel: 'Slide',
        fields: { src: { type: 'url', default: '', label: 'Image link' }, srcUpload: { type: 'upload', default: null, label: 'Or upload' }, caption: { type: 'text', max: 120, i18n: true, default: '', label: 'Caption' } },
        default: [{ src: '', srcUpload: null, caption: 'Slide 1' }, { src: '', srcUpload: null, caption: 'Slide 2' }, { src: '', srcUpload: null, caption: 'Slide 3' }],
      },
      height: { type: 'number', min: 80, max: 600, unit: 'px', default: 200, label: 'Height' },
      autoplay: { type: 'bool', default: true, label: 'Slide automatically' },
      interval: { type: 'number', min: 1, max: 20, unit: 's', default: 4, label: 'Seconds per slide', show: (p) => p.autoplay !== false },
      dots: { type: 'bool', default: true, label: 'Show dots' },
      radius: RADIUS(14),
    },
  },
  gallery: {
    group: 'media', label: 'Gallery',
    fields: {
      images: {
        type: 'objlist', maxItems: 40, label: 'Pictures', itemLabel: 'Picture',
        fields: { src: { type: 'url', default: '', label: 'Image link' }, srcUpload: { type: 'upload', default: null, label: 'Or upload' }, caption: { type: 'text', max: 120, i18n: true, default: '', label: 'Caption' } },
        default: [1, 2, 3, 4, 5, 6].map(() => ({ src: '', srcUpload: null, caption: '' })),
      },
      columns: { type: 'number', min: 2, max: 4, default: 3, label: 'Columns' },
      gap: { type: 'number', min: 0, max: 24, unit: 'px', default: 6, label: 'Gap' },
      radius: RADIUS(8),
      fullscreen: { type: 'bool', default: true, label: 'Tap to view full screen' },
    },
  },

  /* ---------- form ---------- */
  dropdown: {
    group: 'form', label: 'Dropdown',
    fields: {
      label: { type: 'text', max: 60, i18n: true, default: 'Choose one', label: 'Label' },
      placeholder: { type: 'text', max: 80, i18n: true, default: 'Select…', label: 'Placeholder' },
      options: { type: 'textlist', maxItems: 50, max: 80, i18n: true, default: ['Option 1', 'Option 2', 'Option 3'], label: 'Options' },
      field: { type: 'column', default: '', label: 'Database field' },
      optionsFrom: { type: 'api', op: 'list', default: '', label: 'Or take choices from (list API)', hint: 'For a “Link to table” field: the user picks a row of another table.' },
    },
  },
  checkbox: {
    group: 'form', label: 'Checkbox',
    fields: { label: { type: 'text', max: 200, i18n: true, default: 'I agree to the terms', label: 'Label' }, checked: { type: 'bool', default: false, label: 'Checked at start' }, field: { type: 'column', default: '', label: 'Database field' } },
  },
  switch: {
    group: 'form', label: 'Switch',
    fields: {
      label: { type: 'text', max: 120, i18n: true, default: 'Notifications', label: 'Label' },
      description: { type: 'text', max: 200, i18n: true, default: '', label: 'Description' },
      on: { type: 'bool', default: true, label: 'On at start' },
      field: { type: 'column', default: '', label: 'Database field' },
    },
  },
  datepicker: {
    group: 'form', label: 'Date picker',
    fields: {
      label: { type: 'text', max: 60, i18n: true, default: 'Date', label: 'Label' },
      mode: { type: 'select', options: [['date', 'Date'], ['time', 'Time'], ['datetime', 'Date and time']], default: 'date', label: 'Pick' },
      placeholder: { type: 'text', max: 80, i18n: true, default: 'Tap to choose', label: 'Placeholder' },
      field: { type: 'column', default: '', label: 'Database field' },
    },
  },
  rating: {
    group: 'form', label: 'Rating',
    fields: {
      label: { type: 'text', max: 60, i18n: true, default: '', label: 'Label' },
      value: { type: 'number', min: 0, max: 10, step: 0.5, default: 4, label: 'Stars filled' },
      max: { type: 'number', min: 3, max: 10, default: 5, label: 'Number of stars' },
      size: { type: 'number', min: 12, max: 60, unit: 'px', default: 28, label: 'Star size' },
      color: { type: 'color', default: '#F59E0B', label: 'Colour' },
      editable: { type: 'bool', default: true, label: 'Users can tap to rate' },
      align: { ...ALIGN },
    },
  },

  /* ---------- layout ---------- */
  tabs: {
    group: 'layout', label: 'Tabs',
    fields: {
      tabs: {
        type: 'objlist', maxItems: 8, label: 'Tabs', itemLabel: 'Tab',
        fields: { label: { type: 'text', max: 30, i18n: true, default: 'Tab', label: 'Tab name' }, body: { type: 'textarea', max: 3000, i18n: true, default: '', label: 'Content' } },
        default: [{ label: 'Overview', body: 'Write the first tab here.' }, { label: 'Details', body: 'More details go here.' }, { label: 'Reviews', body: 'What people say.' }],
      },
      style: { type: 'select', options: opts('underline', 'pills'), default: 'underline', label: 'Style' },
    },
  },
  accordion: {
    group: 'layout', label: 'Accordion',
    fields: {
      items: {
        type: 'objlist', maxItems: 30, label: 'Sections', itemLabel: 'Section',
        fields: { title: { type: 'text', max: 120, i18n: true, default: 'Question', label: 'Title' }, body: { type: 'textarea', max: 3000, i18n: true, default: '', label: 'Content' } },
        default: [{ title: 'How does it work?', body: 'Explain it here.' }, { title: 'How much does it cost?', body: 'Write the answer here.' }, { title: 'Can I cancel?', body: 'Yes, anytime.' }],
      },
      multiple: { type: 'bool', default: false, label: 'Several open at once' },
      firstOpen: { type: 'bool', default: true, label: 'First one open at start' },
    },
  },
  chips: {
    group: 'layout', label: 'Chips / tags',
    fields: {
      items: { type: 'textlist', maxItems: 30, max: 40, i18n: true, default: ['All', 'New', 'Popular', 'Sale'], label: 'Chips' },
      select: { type: 'select', options: [['none', 'Just show'], ['single', 'Pick one'], ['multi', 'Pick many']], default: 'single', label: 'Tapping' },
      color: { type: 'color', default: null, label: 'Colour (empty = theme)', nullable: true },
      scroll: { type: 'bool', default: false, label: 'One scrolling row' },
    },
  },
  progress: {
    group: 'layout', label: 'Progress',
    fields: {
      label: { type: 'text', max: 60, i18n: true, default: 'Profile complete', label: 'Label' },
      value: { type: 'number', min: 0, max: 100, unit: '%', default: 60, label: 'Value' },
      style: { type: 'select', options: [['bar', 'Bar'], ['circle', 'Circle']], default: 'bar', label: 'Style' },
      color: { type: 'color', default: null, label: 'Colour (empty = theme)', nullable: true },
      showValue: { type: 'bool', default: true, label: 'Show the number' },
    },
  },
  badge: {
    group: 'layout', label: 'Badge',
    fields: {
      text: { type: 'text', max: 40, i18n: true, default: 'NEW', label: 'Text' },
      color: { type: 'color', default: '#DC2626', label: 'Background' },
      textColor: { type: 'color', default: '#FFFFFF', label: 'Text colour' },
      align: { ...ALIGN },
    },
  },

  /* ---------- outside content ---------- */
  map: {
    group: 'external', label: 'Map', feature: 'map',
    fields: {
      lat: { type: 'number', min: -90, max: 90, step: 0.0001, default: 28.6139, label: 'Latitude' },
      lng: { type: 'number', min: -180, max: 180, step: 0.0001, default: 77.209, label: 'Longitude' },
      zoom: { type: 'number', min: 2, max: 19, default: 14, label: 'Zoom' },
      height: { type: 'number', min: 120, max: 800, unit: 'px', default: 240, label: 'Height' },
      marker: { type: 'bool', default: true, label: 'Show a pin' },
      markerLabel: { type: 'text', max: 60, i18n: true, default: 'We are here', label: 'Pin label', show: (p) => p.marker !== false },
      directions: { type: 'bool', default: true, label: '“Get directions” button' },
      radius: RADIUS(14),
    },
  },
  webview: {
    group: 'external', label: 'Website view', feature: 'webview',
    fields: {
      url: { type: 'url', default: 'https://example.com', label: 'Website link' },
      height: { type: 'number', min: 120, max: 2000, unit: 'px', default: 420, label: 'Height' },
      radius: RADIUS(12),
    },
  },
  qrscanner: {
    group: 'external', label: 'QR scanner', feature: 'scanner',
    fields: {
      text: { type: 'text', max: 60, i18n: true, default: 'Scan QR code', label: 'Button text' },
      onResult: { type: 'select', options: [['show', 'Show what was scanned'], ['open', 'Open links, show other text']], default: 'open', label: 'After scanning' },
    },
  },

  /* ---------- phone features ---------- */
  photo: {
    group: 'phone', label: 'Photo picker', feature: 'photo',
    fields: {
      text: { type: 'text', max: 60, i18n: true, default: 'Add a photo', label: 'Button text' },
      source: { type: 'select', options: [['both', 'Camera or gallery'], ['camera', 'Camera only'], ['gallery', 'Gallery only']], default: 'both', label: 'Take from' },
      height: { type: 'number', min: 80, max: 600, unit: 'px', default: 200, label: 'Preview height' },
      field: { type: 'column', default: '', label: 'Database field', hint: 'Choose an image field: the photo is uploaded and saved with the form.' },
    },
  },
  location: {
    group: 'phone', label: 'My location', feature: 'location',
    fields: {
      text: { type: 'text', max: 60, i18n: true, default: 'Show my location', label: 'Button text' },
      showMap: { type: 'bool', default: true, label: 'Show on a map' },
    },
  },
  contact: {
    group: 'phone', label: 'Contact buttons',
    fields: {
      phone: { type: 'text', max: 20, default: '', label: 'Phone number (with country code)', hint: 'Like +919876543210' },
      email: { type: 'text', max: 120, default: '', label: 'Email' },
      whatsapp: { type: 'bool', default: true, label: 'WhatsApp button' },
      call: { type: 'bool', default: true, label: 'Call button' },
      sms: { type: 'bool', default: false, label: 'SMS button' },
      mail: { type: 'bool', default: true, label: 'Email button' },
      share: { type: 'bool', default: true, label: 'Share button' },
      message: { type: 'text', max: 300, i18n: true, default: 'Hi! I found you through your app.', label: 'Message to start with' },
    },
  },

  /* ---------- small ---------- */
  divider: {
    group: 'small', label: 'Divider',
    fields: {
      thickness: { type: 'number', min: 1, max: 12, unit: 'px', default: 1, label: 'Thickness' },
      color: { type: 'color', default: '#E2E8F0', label: 'Colour' },
      indent: { type: 'number', min: 0, max: 120, unit: 'px', default: 0, label: 'Inset from the sides' },
      space: { type: 'number', min: 0, max: 80, unit: 'px', default: 8, label: 'Space above and below' },
    },
  },
  icon: {
    group: 'small', label: 'Icon',
    fields: {
      icon: { type: 'icon', default: 'star', label: 'Icon', required: true },
      size: { type: 'number', min: 12, max: 160, unit: 'px', default: 40, label: 'Size' },
      color: { type: 'color', default: null, label: 'Colour (empty = theme)', nullable: true },
      background: { type: 'color', default: null, label: 'Circle behind (empty = none)', nullable: true },
      align: { ...ALIGN, default: 'center' },
    },
  },
  avatar: {
    group: 'small', label: 'Avatar',
    fields: {
      name: { type: 'text', max: 60, default: 'Aarav Sharma', label: 'Name (for initials)' },
      imageUrl: { type: 'url', default: '', label: 'Photo link' },
      imageUpload: { type: 'upload', default: null, label: 'Or upload a photo' },
      size: { type: 'number', min: 24, max: 200, unit: 'px', default: 64, label: 'Size' },
      color: { type: 'color', default: null, label: 'Colour (empty = theme)', nullable: true },
      shape: { type: 'select', options: [['circle', 'Circle'], ['rounded', 'Rounded square']], default: 'circle', label: 'Shape' },
      showName: { type: 'bool', default: false, label: 'Show the name next to it' },
      align: { ...ALIGN, default: 'center' },
    },
  },
  /* ---------- navigation & interaction ---------- */
  breadcrumb: {
    group: 'nav', label: 'Breadcrumb',
    fields: {
      items: {
        type: 'objlist', maxItems: 8, label: 'Steps', itemLabel: 'Step',
        fields: { label: { type: 'text', max: 40, i18n: true, default: 'Page', label: 'Name' }, action: ACTION_FIELD },
        default: [{ label: 'Home', action: null }, { label: 'Shop', action: null }, { label: 'Shoes', action: null }],
      },
      separator: { type: 'select', options: [['chevron', '›'], ['slash', '/'], ['dot', '•'], ['arrow', '→']], default: 'chevron', label: 'Separator' },
      color: { type: 'color', default: null, label: 'Link colour (empty = theme)', nullable: true },
    },
  },
  bottomsheet: {
    group: 'nav', label: 'Bottom sheet',
    fields: {
      button: { type: 'text', max: 40, i18n: true, default: 'More options', label: 'Button text' },
      icon: { type: 'icon', default: 'menu', label: 'Button icon' },
      title: { type: 'text', max: 60, i18n: true, default: 'Choose an option', label: 'Sheet title' },
      body: { type: 'textarea', max: 1000, i18n: true, default: '', label: 'Sheet text' },
      items: {
        type: 'objlist', maxItems: 12, label: 'Options', itemLabel: 'Option',
        fields: { label: { type: 'text', max: 60, i18n: true, default: 'Option', label: 'Name' }, icon: { type: 'icon', default: '', label: 'Icon' }, action: ACTION_FIELD },
        default: [{ label: 'Share', icon: 'globe', action: null }, { label: 'Save', icon: 'heart', action: null }, { label: 'Help', icon: 'help', action: null }],
      },
    },
  },
  contextmenu: {
    group: 'nav', label: 'Context menu',
    fields: {
      text: { type: 'text', max: 80, i18n: true, default: 'Project report.pdf', label: 'Title' },
      subtitle: { type: 'text', max: 120, i18n: true, default: 'Long press for options', label: 'Subtitle' },
      icon: { type: 'icon', default: 'file', label: 'Icon' },
      items: {
        type: 'objlist', maxItems: 10, label: 'Menu items', itemLabel: 'Item',
        fields: { label: { type: 'text', max: 40, i18n: true, default: 'Item', label: 'Name' }, icon: { type: 'icon', default: '', label: 'Icon' }, danger: { type: 'bool', default: false, label: 'Red (dangerous)' }, action: ACTION_FIELD },
        default: [{ label: 'Open', icon: 'folder', danger: false, action: null }, { label: 'Share', icon: 'globe', danger: false, action: null }, { label: 'Delete', icon: '', danger: true, action: null }],
      },
    },
  },
  commandpalette: {
    group: 'nav', label: 'Command palette',
    fields: {
      placeholder: { type: 'text', max: 60, i18n: true, default: 'Search or jump to…', label: 'Search text' },
      items: {
        type: 'objlist', maxItems: 40, label: 'Commands', itemLabel: 'Command',
        fields: { label: { type: 'text', max: 60, i18n: true, default: 'Command', label: 'Name' }, hint: { type: 'text', max: 60, i18n: true, default: '', label: 'Small text' }, icon: { type: 'icon', default: '', label: 'Icon' }, action: ACTION_FIELD },
        default: [
          { label: 'Home', hint: 'Go to the start', icon: 'home', action: null },
          { label: 'Settings', hint: 'App settings', icon: 'settings', action: null },
          { label: 'Help', hint: 'Questions and answers', icon: 'help', action: null },
          { label: 'Contact us', hint: 'Send an email', icon: 'mail', action: null },
        ],
      },
    },
  },
  stepper: {
    group: 'nav', label: 'Step navigation',
    fields: {
      steps: { type: 'textlist', maxItems: 8, max: 30, i18n: true, default: ['Cart', 'Address', 'Payment', 'Done'], label: 'Steps' },
      current: { type: 'number', min: 1, max: 8, default: 2, label: 'Current step' },
      style: { type: 'select', options: [['numbers', 'Numbered circles'], ['dots', 'Dots'], ['bar', 'Progress bar']], default: 'numbers', label: 'Style' },
      buttons: { type: 'bool', default: true, label: 'Back / Next buttons' },
      color: { type: 'color', default: null, label: 'Colour (empty = theme)', nullable: true },
    },
  },
  fabmenu: {
    group: 'nav', label: 'Floating action menu',
    fields: {
      icon: { type: 'icon', default: 'menu', label: 'Main button icon', required: true },
      color: { type: 'color', default: null, label: 'Colour (empty = theme)', nullable: true },
      items: {
        type: 'objlist', maxItems: 6, label: 'Actions', itemLabel: 'Action',
        fields: { label: { type: 'text', max: 30, i18n: true, default: 'Action', label: 'Name' }, icon: { type: 'icon', default: 'star', label: 'Icon', required: true }, action: ACTION_FIELD },
        default: [{ label: 'Call us', icon: 'chat', action: null }, { label: 'Write to us', icon: 'mail', action: null }, { label: 'Find us', icon: 'location', action: null }],
      },
      align: { ...ALIGN, default: 'end' },
    },
  },
  navrail: {
    group: 'nav', label: 'Navigation rail',
    fields: {
      items: {
        type: 'objlist', maxItems: 8, label: 'Items', itemLabel: 'Item',
        fields: { label: { type: 'text', max: 20, i18n: true, default: 'Item', label: 'Name' }, icon: { type: 'icon', default: 'star', label: 'Icon', required: true }, action: ACTION_FIELD },
        default: [{ label: 'Home', icon: 'home', action: null }, { label: 'Search', icon: 'search', action: null }, { label: 'Saved', icon: 'heart', action: null }, { label: 'Profile', icon: 'person', action: null }],
      },
      selected: { type: 'number', min: 1, max: 8, default: 1, label: 'Selected item' },
      labels: { type: 'select', options: [['all', 'Always'], ['selected', 'Selected only'], ['none', 'Never']], default: 'all', label: 'Show names' },
      height: { type: 'number', min: 160, max: 900, unit: 'px', default: 320, label: 'Height' },
      color: { type: 'color', default: null, label: 'Colour (empty = theme)', nullable: true },
    },
  },
  pagination: {
    group: 'nav', label: 'Pagination',
    fields: {
      pages: { type: 'number', min: 1, max: 999, default: 10, label: 'Number of pages' },
      current: { type: 'number', min: 1, max: 999, default: 1, label: 'Page at start' },
      style: { type: 'select', options: [['numbers', 'Page numbers'], ['simple', 'Previous / Next only'], ['dots', 'Dots']], default: 'numbers', label: 'Style' },
      color: { type: 'color', default: null, label: 'Colour (empty = theme)', nullable: true },
      align: { ...ALIGN, default: 'center' },
    },
  },
  menubar: {
    group: 'nav', label: 'Menu bar',
    fields: {
      menus: {
        type: 'objlist', maxItems: 6, label: 'Menus', itemLabel: 'Menu',
        fields: {
          label: { type: 'text', max: 24, i18n: true, default: 'Menu', label: 'Name' },
          items: {
            type: 'objlist', maxItems: 12, label: 'Items', itemLabel: 'Item',
            fields: { label: { type: 'text', max: 40, i18n: true, default: 'Item', label: 'Name' }, action: ACTION_FIELD },
            default: [{ label: 'Item 1', action: null }],
          },
        },
        default: [
          { label: 'File', items: [{ label: 'New', action: null }, { label: 'Open', action: null }, { label: 'Save', action: null }] },
          { label: 'View', items: [{ label: 'Grid', action: null }, { label: 'List', action: null }] },
          { label: 'Help', items: [{ label: 'About', action: null }, { label: 'Contact', action: null }] },
        ],
      },
      background: { type: 'color', default: '#F8FAFC', label: 'Background' },
    },
  },
  toolbar: {
    group: 'nav', label: 'Contextual toolbar',
    fields: {
      items: {
        type: 'objlist', maxItems: 8, label: 'Buttons', itemLabel: 'Button',
        fields: { label: { type: 'text', max: 24, i18n: true, default: 'Button', label: 'Name (tooltip)' }, icon: { type: 'icon', default: 'star', label: 'Icon', required: true }, action: ACTION_FIELD },
        default: [{ label: 'Like', icon: 'heart', action: null }, { label: 'Comment', icon: 'chat', action: null }, { label: 'Save', icon: 'tag', action: null }, { label: 'Share', icon: 'globe', action: null }],
      },
      style: { type: 'select', options: [['floating', 'Floating pill'], ['flat', 'Flat bar']], default: 'floating', label: 'Style' },
      showLabels: { type: 'bool', default: false, label: 'Show names under icons' },
      color: { type: 'color', default: null, label: 'Icon colour (empty = theme)', nullable: true },
      align: { ...ALIGN, default: 'center' },
    },
  },
  /* ---------- content ---------- */
  richtext: {
    group: 'content', label: 'Rich text editor',
    fields: {
      label: { type: 'text', max: 60, i18n: true, default: 'Notes', label: 'Label' },
      placeholder: { type: 'text', max: 120, i18n: true, default: 'Write something…', label: 'Placeholder' },
      initial: { type: 'textarea', max: 5000, i18n: true, default: '', label: 'Starting text (Markdown)' },
      height: { type: 'number', min: 80, max: 600, unit: 'px', default: 160, label: 'Height' },
    },
  },
  markdown: {
    group: 'content', label: 'Markdown viewer',
    fields: {
      text: {
        type: 'textarea', max: 20000, i18n: true, label: 'Markdown', hint: '# Heading, **bold**, *italic*, `code`, [link](https://…), - list, 1. list, > quote, ``` code block ```, ---',
        default: '# Welcome\n\nThis is **Markdown**. You can write *italic* text, `code` and [links](https://example.com).\n\n- First point\n- Second point\n\n> A short quote.',
      },
      size: { type: 'number', min: 12, max: 22, unit: 'px', default: 15, label: 'Text size' },
    },
  },
  codeview: {
    group: 'content', label: 'Code editor',
    fields: {
      code: { type: 'textarea', max: 20000, default: "function hello(name) {\n  // Say hello\n  return 'Hello, ' + name + '!';\n}", label: 'Code' },
      language: { type: 'select', options: [['js', 'JavaScript'], ['dart', 'Dart'], ['python', 'Python'], ['java', 'Java / Kotlin'], ['html', 'HTML'], ['css', 'CSS'], ['json', 'JSON'], ['sql', 'SQL'], ['text', 'Plain text']], default: 'js', label: 'Language' },
      editable: { type: 'bool', default: false, label: 'Users can edit' },
      lineNumbers: { type: 'bool', default: true, label: 'Line numbers' },
      copy: { type: 'bool', default: true, label: 'Copy button' },
      theme: { type: 'select', options: [['dark', 'Dark'], ['light', 'Light']], default: 'dark', label: 'Theme' },
      maxHeight: { type: 'number', min: 80, max: 900, unit: 'px', default: 320, label: 'Max height' },
    },
  },
  htmlview: {
    group: 'content', label: 'HTML viewer',
    fields: {
      html: {
        type: 'textarea', max: 20000, i18n: true, label: 'HTML', hint: 'Basic tags: h1–h6, p, b, strong, i, em, u, a, ul, ol, li, blockquote, pre, code, br, hr. Scripts and styles are ignored.',
        default: '<h2>About us</h2>\n<p>We make <b>simple</b> apps for <i>small businesses</i>.</p>\n<ul><li>Fast</li><li>Friendly</li></ul>\n<p><a href="https://example.com">Visit our site</a></p>',
      },
      size: { type: 'number', min: 12, max: 22, unit: 'px', default: 15, label: 'Text size' },
    },
  },
  pdfview: {
    group: 'content', label: 'PDF viewer', feature: 'pdf',
    fields: {
      url: { type: 'url', default: '', label: 'PDF link', hint: 'A public https:// link to a .pdf file' },
      title: { type: 'text', max: 80, i18n: true, default: 'Brochure', label: 'Title' },
      height: { type: 'number', min: 200, max: 900, unit: 'px', default: 480, label: 'Height' },
      download: { type: 'bool', default: true, label: 'Open / download button' },
    },
  },
  docview: {
    group: 'content', label: 'Document viewer', feature: 'webview',
    fields: {
      url: { type: 'url', default: '', label: 'Document link', hint: 'Public https:// link to a Word, Excel or PowerPoint file. It opens in the Microsoft online viewer.' },
      title: { type: 'text', max: 80, i18n: true, default: 'Price list', label: 'Title' },
      height: { type: 'number', min: 200, max: 900, unit: 'px', default: 480, label: 'Height' },
    },
  },
  filecard: {
    group: 'content', label: 'File download card',
    fields: {
      name: { type: 'text', max: 100, i18n: true, default: 'Menu.pdf', label: 'File name' },
      size: { type: 'text', max: 20, default: '1.2 MB', label: 'Size text' },
      url: { type: 'url', default: '', label: 'Download link' },
      kind: { type: 'select', options: [['auto', 'From the name'], ['pdf', 'PDF'], ['doc', 'Document'], ['sheet', 'Spreadsheet'], ['image', 'Image'], ['zip', 'Archive'], ['audio', 'Audio'], ['video', 'Video'], ['other', 'Other']], default: 'auto', label: 'Type' },
      button: { type: 'text', max: 30, i18n: true, default: 'Download', label: 'Button text' },
    },
  },
  timeline: {
    group: 'content', label: 'Timeline',
    fields: {
      items: {
        type: 'objlist', maxItems: 40, label: 'Events', itemLabel: 'Event',
        fields: {
          title: { type: 'text', max: 80, i18n: true, default: 'Event', label: 'Title' },
          time: { type: 'text', max: 40, i18n: true, default: '', label: 'Date / time' },
          body: { type: 'textarea', max: 1000, i18n: true, default: '', label: 'Text' },
          done: { type: 'bool', default: true, label: 'Done (filled dot)' },
        },
        default: [
          { title: 'Order placed', time: '10:30 AM', body: 'We got your order.', done: true },
          { title: 'Packed', time: '12:05 PM', body: 'Your items are packed.', done: true },
          { title: 'Out for delivery', time: '', body: 'Arriving today.', done: false },
        ],
      },
      color: { type: 'color', default: null, label: 'Colour (empty = theme)', nullable: true },
    },
  },
  newsfeed: {
    group: 'content', label: 'News feed',
    fields: {
      items: {
        type: 'objlist', maxItems: 30, label: 'Stories', itemLabel: 'Story',
        fields: {
          title: { type: 'text', max: 140, i18n: true, default: 'Headline', label: 'Headline' },
          summary: { type: 'textarea', max: 500, i18n: true, default: '', label: 'Summary' },
          source: { type: 'text', max: 40, i18n: true, default: '', label: 'Source' },
          time: { type: 'text', max: 30, i18n: true, default: '', label: 'Time' },
          src: { type: 'url', default: '', label: 'Image link' }, srcUpload: { type: 'upload', default: null, label: 'Or upload' },
          action: ACTION_FIELD,
        },
        default: [
          { title: 'New branch opens in the city centre', summary: 'Visit us from Monday for opening offers.', source: 'Company news', time: '2h ago', src: '', srcUpload: null, action: null },
          { title: 'Five tips to save more this month', summary: 'Small changes that add up.', source: 'Blog', time: 'Yesterday', src: '', srcUpload: null, action: null },
        ],
      },
      layout: { type: 'select', options: [['list', 'List (small image)'], ['cards', 'Cards (big image)']], default: 'list', label: 'Layout' },
    },
  },
  socialfeed: {
    group: 'content', label: 'Social feed',
    fields: {
      posts: {
        type: 'objlist', maxItems: 30, label: 'Posts', itemLabel: 'Post',
        fields: {
          author: { type: 'text', max: 60, default: 'Name', label: 'Author' },
          avatarUrl: { type: 'url', default: '', label: 'Author photo link' }, avatarUpload: { type: 'upload', default: null, label: 'Or upload' },
          time: { type: 'text', max: 30, i18n: true, default: '', label: 'Time' },
          text: { type: 'textarea', max: 2000, i18n: true, default: '', label: 'Text' },
          src: { type: 'url', default: '', label: 'Image link' }, srcUpload: { type: 'upload', default: null, label: 'Or upload' },
          likes: { type: 'number', min: 0, max: 9999999, default: 0, label: 'Likes' },
          comments: { type: 'number', min: 0, max: 9999999, default: 0, label: 'Comments' },
        },
        default: [
          { author: 'Priya Mehta', avatarUrl: '', avatarUpload: null, time: '1h', text: 'Loved the new menu today! 🍰', src: '', srcUpload: null, likes: 24, comments: 3 },
          { author: 'Rahul Verma', avatarUrl: '', avatarUpload: null, time: '3h', text: 'Great service and quick delivery.', src: '', srcUpload: null, likes: 12, comments: 1 },
        ],
      },
      showImages: { type: 'bool', default: true, label: 'Show post images' },
    },
  },
  comments: {
    group: 'content', label: 'Comment section',
    fields: {
      title: { type: 'text', max: 60, i18n: true, default: 'Comments', label: 'Title' },
      items: {
        type: 'objlist', maxItems: 50, label: 'Comments', itemLabel: 'Comment',
        fields: {
          name: { type: 'text', max: 60, default: 'Name', label: 'Name' },
          time: { type: 'text', max: 30, i18n: true, default: '', label: 'Time' },
          text: { type: 'textarea', max: 1000, i18n: true, default: '', label: 'Comment' },
          likes: { type: 'number', min: 0, max: 999999, default: 0, label: 'Likes' },
        },
        default: [
          { name: 'Ankit', time: '2d', text: 'Very helpful, thank you!', likes: 4 },
          { name: 'Sara', time: '1d', text: 'Can you share more details?', likes: 1 },
        ],
      },
      allowNew: { type: 'bool', default: true, label: 'Users can write a comment', hint: 'New comments stay on the phone until the app has a database.' },
      placeholder: { type: 'text', max: 80, i18n: true, default: 'Write a comment…', label: 'Box text' },
    },
  },
  reviews: {
    group: 'content', label: 'Review section',
    fields: {
      title: { type: 'text', max: 60, i18n: true, default: 'Reviews', label: 'Title' },
      items: {
        type: 'objlist', maxItems: 50, label: 'Reviews', itemLabel: 'Review',
        fields: {
          name: { type: 'text', max: 60, default: 'Name', label: 'Name' },
          rating: { type: 'number', min: 1, max: 5, default: 5, label: 'Stars' },
          date: { type: 'text', max: 30, i18n: true, default: '', label: 'Date' },
          text: { type: 'textarea', max: 1500, i18n: true, default: '', label: 'Review' },
        },
        default: [
          { name: 'Neha', rating: 5, date: 'Nov 2026', text: 'Excellent quality and fast delivery.' },
          { name: 'Vikram', rating: 4, date: 'Oct 2026', text: 'Good value. Packaging could be better.' },
          { name: 'Fatima', rating: 5, date: 'Oct 2026', text: 'Will order again!' },
        ],
      },
      summary: { type: 'bool', default: true, label: 'Show average and star bars' },
      color: { type: 'color', default: '#F59E0B', label: 'Star colour' },
    },
  },
  testimonials: {
    group: 'content', label: 'Testimonial slider',
    fields: {
      items: {
        type: 'objlist', maxItems: 20, label: 'Testimonials', itemLabel: 'Testimonial',
        fields: {
          quote: { type: 'textarea', max: 600, i18n: true, default: '', label: 'Quote' },
          name: { type: 'text', max: 60, default: 'Name', label: 'Name' },
          role: { type: 'text', max: 80, i18n: true, default: '', label: 'Role / company' },
          src: { type: 'url', default: '', label: 'Photo link' }, srcUpload: { type: 'upload', default: null, label: 'Or upload' },
        },
        default: [
          { quote: 'They built our shop app in a week. Sales went up 30%.', name: 'Arjun Kapoor', role: 'Owner, Kapoor Sweets', src: '', srcUpload: null },
          { quote: 'Friendly team and great support.', name: 'Meera Iyer', role: 'Manager, Bloom Café', src: '', srcUpload: null },
        ],
      },
      autoplay: { type: 'bool', default: true, label: 'Slide automatically' },
      interval: { type: 'number', min: 2, max: 20, unit: 's', default: 5, label: 'Seconds per slide', show: (p) => p.autoplay !== false },
      color: { type: 'color', default: null, label: 'Accent (empty = theme)', nullable: true },
    },
  },
  faq: {
    group: 'content', label: 'FAQ section',
    fields: {
      title: { type: 'text', max: 80, i18n: true, default: 'Frequently asked questions', label: 'Title' },
      search: { type: 'bool', default: true, label: 'Search box' },
      items: {
        type: 'objlist', maxItems: 60, label: 'Questions', itemLabel: 'Question',
        fields: { title: { type: 'text', max: 200, i18n: true, default: 'Question?', label: 'Question' }, body: { type: 'textarea', max: 3000, i18n: true, default: '', label: 'Answer' } },
        default: [
          { title: 'How long does delivery take?', body: 'Usually 2–4 working days.' },
          { title: 'Can I return a product?', body: 'Yes, within 7 days of delivery.' },
          { title: 'Do you deliver outside the city?', body: 'Yes, all over India.' },
        ],
      },
      color: { type: 'color', default: null, label: 'Colour (empty = theme)', nullable: true },
    },
  },
  productcompare: {
    group: 'content', label: 'Product comparison',
    fields: {
      products: {
        type: 'objlist', maxItems: 4, label: 'Products (columns)', itemLabel: 'Product',
        fields: {
          name: { type: 'text', max: 40, i18n: true, default: 'Product', label: 'Name' },
          price: { type: 'text', max: 30, default: '', label: 'Price' },
          src: { type: 'url', default: '', label: 'Image link' }, srcUpload: { type: 'upload', default: null, label: 'Or upload' },
          best: { type: 'bool', default: false, label: 'Highlight' },
        },
        default: [
          { name: 'Basic', price: '₹9,999', src: '', srcUpload: null, best: false },
          { name: 'Pro', price: '₹14,999', src: '', srcUpload: null, best: true },
          { name: 'Max', price: '₹19,999', src: '', srcUpload: null, best: false },
        ],
      },
      rows: {
        type: 'objlist', maxItems: 30, label: 'Features (rows)', itemLabel: 'Feature',
        fields: {
          label: { type: 'text', max: 60, i18n: true, default: 'Feature', label: 'Feature' },
          values: { type: 'textlist', maxItems: 4, max: 60, i18n: true, default: ['', '', ''], label: 'Value per product (yes / no show ✓ / ✗)' },
        },
        default: [
          { label: 'Screen', values: ['6.1"', '6.5"', '6.8"'] },
          { label: 'Battery', values: ['4000 mAh', '5000 mAh', '6000 mAh'] },
          { label: 'Wireless charging', values: ['no', 'yes', 'yes'] },
          { label: 'Water resistant', values: ['no', 'no', 'yes'] },
        ],
      },
      color: { type: 'color', default: null, label: 'Highlight colour (empty = theme)', nullable: true },
    },
  },
  pricingcompare: {
    group: 'content', label: 'Pricing comparison',
    fields: {
      plans: {
        type: 'objlist', maxItems: 4, label: 'Plans', itemLabel: 'Plan',
        fields: {
          name: { type: 'text', max: 40, i18n: true, default: 'Plan', label: 'Name' },
          price: { type: 'text', max: 30, default: '₹0', label: 'Monthly price' },
          yearly: { type: 'text', max: 30, default: '', label: 'Yearly price (empty = no yearly)' },
          note: { type: 'text', max: 80, i18n: true, default: '', label: 'Small text' },
          features: { type: 'textlist', maxItems: 12, max: 80, i18n: true, default: ['Feature'], label: 'Included' },
          button: { type: 'text', max: 30, i18n: true, default: 'Choose', label: 'Button' },
          best: { type: 'bool', default: false, label: 'Most popular' },
          action: ACTION_FIELD,
        },
        default: [
          { name: 'Free', price: '₹0', yearly: '₹0', note: 'For trying out', features: ['1 project', 'Basic support'], button: 'Start free', best: false, action: null },
          { name: 'Pro', price: '₹499', yearly: '₹4,999', note: 'For small teams', features: ['10 projects', 'Priority support', 'Custom domain'], button: 'Go Pro', best: true, action: null },
          { name: 'Business', price: '₹1,499', yearly: '₹14,999', note: 'For companies', features: ['Unlimited projects', 'Phone support', 'Team accounts'], button: 'Contact sales', best: false, action: null },
        ],
      },
      toggle: { type: 'bool', default: true, label: 'Monthly / yearly switch' },
      layout: { type: 'select', options: [['stack', 'One below the other'], ['scroll', 'Side by side (scroll)']], default: 'stack', label: 'Layout' },
      color: { type: 'color', default: null, label: 'Colour (empty = theme)', nullable: true },
    },
  },
  team: {
    group: 'content', label: 'Team members',
    fields: {
      title: { type: 'text', max: 60, i18n: true, default: 'Our team', label: 'Title' },
      members: {
        type: 'objlist', maxItems: 40, label: 'Members', itemLabel: 'Member',
        fields: {
          name: { type: 'text', max: 60, default: 'Name', label: 'Name' },
          role: { type: 'text', max: 60, i18n: true, default: '', label: 'Role' },
          bio: { type: 'textarea', max: 400, i18n: true, default: '', label: 'Short bio' },
          src: { type: 'url', default: '', label: 'Photo link' }, srcUpload: { type: 'upload', default: null, label: 'Or upload' },
          action: ACTION_FIELD,
        },
        default: [
          { name: 'Aisha Khan', role: 'Founder', bio: '', src: '', srcUpload: null, action: null },
          { name: 'Rohan Das', role: 'Designer', bio: '', src: '', srcUpload: null, action: null },
          { name: 'Kavya Nair', role: 'Developer', bio: '', src: '', srcUpload: null, action: null },
          { name: 'Imran Ali', role: 'Support', bio: '', src: '', srcUpload: null, action: null },
        ],
      },
      columns: { type: 'number', min: 1, max: 4, default: 2, label: 'Columns' },
      shape: { type: 'select', options: [['circle', 'Round photos'], ['rounded', 'Rounded squares']], default: 'circle', label: 'Photo shape' },
    },
  },
  statscounter: {
    group: 'content', label: 'Statistics counter',
    fields: {
      items: {
        type: 'objlist', maxItems: 8, label: 'Numbers', itemLabel: 'Number',
        fields: {
          value: { type: 'number', min: 0, max: 1000000000, default: 100, label: 'Number' },
          prefix: { type: 'text', max: 6, default: '', label: 'Before (₹, $…)' },
          suffix: { type: 'text', max: 6, default: '', label: 'After (+, %, k…)' },
          label: { type: 'text', max: 40, i18n: true, default: 'Label', label: 'Label' },
        },
        default: [
          { value: 1200, prefix: '', suffix: '+', label: 'Happy customers' },
          { value: 98, prefix: '', suffix: '%', label: 'On-time delivery' },
          { value: 15, prefix: '', suffix: '', label: 'Cities' },
          { value: 24, prefix: '', suffix: '/7', label: 'Support' },
        ],
      },
      columns: { type: 'number', min: 1, max: 4, default: 2, label: 'Columns' },
      animate: { type: 'bool', default: true, label: 'Count up when shown' },
      color: { type: 'color', default: null, label: 'Number colour (empty = theme)', nullable: true },
    },
  },
  logocloud: {
    group: 'content', label: 'Logo cloud',
    fields: {
      title: { type: 'text', max: 80, i18n: true, default: 'Trusted by', label: 'Title' },
      logos: {
        type: 'objlist', maxItems: 24, label: 'Logos', itemLabel: 'Logo',
        fields: { label: { type: 'text', max: 40, default: 'Brand', label: 'Name (shown if no image)' }, src: { type: 'url', default: '', label: 'Logo link' }, srcUpload: { type: 'upload', default: null, label: 'Or upload' } },
        default: ['Acme', 'Globex', 'Initech', 'Umbrella', 'Hooli', 'Stark'].map((label) => ({ label, src: '', srcUpload: null })),
      },
      columns: { type: 'number', min: 2, max: 6, default: 3, label: 'Columns' },
      grayscale: { type: 'bool', default: true, label: 'Grey logos' },
      height: { type: 'number', min: 20, max: 120, unit: 'px', default: 40, label: 'Logo height' },
    },
  },
  /* ---------- advanced form ---------- */
  otp: {
    group: 'forms2', label: 'OTP input',
    fields: {
      label: { type: 'text', max: 80, i18n: true, default: 'Enter the code', label: 'Title' },
      hint: { type: 'text', max: 160, i18n: true, default: 'We sent a 6-digit code to your phone', label: 'Small text' },
      length: { type: 'number', min: 4, max: 8, default: 6, label: 'Digits' },
      resend: { type: 'bool', default: true, label: '"Resend code" with a timer' },
      seconds: { type: 'number', min: 10, max: 300, unit: 's', default: 30, label: 'Resend after', show: (p) => p.resend !== false },
      color: { type: 'color', default: null, label: 'Colour (empty = theme)', nullable: true },
    },
  },
  pin: {
    group: 'forms2', label: 'PIN input',
    fields: {
      label: { type: 'text', max: 80, i18n: true, default: 'Enter your PIN', label: 'Title' },
      length: { type: 'number', min: 4, max: 6, default: 4, label: 'Digits' },
      keypad: { type: 'bool', default: true, label: 'Number keypad on screen' },
      color: { type: 'color', default: null, label: 'Colour (empty = theme)', nullable: true },
    },
  },
  searchselect: {
    group: 'forms2', label: 'Searchable dropdown',
    fields: {
      label: { type: 'text', max: 60, i18n: true, default: 'City', label: 'Label' },
      placeholder: { type: 'text', max: 80, i18n: true, default: 'Choose a city', label: 'Placeholder' },
      options: { type: 'textlist', maxItems: 300, max: 80, i18n: true, default: ['Mumbai', 'Delhi', 'Bengaluru', 'Hyderabad', 'Chennai', 'Kolkata', 'Pune', 'Ahmedabad', 'Jaipur', 'Lucknow'], label: 'Options' },
      required: { type: 'bool', default: false, label: 'Required' },
    },
  },
  multiselect: {
    group: 'forms2', label: 'Multi-select dropdown',
    fields: {
      label: { type: 'text', max: 60, i18n: true, default: 'Interests', label: 'Label' },
      placeholder: { type: 'text', max: 80, i18n: true, default: 'Choose one or more', label: 'Placeholder' },
      options: { type: 'textlist', maxItems: 200, max: 80, i18n: true, default: ['Music', 'Sports', 'Travel', 'Food', 'Movies', 'Books', 'Tech'], label: 'Options' },
      max: { type: 'number', min: 0, max: 50, default: 0, label: 'Most choices (0 = no limit)' },
      color: { type: 'color', default: null, label: 'Colour (empty = theme)', nullable: true },
    },
  },
  taginput: {
    group: 'forms2', label: 'Tag input',
    fields: {
      label: { type: 'text', max: 60, i18n: true, default: 'Skills', label: 'Label' },
      placeholder: { type: 'text', max: 80, i18n: true, default: 'Type and press Enter', label: 'Placeholder' },
      tags: { type: 'textlist', maxItems: 30, max: 40, i18n: true, default: ['Design', 'Marketing'], label: 'Tags at start' },
      max: { type: 'number', min: 0, max: 50, default: 10, label: 'Most tags (0 = no limit)' },
      color: { type: 'color', default: null, label: 'Colour (empty = theme)', nullable: true },
    },
  },
  autocomplete: {
    group: 'forms2', label: 'Autocomplete',
    fields: {
      label: { type: 'text', max: 60, i18n: true, default: 'Product', label: 'Label' },
      placeholder: { type: 'text', max: 80, i18n: true, default: 'Start typing…', label: 'Placeholder' },
      suggestions: { type: 'textlist', maxItems: 500, max: 80, i18n: true, default: ['Apple', 'Apricot', 'Banana', 'Blueberry', 'Cherry', 'Grapes', 'Mango', 'Orange', 'Papaya', 'Pineapple'], label: 'Suggestions' },
      free: { type: 'bool', default: true, label: 'Allow text that is not in the list' },
    },
  },
  country: {
    group: 'forms2', label: 'Country selector',
    fields: {
      label: { type: 'text', max: 60, i18n: true, default: 'Country', label: 'Label' },
      mode: { type: 'select', options: [['country', 'Pick a country'], ['phone', 'Phone number with country code']], default: 'country', label: 'Use' },
      initial: { type: 'select', options: COUNTRY_OPTIONS, default: 'IN', label: 'Selected at start' },
      placeholder: { type: 'text', max: 80, i18n: true, default: 'Phone number', label: 'Phone placeholder', show: (p) => p.mode === 'phone' },
    },
  },
  currency: {
    group: 'forms2', label: 'Currency input',
    fields: {
      label: { type: 'text', max: 60, i18n: true, default: 'Amount', label: 'Label' },
      currency: { type: 'select', options: CURRENCY_OPTIONS, default: 'INR', label: 'Currency' },
      choose: { type: 'bool', default: false, label: 'Users can change the currency' },
      placeholder: { type: 'text', max: 20, default: '0', label: 'Placeholder' },
      decimals: { type: 'bool', default: true, label: 'Allow paise / cents' },
      indian: { type: 'bool', default: true, label: 'Indian grouping (1,00,000)' },
    },
  },
  address: {
    group: 'forms2', label: 'Address input',
    fields: {
      label: { type: 'text', max: 60, i18n: true, default: 'Delivery address', label: 'Title' },
      line2: { type: 'bool', default: true, label: 'Second address line' },
      landmark: { type: 'bool', default: true, label: 'Landmark' },
      state: { type: 'bool', default: true, label: 'State' },
      pincode: { type: 'bool', default: true, label: 'PIN code' },
      country: { type: 'bool', default: false, label: 'Country' },
      required: { type: 'bool', default: true, label: 'Address, city and PIN are required' },
    },
  },
  signature: {
    group: 'forms2', label: 'Signature pad',
    fields: {
      label: { type: 'text', max: 60, i18n: true, default: 'Sign here', label: 'Label' },
      height: { type: 'number', min: 100, max: 500, unit: 'px', default: 180, label: 'Height' },
      penColor: { type: 'color', default: '#0F172A', label: 'Pen colour' },
      penWidth: { type: 'number', min: 1, max: 10, unit: 'px', default: 3, label: 'Pen width' },
    },
  },
  wizard: {
    group: 'forms2', label: 'Multi-step form (wizard)',
    fields: {
      steps: {
        type: 'objlist', maxItems: 8, label: 'Steps', itemLabel: 'Step',
        fields: {
          title: { type: 'text', max: 40, i18n: true, default: 'Step', label: 'Step name' },
          fields: { type: 'textlist', maxItems: 12, max: 120, i18n: true, default: ['Name | text | required'], label: 'Fields', hint: 'One field per line: Label | type | required. Types: text, email, phone, number, date, multiline, password. Example: Phone | phone | required' },
        },
        default: [
          { title: 'You', fields: ['Full name | text | required', 'Phone | phone | required', 'Email | email'] },
          { title: 'Address', fields: ['Address | multiline | required', 'City | text | required', 'PIN code | number'] },
          { title: 'Details', fields: ['Preferred date | date', 'Anything else? | multiline'] },
        ],
      },
      header: { type: 'select', options: [['stepper', 'Numbered steps'], ['bar', 'Progress bar']], default: 'stepper', label: 'Top of the form' },
      submit: { type: 'text', max: 30, i18n: true, default: 'Submit', label: 'Last button' },
      done: { type: 'text', max: 200, i18n: true, default: 'Thank you! We will contact you soon.', label: 'Message after sending' },
      action: { type: 'action', default: null, label: 'When sent', hint: 'WhatsApp, SMS, email or share send the answers as the message.' },
      color: { type: 'color', default: null, label: 'Colour (empty = theme)', nullable: true },
    },
  },
  repeater: {
    group: 'forms2', label: 'Repeatable fields',
    fields: {
      label: { type: 'text', max: 60, i18n: true, default: 'Family members', label: 'Title' },
      itemName: { type: 'text', max: 30, i18n: true, default: 'Member', label: 'Name of one group' },
      fields: { type: 'textlist', maxItems: 8, max: 120, i18n: true, default: ['Name | text | required', 'Age | number'], label: 'Fields in each group', hint: 'One field per line: Label | type | required. Types: text, email, phone, number, date, multiline, password. Example: Phone | phone | required' },
      min: { type: 'number', min: 0, max: 20, default: 1, label: 'Groups at start' },
      max: { type: 'number', min: 1, max: 50, default: 5, label: 'Most groups' },
      color: { type: 'color', default: null, label: 'Colour (empty = theme)', nullable: true },
    },
  },
  formmessage: {
    group: 'forms2', label: 'Form message',
    fields: {
      kind: { type: 'select', options: [['error', 'Error'], ['warning', 'Warning'], ['success', 'Success'], ['info', 'Info']], default: 'info', label: 'Kind' },
      title: { type: 'text', max: 80, i18n: true, default: 'Please check your details', label: 'Title' },
      text: { type: 'textarea', max: 500, i18n: true, default: 'Some fields are missing or not filled in correctly.', label: 'Text' },
      dismiss: { type: 'bool', default: true, label: 'Can be closed' },
    },
  },
  password: {
    group: 'forms2', label: 'Password with strength',
    fields: {
      label: { type: 'text', max: 60, i18n: true, default: 'Create password', label: 'Label' },
      placeholder: { type: 'text', max: 80, i18n: true, default: 'At least 8 characters', label: 'Placeholder' },
      minLength: { type: 'number', min: 4, max: 64, default: 8, label: 'Fewest characters' },
      rules: { type: 'bool', default: true, label: 'Show the checklist' },
      confirm: { type: 'bool', default: false, label: 'Ask to type it again' },
    },
  },
  captcha: {
    group: 'forms2', label: 'Captcha (human check)',
    fields: {
      label: { type: 'text', max: 60, i18n: true, default: 'Are you human?', label: 'Label' },
      kind: { type: 'select', options: [['math', 'Small sum (3 + 4)'], ['text', 'Type the letters']], default: 'math', label: 'Kind' },
    },
  },
  filepicker: {
    group: 'forms2', label: 'File picker / dropzone', feature: 'files',
    fields: {
      label: { type: 'text', max: 60, i18n: true, default: 'Documents', label: 'Label' },
      text: { type: 'text', max: 80, i18n: true, default: 'Tap to choose files', label: 'Box text' },
      kinds: { type: 'select', options: [['any', 'Any file'], ['image', 'Images'], ['pdf', 'PDF'], ['doc', 'Documents (PDF, Word, Excel)']], default: 'any', label: 'Allowed' },
      multiple: { type: 'bool', default: true, label: 'More than one file' },
      maxFiles: { type: 'number', min: 1, max: 20, default: 5, label: 'Most files', show: (p) => p.multiple !== false },
      maxMb: { type: 'number', min: 1, max: 100, unit: 'MB', default: 10, label: 'Biggest file' },
    },
  },
  /* ---------- Charts & data (Phase 4) ---------- */
  barchart: {
    group: 'data', label: 'Bar chart',
    fields: {
      ...CHART_HEAD(),
      labels: LABELS(['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']),
      series: SERIES(8, [{ name: 'Sales', values: '12, 19, 14, 22, 28, 25' }, { name: 'Target', values: '15, 15, 18, 20, 24, 26' }]),
      horizontal: { type: 'bool', default: false, label: 'Horizontal bars' },
      stacked: { type: 'bool', default: false, label: 'Stack the series' },
      showValues: { type: 'bool', default: false, label: 'Numbers on the bars' },
      ...CHART_TAIL(240),
    },
  },
  linechart: {
    group: 'data', label: 'Line chart',
    fields: {
      ...CHART_HEAD(),
      labels: LABELS(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']),
      series: SERIES(8, [{ name: 'Visitors', values: '120, 180, 150, 220, 260, 310, 280' }]),
      smooth: { type: 'bool', default: true, label: 'Smooth line' },
      dots: { type: 'bool', default: true, label: 'Dots on points' },
      ...CHART_TAIL(220),
    },
  },
  areachart: {
    group: 'data', label: 'Area chart',
    fields: {
      ...CHART_HEAD(),
      labels: LABELS(['Q1', 'Q2', 'Q3', 'Q4']),
      series: SERIES(8, [{ name: 'Online', values: '30, 42, 55, 61' }, { name: 'Shop', values: '25, 28, 26, 30' }]),
      stacked: { type: 'bool', default: true, label: 'Stack the series' },
      smooth: { type: 'bool', default: true, label: 'Smooth line' },
      ...CHART_TAIL(220),
    },
  },
  piechart: {
    group: 'data', label: 'Pie / donut chart',
    fields: {
      ...CHART_HEAD(),
      slices: {
        type: 'objlist', maxItems: 12, label: 'Slices (after 8, the rest join "Other")', itemLabel: 'Slice',
        fields: { label: { type: 'text', max: 40, i18n: true, default: 'Slice', label: 'Label' }, value: AMOUNT(10) },
        default: [{ label: 'Rent', value: 40 }, { label: 'Food', value: 25 }, { label: 'Travel', value: 15 }, { label: 'Other', value: 20 }],
      },
      donut: { type: 'bool', default: true, label: 'Donut (hole in the middle)' },
      centerText: { type: 'text', max: 20, i18n: true, default: 'Total', label: 'Text in the hole (total shows under it)' },
      percent: { type: 'bool', default: true, label: 'Show percentages' },
      ...CHART_TAIL(220),
    },
  },
  scatterchart: {
    group: 'data', label: 'Scatter chart',
    fields: {
      ...CHART_HEAD(),
      groups: {
        type: 'objlist', maxItems: 3, label: 'Groups (up to 3)', itemLabel: 'Group',
        fields: {
          name: { type: 'text', max: 40, i18n: true, default: 'Group', label: 'Name' },
          points: { type: 'textarea', max: 2000, default: '', label: 'Points', hint: 'x,y pairs separated by ; or one per line, e.g. 1,4; 2,7; 3,5' },
        },
        default: [{ name: 'Shop A', points: '1,4; 2,6; 3,5; 4,8; 5,9; 6,11' }, { name: 'Shop B', points: '1,2; 2,3; 3,6; 4,5; 5,6; 6,7' }],
      },
      xLabel: { type: 'text', max: 30, i18n: true, default: 'Month', label: 'X axis name' },
      yLabel: { type: 'text', max: 30, i18n: true, default: 'Orders', label: 'Y axis name' },
      ...CHART_TAIL(240),
    },
  },
  radarchart: {
    group: 'data', label: 'Radar chart',
    fields: {
      ...CHART_HEAD(),
      labels: { ...LABELS(['Speed', 'Price', 'Design', 'Battery', 'Camera']), maxItems: 12, label: 'Axes (3 to 12)' },
      series: SERIES(3, [{ name: 'Phone A', values: '8, 6, 9, 7, 8' }, { name: 'Phone B', values: '6, 9, 7, 8, 6' }]),
      max: { type: 'number', min: 0, max: 1000000, step: 0.5, default: 10, label: 'Top of the scale (0 = automatic)' },
      ...CHART_TAIL(260),
    },
  },
  funnelchart: {
    group: 'data', label: 'Funnel chart',
    fields: {
      ...CHART_HEAD(),
      stages: {
        type: 'objlist', maxItems: 10, label: 'Stages (top to bottom)', itemLabel: 'Stage',
        fields: { label: { type: 'text', max: 40, i18n: true, default: 'Stage', label: 'Label' }, value: AMOUNT(100) },
        default: [{ label: 'Visited', value: 1000 }, { label: 'Added to cart', value: 420 }, { label: 'Checkout', value: 180 }, { label: 'Paid', value: 120 }],
      },
      percent: { type: 'bool', default: true, label: 'Show % of the first stage' },
      color: COLOR(),
    },
  },
  heatmap: {
    group: 'data', label: 'Heatmap',
    fields: {
      ...CHART_HEAD(),
      columns: { ...LABELS(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']), maxItems: 24, label: 'Columns' },
      rows: {
        type: 'objlist', maxItems: 24, label: 'Rows', itemLabel: 'Row',
        fields: { label: { type: 'text', max: 30, i18n: true, default: 'Row', label: 'Label' }, values: VALUES() },
        default: [{ label: 'Morning', values: '5, 8, 6, 9, 12' }, { label: 'Afternoon', values: '14, 18, 16, 20, 25' }, { label: 'Evening', values: '22, 19, 24, 28, 35' }],
      },
      showValues: { type: 'bool', default: true, label: 'Numbers in the cells' },
      prefix: PREFIX, suffix: SUFFIX,
      color: { ...COLOR(), label: 'Colour (empty = blue scale)' },
    },
  },
  treemap: {
    group: 'data', label: 'Tree map',
    fields: {
      ...CHART_HEAD(),
      items: {
        type: 'objlist', maxItems: 30, label: 'Boxes (size = value)', itemLabel: 'Box',
        fields: { label: { type: 'text', max: 40, i18n: true, default: 'Item', label: 'Label' }, value: AMOUNT(10) },
        default: [{ label: 'Phones', value: 48 }, { label: 'Laptops', value: 30 }, { label: 'TVs', value: 18 }, { label: 'Audio', value: 12 }, { label: 'Cameras', value: 8 }, { label: 'Other', value: 5 }],
      },
      ...CHART_TAIL(240),
    },
  },
  gauge: {
    group: 'data', label: 'Gauge',
    fields: {
      label: { type: 'text', max: 60, i18n: true, default: 'Monthly goal', label: 'Label' },
      value: { type: 'number', min: -1e9, max: 1e9, step: 0.1, default: 72, label: 'Value' },
      min: { type: 'number', min: -1e9, max: 1e9, step: 0.1, default: 0, label: 'Lowest' },
      max: { type: 'number', min: -1e9, max: 1e9, step: 0.1, default: 100, label: 'Highest' },
      prefix: PREFIX, suffix: { ...SUFFIX, default: '%' },
      bands: { type: 'bool', default: false, label: 'Red / yellow / green zones' },
      reverse: { type: 'bool', default: false, label: 'Low is good (green on the left)' },
      color: COLOR(),
    },
  },
  candlestick: {
    group: 'data', label: 'Candlestick chart',
    fields: {
      ...CHART_HEAD(),
      candles: {
        type: 'objlist', maxItems: 60, label: 'Candles', itemLabel: 'Candle',
        fields: {
          label: { type: 'text', max: 20, default: '', label: 'Label (date)' },
          open: AMOUNT(0, 'Open'), high: AMOUNT(0, 'High'), low: AMOUNT(0, 'Low'), close: AMOUNT(0, 'Close'),
        },
        default: [
          { label: '1', open: 100, high: 108, low: 97, close: 105 }, { label: '2', open: 105, high: 110, low: 101, close: 102 },
          { label: '3', open: 102, high: 104, low: 95, close: 97 }, { label: '4', open: 97, high: 106, low: 96, close: 104 },
          { label: '5', open: 104, high: 113, low: 103, close: 111 }, { label: '6', open: 111, high: 115, low: 107, close: 109 },
        ],
      },
      prefix: { ...PREFIX, default: '₹' },
      height: HEIGHT(240),
    },
  },
  datatable: {
    group: 'data', label: 'Data table',
    fields: {
      title: { type: 'text', max: 80, i18n: true, default: '', label: 'Title' },
      columns: { type: 'textlist', maxItems: 12, max: 40, i18n: true, default: ['Name', 'City', 'Orders'], label: 'Column names' },
      rows: { type: 'textlist', maxItems: 500, max: 600, i18n: true, default: ['Asha | Pune | 12', 'Ravi | Delhi | 8', 'Meena | Mumbai | 21', 'Karan | Jaipur | 5'], label: 'Rows', hint: 'One row per line, cells separated by | (Asha | Pune | 12)' },
      search: { type: 'bool', default: true, label: 'Search box' },
      sortable: { type: 'bool', default: true, label: 'Tap a column name to sort' },
      striped: { type: 'bool', default: true, label: 'Striped rows' },
      pageSize: { type: 'number', min: 0, max: 100, default: 10, label: 'Rows per page (0 = all)' },
      color: COLOR(),
    },
  },
  pivottable: {
    group: 'data', label: 'Pivot table',
    fields: {
      title: { type: 'text', max: 80, i18n: true, default: '', label: 'Title' },
      columns: { type: 'textlist', maxItems: 12, max: 40, i18n: true, default: ['Region', 'Product', 'Sales'], label: 'Column names of the data' },
      rows: { type: 'textlist', maxItems: 1000, max: 600, i18n: true, default: ['North | Tea | 120', 'North | Coffee | 80', 'South | Tea | 95', 'South | Coffee | 140', 'East | Tea | 60', 'North | Tea | 40'], label: 'Data rows', hint: 'One row per line, cells separated by |' },
      rowBy: { type: 'number', min: 1, max: 12, default: 1, label: 'Rows: group by column no.' },
      colBy: { type: 'number', min: 1, max: 12, default: 2, label: 'Columns: group by column no.' },
      valueBy: { type: 'number', min: 1, max: 12, default: 3, label: 'Value column no.' },
      agg: { type: 'select', options: [['sum', 'Sum'], ['count', 'Count'], ['avg', 'Average'], ['min', 'Lowest'], ['max', 'Highest']], default: 'sum', label: 'Combine values by' },
      totals: { type: 'bool', default: true, label: 'Totals row and column' },
      heat: { type: 'bool', default: true, label: 'Shade cells by size' },
      prefix: PREFIX, suffix: SUFFIX,
      color: COLOR(),
    },
  },
  kanban: {
    group: 'data', label: 'Kanban board',
    fields: {
      columns: {
        type: 'objlist', maxItems: 8, label: 'Columns', itemLabel: 'Column',
        fields: {
          title: { type: 'text', max: 30, i18n: true, default: 'Column', label: 'Title' },
          cards: { type: 'textlist', maxItems: 50, max: 200, i18n: true, default: [], label: 'Cards' },
        },
        default: [
          { title: 'To do', cards: ['Design logo', 'Write menu'] },
          { title: 'Doing', cards: ['Build app'] },
          { title: 'Done', cards: ['Buy domain'] },
        ],
      },
      move: { type: 'bool', default: true, label: 'People can drag cards (changes stay on the phone)' },
      color: COLOR(),
    },
  },
  gantt: {
    group: 'data', label: 'Gantt chart',
    fields: {
      title: { type: 'text', max: 80, i18n: true, default: '', label: 'Title' },
      tasks: {
        type: 'objlist', maxItems: 40, label: 'Tasks', itemLabel: 'Task',
        fields: {
          name: { type: 'text', max: 60, i18n: true, default: 'Task', label: 'Name' },
          start: { type: 'text', max: 10, default: '2026-01-05', label: 'Start (YYYY-MM-DD or DD/MM/YYYY)' },
          end: { type: 'text', max: 10, default: '2026-01-12', label: 'End' },
          progress: { type: 'number', min: 0, max: 100, default: 0, unit: '%', label: 'Done' },
        },
        default: [
          { name: 'Plan', start: '2026-01-05', end: '2026-01-11', progress: 100 },
          { name: 'Design', start: '2026-01-10', end: '2026-01-24', progress: 60 },
          { name: 'Build', start: '2026-01-20', end: '2026-02-14', progress: 20 },
          { name: 'Launch', start: '2026-02-15', end: '2026-02-17', progress: 0 },
        ],
      },
      today: { type: 'bool', default: true, label: 'Line for today' },
      color: COLOR(),
    },
  },
  orgchart: {
    group: 'data', label: 'Org chart',
    fields: {
      people: {
        type: 'objlist', maxItems: 60, label: 'People', itemLabel: 'Person',
        fields: {
          name: { type: 'text', max: 40, default: 'Name', label: 'Name' },
          role: { type: 'text', max: 40, i18n: true, default: '', label: 'Role' },
          boss: { type: 'text', max: 40, default: '', label: 'Reports to (their name; empty = top)' },
          src: { type: 'url', default: '', label: 'Photo link' }, srcUpload: { type: 'upload', default: null, label: 'Or upload' },
        },
        default: [
          { name: 'Asha', role: 'Founder', boss: '', src: '', srcUpload: null },
          { name: 'Ravi', role: 'Tech lead', boss: 'Asha', src: '', srcUpload: null },
          { name: 'Meena', role: 'Design', boss: 'Asha', src: '', srcUpload: null },
          { name: 'Karan', role: 'Developer', boss: 'Ravi', src: '', srcUpload: null },
        ],
      },
      color: COLOR(),
    },
  },
  workflow: {
    group: 'data', label: 'Workflow diagram',
    fields: {
      steps: {
        type: 'objlist', maxItems: 30, label: 'Steps (top to bottom)', itemLabel: 'Step',
        fields: {
          title: { type: 'text', max: 60, i18n: true, default: 'Step', label: 'Title' },
          text: { type: 'text', max: 160, i18n: true, default: '', label: 'Details' },
          kind: { type: 'select', options: [['start', 'Start'], ['step', 'Step'], ['decision', 'Question (yes / no)'], ['end', 'End']], default: 'step', label: 'Shape' },
          no: { type: 'text', max: 80, i18n: true, default: '', label: 'For a question: what happens on "No"' },
        },
        default: [
          { title: 'Order received', text: '', kind: 'start', no: '' },
          { title: 'In stock?', text: '', kind: 'decision', no: 'Tell the customer and refund' },
          { title: 'Pack the order', text: 'Within 24 hours', kind: 'step', no: '' },
          { title: 'Delivered', text: '', kind: 'end', no: '' },
        ],
      },
      color: COLOR(),
    },
  },
  networkgraph: {
    group: 'data', label: 'Network graph',
    fields: {
      ...CHART_HEAD(),
      nodes: { type: 'textlist', maxItems: 40, max: 30, default: ['Hub', 'Shop', 'Warehouse', 'Supplier', 'Customer'], label: 'Points (names)' },
      links: { type: 'textlist', maxItems: 120, max: 70, default: ['Hub - Shop', 'Hub - Warehouse', 'Supplier -> Warehouse', 'Hub - Customer', 'Shop - Customer'], label: 'Links', hint: 'One per line: A - B, or A -> B for an arrow. New names become points.' },
      color: COLOR(),
      height: HEIGHT(280),
    },
  },

  /* ---------- Phase 5: App UI, Booking, Media & Dynamic Components ---------- */
  productcard: {
    group: 'content', label: 'Product card',
    fields: {
      title: { type: 'text', max: 80, i18n: true, default: 'Minimal Wireless Audio', label: 'Product name' },
      subtitle: { type: 'text', max: 140, i18n: true, default: '40h battery · Active noise cancelling', label: 'Subtitle' },
      price: { type: 'text', max: 20, default: '₹2,499', label: 'Price' },
      mrp: { type: 'text', max: 20, default: '₹3,999', label: 'Original price (strikethrough)' },
      badge: { type: 'text', max: 24, i18n: true, default: '38% OFF', label: 'Corner badge' },
      src: { type: 'url', default: '', label: 'Photo link' },
      srcUpload: { type: 'upload', default: null, label: 'Or upload photo' },
      rating: { type: 'number', min: 0, max: 5, step: 0.5, default: 4.5, label: 'Rating' },
      button: { type: 'text', max: 30, i18n: true, default: 'Add to cart', label: 'Button text' },
      qtyControl: { type: 'bool', default: true, label: 'Turn button into +/- counter when added' },
      color: COLOR(),
      action: ACTION_FIELD,
    },
  },
  slider: {
    group: 'form', label: 'Slider',
    fields: {
      label: { type: 'text', max: 60, i18n: true, default: 'Budget limit', label: 'Label' },
      min: { type: 'number', min: -100000, max: 100000, step: 1, default: 0, label: 'Minimum' },
      max: { type: 'number', min: 1, max: 1000000, step: 1, default: 1000, label: 'Maximum' },
      step: { type: 'number', min: 1, max: 10000, step: 1, default: 25, label: 'Step' },
      value: { type: 'number', min: -100000, max: 1000000, step: 1, default: 450, label: 'Start value' },
      prefix: PREFIX,
      suffix: SUFFIX,
      showBounds: { type: 'bool', default: true, label: 'Show min / max labels' },
      color: COLOR(),
    },
  },
  quantity: {
    group: 'form', label: 'Quantity stepper',
    fields: {
      label: { type: 'text', max: 60, i18n: true, default: 'Quantity', label: 'Label' },
      value: { type: 'number', min: 0, max: 999, default: 1, label: 'Start count' },
      min: { type: 'number', min: 0, max: 100, default: 1, label: 'Minimum' },
      max: { type: 'number', min: 1, max: 999, default: 20, label: 'Maximum' },
      step: { type: 'number', min: 1, max: 20, default: 1, label: 'Step' },
      unit: { type: 'text', max: 24, i18n: true, default: 'items', label: 'Unit text' },
      color: COLOR(),
    },
  },
  stories: {
    group: 'media', label: 'Stories strip',
    fields: {
      items: {
        type: 'objlist', maxItems: 20, label: 'Stories', itemLabel: 'Story',
        fields: {
          name: { type: 'text', max: 30, default: 'User', label: 'Name' },
          src: { type: 'url', default: '', label: 'Avatar link' },
          srcUpload: { type: 'upload', default: null, label: 'Or upload avatar' },
          storySrc: { type: 'url', default: '', label: 'Story image link' },
          storyUpload: { type: 'upload', default: null, label: 'Or upload story image' },
          caption: { type: 'text', max: 140, i18n: true, default: '', label: 'Caption' },
          seen: { type: 'bool', default: false, label: 'Already seen' },
        },
        default: [
          { name: 'Your Story', src: '', srcUpload: null, storySrc: '', storyUpload: null, caption: 'Behind the scenes', seen: false },
          { name: 'Aarav', src: '', srcUpload: null, storySrc: '', storyUpload: null, caption: 'Weekend hike', seen: false },
          { name: 'Maya', src: '', srcUpload: null, storySrc: '', storyUpload: null, caption: 'New UI drop', seen: false },
          { name: 'Rohan', src: '', srcUpload: null, storySrc: '', storyUpload: null, caption: 'Studio desk', seen: true },
        ],
      },
      size: { type: 'number', min: 44, max: 96, unit: 'px', default: 62, label: 'Ring size' },
      color: COLOR(),
    },
  },
  audioplayer: {
    group: 'media', label: 'Audio player',
    fields: {
      title: { type: 'text', max: 80, i18n: true, default: 'Founder Podcast · Ep 12', label: 'Title' },
      artist: { type: 'text', max: 60, i18n: true, default: 'Studio FM', label: 'Subtitle / Artist' },
      url: { type: 'url', default: '', label: 'Audio file link (.mp3 / .m4a)' },
      cover: { type: 'url', default: '', label: 'Cover image link' },
      coverUpload: { type: 'upload', default: null, label: 'Or upload cover' },
      duration: { type: 'text', max: 12, default: '03:45', label: 'Duration text' },
      color: COLOR(),
    },
  },
  chatthread: {
    group: 'content', label: 'Chat / AI thread',
    fields: {
      title: { type: 'text', max: 60, i18n: true, default: 'Assistant', label: 'Header title' },
      messages: {
        type: 'objlist', maxItems: 40, label: 'Messages', itemLabel: 'Message',
        fields: {
          sender: { type: 'select', options: [['bot', 'Assistant / Bot'], ['user', 'User']], default: 'bot', label: 'Sender' },
          text: { type: 'textarea', max: 1200, i18n: true, default: 'How can I help?', label: 'Message' },
          time: { type: 'text', max: 16, default: 'Now', label: 'Time' },
        },
        default: [
          { sender: 'user', text: 'Summarize today’s orders and shipping status.', time: '2:14 PM' },
          { sender: 'bot', text: '42 orders confirmed today — 36 packed and 6 out for express delivery.', time: '2:14 PM' },
        ],
      },
      suggestions: { type: 'textlist', maxItems: 8, max: 40, i18n: true, default: ['Track order', 'Daily summary', 'Talk to support'], label: 'Quick reply chips' },
      placeholder: { type: 'text', max: 80, i18n: true, default: 'Type a message…', label: 'Input placeholder' },
      composer: { type: 'bool', default: true, label: 'Show reply bar' },
      color: COLOR(),
    },
  },
  radiogroup: {
    group: 'form', label: 'Radio cards',
    fields: {
      label: { type: 'text', max: 60, i18n: true, default: 'Payment method', label: 'Label' },
      options: {
        type: 'objlist', maxItems: 10, label: 'Choices', itemLabel: 'Choice',
        fields: {
          label: { type: 'text', max: 60, i18n: true, default: 'Option', label: 'Title' },
          description: { type: 'text', max: 140, i18n: true, default: '', label: 'Description' },
          meta: { type: 'text', max: 24, i18n: true, default: '', label: 'Right badge / price' },
          value: { type: 'text', max: 40, default: 'opt', label: 'Value' },
        },
        default: [
          { label: 'UPI Instant', description: 'GPay, PhonePe, Paytm', meta: 'Fastest', value: 'upi' },
          { label: 'Credit / Debit Card', description: 'Visa, Mastercard, RuPay', meta: '0% fee', value: 'card' },
          { label: 'Cash on Delivery', description: 'Pay at your doorstep', meta: '+₹29', value: 'cod' },
        ],
      },
      selected: { type: 'number', min: 0, max: 9, default: 0, label: 'Selected index (starts at 0)' },
      color: COLOR(),
    },
  },
  timeslots: {
    group: 'form', label: 'Time slot picker',
    fields: {
      label: { type: 'text', max: 60, i18n: true, default: 'Select time slot', label: 'Label' },
      dateText: { type: 'text', max: 40, i18n: true, default: 'Today, Mon 14 Dec', label: 'Date label' },
      slots: { type: 'textlist', maxItems: 24, max: 24, i18n: true, default: ['09:30 AM', '10:00 AM', '11:15 AM', '02:00 PM', '04:30 PM', '06:00 PM'], label: 'Available slots' },
      booked: { type: 'textlist', maxItems: 24, max: 24, default: ['10:00 AM'], label: 'Disabled / booked slots' },
      columns: { type: 'number', min: 2, max: 4, default: 3, label: 'Columns' },
      color: COLOR(),
    },
  },
  swatchpicker: {
    group: 'form', label: 'Variant / swatch picker',
    fields: {
      label: { type: 'text', max: 60, i18n: true, default: 'Select size', label: 'Label' },
      mode: { type: 'select', options: [['text', 'Size / Text pills'], ['color', 'Color circles']], default: 'text', label: 'Mode' },
      items: {
        type: 'objlist', maxItems: 16, label: 'Variants', itemLabel: 'Variant',
        fields: {
          label: { type: 'text', max: 24, i18n: true, default: 'M', label: 'Name' },
          color: { type: 'color', default: '#2563EB', label: 'Color swatch' },
        },
        default: [
          { label: 'S', color: '#0F172A' },
          { label: 'M', color: '#2563EB' },
          { label: 'L', color: '#10A37F' },
          { label: 'XL', color: '#7C3AED' },
        ],
      },
      selected: { type: 'number', min: 0, max: 15, default: 1, label: 'Selected index' },
      color: COLOR(),
    },
  },
  calendargrid: {
    group: 'data', label: 'Month calendar',
    fields: {
      title: { type: 'text', max: 40, i18n: true, default: 'December 2026', label: 'Month title' },
      daysInMonth: { type: 'number', min: 28, max: 31, default: 31, label: 'Days in month' },
      startWeekday: { type: 'number', min: 0, max: 6, default: 1, label: 'First day (0=Mon … 6=Sun)' },
      selectedDay: { type: 'number', min: 1, max: 31, default: 14, label: 'Selected day' },
      events: {
        type: 'objlist', maxItems: 31, label: 'Scheduled events', itemLabel: 'Event',
        fields: {
          day: { type: 'number', min: 1, max: 31, default: 14, label: 'Day of month' },
          label: { type: 'text', max: 80, i18n: true, default: 'Appointment', label: 'Event title' },
        },
        default: [
          { day: 5, label: 'Design sprint review' },
          { day: 14, label: 'Product demo · 3:00 PM' },
          { day: 21, label: 'APK release launch' },
        ],
      },
      color: COLOR(),
    },
  },
  countdown: {
    group: 'layout', label: 'Countdown timer',
    fields: {
      label: { type: 'text', max: 60, i18n: true, default: 'Flash sale ends in', label: 'Label' },
      hours: { type: 'number', min: 0, max: 999, default: 12, label: 'Hours' },
      minutes: { type: 'number', min: 0, max: 59, default: 45, label: 'Minutes' },
      seconds: { type: 'number', min: 0, max: 59, default: 30, label: 'Seconds' },
      style: { type: 'select', options: [['cards', 'Digit boxes'], ['inline', 'Compact pill']], default: 'cards', label: 'Style' },
      color: COLOR(),
    },
  },
  datalist: {
    group: 'external', label: 'Database list',
    fields: {
      collection: { type: 'api', op: 'list', default: '', label: 'Data from (list API)' },
      title: { type: 'text', max: 60, i18n: true, default: 'Saved items', label: 'Heading' },
      layout: { type: 'select', options: [['list', 'List'], ['cards', 'Cards'], ['table', 'Table'], ['bars', 'Bar chart'], ['total', 'Big number (count or total)']], default: 'list', label: 'Show as' },
      titleField: { type: 'column', default: '', label: 'Title / label' },
      subtitleField: { type: 'column', default: '', label: 'Small text', show: (p) => p.layout === 'list' || p.layout === 'cards' },
      imageField: { type: 'column', default: '', label: 'Photo (image link)', none: 'None', show: (p) => p.layout === 'list' || p.layout === 'cards' },
      badgeField: { type: 'column', default: '', label: 'Right side value (price, status…)', none: 'None', show: (p) => p.layout === 'list' || p.layout === 'cards' },
      valueField: { type: 'column', default: '', label: 'Number to show', show: (p) => p.layout === 'bars' || p.layout === 'total' },
      editScreen: { type: 'screen', default: null, nullable: true, label: 'Tap a row to open (edit screen)' },
      canDelete: { type: 'bool', default: true, label: 'Show delete button', show: (p) => p.layout !== 'bars' && p.layout !== 'total' },
      deleteApi: { type: 'api', op: 'delete', default: '', label: 'Delete with (API)', show: (p) => p.canDelete && p.layout !== 'bars' && p.layout !== 'total' },
      emptyText: { type: 'text', max: 80, i18n: true, default: 'Nothing here yet', label: 'Text when empty' },
      searchBox: { type: 'bool', default: false, label: 'Show a search box' },
      limit: { type: 'number', min: 1, max: 100, default: 20, label: 'Max rows' },
      color: COLOR(),
    },
  },
  apilist: {
    group: 'external', label: 'REST API list',
    fields: {
      title: { type: 'text', max: 60, i18n: true, default: 'Live JSON Feed', label: 'Title' },
      url: { type: 'url', default: 'https://jsonplaceholder.typicode.com/posts', label: 'JSON API URL' },
      itemsPath: { type: 'text', max: 60, default: '', label: 'Array path (empty = root)' },
      titleKey: { type: 'text', max: 40, default: 'title', label: 'Title key' },
      subtitleKey: { type: 'text', max: 40, default: 'body', label: 'Subtitle key' },
      imageKey: { type: 'text', max: 40, default: '', label: 'Optional image key' },
      limit: { type: 'number', min: 1, max: 30, default: 4, label: 'Max rows' },
      fallbackItems: {
        type: 'objlist', maxItems: 10, label: 'Fallback / preview rows', itemLabel: 'Row',
        fields: {
          title: { type: 'text', max: 80, i18n: true, default: 'Sample item', label: 'Title' },
          subtitle: { type: 'text', max: 160, i18n: true, default: 'Connect any HTTPS JSON endpoint', label: 'Subtitle' },
          src: { type: 'url', default: '', label: 'Optional photo' },
        },
        default: [
          { title: 'Syncs directly with JSON APIs', subtitle: 'Loads arrays from any public HTTPS endpoint', src: '' },
          { title: 'Works offline with fallback data', subtitle: 'Shows sample cards whenever network is offline', src: '' },
        ],
      },
      color: COLOR(),
    },
  },
  emptystate: {
    group: 'basic', label: 'Empty state',
    fields: {
      icon: { type: 'icon', default: 'box', label: 'Icon' },
      title: { type: 'text', max: 60, i18n: true, default: 'Nothing here yet', label: 'Heading' },
      subtitle: { type: 'text', max: 160, i18n: true, default: 'Items you create or save will appear right here.', label: 'Description' },
      button: { type: 'text', max: 30, i18n: true, default: 'Browse catalog', label: 'Button text (empty = hide)' },
      color: COLOR(),
      action: ACTION_FIELD,
    },
  },
  copybox: {
    group: 'layout', label: 'Copy code box',
    fields: {
      label: { type: 'text', max: 40, i18n: true, default: 'Promo code', label: 'Label' },
      code: { type: 'text', max: 60, default: 'WELCOME25', label: 'Code / text to copy' },
      hint: { type: 'text', max: 80, i18n: true, default: 'Tap copy to apply 25% off at checkout', label: 'Hint' },
      button: { type: 'text', max: 20, i18n: true, default: 'Copy', label: 'Button label' },
      color: COLOR(),
    },
  },
  activityfeed: {
    group: 'content', label: 'Notifications / activity',
    fields: {
      title: { type: 'text', max: 60, i18n: true, default: 'Notifications', label: 'Title' },
      items: {
        type: 'objlist', maxItems: 30, label: 'Items', itemLabel: 'Notification',
        fields: {
          title: { type: 'text', max: 80, i18n: true, default: 'Update', label: 'Title' },
          body: { type: 'text', max: 160, i18n: true, default: 'Something new happened', label: 'Details' },
          time: { type: 'text', max: 20, default: '2m ago', label: 'Time' },
          icon: { type: 'icon', default: 'bell', label: 'Icon' },
          unread: { type: 'bool', default: true, label: 'Unread' },
        },
        default: [
          { title: 'Order #4910 Shipped', body: 'Express courier picked up your parcel.', time: '5m ago', icon: 'truck', unread: true },
          { title: 'Live Preview Connected', body: 'Phone synced over Wi-Fi successfully.', time: '22m ago', icon: 'bell', unread: true },
          { title: 'Invoice Downloaded', body: 'Monthly statement saved to Library.', time: '2h ago', icon: 'file', unread: false },
        ],
      },
      markRead: { type: 'bool', default: true, label: 'Show Mark all read button' },
      color: COLOR(),
    },
  },

  /* ---------- E-Commerce ---------- */
  ecomcard: {
    group: 'ecommerce', label: 'Shop product card',
    fields: {
      title: { type: 'text', max: 100, i18n: true, default: 'AirPulse Knit Sneakers', label: 'Product title' },
      brand: { type: 'text', max: 40, default: 'ORYQEN ORIGINALS', label: 'Brand' },
      price: { type: 'text', max: 24, default: '₹2,499', label: 'Selling price' },
      mrp: { type: 'text', max: 24, default: '₹4,999', label: 'Original MRP (strikethrough)' },
      discountBadge: { type: 'text', max: 20, default: '50% OFF', label: 'Discount badge' },
      rating: { type: 'number', min: 0, max: 5, step: 0.1, default: 4.7, label: 'Rating' },
      reviewCount: { type: 'text', max: 20, default: '1.4k', label: 'Review count' },
      src: { type: 'url', default: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80', label: 'Image link' },
      srcUpload: { type: 'upload', default: null, label: 'Or upload image' },
      colors: { type: 'text', max: 100, default: '#0F172A, #2563EB, #DC2626', label: 'Swatch hex list' },
      wishlist: { type: 'bool', default: false, label: 'Wishlisted by default' },
      inStock: { type: 'bool', default: true, label: 'In stock' },
      ctaText: { type: 'text', max: 24, i18n: true, default: 'Add to Bag', label: 'Button label' },
      layout: { type: 'select', options: [['card', 'Vertical Card'], ['horizontal', 'Horizontal Row'], ['compact', 'Compact Grid']], default: 'card', label: 'Card layout' },
      color: COLOR(),
      action: ACTION_FIELD,
    },
  },
  productgrid: {
    group: 'ecommerce', label: 'Product shelf / grid',
    fields: {
      heading: { type: 'text', max: 60, i18n: true, default: 'Trending Drops', label: 'Section heading' },
      columns: { type: 'select', options: [['2', '2 Columns'], ['3', '3 Columns'], ['scroll', 'Horizontal Shelf']], default: '2', label: 'Layout' },
      items: {
        type: 'objlist', maxItems: 16, label: 'Products', itemLabel: 'Product',
        fields: {
          title: { type: 'text', max: 80, i18n: true, default: 'Studio Sneaker', label: 'Title' },
          brand: { type: 'text', max: 30, default: 'Oryqen', label: 'Brand' },
          price: { type: 'text', max: 20, default: '₹1,999', label: 'Price' },
          mrp: { type: 'text', max: 20, default: '₹3,499', label: 'MRP' },
          discount: { type: 'text', max: 16, default: '42% OFF', label: 'Badge' },
          rating: { type: 'text', max: 10, default: '4.8', label: 'Rating' },
          src: { type: 'url', default: '', label: 'Image URL' },
          tag: { type: 'text', max: 20, default: 'Bestseller', label: 'Corner pill' },
          screen: { type: 'screen', default: null, label: 'Open screen on tap' },
        },
        default: [
          { title: 'CloudRunner Knit', brand: 'UrbanStep', price: '₹2,499', mrp: '₹4,999', discount: '50% OFF', rating: '4.8', src: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80', tag: 'Hot', screen: null },
          { title: 'Chrono Smart Watch', brand: 'PulseGear', price: '₹3,299', mrp: '₹5,999', discount: '45% OFF', rating: '4.6', src: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80', tag: 'New', screen: null },
          { title: 'Studio ANC Headphones', brand: 'SoundCraft', price: '₹4,499', mrp: '₹7,999', discount: '44% OFF', rating: '4.9', src: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80', tag: '4.9★', screen: null },
          { title: 'Minimal Leather Tote', brand: 'Atelier', price: '₹1,899', mrp: '₹2,999', discount: '37% OFF', rating: '4.5', src: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=600&q=80', tag: 'Save', screen: null },
        ],
      },
      color: COLOR(),
    },
  },
  variantpicker: {
    group: 'ecommerce', label: 'Color & size picker',
    fields: {
      title: { type: 'text', max: 60, i18n: true, default: 'Select Variant', label: 'Heading' },
      colors: {
        type: 'objlist', maxItems: 10, label: 'Color swatches', itemLabel: 'Color',
        fields: {
          name: { type: 'text', max: 24, default: 'Midnight', label: 'Color name' },
          hex: { type: 'color', default: '#0F172A', label: 'Hex color' },
        },
        default: [
          { name: 'Midnight', hex: '#0F172A' },
          { name: 'Cobalt', hex: '#2563EB' },
          { name: 'Crimson', hex: '#DC2626' },
          { name: 'Sand', hex: '#D6C7B2' },
        ],
      },
      sizes: { type: 'textlist', maxItems: 12, max: 16, default: ['UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11'], label: 'Sizes' },
      showSizeGuide: { type: 'bool', default: true, label: 'Show Size Guide button' },
      showQtyStepper: { type: 'bool', default: true, label: 'Show Quantity stepper' },
      stockText: { type: 'text', max: 50, i18n: true, default: 'Only 3 left in stock · Ready to ship', label: 'Stock hint' },
      color: COLOR(),
    },
  },
  flashsale: {
    group: 'ecommerce', label: 'Flash sale banner',
    fields: {
      badge: { type: 'text', max: 24, default: 'FLASH DEAL', label: 'Badge text' },
      title: { type: 'text', max: 60, i18n: true, default: 'Midnight Mega Drop · Up to 60% OFF', label: 'Headline' },
      subtitle: { type: 'text', max: 100, i18n: true, default: 'Extra 15% instant discount on UPI & cards', label: 'Subtitle' },
      hours: { type: 'number', min: 0, max: 99, default: 2, label: 'Hours left' },
      minutes: { type: 'number', min: 0, max: 59, default: 18, label: 'Minutes left' },
      seconds: { type: 'number', min: 0, max: 59, default: 45, label: 'Seconds left' },
      claimedPercent: { type: 'number', min: 0, max: 100, default: 78, unit: '%', label: 'Claimed %' },
      bg: { type: 'color', default: '#0F172A', label: 'Background color' },
      color: COLOR(),
      ctaText: { type: 'text', max: 24, i18n: true, default: 'Shop Deals', label: 'CTA button text' },
      action: ACTION_FIELD,
    },
  },
  pincodecheck: {
    group: 'ecommerce', label: 'Delivery pincode box',
    fields: {
      title: { type: 'text', max: 60, i18n: true, default: 'Delivery & Services', label: 'Heading' },
      defaultPincode: { type: 'text', max: 12, default: '400001', label: 'Default pincode' },
      etaText: { type: 'text', max: 80, i18n: true, default: 'FREE Delivery by Tomorrow, 9 PM', label: 'Delivery promise' },
      codAvailable: { type: 'bool', default: true, label: 'Cash on Delivery available' },
      returnText: { type: 'text', max: 60, i18n: true, default: '7-Day Hassle-Free Returns & Exchange', label: 'Return policy' },
      color: COLOR(),
    },
  },
  cartitem: {
    group: 'ecommerce', label: 'Cart line item',
    fields: {
      title: { type: 'text', max: 80, i18n: true, default: 'AirPulse Knit Sneakers', label: 'Product name' },
      variant: { type: 'text', max: 50, default: 'Size: UK 9 · Midnight', label: 'Variant summary' },
      price: { type: 'text', max: 20, default: '₹2,499', label: 'Item price' },
      mrp: { type: 'text', max: 20, default: '₹4,999', label: 'MRP' },
      qty: { type: 'number', min: 1, max: 20, default: 1, label: 'Initial quantity' },
      maxQty: { type: 'number', min: 1, max: 50, default: 10, label: 'Max quantity' },
      src: { type: 'url', default: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=400&q=80', label: 'Thumbnail link' },
      srcUpload: { type: 'upload', default: null, label: 'Or upload image' },
      showSaveLater: { type: 'bool', default: true, label: 'Show Save for Later action' },
      color: COLOR(),
    },
  },
  couponbox: {
    group: 'ecommerce', label: 'Coupon & offers box',
    fields: {
      title: { type: 'text', max: 50, i18n: true, default: 'Apply Promo Coupon', label: 'Heading' },
      placeholder: { type: 'text', max: 40, default: 'Enter coupon code (e.g. ORYQEN25)', label: 'Input hint' },
      appliedCode: { type: 'text', max: 24, default: 'ORYQEN25', label: 'Pre-applied code (empty = none)' },
      coupons: {
        type: 'objlist', maxItems: 8, label: 'Available coupons', itemLabel: 'Coupon',
        fields: {
          code: { type: 'text', max: 20, default: 'SAVE20', label: 'Code' },
          desc: { type: 'text', max: 80, i18n: true, default: 'Flat 20% off above ₹1,499', label: 'Offer description' },
          savings: { type: 'text', max: 24, default: 'Save ₹500', label: 'Savings badge' },
        },
        default: [
          { code: 'ORYQEN25', desc: 'Extra 25% off on orders above ₹1,999', savings: 'Save ₹625' },
          { code: 'FREESHIP', desc: 'Free Express Shipping on any cart', savings: 'Save ₹79' },
        ],
      },
      color: COLOR(),
    },
  },
  billsummary: {
    group: 'ecommerce', label: 'Price bill summary',
    fields: {
      title: { type: 'text', max: 50, i18n: true, default: 'Price Details', label: 'Heading' },
      itemCount: { type: 'number', min: 1, max: 99, default: 2, label: 'Total items' },
      subtotal: { type: 'text', max: 24, default: '₹7,998', label: 'Total MRP' },
      discount: { type: 'text', max: 24, default: '-₹2,500', label: 'Product discount' },
      couponSavings: { type: 'text', max: 24, default: '-₹625', label: 'Coupon savings' },
      deliveryFee: { type: 'text', max: 24, default: 'FREE', label: 'Delivery fee' },
      taxText: { type: 'text', max: 40, default: 'Inclusive of all taxes', label: 'Tax note' },
      total: { type: 'text', max: 24, default: '₹4,873', label: 'Grand total' },
      savingsBanner: { type: 'text', max: 80, i18n: true, default: 'You save ₹3,125 on this order!', label: 'Savings banner' },
      ctaText: { type: 'text', max: 30, i18n: true, default: 'Proceed to Checkout', label: 'Checkout button (empty = hide)' },
      color: COLOR(),
      action: ACTION_FIELD,
    },
  },
  splitcategory: {
    group: 'ecommerce', label: 'Split category browser',
    fields: {
      color: COLOR(),
      categories: {
        type: 'objlist', maxItems: 12, label: 'Categories', itemLabel: 'Category',
        fields: {
          name: { type: 'text', max: 30, i18n: true, default: 'Fashion', label: 'Category name' },
          badge: { type: 'text', max: 16, default: '', label: 'Small badge' },
          icon: { type: 'icon', default: 'tag', label: 'Icon' },
          subItems: { type: 'text', max: 240, i18n: true, default: 'Sneakers, Hoodies, Jackets, Tees, Caps, Bags', label: 'Sub-categories (comma separated)' },
        },
        default: [
          { name: 'Footwear', badge: 'New', icon: 'star', subItems: 'Running Shoes, Casual Sneakers, Loafers, Sandals, Boots, Socks' },
          { name: 'Apparel', badge: '40%', icon: 'tag', subItems: 'Oversized Tees, Denim, Hoodies, Jackets, Trackpants, Shorts' },
          { name: 'Electronics', badge: 'Hot', icon: 'box', subItems: 'Smart Watches, Earbuds, Speakers, Powerbanks, Chargers, Cables' },
          { name: 'Bags & Gear', badge: '', icon: 'briefcase', subItems: 'Laptop Backpacks, Tote Bags, Duffels, Wallets, Travel Kits' },
        ],
      },
    },
  },
  ordertracker: {
    group: 'ecommerce', label: 'Order & live tracker',
    fields: {
      orderId: { type: 'text', max: 30, default: '#ORY-8842', label: 'Order ID' },
      status: { type: 'text', max: 40, i18n: true, default: 'Out for Delivery', label: 'Status headline' },
      eta: { type: 'text', max: 50, i18n: true, default: 'Arriving Today by 6:30 PM', label: 'ETA text' },
      itemSummary: { type: 'text', max: 100, i18n: true, default: 'AirPulse Knit Sneakers (UK 9) + 1 more item', label: 'Items summary' },
      step: { type: 'number', min: 0, max: 4, default: 3, label: 'Active step (0–4)' },
      steps: { type: 'textlist', maxItems: 6, max: 30, i18n: true, default: ['Placed', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered'], label: 'Tracking stages' },
      showInvoiceBtn: { type: 'bool', default: true, label: 'Show Invoice button' },
      showReturnBtn: { type: 'bool', default: true, label: 'Show Return / Help button' },
      color: COLOR(),
      action: ACTION_FIELD,
    },
  },
};

export const GROUPS = [
  ['basic', 'Basic'], ['ecommerce', 'E-Commerce'], ['media', 'Media'], ['form', 'Form'], ['layout', 'Layout widgets'],
  ['forms2', 'Advanced form'], ['nav', 'Navigation'], ['content', 'Content'], ['data', 'Charts & data'], ['external', 'Maps & web'], ['phone', 'Phone features'], ['small', 'Small'],
];

/** Default props of a new component. */
export function defaultProps(type) {
  const out = {};
  for (const [k, f] of Object.entries(COMPONENTS[type].fields)) out[k] = structuredClone(f.default);
  return out;
}

/** Value of a prop, falling back to the default (older projects miss newer settings). */
export const propOf = (type, props, key) => (props?.[key] !== undefined ? props[key] : COMPONENTS[type]?.fields[key]?.default);

/** App features that need extra Android packages / permissions, used by any component or setting. */
export function usedFeatures(schema) {
  const set = new Set();
  const walk = (list) => (list || []).forEach((c) => {
    const def = COMPONENTS[c.type];
    if (def?.feature) set.add(def.feature);
    if (c.type === 'location' && c.props?.showMap !== false) set.add('map');
    const a = c.props?.action;
    if (a?.type === 'share') set.add('share');
    if (c.type === 'contact' && c.props?.share !== false) set.add('share');
    if (c.children) walk(c.children);
  });
  for (const s of schema.screens || []) walk(s.components);
  const scan = (v) => {
    if (Array.isArray(v)) v.forEach(scan);
    else if (v && typeof v === 'object') { if (v.type === 'share' && 'trigger' in v) set.add('share'); Object.values(v).forEach(scan); }
  };
  scan([schema.topbar, schema.sidebar]);
  const n = schema.notifications;
  if (n && (n.welcome?.enabled || n.daily?.enabled)) set.add('notifications');
  return set;
}
