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
import { KINDS } from './kinds.js';

import { COACHING_VIEWS } from './coachingViews.js';
import { SALON_SCREENS, SALON_VIEWS } from './salonViews.js';
import { SERVICE_KINDS } from './serviceKinds.js';
import { BIZ_KINDS } from './bizKinds.js';
import { ADS_DESIGNS } from './adsKinds.js';
import { TOOL_DESIGNS, TOOL_KINDS } from './toolKinds.js';
import { EDU_KINDS } from './eduKinds.js';
import { GLASS_DESIGNS } from './glass.js';
import { TOPUP_DESIGNS } from './topupDesigns.js';
import { CLINIC_SCREENS, CLINIC_VIEWS } from './clinicViews.js';
import { GYM_SCREENS, GYM_VIEWS } from './gymViews.js';
import { RESTO_SCREENS, RESTO_VIEWS } from './restoViews.js';
import { HOTEL_SCREENS, HOTEL_VIEWS } from './hotelViews.js';
import { PROP_SCREENS, PROP_VIEWS } from './propViews.js';
import { COUNTRIES, CURRENCIES } from './countries.js';
import { ICON_NAMES } from './icons.js';

export { ICON_NAMES };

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
  { value: 'setState', label: 'Set state value', needs: 'state' },
  { value: 'incrementState', label: 'Increment state number', needs: 'state' },
  { value: 'toggleState', label: 'Toggle state boolean', needs: 'state' },
  { value: 'emitEvent', label: 'Emit global event', needs: 'event' },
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
const SOCIAL_LOOK = () => ({ type: 'select', options: [['aurora', 'Aurora Glass'], ['cinema', 'Black Gold Cinema'], ['bento', 'Crystal Bento'], ['ocean', 'Ocean Circles'], ['royal', 'Royal Magazine'], ['photo', 'Photo'], ['timeline', 'Timeline'], ['messenger', 'Messenger'], ['pop', 'Pop']], default: 'photo', label: 'Design' });
const FOOD_LOOK = () => ({ type: 'select', options: [['spice', 'Spice'], ['quick', 'Quick'], ['bistro', 'Bistro'], ['pop', 'Pop']], default: 'spice', label: 'Design' });
const FOOD_KIND = () => ({ type: 'select', options: [['', 'Marketplace'], ...KINDS.food.map((k) => [k.id, k.label])], default: '', label: 'Food brand' });
const COACHING_LOOK = () => ({ type: 'select', options: [['aurora', 'Aurora'], ['emerald', 'Emerald'], ['midnight', 'Midnight gold'], ...KINDS.coaching.map((k) => [k.id, k.label])], default: 'aurora', label: 'Design' });
const PREVIEW_AS = () => ({ type: 'select', options: [['user', 'Student'], ['teacher', 'Teacher'], ['parent', 'Parent'], ['admin', 'Owner']], default: 'user', label: 'Preview as' });
const CLINIC_LOOK = () => ({ type: 'select', options: [['care', 'Care blue'], ['calm', 'Calm teal'], ['night', 'Night'], ...KINDS.clinic.map((k) => [k.id, k.label])], default: 'care', label: 'Design' });
const CLINIC_AS = () => ({ type: 'select', options: [['user', 'Patient'], ['doctor', 'Doctor'], ['reception', 'Reception'], ['admin', 'Owner']], default: 'user', label: 'Preview as' });
const GYM_LOOK = () => ({ type: 'select', options: [['volt', 'Volt'], ['ember', 'Ember'], ['pulse', 'Pulse light'], ...KINDS.gym.map((k) => [k.id, k.label])], default: 'volt', label: 'Design' });
const GYM_AS = () => ({ type: 'select', options: [['user', 'Member'], ['trainer', 'Trainer'], ['admin', 'Owner']], default: 'user', label: 'Preview as' });
const RESTO_LOOK = () => ({ type: 'select', options: [['saffron', 'Saffron'], ['olive', 'Olive light'], ['wine', 'Wine'], ['fine', 'Fine dining'], ['cafe', 'Cafe'], ['dhaba', 'Dhaba'], ['south', 'South Indian'], ['sweets', 'Sweets and snacks']], default: 'saffron', label: 'Design' });
const RESTO_AS = () => ({ type: 'select', options: [['user', 'Guest'], ['waiter', 'Waiter'], ['kitchen', 'Kitchen'], ['admin', 'Owner']], default: 'user', label: 'Preview as' });
const PROP_LOOK = () => ({ type: 'select', options: [['dealer', 'Property dealer'], ['rental', 'Rent and PG'], ['builder', 'Builder project'], ['commercial', 'Commercial'], ['plots', 'Plots']], default: 'dealer', label: 'Design' });
const PROP_AS = () => ({ type: 'select', options: [['user', 'Buyer'], ['agent', 'Agent'], ['admin', 'Owner']], default: 'user', label: 'Preview as' });
const HOTEL_LOOK = () => ({ type: 'select', options: [['lake', 'Lake'], ['dusk', 'Dusk'], ['stone', 'Rose stone'], ...KINDS.hotel.map((k) => [k.id, k.label])], default: 'lake', label: 'Design' });
const HOTEL_AS = () => ({ type: 'select', options: [['user', 'Guest'], ['desk', 'Front desk'], ['housekeeping', 'Housekeeping'], ['admin', 'Owner']], default: 'user', label: 'Preview as' });
const SERVICE_LOOK = () => ({ type: 'select', options: SERVICE_KINDS.map((k) => [k.id, k.label]), default: 'laundry', label: 'Service' });
const SERVICE_AS = () => ({ type: 'select', options: [['user', 'Customer'], ['technician', 'Technician'], ['admin', 'Owner']], default: 'user', label: 'Preview as' });
const ADS_LOOK = () => ({ type: 'select', options: ADS_DESIGNS.map((d) => [d.id, d.label]), default: 'royal', label: 'Design' });
const BIZ_LOOK = () => ({ type: 'select', options: BIZ_KINDS.map((k) => [k.id, k.label]), default: 'carrental', label: 'Business' });
const BIZ_AS = () => ({ type: 'select', options: [['user', 'Customer'], ['staff', 'Team member'], ['admin', 'Owner']], default: 'user', label: 'Preview as' });
const GLASS_DESIGN = () => ({ type: 'select', options: [['classic', 'Classic'], ...GLASS_DESIGNS.map((d) => [d.id, d.label])], default: 'classic', label: 'Design' });
const TOOL_LOOK = () => ({ type: 'select', options: TOOL_KINDS.map((k) => [k.id, k.label]), default: 'tasks', label: 'App' });
const TOOL_DESIGN = () => ({ type: 'select', options: TOOL_DESIGNS.map((d) => [d.id, d.label]), default: 'aurora', label: 'Design' });
const SALON_LOOK = () => ({ type: 'select', options: [['rose', 'Rose luxe'], ['noir', 'Black gold'], ['sage', 'Sage spa'], ...KINDS.salon.map((k) => [k.id, k.label])], default: 'rose', label: 'Design' });
const SALON_AS = () => ({ type: 'select', options: [['user', 'Customer'], ['stylist', 'Stylist'], ['admin', 'Owner']], default: 'user', label: 'Preview as' });
const MONEY_KIND = () => ({ type: 'select', options: [['', 'Personal'], ...KINDS.money.map((k) => [k.id, k.label])], default: '', label: 'Made for' });
const MONEY_LOOK = () => ({ type: 'select', options: [['vault', 'Vault'], ['passbook', 'Passbook'], ['rings', 'Rings'], ['blocks', 'Blocks']], default: 'vault', label: 'Design' });
const COLOR = () => ({ type: 'color', default: null, label: 'Colour (empty = theme)', nullable: true });
// Built-in loading look for the "Pro UI" components: grey shimmer shapes instead of the content.
const LOADING = {
  loading: { type: 'bool', default: false, label: 'Show loading placeholder', hint: 'Shows shimmering grey shapes instead of the content, for example while data is on its way.' },
  loadingMs: { type: 'number', min: 0, max: 10000, unit: 'ms', default: 0, label: 'Show it automatically when the screen opens, for', hint: '0 = off. After this time the real content appears.' },
};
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
  appbar: { group: 'basic', label: 'App bar', fields: {
    text: { type: 'text', max: 60, i18n: true, default: 'Title', label: 'Title' },
    style: { type: 'select', options: [['plain', 'Plain'], ['premium', 'Premium (colour blend, round corners)'], ['glass', 'Glass (see-through)']], default: 'plain', label: 'Look' },
    subtitle: { type: 'text', max: 60, i18n: true, default: '', label: 'Small line under the title (Premium)' },
    search: { type: 'bool', default: false, label: 'Search box, opens the Search screen (Premium)' },
    cart: { type: 'bool', default: false, label: 'Cart button, opens the Cart screen (Premium)' },
  } },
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
      text: { type: 'text', max: 60, i18n: true, required: true, default: 'Continue', section: 'content', label: 'Text', description: 'Label displayed inside the button.' },
      icon: { type: 'icon', default: '', section: 'content', label: 'Icon', description: 'Optional leading icon next to button text.' },
      variant: {
        type: 'select', renderAs: 'radio',
        options: [['filled', 'Solid'], ['gradient', 'Gradient'], ['outlined', 'Outlined'], ['tonal', 'Tonal'], ['text', 'Text']],
        default: 'filled', section: 'appearance', label: 'Variant',
        description: 'Visual button style. Selecting Gradient reveals Start Color, End Color, and Angle.',
      },
      solidColor: {
        type: 'color', default: null, nullable: true, section: 'appearance', label: 'Solid Color',
        description: 'Custom button fill or outline color (empty uses theme primary).',
        show: (p) => (p.variant || 'filled') !== 'gradient',
      },
      gradientStart: {
        type: 'color', default: '#2563EB', section: 'appearance', label: 'Gradient Start Color',
        description: 'Starting color of the linear gradient fill.',
        show: (p) => p.variant === 'gradient',
      },
      gradientEnd: {
        type: 'color', default: '#7C3AED', section: 'appearance', label: 'Gradient End Color',
        description: 'Ending color of the linear gradient fill.',
        show: (p) => p.variant === 'gradient',
      },
      gradientAngle: {
        type: 'number', min: 0, max: 360, step: 5, unit: '°', default: 135, section: 'appearance', label: 'Gradient Angle',
        description: 'Direction angle in degrees for the gradient background.',
        show: (p) => p.variant === 'gradient',
      },
      textColor: {
        type: 'color', default: null, nullable: true, section: 'appearance', label: 'Text Color',
        description: 'Override button text and icon color.',
      },
      size: {
        type: 'select', options: [['sm', 'Small'], ['md', 'Medium'], ['lg', 'Large']],
        default: 'md', section: 'layout', label: 'Button Size', description: 'Controls height and padding preset.',
      },
      fullWidth: { type: 'bool', default: true, section: 'layout', label: 'Full Width', description: 'Stretch button across the available row width.' },
      radius: { type: 'number', min: 0, max: 60, unit: 'px', default: 12, section: 'border', label: 'Corner Radius', description: 'Rounded corners in pixels.' },
      disabled: { type: 'bool', default: false, section: 'states', label: 'Disabled', description: 'Prevent interactions and display disabled styling.' },
      loading: { type: 'bool', default: false, section: 'states', label: 'Loading Spinner', description: 'Display busy indicator and block duplicate taps.' },
      action: { type: 'action', default: null, section: 'actions', label: 'When tapped', description: 'Action executed when user taps the button.' },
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
    group: 'nav', label: 'Stepper',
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
      subtitlePrefix: { type: 'text', max: 20, i18n: true, default: '', label: 'Before the small text (like Qty: )', show: (p) => p.layout === 'list' || p.layout === 'cards' },
      badgePrefix: { type: 'text', max: 10, i18n: true, default: '', label: 'Before the right side value (like ₹)', show: (p) => p.layout === 'list' || p.layout === 'cards' },
      valueField: { type: 'column', default: '', label: 'Number to show', show: (p) => p.layout === 'bars' || p.layout === 'total' },
      editScreen: { type: 'screen', default: null, nullable: true, label: 'Tap a row to open (edit screen)' },
      canDelete: { type: 'bool', default: true, label: 'Show delete button', show: (p) => p.layout !== 'bars' && p.layout !== 'total' },
      deleteApi: { type: 'api', op: 'delete', default: '', label: 'Delete with (API)', show: (p) => p.canDelete && p.layout !== 'bars' && p.layout !== 'total' },
      emptyText: { type: 'text', max: 80, i18n: true, default: 'Nothing here yet', label: 'Text when empty', hint: 'Empty text and no heading: the list hides until it has rows.' },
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

  /* ---- Food delivery: these work with the fixed food backend (foodBackend.js) ---- */
  fdoffers: { group: 'food', label: 'Food offer banners', fields: { header: { type: 'bool', default: false, label: 'Home header of the food brand' }, look: FOOD_LOOK(), kind: FOOD_KIND(), color: COLOR() } },
  fdcoupons: { group: 'food', label: 'Food coupons', fields: { look: FOOD_LOOK(), kind: FOOD_KIND(), color: COLOR() } },
  fdcuisines: { group: 'food', label: 'Food cuisines', fields: { look: FOOD_LOOK(), kind: FOOD_KIND(), color: COLOR() } },
  fdrestaurants: { group: 'food', label: 'Food restaurants', fields: { source: { type: 'select', options: [['all', 'All'], ['featured', 'Top picks'], ['fast', 'Fastest first'], ['veg', 'Pure veg'], ['offers', 'With offers'], ['favorites', 'Favourites']], default: 'all', label: 'Restaurants to show' }, title: { type: 'text', default: '', max: 60, label: 'Heading' }, max: { type: 'number', min: 1, max: 100, default: 20, label: 'Most to show' }, search: { type: 'bool', default: false, label: 'Search box' }, look: FOOD_LOOK(), kind: FOOD_KIND(), color: COLOR() } },
  fddishes: { group: 'food', label: 'Food dishes', fields: { source: { type: 'select', options: [['popular', 'Most ordered'], ['search', 'Search'], ['cuisine', 'Opened cuisine'], ['veg', 'Veg only']], default: 'popular', label: 'Dishes to show' }, title: { type: 'text', default: '', max: 60, label: 'Heading' }, max: { type: 'number', min: 1, max: 100, default: 20, label: 'Most to show' }, look: FOOD_LOOK(), kind: FOOD_KIND(), color: COLOR() } },
  fdmenu: { group: 'food', label: 'Food menu', fields: { look: FOOD_LOOK(), kind: FOOD_KIND(), color: COLOR() } },
  fddish: { group: 'food', label: 'Food dish page', fields: { look: FOOD_LOOK(), kind: FOOD_KIND(), color: COLOR() } },
  fdcartbar: { group: 'food', label: 'Food cart bar', fields: { look: FOOD_LOOK(), kind: FOOD_KIND(), color: COLOR() } },
  fdcart: { group: 'food', label: 'Food cart and checkout', fields: { look: FOOD_LOOK(), kind: FOOD_KIND(), color: COLOR() } },
  fdorders: { group: 'food', label: 'Food orders', fields: { admin: { type: 'bool', default: false, label: 'For the restaurant' }, look: FOOD_LOOK(), kind: FOOD_KIND(), color: COLOR() } },
  fdorder: { group: 'food', label: 'Food order tracking', fields: { admin: { type: 'bool', default: false, label: 'For the restaurant' }, look: FOOD_LOOK(), kind: FOOD_KIND(), color: COLOR() } },
  fdrider: { group: 'food', label: 'Food delivery partner', fields: { look: FOOD_LOOK(), kind: FOOD_KIND(), color: COLOR() } },
  fdaccount: { group: 'food', label: 'Food account', fields: { look: FOOD_LOOK(), kind: FOOD_KIND(), color: COLOR() } },
  fdnotices: { group: 'food', label: 'Food notifications', fields: { look: FOOD_LOOK(), kind: FOOD_KIND(), color: COLOR() } },
  fdsupport: { group: 'food', label: 'Food help', fields: { admin: { type: 'bool', default: false, label: 'For the restaurant' }, look: FOOD_LOOK(), kind: FOOD_KIND(), color: COLOR() } },
  fdreport: { group: 'food', label: 'Food sales report', fields: { look: FOOD_LOOK(), kind: FOOD_KIND(), color: COLOR() } },
  fdreviews: { group: 'food', label: 'Food ratings admin', fields: { look: FOOD_LOOK(), kind: FOOD_KIND(), color: COLOR() } },

  /* ---- Clinic: these work with the fixed clinic backend (clinicBackend.js) ---- */
  hxhome: { group: 'clinic', label: 'Clinic home', fields: { place: { type: 'text', max: 60, default: '', label: 'Clinic name' }, look: CLINIC_LOOK(), color: COLOR(), as: CLINIC_AS() } },
  hxview: { group: 'clinic', label: 'Clinic screen', fields: { view: { type: 'select', options: [...Object.entries({ ...CLINIC_SCREENS, book: { title: 'Book a visit' }, write: { title: 'Prescription' }, ...CLINIC_VIEWS, profile: { title: 'Profile' } }).map(([id, v]) => [id, v.title])], default: 'doctors', label: 'Screen' }, look: CLINIC_LOOK(), color: COLOR(), as: CLINIC_AS() } },
  /* ---- Gym: these work with the fixed gym backend (gymBackend.js) ---- */
  gxhome: { group: 'gym', label: 'Gym home', fields: { gym: { type: 'text', max: 60, default: 'IronPeak Gym', label: 'Gym name' }, look: GYM_LOOK(), color: COLOR(), as: GYM_AS() } },
  gxview: { group: 'gym', label: 'Gym screen', fields: { view: { type: 'select', options: [...Object.entries({ ...GYM_SCREENS, ...GYM_VIEWS, profile: { title: 'Profile' } }).map(([id, v]) => [id, v.title])], default: 'workout', label: 'Screen' }, look: GYM_LOOK(), color: COLOR(), as: GYM_AS() } },
  /* ---- Restaurant: these work with the fixed restaurant backend (restoBackend.js) ---- */
  rshome: { group: 'resto', label: 'Restaurant home', fields: { place: { type: 'text', max: 60, default: 'Saffron Table', label: 'Restaurant name' }, look: RESTO_LOOK(), color: COLOR(), as: RESTO_AS() } },
  rsview: { group: 'resto', label: 'Restaurant screen', fields: { view: { type: 'select', options: [...Object.entries({ ...RESTO_SCREENS, ...RESTO_VIEWS, profile: { title: 'Profile' } }).map(([id, v]) => [id, v.title])], default: 'menu', label: 'Screen' }, look: RESTO_LOOK(), color: COLOR(), as: RESTO_AS() } },
  /* ---- Property: these work with the fixed property backend (propBackend.js) ---- */
  prhome: { group: 'property', label: 'Property home', fields: { place: { type: 'text', max: 60, default: 'Makaan Point', label: 'Business name' }, look: PROP_LOOK(), color: COLOR(), as: PROP_AS() } },
  prview: { group: 'property', label: 'Property screen', fields: { view: { type: 'select', options: [...Object.entries({ ...PROP_SCREENS, ...PROP_VIEWS, profile: { title: 'Profile' } }).map(([id, v]) => [id, v.title])], default: 'search', label: 'Screen' }, look: PROP_LOOK(), color: COLOR(), as: PROP_AS() } },
  /* ---- Hotel: these work with the fixed hotel backend (hotelBackend.js) ---- */
  hthome: { group: 'hotel', label: 'Hotel home', fields: { place: { type: 'text', max: 60, default: 'Aravali House', label: 'Hotel name' }, look: HOTEL_LOOK(), color: COLOR(), as: HOTEL_AS() } },
  htview: { group: 'hotel', label: 'Hotel screen', fields: { view: { type: 'select', options: [...Object.entries({ ...HOTEL_SCREENS, ...HOTEL_VIEWS, profile: { title: 'Profile' } }).map(([id, v]) => [id, v.title])], default: 'rooms', label: 'Screen' }, look: HOTEL_LOOK(), color: COLOR(), as: HOTEL_AS() } },
  /* ---- Home and vehicle services: these work with the fixed service backend (serviceBackend.js) ---- */
  svhome: { group: 'service', label: 'Service home', fields: { design: GLASS_DESIGN(), place: { type: 'text', max: 60, default: '', label: 'Business name' }, look: SERVICE_LOOK(), color: COLOR(), as: SERVICE_AS() } },
  svview: { group: 'service', label: 'Service screen', fields: { design: GLASS_DESIGN(), view: { type: 'select', options: [['book', 'Book a visit'], ['bookings', 'Bookings'], ['services', 'Services and prices'], ['offers', 'Offers'], ['reviews', 'Reviews'], ['reports', 'Reports'], ['about', 'Contact us'], ['profile', 'Profile']], default: 'book', label: 'Screen' }, look: SERVICE_LOOK(), color: COLOR(), as: SERVICE_AS() } },
  /* ---- Arabic classified ads (adsApp.js), with the marketplace backend ---- */
  adhome: { group: 'biz', label: 'Classified ads home', fields: { place: { type: 'text', max: 60, default: '', label: 'Market name' }, design: ADS_LOOK() } },
  adview: { group: 'biz', label: 'Classified ads screen', fields: { view: { type: 'select', options: [['saved', 'Saved'], ['post', 'Post an ad'], ['orders', 'Messages'], ['profile', 'Profile'], ['ad', 'Ad details'], ['admin', 'Admin']], default: 'saved', label: 'Screen' }, design: ADS_LOOK() } },
  /* ---- Game top-up shop (topupApp.js), with its fixed backend (topupBackend.js) ---- */
  tuhome: { group: 'biz', label: 'Top-up shop home', fields: { design: { type: 'select', options: TOPUP_DESIGNS.map((d) => [d.id, d.label]), default: 'oltin', label: 'Design' }, place: { type: 'text', max: 60, default: '', label: 'Shop name' }, as: { type: 'select', options: [['user', 'Customer'], ['admin', 'Owner']], default: 'user', label: 'Preview as' } } },
  tuview: { group: 'biz', label: 'Top-up shop screen', fields: { design: { type: 'select', options: TOPUP_DESIGNS.map((d) => [d.id, d.label]), default: 'oltin', label: 'Design' }, view: { type: 'select', options: [['orders', 'My orders'], ['contact', 'Contact'], ['profile', 'Profile'], ['admin', 'Admin panel']], default: 'orders', label: 'Screen' }, as: { type: 'select', options: [['user', 'Customer'], ['admin', 'Owner']], default: 'user', label: 'Preview as' } } },
  /* ---- Rentals, projects, courier, card and listings: these work with the fixed backend (bizBackend.js) ---- */
  bzhome: { group: 'biz', label: 'Business home', fields: { design: GLASS_DESIGN(), place: { type: 'text', max: 60, default: '', label: 'Business name' }, look: BIZ_LOOK(), color: COLOR(), as: BIZ_AS() } },
  bzview: { group: 'biz', label: 'Business screen', fields: { design: GLASS_DESIGN(), view: { type: 'select', options: [['items', 'Items and prices'], ['orders', 'Bookings and messages'], ['saved', 'Saved'], ['post', 'Post'], ['contact', 'Send a message'], ['about', 'Contact us'], ['reports', 'Reports'], ['profile', 'Profile']], default: 'items', label: 'Screen' }, look: BIZ_LOOK(), color: COLOR(), as: BIZ_AS() } },
  /* ---- Learning apps (eduKinds.js) for the backend in eduBackend.js ---- */
  eduhome: { group: 'edu', label: 'Learning app', fields: { place: { type: 'text', max: 40, default: '', label: 'App title' }, look: { type: 'select', options: EDU_KINDS.map((k) => [k.id, k.label]), default: 'online', label: 'Kind of app' }, design: TOOL_DESIGN(), color: COLOR() } },
  eduview: { group: 'edu', label: 'Learning screen', fields: { view: { type: 'select', options: [['progress', 'Progress'], ['profile', 'Profile']], default: 'progress', label: 'Screen' }, look: { type: 'select', options: EDU_KINDS.map((k) => [k.id, k.label]), default: 'online', label: 'Kind of app' }, design: TOOL_DESIGN(), color: COLOR() } },
  /* ---- Productivity and utility apps (toolKinds.js): saved on the phone, no backend ---- */
  tlhome: { group: 'tool', label: 'Utility app', fields: { place: { type: 'text', max: 40, default: '', label: 'App title' }, look: TOOL_LOOK(), design: TOOL_DESIGN(), color: COLOR() } },
  tlview: { group: 'tool', label: 'Utility insights', fields: { view: { type: 'select', options: [['stats', 'Insights']], default: 'stats', label: 'Screen' }, look: TOOL_LOOK(), design: TOOL_DESIGN(), color: COLOR() } },
  /* ---- Salon and spa: these work with the fixed salon backend (salonBackend.js) ---- */
  sxhome: { group: 'salon', label: 'Salon home', fields: { place: { type: 'text', max: 60, default: '', label: 'Salon name' }, look: SALON_LOOK(), color: COLOR(), as: SALON_AS() } },
  sxview: { group: 'salon', label: 'Salon screen', fields: { view: { type: 'select', options: [...Object.entries({ ...SALON_SCREENS, book: { title: 'Book a visit' }, ...SALON_VIEWS, profile: { title: 'Profile' } }).map(([id, v]) => [id, v.title])], default: 'services', label: 'Screen' }, look: SALON_LOOK(), color: COLOR(), as: SALON_AS() } },
  /* ---- Coaching and school: these work with the fixed coaching backend (coachingBackend.js) ---- */
  cxhome: { group: 'coaching', label: 'Coaching home', fields: { place: { type: 'text', max: 60, default: '', label: 'Institute name' }, look: COACHING_LOOK(), color: COLOR(), as: PREVIEW_AS() } },
  cxview: { group: 'coaching', label: 'Coaching screen', fields: { view: { type: 'select', options: [...Object.entries(COACHING_VIEWS).map(([id, v]) => [id, v.title]), ['mark', 'Take attendance'], ['take', 'Take a test'], ['profile', 'Profile']], default: 'notices', label: 'Shows' }, look: COACHING_LOOK(), color: COLOR(), as: PREVIEW_AS() } },

  /* ---- Money manager: these work with the fixed money backend (moneyBackend.js) ---- */
  /* ---- Loop player: the whole app in one block; audio stays on the phone ---- */
  looppad: { group: 'loop', label: 'Loop player', feature: 'loopaudio', fields: {
    title: { type: 'text', max: 30, default: 'Loop Master', label: 'App name' },
    look: { type: 'select', options: [['neon', 'Neon'], ['amber', 'Amber'], ['mint', 'Mint'], ['crimson', 'Stage red'], ['royal', 'Black gold'], ['wave', 'Ocean'], ['candy', 'Candy'], ['matrix', 'Matrix']], default: 'neon', label: 'Design' },
  } },
  mnbalance: { group: 'money', label: 'Money balance', fields: { header: { type: 'bool', default: false, label: 'Home header of this kind' }, look: MONEY_LOOK(), made: MONEY_KIND(), color: COLOR() } },
  mnquick: { group: 'money', label: 'Money quick actions', fields: { look: MONEY_LOOK(), made: MONEY_KIND(), color: COLOR() } },
  mnaccount: { group: 'money', label: 'Money account', fields: { look: MONEY_LOOK(), made: MONEY_KIND(), color: COLOR() } },
  mnnotices: { group: 'money', label: 'Money notifications', fields: { look: MONEY_LOOK(), made: MONEY_KIND(), color: COLOR() } },
  mndebts: { group: 'money', label: 'Money udhaar', fields: { look: MONEY_LOOK(), made: MONEY_KIND(), color: COLOR() } },
  mntxns: { group: 'money', label: 'Money entries', fields: { source: { type: 'select', options: [['recent', 'Recent'], ['all', 'All, with search']], default: 'recent', label: 'Show' }, title: { type: 'text', max: 60, default: 'Recent', label: 'Heading' }, max: { type: 'number', min: 1, max: 500, default: 8, label: 'How many' }, look: MONEY_LOOK(), made: MONEY_KIND(), color: COLOR() } },
  mnadd: { group: 'money', label: 'Money new entry', fields: { kind: { type: 'select', options: [['out', 'Spent'], ['in', 'Income'], ['move', 'Transfer']], default: 'out', label: 'Starts on' }, look: MONEY_LOOK(), made: MONEY_KIND(), color: COLOR() } },
  mnaccounts: { group: 'money', label: 'Money accounts', fields: { compact: { type: 'bool', default: false, label: 'Small cards' }, look: MONEY_LOOK(), made: MONEY_KIND(), color: COLOR() } },
  mnbudgets: { group: 'money', label: 'Money budgets', fields: { max: { type: 'number', min: 1, max: 500, default: 100, label: 'How many' }, look: MONEY_LOOK(), made: MONEY_KIND(), color: COLOR() } },
  mngoals: { group: 'money', label: 'Money savings goals', fields: { max: { type: 'number', min: 1, max: 500, default: 100, label: 'How many' }, look: MONEY_LOOK(), made: MONEY_KIND(), color: COLOR() } },
  mnbills: { group: 'money', label: 'Money bills', fields: { max: { type: 'number', min: 1, max: 500, default: 100, label: 'How many' }, look: MONEY_LOOK(), made: MONEY_KIND(), color: COLOR() } },
  mnreport: { group: 'money', label: 'Money report', fields: { compact: { type: 'bool', default: false, label: 'Small chart' }, look: MONEY_LOOK(), made: MONEY_KIND(), color: COLOR() } },
  mnsupport: { group: 'money', label: 'Money help', fields: { admin: { type: 'bool', default: false, label: 'For the owner' }, look: MONEY_LOOK(), made: MONEY_KIND(), color: COLOR() } },

  /* ---- Social and chat: these work with the fixed social backend (socialBackend.js) ---- */
  socfeed: { group: 'social', label: 'Social feed', fields: { header: { type: 'bool', default: false, label: 'Home header of this community' }, made: { type: 'select', options: [['', 'Anyone'], ...KINDS.social.map((k) => [k.id, k.label])], default: '', label: 'Made for' }, source: { type: 'select', options: [['all', 'Everyone'], ['following', 'People I follow'], ['saved', 'Saved'], ['one', 'The opened post']], default: 'all', label: 'Posts to show' }, look: SOCIAL_LOOK(), color: COLOR() } },
  soccompose: { group: 'social', label: 'Social new post', feature: 'photo', fields: { look: SOCIAL_LOOK(), color: COLOR() } },
  soccomments: { group: 'social', label: 'Social comments', fields: { look: SOCIAL_LOOK(), color: COLOR() } },
  socpeople: { group: 'social', label: 'Social people list', fields: { source: { type: 'select', options: [['search', 'Search everyone'], ['followers', 'My followers'], ['following', 'People I follow'], ['blocked', 'Blocked']], default: 'search', label: 'People to show' }, look: SOCIAL_LOOK(), color: COLOR() } },
  socprofile: { group: 'social', label: 'Social profile', fields: { mine: { type: 'bool', default: true, label: 'My own profile' }, look: SOCIAL_LOOK(), color: COLOR() } },
  socedit: { group: 'social', label: 'Social edit profile', feature: 'photo', fields: { look: SOCIAL_LOOK(), color: COLOR() } },
  socchats: { group: 'social', label: 'Social chat list', fields: { look: SOCIAL_LOOK(), color: COLOR() } },
  socchat: { group: 'social', label: 'Social chat room', feature: 'photo', fields: { look: SOCIAL_LOOK(), color: COLOR() } },
  socalerts: { group: 'social', label: 'Social notifications', fields: { look: SOCIAL_LOOK(), color: COLOR() } },
  socsettings: { group: 'social', label: 'Social settings', fields: { look: SOCIAL_LOOK(), color: COLOR() } },
  socadmin: { group: 'social', label: 'Social moderation', fields: { look: SOCIAL_LOOK(), color: COLOR() } },

  /* ---- Online shop: these work with the fixed shop backend (shopBackend.js) ---- */
  shopslider: {
    group: 'shop', label: 'Shop banner slider',
    fields: {
      look: { type: 'select', options: [['classic', 'Classic'], ['fresh', 'Fresh'], ['bold', 'Bold']], default: 'classic', label: 'Design' },
      kind: { type: 'select', options: ['grocery', 'jewellery', 'fashion', 'electronics', 'food', 'beauty', 'home', 'books', 'pharmacy', 'general'].map((k) => [k, k]), default: 'general', label: 'Sample photos in the editor' },
      premium: { type: 'bool', default: false, label: 'Premium look' },
      header: { type: 'bool', default: false, label: 'Home header made for this kind of shop' },
      color: COLOR(),
    },
  },
  shopcategories: {
    group: 'shop', label: 'Shop categories',
    fields: {
      title: { type: 'text', max: 60, i18n: true, default: 'Shop by category', label: 'Heading' },
      premium: { type: 'bool', default: false, label: 'Premium look' },
      look: { type: 'select', options: [['classic', 'Classic'], ['fresh', 'Fresh'], ['bold', 'Bold']], default: 'classic', label: 'Design' },
      kind: { type: 'select', options: ['grocery', 'jewellery', 'fashion', 'electronics', 'food', 'beauty', 'home', 'books', 'pharmacy', 'general'].map((k) => [k, k]), default: 'general', label: 'Sample photos in the editor' },
      color: COLOR(),
    },
  },
  shopproducts: {
    group: 'shop', label: 'Shop products',
    fields: {
      title: { type: 'text', max: 60, i18n: true, default: 'Products', label: 'Heading' },
      source: { type: 'select', options: [['products', 'All, newest first'], ['products_featured', 'Featured'], ['products_popular', 'Best sellers'], ['wishlist', 'Wishlist'], ['recent', 'Recently viewed'], ['recommended', 'Recommended for this person']], default: 'products', label: 'Which products' },
      search: { type: 'bool', default: false, label: 'Search box' },
      chips: { type: 'bool', default: false, label: 'Category chips' },
      filters: { type: 'bool', default: false, label: 'Price, brand, rating filters and sorting' },
      max: { type: 'number', min: 0, max: 100, default: 0, label: 'Show at most (0 = all)' },
      compact: { type: 'bool', default: false, label: 'Two per row in the Bold look' },
      premium: { type: 'bool', default: false, label: 'Premium look' },
      look: { type: 'select', options: [['classic', 'Classic'], ['fresh', 'Fresh'], ['bold', 'Bold']], default: 'classic', label: 'Design' },
      kind: { type: 'select', options: ['grocery', 'jewellery', 'fashion', 'electronics', 'food', 'beauty', 'home', 'books', 'pharmacy', 'general'].map((k) => [k, k]), default: 'general', label: 'Sample photos in the editor' },
      color: COLOR(),
    },
  },
  shopdetail: {
    group: 'shop', label: 'Shop product page',
    fields: {
      look: { type: 'select', options: [['classic', 'Classic'], ['fresh', 'Fresh'], ['bold', 'Bold']], default: 'classic', label: 'Design' },
      kind: { type: 'select', options: ['grocery', 'jewellery', 'fashion', 'electronics', 'food', 'beauty', 'home', 'books', 'pharmacy', 'general'].map((k) => [k, k]), default: 'general', label: 'Sample photos in the editor' },
      color: COLOR(),
    },
  },
  shopcart: {
    group: 'shop', label: 'Shop cart and checkout',
    fields: {
      look: { type: 'select', options: [['classic', 'Classic'], ['fresh', 'Fresh'], ['bold', 'Bold']], default: 'classic', label: 'Design' },
      kind: { type: 'select', options: ['grocery', 'jewellery', 'fashion', 'electronics', 'food', 'beauty', 'home', 'books', 'pharmacy', 'general'].map((k) => [k, k]), default: 'general', label: 'Sample photos in the editor' },
      color: COLOR(),
    },
  },
  shoporders: {
    group: 'shop', label: 'Shop order list',
    fields: {
      admin: { type: 'bool', default: false, label: 'For the shop owner (all orders)' },
      look: { type: 'select', options: [['classic', 'Classic'], ['fresh', 'Fresh'], ['bold', 'Bold']], default: 'classic', label: 'Design' },
      kind: { type: 'select', options: ['grocery', 'jewellery', 'fashion', 'electronics', 'food', 'beauty', 'home', 'books', 'pharmacy', 'general'].map((k) => [k, k]), default: 'general', label: 'Sample photos in the editor' },
      color: COLOR(),
    },
  },
  shoporder: {
    group: 'shop', label: 'Shop order and invoice',
    fields: {
      admin: { type: 'bool', default: false, label: 'For the shop owner' },
      look: { type: 'select', options: [['classic', 'Classic'], ['fresh', 'Fresh'], ['bold', 'Bold']], default: 'classic', label: 'Design' },
      kind: { type: 'select', options: ['grocery', 'jewellery', 'fashion', 'electronics', 'food', 'beauty', 'home', 'books', 'pharmacy', 'general'].map((k) => [k, k]), default: 'general', label: 'Sample photos in the editor' },
      color: COLOR(),
    },
  },
  shopnotices: {
    group: 'shop', label: 'Shop notifications',
    fields: {
      title: { type: 'text', max: 60, i18n: true, default: '', label: 'Heading' },
      look: { type: 'select', options: [['classic', 'Classic'], ['fresh', 'Fresh'], ['bold', 'Bold']], default: 'classic', label: 'Design' },
      kind: { type: 'select', options: ['grocery', 'jewellery', 'fashion', 'electronics', 'food', 'beauty', 'home', 'books', 'pharmacy', 'general'].map((k) => [k, k]), default: 'general', label: 'Sample photos in the editor' },
      color: COLOR(),
    },
  },
  shopsupport: {
    group: 'shop', label: 'Shop help and support',
    fields: {
      admin: { type: 'bool', default: false, label: 'For the shop owner' },
      look: { type: 'select', options: [['classic', 'Classic'], ['fresh', 'Fresh'], ['bold', 'Bold']], default: 'classic', label: 'Design' },
      kind: { type: 'select', options: ['grocery', 'jewellery', 'fashion', 'electronics', 'food', 'beauty', 'home', 'books', 'pharmacy', 'general'].map((k) => [k, k]), default: 'general', label: 'Sample photos in the editor' },
      color: COLOR(),
    },
  },
  shopreport: {
    group: 'shop', label: 'Shop sales report',
    fields: {
      look: { type: 'select', options: [['classic', 'Classic'], ['fresh', 'Fresh'], ['bold', 'Bold']], default: 'classic', label: 'Design' },
      kind: { type: 'select', options: ['grocery', 'jewellery', 'fashion', 'electronics', 'food', 'beauty', 'home', 'books', 'pharmacy', 'general'].map((k) => [k, k]), default: 'general', label: 'Sample photos in the editor' },
      color: COLOR(),
    },
  },

  shopaccount: {
    group: 'shop', label: 'Shop my account',
    fields: {
      look: { type: 'select', options: [['classic', 'Classic'], ['fresh', 'Fresh'], ['bold', 'Bold']], default: 'classic', label: 'Design' },
      kind: { type: 'select', options: ['grocery', 'jewellery', 'fashion', 'electronics', 'food', 'beauty', 'home', 'books', 'pharmacy', 'general'].map((k) => [k, k]), default: 'general', label: 'Sample photos in the editor' },
      color: COLOR(),
    },
  },
  shopcompare: {
    group: 'shop', label: 'Shop compare products',
    fields: {
      look: { type: 'select', options: [['classic', 'Classic'], ['fresh', 'Fresh'], ['bold', 'Bold']], default: 'classic', label: 'Design' },
      kind: { type: 'select', options: ['grocery', 'jewellery', 'fashion', 'electronics', 'food', 'beauty', 'home', 'books', 'pharmacy', 'general'].map((k) => [k, k]), default: 'general', label: 'Sample photos in the editor' },
      color: COLOR(),
    },
  },
  shopsubscriptions: {
    group: 'shop', label: 'Shop reorder reminders',
    fields: {
      admin: { type: 'bool', default: false, label: 'For the shop owner (everyone)' },
      look: { type: 'select', options: [['classic', 'Classic'], ['fresh', 'Fresh'], ['bold', 'Bold']], default: 'classic', label: 'Design' },
      kind: { type: 'select', options: ['grocery', 'jewellery', 'fashion', 'electronics', 'food', 'beauty', 'home', 'books', 'pharmacy', 'general'].map((k) => [k, k]), default: 'general', label: 'Sample photos in the editor' },
      color: COLOR(),
    },
  },
  shopreviews: {
    group: 'shop', label: 'Shop review moderation',
    fields: {
      look: { type: 'select', options: [['classic', 'Classic'], ['fresh', 'Fresh'], ['bold', 'Bold']], default: 'classic', label: 'Design' },
      kind: { type: 'select', options: ['grocery', 'jewellery', 'fashion', 'electronics', 'food', 'beauty', 'home', 'books', 'pharmacy', 'general'].map((k) => [k, k]), default: 'general', label: 'Sample photos in the editor' },
      color: COLOR(),
    },
  },

  /* ---- Page sections: ready-made blocks for the top of a page, promos and info ---- */
  hero: {
    group: 'sections', label: 'Hero banner',
    fields: {
      title: { type: 'text', max: 80, i18n: true, default: 'Welcome to our app', label: 'Heading' },
      subtitle: { type: 'text', max: 200, i18n: true, default: 'Everything you need, right in your pocket.', label: 'Sub-heading' },
      button: { type: 'text', max: 30, i18n: true, default: 'Get started', label: 'Button text (empty = hide)' },
      src: { type: 'url', default: '', label: 'Background image link' },
      srcUpload: { type: 'upload', default: null, label: 'Or upload a background image' },
      height: { type: 'number', min: 140, max: 600, unit: 'px', default: 220, label: 'Height' },
      align: { type: 'select', options: [['left', 'Left'], ['center', 'Centre']], default: 'left', label: 'Text align' },
      overlay: { type: 'number', min: 0, max: 90, unit: '%', default: 35, label: 'Darken the image' },
      textColor: { type: 'color', default: '#FFFFFF', label: 'Text colour' },
      color: COLOR(),
      action: ACTION_FIELD,
    },
  },
  alertbox: {
    group: 'sections', label: 'Alert / notice',
    fields: {
      kind: { type: 'select', options: [['info', 'Info'], ['success', 'Success'], ['warning', 'Warning'], ['error', 'Error']], default: 'info', label: 'Kind' },
      title: { type: 'text', max: 60, i18n: true, default: 'Good to know', label: 'Title (empty = none)' },
      message: { type: 'text', max: 240, i18n: true, default: 'Your changes are saved automatically.', label: 'Message' },
      dismissible: { type: 'bool', default: true, label: 'Can be closed with ✕' },
    },
  },
  cta: {
    group: 'sections', label: 'Call to action',
    fields: {
      title: { type: 'text', max: 80, i18n: true, default: 'Ready to get started?', label: 'Heading' },
      subtitle: { type: 'text', max: 200, i18n: true, default: 'Join thousands of happy customers today.', label: 'Text' },
      button: { type: 'text', max: 30, i18n: true, default: 'Sign up free', label: 'Main button' },
      action: ACTION_FIELD,
      button2: { type: 'text', max: 30, i18n: true, default: '', label: 'Second button (empty = hide)' },
      action2: { type: 'action', default: null, label: 'When the second button is tapped' },
      color: COLOR(),
      colorTo: { type: 'color', default: null, nullable: true, label: 'Gradient end colour (empty = plain)' },
    },
  },
  featuregrid: {
    group: 'sections', label: 'Feature grid',
    fields: {
      title: { type: 'text', max: 60, i18n: true, default: 'Why choose us', label: 'Title (empty = none)' },
      columns: { type: 'select', options: [['1', '1 column'], ['2', '2 columns']], default: '2', label: 'Columns' },
      items: {
        type: 'objlist', maxItems: 12, label: 'Features', itemLabel: 'Feature',
        fields: {
          icon: { type: 'icon', default: 'star', label: 'Icon' },
          title: { type: 'text', max: 40, i18n: true, default: 'Feature', label: 'Title' },
          text: { type: 'text', max: 120, i18n: true, default: 'A short line about it.', label: 'Text' },
        },
        default: [
          { icon: 'star', title: 'Top quality', text: 'Carefully checked, every time.' },
          { icon: 'truck', title: 'Fast delivery', text: 'At your door in 2 days.' },
          { icon: 'heart', title: 'Loved by users', text: 'Rated 4.8 by our community.' },
          { icon: 'bell', title: 'Live updates', text: 'Always know what is happening.' },
        ],
      },
      color: COLOR(),
    },
  },
  profilecard: {
    group: 'sections', label: 'Profile card',
    fields: {
      name: { type: 'text', max: 60, i18n: true, default: 'Aarav Sharma', label: 'Name' },
      role: { type: 'text', max: 60, i18n: true, default: 'Class Teacher · Mathematics', label: 'Role / subtitle' },
      bio: { type: 'text', max: 240, i18n: true, default: '12 years of teaching experience. Loves making numbers friendly.', label: 'About' },
      src: { type: 'url', default: '', label: 'Photo link' },
      srcUpload: { type: 'upload', default: null, label: 'Or upload a photo' },
      stats: {
        type: 'objlist', maxItems: 4, label: 'Numbers', itemLabel: 'Number',
        fields: {
          value: { type: 'text', max: 12, default: '120', label: 'Number' },
          label: { type: 'text', max: 20, i18n: true, default: 'Students', label: 'Label' },
        },
        default: [{ value: '120', label: 'Students' }, { value: '12', label: 'Years' }, { value: '4.9', label: 'Rating' }],
      },
      button: { type: 'text', max: 30, i18n: true, default: 'Message', label: 'Button text (empty = hide)' },
      color: COLOR(),
      action: ACTION_FIELD,
    },
  },
  checklist: {
    group: 'sections', label: 'Checklist',
    fields: {
      title: { type: 'text', max: 60, i18n: true, default: 'Today\'s tasks', label: 'Title (empty = none)' },
      showProgress: { type: 'bool', default: true, label: 'Show progress bar' },
      items: {
        type: 'objlist', maxItems: 30, label: 'Tasks', itemLabel: 'Task',
        fields: {
          text: { type: 'text', max: 100, i18n: true, default: 'New task', label: 'Task' },
          done: { type: 'bool', default: false, label: 'Already done' },
        },
        default: [{ text: 'Finish homework', done: true }, { text: 'Pack the school bag', done: false }, { text: 'Read for 20 minutes', done: false }],
      },
      color: COLOR(),
    },
  },
  socialbar: {
    group: 'sections', label: 'Social links',
    fields: {
      title: { type: 'text', max: 40, i18n: true, default: 'Follow us', label: 'Title (empty = none)' },
      shape: { type: 'select', options: [['circle', 'Circle'], ['rounded', 'Rounded square']], default: 'circle', label: 'Shape' },
      align: { type: 'select', options: [['start', 'Left'], ['center', 'Centre'], ['end', 'Right']], default: 'center', label: 'Align' },
      items: {
        type: 'objlist', maxItems: 8, label: 'Links', itemLabel: 'Link',
        fields: {
          network: { type: 'select', options: [['instagram', 'Instagram'], ['facebook', 'Facebook'], ['x', 'X (Twitter)'], ['youtube', 'YouTube'], ['linkedin', 'LinkedIn'], ['whatsapp', 'WhatsApp'], ['telegram', 'Telegram'], ['website', 'Website']], default: 'instagram', label: 'Network' },
          url: { type: 'url', default: '', label: 'Link (https://…)' },
        },
        default: [{ network: 'instagram', url: '' }, { network: 'facebook', url: '' }, { network: 'youtube', url: '' }, { network: 'whatsapp', url: '' }],
      },
    },
  },
  schedule: {
    group: 'sections', label: 'Timetable / schedule',
    fields: {
      title: { type: 'text', max: 60, i18n: true, default: 'This week', label: 'Title (empty = none)' },
      items: {
        type: 'objlist', maxItems: 40, label: 'Entries', itemLabel: 'Entry',
        fields: {
          day: { type: 'text', max: 20, i18n: true, default: 'Monday', label: 'Day / date (same text groups entries)' },
          time: { type: 'text', max: 20, default: '9:00 AM', label: 'Time' },
          title: { type: 'text', max: 60, i18n: true, default: 'Mathematics', label: 'What' },
          place: { type: 'text', max: 40, i18n: true, default: 'Room 12', label: 'Where (optional)' },
        },
        default: [
          { day: 'Monday', time: '9:00 AM', title: 'Mathematics', place: 'Room 12' },
          { day: 'Monday', time: '10:30 AM', title: 'Science lab', place: 'Lab 2' },
          { day: 'Tuesday', time: '9:00 AM', title: 'English', place: 'Room 7' },
          { day: 'Tuesday', time: '11:00 AM', title: 'Sports', place: 'Ground' },
        ],
      },
      color: COLOR(),
    },
  },
  datacards: {
    group: 'external', label: 'Data cards (any API)',
    fields: {
      title: { type: 'text', max: 60, i18n: true, default: 'Products', label: 'Heading (empty = none)' },
      url: { type: 'url', default: 'https://dummyjson.com/products', label: 'JSON API link (https://…)' },
      itemsPath: { type: 'text', max: 60, default: 'products', label: 'Where the list is (empty = the answer itself is the list)', hint: 'Example: data.items' },
      limit: { type: 'number', min: 1, max: 50, default: 10, label: 'Max cards' },
      layout: { type: 'select', options: [['grid2', 'Grid · 2 columns'], ['grid3', 'Grid · 3 columns'], ['list', 'List'], ['shelf', 'Sideways shelf']], default: 'grid2', label: 'Layout' },
      searchBox: { type: 'bool', default: false, label: 'Show a search box' },
      imageTpl: { type: 'text', max: 200, default: '{thumbnail}', label: 'Picture', hint: 'Write a field name in { }, e.g. {thumbnail} or {images.0}. Empty = no picture.' },
      imageHeight: { type: 'number', min: 60, max: 280, unit: 'px', default: 130, label: 'Picture height' },
      badgeTpl: { type: 'text', max: 120, default: '{discountPercentage|round}% OFF', label: 'Corner badge', hint: 'You can mix text and fields: {discountPercentage|round}% OFF. Hidden when the field is empty.' },
      titleTpl: { type: 'text', max: 160, default: '{title}', label: 'Title' },
      subtitleTpl: { type: 'text', max: 160, default: '{brand} · {category}', label: 'Small text' },
      metaTpl: { type: 'text', max: 160, default: '{stock} in stock', label: 'Extra line' },
      valueTpl: { type: 'text', max: 80, default: '${price}', label: 'Main value (price, amount…)' },
      oldValueTpl: { type: 'text', max: 80, default: '', label: 'Old value (shown crossed out)' },
      ratingTpl: { type: 'text', max: 60, default: '{rating|fix1}', label: 'Rating (shown with ★)' },
      linkTpl: { type: 'text', max: 200, default: '', label: 'Link to open when a card is tapped', hint: 'A field with a web link, e.g. {url}. Empty = use the action below.' },
      button: { type: 'text', max: 30, i18n: true, default: '', label: 'Button text on each card (empty = no button)' },
      action: ACTION_FIELD,
      emptyText: { type: 'text', max: 80, i18n: true, default: 'Nothing to show', label: 'Text when there is no data' },
      sample: { type: 'textarea', max: 6000, default: "[{\"title\":\"Essence Mascara Lash Princess\",\"category\":\"beauty\",\"price\":9.99,\"discountPercentage\":7.17,\"rating\":4.94,\"stock\":5,\"brand\":\"Essence\",\"thumbnail\":\"https://cdn.dummyjson.com/product-images/beauty/essence-mascara-lash-princess/thumbnail.webp\"},{\"title\":\"Eyeshadow Palette with Mirror\",\"category\":\"beauty\",\"price\":19.99,\"discountPercentage\":5.5,\"rating\":3.28,\"stock\":44,\"brand\":\"Glamour Beauty\",\"thumbnail\":\"https://cdn.dummyjson.com/product-images/beauty/eyeshadow-palette-with-mirror/thumbnail.webp\"},{\"title\":\"Powder Canister\",\"category\":\"beauty\",\"price\":14.99,\"discountPercentage\":18.14,\"rating\":3.82,\"stock\":59,\"brand\":\"Velvet Touch\",\"thumbnail\":\"https://cdn.dummyjson.com/product-images/beauty/powder-canister/thumbnail.webp\"}]", label: 'Sample data (JSON list) for preview and when offline', hint: 'Paste a few items of your real API answer.' },
      color: COLOR(),
    },
  },
  ticker: {
    group: 'sections', label: 'Scrolling ticker',
    fields: {
      text: { type: 'text', max: 200, i18n: true, default: 'Free delivery on orders above ₹499  •  New arrivals every Friday', label: 'Text' },
      speed: { type: 'number', min: 10, max: 120, unit: 'px/s', default: 40, label: 'Speed' },
      color: COLOR(),
      textColor: { type: 'color', default: '#FFFFFF', label: 'Text colour' },
    },
  },

  /* ---- Pro UI: polished, ready-made blocks. Each one has a built-in loading placeholder ---- */
  kpicard: {
    group: 'pro', label: 'KPI / stat card',
    fields: {
      label: { type: 'text', max: 40, i18n: true, default: 'Total revenue', label: 'Label' },
      value: { type: 'text', max: 24, default: '₹1,24,500', label: 'Big number' },
      delta: { type: 'text', max: 14, default: '+12.5%', label: 'Change (empty = hide)' },
      trend: { type: 'select', options: [['up', 'Good · up'], ['down', 'Bad · down'], ['flat', 'Neutral']], default: 'up', label: 'Change looks' },
      note: { type: 'text', max: 40, i18n: true, default: 'vs last month', label: 'Small text next to the change' },
      icon: { type: 'icon', default: 'chart', label: 'Icon (empty = none)' },
      spark: { type: 'text', max: 120, default: '12,18,14,22,19,27,31', label: 'Mini chart numbers (separated by commas, empty = hide)' },
      color: COLOR(),
      ...LOADING,
    },
  },
  balancecard: {
    group: 'pro', label: 'Balance / wallet card',
    fields: {
      title: { type: 'text', max: 30, i18n: true, default: 'Total balance', label: 'Title' },
      amount: { type: 'text', max: 24, default: '₹48,250.00', label: 'Amount' },
      subtitle: { type: 'text', max: 40, default: '•••• 4821', label: 'Small text (account, card…)' },
      badge: { type: 'text', max: 20, i18n: true, default: 'Savings', label: 'Tag (empty = hide)' },
      hideToggle: { type: 'bool', default: true, label: 'Eye button to hide the amount' },
      button: { type: 'text', max: 20, i18n: true, default: 'Add money', label: 'First button (empty = hide)' },
      action: ACTION_FIELD,
      button2: { type: 'text', max: 20, i18n: true, default: 'Send', label: 'Second button (empty = hide)' },
      action2: { type: 'action', default: null, label: 'When the second button is tapped' },
      color: COLOR(),
      colorTo: { type: 'color', default: null, nullable: true, label: 'Gradient end colour (empty = automatic)' },
      ...LOADING,
    },
  },
  iconmenu: {
    group: 'pro', label: 'Quick actions grid',
    fields: {
      title: { type: 'text', max: 40, i18n: true, default: 'Quick actions', label: 'Title (empty = none)' },
      columns: { type: 'select', options: [['3', '3 columns'], ['4', '4 columns'], ['5', '5 columns']], default: '4', label: 'Columns' },
      look: { type: 'select', options: [['soft', 'Soft tint'], ['solid', 'Solid colour'], ['outline', 'Outline']], default: 'soft', label: 'Icon look' },
      items: {
        type: 'objlist', maxItems: 20, label: 'Actions', itemLabel: 'Action',
        fields: {
          icon: { type: 'icon', default: 'star', label: 'Icon' },
          label: { type: 'text', max: 20, i18n: true, default: 'Action', label: 'Label' },
          badge: { type: 'text', max: 6, default: '', label: 'Badge (empty = none)' },
          color: { type: 'color', default: null, nullable: true, label: 'Colour (empty = main colour)' },
          action: ACTION_FIELD,
        },
        default: [
          { icon: 'send', label: 'Send', badge: '', color: null, action: null },
          { icon: 'wallet', label: 'Add money', badge: '', color: null, action: null },
          { icon: 'receipt', label: 'Bills', badge: '2', color: null, action: null },
          { icon: 'gift', label: 'Offers', badge: 'New', color: null, action: null },
          { icon: 'ticket', label: 'Tickets', badge: '', color: null, action: null },
          { icon: 'credit-card', label: 'Cards', badge: '', color: null, action: null },
          { icon: 'piggy-bank', label: 'Save', badge: '', color: null, action: null },
          { icon: 'sparkles', label: 'More', badge: '', color: null, action: null },
        ],
      },
      color: COLOR(),
      ...LOADING,
    },
  },
  tilelist: {
    group: 'pro', label: 'Tile list (transactions, settings)',
    fields: {
      title: { type: 'text', max: 40, i18n: true, default: 'Recent activity', label: 'Title (empty = none)' },
      avatar: { type: 'select', options: [['icon', 'Icon'], ['initial', 'First letter']], default: 'icon', label: 'Left badge shows' },
      showChevron: { type: 'bool', default: false, label: 'Arrow on the right' },
      dividers: { type: 'bool', default: true, label: 'Lines between rows' },
      items: {
        type: 'objlist', maxItems: 40, label: 'Rows', itemLabel: 'Row',
        fields: {
          icon: { type: 'icon', default: 'wallet', label: 'Icon' },
          title: { type: 'text', max: 50, i18n: true, default: 'Payment received', label: 'Title' },
          subtitle: { type: 'text', max: 60, i18n: true, default: 'Today, 10:24 AM', label: 'Small text' },
          value: { type: 'text', max: 20, default: '+₹1,200', label: 'Value on the right (empty = none)' },
          tone: { type: 'select', options: [['none', 'Plain'], ['positive', 'Green'], ['negative', 'Red']], default: 'positive', label: 'Value colour' },
          unread: { type: 'bool', default: false, label: 'Unread dot' },
          action: ACTION_FIELD,
        },
        default: [
          { icon: 'wallet', title: 'Payment received', subtitle: 'Today, 10:24 AM', value: '+₹1,200', tone: 'positive', unread: true, action: null },
          { icon: 'shopping-bag', title: 'Grocery order', subtitle: 'Yesterday', value: '-₹640', tone: 'negative', unread: false, action: null },
          { icon: 'zap', title: 'Electricity bill', subtitle: '12 Dec', value: '-₹1,850', tone: 'negative', unread: false, action: null },
          { icon: 'gift', title: 'Cashback', subtitle: '10 Dec', value: '+₹50', tone: 'positive', unread: false, action: null },
        ],
      },
      color: COLOR(),
      ...LOADING,
    },
  },
  mediacard: {
    group: 'pro', label: 'Media card',
    fields: {
      layout: { type: 'select', options: [['vertical', 'Picture on top'], ['horizontal', 'Picture on the left'], ['overlay', 'Text over the picture']], default: 'vertical', label: 'Layout' },
      title: { type: 'text', max: 80, i18n: true, default: 'Sunrise trek to the hills', label: 'Title' },
      subtitle: { type: 'text', max: 120, i18n: true, default: 'Two days, guide and meals included.', label: 'Text (empty = none)' },
      meta: { type: 'text', max: 60, i18n: true, default: '4.8 ★ · 2 days', label: 'Small line (empty = none)' },
      tag: { type: 'text', max: 20, i18n: true, default: 'Popular', label: 'Corner tag (empty = none)' },
      price: { type: 'text', max: 20, default: '₹2,499', label: 'Price (empty = none)' },
      src: { type: 'url', default: '', label: 'Picture link' },
      srcUpload: { type: 'upload', default: null, label: 'Or upload a picture' },
      imageHeight: { type: 'number', min: 80, max: 320, unit: 'px', default: 150, label: 'Picture height' },
      button: { type: 'text', max: 24, i18n: true, default: 'Book now', label: 'Button text (empty = hide)' },
      action: ACTION_FIELD,
      color: COLOR(),
      ...LOADING,
    },
  },
  greetingheader: {
    group: 'pro', label: 'Greeting header',
    fields: {
      greeting: { type: 'text', max: 40, i18n: true, default: 'Good morning', label: 'Greeting' },
      name: { type: 'text', max: 40, default: 'Aarav', label: 'Name' },
      subtitle: { type: 'text', max: 80, i18n: true, default: 'What would you like to do today?', label: 'Small text (empty = none)' },
      src: { type: 'url', default: '', label: 'Photo link' },
      srcUpload: { type: 'upload', default: null, label: 'Or upload a photo' },
      action: { type: 'action', default: null, label: 'When the photo is tapped' },
      showBell: { type: 'bool', default: true, label: 'Bell button' },
      bellCount: { type: 'text', max: 4, default: '3', label: 'Bell badge (empty = none)' },
      bellAction: { type: 'action', default: null, label: 'When the bell is tapped' },
      showSearch: { type: 'bool', default: true, label: 'Search box under the greeting' },
      searchPlaceholder: { type: 'text', max: 40, i18n: true, default: 'Search anything…', label: 'Search box text' },
      color: COLOR(),
      ...LOADING,
    },
  },
  onboarding: {
    group: 'pro', label: 'Onboarding slides',
    fields: {
      height: { type: 'number', min: 260, max: 700, unit: 'px', default: 380, label: 'Height' },
      slides: {
        type: 'objlist', maxItems: 6, label: 'Slides', itemLabel: 'Slide',
        fields: {
          icon: { type: 'icon', default: 'sparkles', label: 'Icon' },
          title: { type: 'text', max: 60, i18n: true, default: 'Welcome', label: 'Title' },
          text: { type: 'text', max: 160, i18n: true, default: 'A short line about this step.', label: 'Text' },
        },
        default: [
          { icon: 'sparkles', title: 'Welcome to the app', text: 'Everything you need, in one simple place.' },
          { icon: 'zap', title: 'Fast and easy', text: 'Do in seconds what used to take minutes.' },
          { icon: 'shield-check', title: 'Safe and private', text: 'Your data stays yours, always.' },
        ],
      },
      showSkip: { type: 'bool', default: true, label: 'Skip button' },
      skipText: { type: 'text', max: 16, i18n: true, default: 'Skip', label: 'Skip text' },
      nextText: { type: 'text', max: 16, i18n: true, default: 'Next', label: 'Next text' },
      doneText: { type: 'text', max: 24, i18n: true, default: 'Get started', label: 'Last slide button' },
      action: { type: 'action', default: null, label: 'When it is finished or skipped' },
      color: COLOR(),
    },
  },
  stickycta: {
    group: 'pro', label: 'Bottom action bar',
    fields: {
      label: { type: 'text', max: 24, i18n: true, default: 'Total', label: 'Small text (empty = none)' },
      value: { type: 'text', max: 20, default: '₹1,299', label: 'Price / value (empty = none)' },
      note: { type: 'text', max: 40, i18n: true, default: 'Inclusive of taxes', label: 'Tiny note (empty = none)' },
      button: { type: 'text', max: 24, i18n: true, default: 'Checkout', label: 'Button text' },
      action: ACTION_FIELD,
      raised: { type: 'bool', default: true, label: 'Shadow on top' },
      color: COLOR(),
      ...LOADING,
    },
  },
  avatargroup: {
    group: 'pro', label: 'Avatar group',
    fields: {
      size: { type: 'select', options: [['sm', 'Small'], ['md', 'Medium'], ['lg', 'Large']], default: 'md', label: 'Size' },
      max: { type: 'number', min: 2, max: 8, default: 4, label: 'Show up to' },
      more: { type: 'number', min: 0, max: 9999, default: 0, label: 'Extra people not listed (adds to the +N)' },
      label: { type: 'text', max: 60, i18n: true, default: '120 people joined', label: 'Text next to the avatars (empty = none)' },
      items: {
        type: 'objlist', maxItems: 12, label: 'People', itemLabel: 'Person',
        fields: {
          name: { type: 'text', max: 40, default: 'Aarav Sharma', label: 'Name' },
          src: { type: 'url', default: '', label: 'Photo link (empty = first letters)' },
        },
        default: [{ name: 'Aarav Sharma', src: '' }, { name: 'Diya Patel', src: '' }, { name: 'Kabir Singh', src: '' }, { name: 'Meera Nair', src: '' }, { name: 'Rohan Das', src: '' }],
      },
      color: COLOR(),
      ...LOADING,
    },
  },
  loader: {
    group: 'pro', label: 'Loader (spinner, dots, bar)',
    fields: {
      variant: { type: 'select', options: [['spinner', 'Spinner'], ['ring', 'Ring'], ['dots', 'Bouncing dots'], ['bar', 'Moving bar'], ['pulse', 'Pulse']], default: 'spinner', label: 'Look' },
      message: { type: 'text', max: 60, i18n: true, default: 'Loading…', label: 'Message (empty = none)' },
      size: { type: 'number', min: 16, max: 120, unit: 'px', default: 44, label: 'Size' },
      height: { type: 'number', min: 0, max: 700, unit: 'px', default: 160, label: 'Area height (0 = just the loader)' },
      color: COLOR(),
    },
  },
  plancard: {
    group: 'pro', label: 'Pricing plan card',
    fields: {
      name: { type: 'text', max: 30, i18n: true, default: 'Pro', label: 'Plan name' },
      price: { type: 'text', max: 16, default: '₹499', label: 'Price' },
      period: { type: 'text', max: 16, i18n: true, default: '/ month', label: 'Period (empty = none)' },
      badge: { type: 'text', max: 20, i18n: true, default: 'Most popular', label: 'Tag (empty = none)' },
      description: { type: 'text', max: 100, i18n: true, default: 'Everything you need to grow.', label: 'Short text (empty = none)' },
      features: {
        type: 'objlist', maxItems: 12, label: 'Features', itemLabel: 'Feature',
        fields: {
          text: { type: 'text', max: 60, i18n: true, default: 'A feature', label: 'Feature' },
          included: { type: 'bool', default: true, label: 'Included' },
        },
        default: [{ text: 'Unlimited projects', included: true }, { text: 'Priority support', included: true }, { text: 'Custom branding', included: true }, { text: 'API access', included: false }],
      },
      button: { type: 'text', max: 24, i18n: true, default: 'Choose plan', label: 'Button text' },
      action: ACTION_FIELD,
      highlight: { type: 'bool', default: true, label: 'Highlighted (coloured border)' },
      color: COLOR(),
      ...LOADING,
    },
  },
  ratingsummary: {
    group: 'pro', label: 'Rating summary',
    fields: {
      average: { type: 'text', max: 6, default: '4.6', label: 'Average' },
      total: { type: 'text', max: 30, i18n: true, default: '1,248 ratings', label: 'Count text' },
      distribution: { type: 'text', max: 40, default: '70,18,7,3,2', label: 'Share of 5, 4, 3, 2 and 1 star (percent, separated by commas)' },
      color: COLOR(),
      ...LOADING,
    },
  },
  progresscard: {
    group: 'pro', label: 'Progress / goal card',
    fields: {
      title: { type: 'text', max: 40, i18n: true, default: 'Daily goal', label: 'Title' },
      subtitle: { type: 'text', max: 80, i18n: true, default: '7,200 of 10,000 steps', label: 'Small text (empty = none)' },
      value: { type: 'number', min: 0, max: 100, unit: '%', default: 72, label: 'Progress' },
      shape: { type: 'select', options: [['ring', 'Ring'], ['bar', 'Bar']], default: 'ring', label: 'Shape' },
      centerText: { type: 'text', max: 10, default: '', label: 'Text inside (empty = the percent)' },
      icon: { type: 'icon', default: 'run', label: 'Icon (empty = none)' },
      button: { type: 'text', max: 24, i18n: true, default: '', label: 'Button text (empty = hide)' },
      action: ACTION_FIELD,
      color: COLOR(),
      ...LOADING,
    },
  },

  /* ---------- Modern UI & Interaction ---------- */
  bottomnavitem: {
    group: 'nav', label: 'Bottom navigation item',
    fields: {
      label: { type: 'text', max: 24, i18n: true, default: 'Home', label: 'Tab label' },
      icon: { type: 'icon', default: 'home', label: 'Icon', required: true },
      active: { type: 'bool', default: true, label: 'Selected / active by default' },
      badge: { type: 'text', max: 8, default: '3', label: 'Badge (dot, 1–99 or empty)' },
      indicator: { type: 'select', options: [['pill', 'Active pill'], ['underline', 'Top bar'], ['dot', 'Bottom dot']], default: 'pill', label: 'Indicator style' },
      showLabel: { type: 'bool', default: true, label: 'Show text label' },
      color: COLOR(),
      action: ACTION_FIELD,
    },
  },
  navdrawer: {
    group: 'nav', label: 'Drawer / navigation menu',
    fields: {
      mode: { type: 'select', options: [['inline', 'Inline panel'], ['drawer', 'Button opens drawer']], default: 'inline', label: 'Display mode' },
      button: { type: 'text', max: 30, i18n: true, default: 'Open menu', label: 'Trigger button text', show: (p) => p.mode === 'drawer' },
      title: { type: 'text', max: 50, i18n: true, default: 'Oryqen Workspace', label: 'Drawer title' },
      subtitle: { type: 'text', max: 60, i18n: true, default: 'Pro Studio · Synced', label: 'Subtitle' },
      headerIcon: { type: 'icon', default: 'dashboard', label: 'Header icon' },
      items: {
        type: 'objlist', maxItems: 10, label: 'Menu items', itemLabel: 'Item',
        fields: {
          label: { type: 'text', max: 40, i18n: true, default: 'Menu item', label: 'Label' },
          icon: { type: 'icon', default: 'star', label: 'Icon' },
          badge: { type: 'text', max: 12, default: '', label: 'Badge text' },
          active: { type: 'bool', default: false, label: 'Active' },
          action: ACTION_FIELD,
        },
        default: [
          { label: 'Overview', icon: 'home', badge: '', active: true, action: null },
          { label: 'Projects', icon: 'folder', badge: '10', active: false, action: null },
          { label: 'Inbox', icon: 'mail', badge: '4', active: false, action: null },
          { label: 'Analytics', icon: 'chart', badge: '', active: false, action: null },
          { label: 'Settings', icon: 'settings', badge: '', active: false, action: null },
        ],
      },
      footerText: { type: 'text', max: 60, i18n: true, default: 'v2.4 · Connected', label: 'Footer text' },
      dark: { type: 'bool', default: false, label: 'Dark drawer surface' },
      color: COLOR(),
    },
  },
  headeractions: {
    group: 'nav', label: 'App header actions',
    fields: {
      title: { type: 'text', max: 50, i18n: true, default: 'Discover', label: 'Header title' },
      subtitle: { type: 'text', max: 60, i18n: true, default: 'Updated just now', label: 'Subtitle (empty = hide)' },
      showBack: { type: 'bool', default: true, label: 'Show back button' },
      backAction: { type: 'action', default: null, label: 'Back button action', show: (p) => p.showBack },
      showSearch: { type: 'bool', default: true, label: 'Show search button' },
      searchAction: { type: 'action', default: null, label: 'Search button action', show: (p) => p.showSearch },
      actions: {
        type: 'objlist', maxItems: 4, label: 'Right action icons', itemLabel: 'Action',
        fields: {
          label: { type: 'text', max: 24, i18n: true, default: 'Alerts', label: 'Tooltip / label' },
          icon: { type: 'icon', default: 'bell', label: 'Icon', required: true },
          badge: { type: 'text', max: 6, default: '', label: 'Badge (e.g. 3)' },
          action: ACTION_FIELD,
        },
        default: [
          { label: 'Notifications', icon: 'bell', badge: '3', action: null },
          { label: 'Cart', icon: 'cart', badge: '2', action: null },
        ],
      },
      showAvatar: { type: 'bool', default: true, label: 'Show profile avatar' },
      avatarInitials: { type: 'text', max: 4, default: 'AK', label: 'Avatar initials', show: (p) => p.showAvatar },
      style: { type: 'select', options: [['light', 'Light card'], ['tinted', 'Theme tinted'], ['dark', 'Dark bar']], default: 'light', label: 'Bar style' },
      color: COLOR(),
    },
  },
  segmented: {
    group: 'form', label: 'Segmented control',
    fields: {
      label: { type: 'text', max: 60, i18n: true, default: 'Billing cycle', label: 'Label (empty = hide)' },
      options: { type: 'textlist', maxItems: 6, max: 24, i18n: true, default: ['Daily', 'Weekly', 'Monthly'], label: 'Segments' },
      selected: { type: 'number', min: 0, max: 5, default: 1, label: 'Default active index (0+)' },
      fullWidth: { type: 'bool', default: true, label: 'Stretch full width' },
      size: { type: 'select', options: [['sm', 'Compact'], ['md', 'Standard']], default: 'md', label: 'Height' },
      color: COLOR(),
    },
  },
  togglegroup: {
    group: 'form', label: 'Toggle button group',
    fields: {
      label: { type: 'text', max: 60, i18n: true, default: 'Select preferences', label: 'Label (empty = hide)' },
      multiple: { type: 'bool', default: true, label: 'Allow selecting multiple' },
      variant: { type: 'select', options: [['outline', 'Outlined'], ['soft', 'Soft tint'], ['solid', 'Filled']], default: 'outline', label: 'Button style' },
      items: {
        type: 'objlist', maxItems: 8, label: 'Buttons', itemLabel: 'Button',
        fields: {
          label: { type: 'text', max: 24, i18n: true, default: 'Option', label: 'Text' },
          icon: { type: 'icon', default: 'star', label: 'Icon' },
          active: { type: 'bool', default: false, label: 'Selected at start' },
        },
        default: [
          { label: 'Fast Delivery', icon: 'truck', active: true },
          { label: 'Gift Wrap', icon: 'star', active: false },
          { label: 'Eco Pack', icon: 'heart', active: true },
        ],
      },
      color: COLOR(),
    },
  },
  tooltip: {
    group: 'nav', label: 'Tooltip',
    fields: {
      triggerText: { type: 'text', max: 40, i18n: true, default: 'How sync works', label: 'Trigger label' },
      icon: { type: 'icon', default: 'info', label: 'Icon' },
      message: { type: 'textarea', max: 240, i18n: true, default: 'Edits sync automatically to your connected Android phone over LAN.', label: 'Tooltip text' },
      placement: { type: 'select', options: [['top', 'Above'], ['bottom', 'Below'], ['left', 'Left'], ['right', 'Right']], default: 'top', label: 'Placement' },
      variant: { type: 'select', options: [['dark', 'Dark bubble'], ['light', 'Light card'], ['accent', 'Theme accent']], default: 'dark', label: 'Bubble style' },
      defaultOpen: { type: 'bool', default: true, label: 'Shown by default' },
      align: { ...ALIGN, default: 'center' },
      color: COLOR(),
    },
  },
  popover: {
    group: 'nav', label: 'Popover',
    fields: {
      button: { type: 'text', max: 32, i18n: true, default: 'Quick actions', label: 'Trigger text' },
      icon: { type: 'icon', default: 'settings', label: 'Trigger icon' },
      title: { type: 'text', max: 50, i18n: true, default: 'Project options', label: 'Popover title' },
      body: { type: 'textarea', max: 240, i18n: true, default: 'Manage preview settings or export a new build.', label: 'Body text' },
      items: {
        type: 'objlist', maxItems: 6, label: 'Action links', itemLabel: 'Action',
        fields: {
          label: { type: 'text', max: 32, i18n: true, default: 'Open', label: 'Label' },
          icon: { type: 'icon', default: 'star', label: 'Icon' },
          action: ACTION_FIELD,
        },
        default: [
          { label: 'Share project', icon: 'globe', action: null },
          { label: 'Duplicate screen', icon: 'folder', action: null },
          { label: 'Help & docs', icon: 'help', action: null },
        ],
      },
      placement: { type: 'select', options: [['bottom', 'Below trigger'], ['top', 'Above trigger']], default: 'bottom', label: 'Placement' },
      defaultOpen: { type: 'bool', default: false, label: 'Open at start' },
      align: { ...ALIGN, default: 'start' },
      color: COLOR(),
    },
  },
  alertdialog: {
    group: 'nav', label: 'Dialog / alert dialog',
    fields: {
      button: { type: 'text', max: 32, i18n: true, default: 'Confirm action', label: 'Trigger button' },
      variant: { type: 'select', options: [['filled', 'Filled'], ['outlined', 'Outlined'], ['danger', 'Destructive red']], default: 'outlined', label: 'Trigger style' },
      kind: { type: 'select', options: [['confirm', 'Confirm'], ['info', 'Information'], ['warning', 'Warning'], ['destructive', 'Destructive']], default: 'destructive', label: 'Dialog type' },
      title: { type: 'text', max: 60, i18n: true, default: 'Delete this item?', label: 'Dialog title' },
      message: { type: 'textarea', max: 400, i18n: true, default: 'This action cannot be undone. Saved records and media will be permanently deleted.', label: 'Message' },
      confirmText: { type: 'text', max: 24, i18n: true, default: 'Delete', label: 'Confirm button' },
      cancelText: { type: 'text', max: 24, i18n: true, default: 'Cancel', label: 'Cancel button' },
      confirmAction: ACTION_FIELD,
      previewOpen: { type: 'bool', default: false, label: 'Show dialog open in preview' },
      color: COLOR(),
    },
  },
  navsheet: {
    group: 'nav', label: 'Bottom navigation sheet',
    fields: {
      title: { type: 'text', max: 50, i18n: true, default: 'Quick Navigation', label: 'Sheet title' },
      subtitle: { type: 'text', max: 70, i18n: true, default: 'Tap handle to expand shortcuts', label: 'Subtitle' },
      badge: { type: 'text', max: 16, default: '4 tools', label: 'Badge text' },
      expanded: { type: 'bool', default: true, label: 'Expanded at start' },
      items: {
        type: 'objlist', maxItems: 8, label: 'Shortcut tiles', itemLabel: 'Tile',
        fields: {
          label: { type: 'text', max: 24, i18n: true, default: 'Action', label: 'Label' },
          icon: { type: 'icon', default: 'star', label: 'Icon', required: true },
          badge: { type: 'text', max: 10, default: '', label: 'Badge' },
          action: ACTION_FIELD,
        },
        default: [
          { label: 'Orders', icon: 'cart', badge: '2', action: null },
          { label: 'Saved', icon: 'heart', badge: '', action: null },
          { label: 'Wallet', icon: 'wallet', badge: '₹450', action: null },
          { label: 'Support', icon: 'chat', badge: '', action: null },
        ],
      },
      ctaText: { type: 'text', max: 32, i18n: true, default: 'New Order', label: 'Primary CTA (empty = hide)' },
      ctaAction: ACTION_FIELD,
      color: COLOR(),
    },
  },
  floatinginput: {
    group: 'form', label: 'Floating label input',
    fields: {
      label: { type: 'text', max: 60, i18n: true, default: 'Full name', label: 'Floating label' },
      field: { type: 'column', default: '', label: 'Save to field (DB)', hint: 'Optional column name for Save / Login actions' },
      placeholder: { type: 'text', max: 80, i18n: true, default: 'Enter your full name', label: 'Hint inside box' },
      helper: { type: 'text', max: 100, i18n: true, default: 'Matches your government ID', label: 'Helper text' },
      keyboard: { type: 'select', options: [['text', 'Text'], ['email', 'Email'], ['phone', 'Phone'], ['number', 'Number'], ['password', 'Password']], default: 'text', label: 'Input type' },
      variant: { type: 'select', options: [['outlined', 'Outlined border'], ['filled', 'Soft filled']], default: 'outlined', label: 'Style' },
      icon: { type: 'icon', default: 'person', label: 'Leading icon' },
      clearable: { type: 'bool', default: true, label: 'Show clear (×) button' },
      required: { type: 'bool', default: false, label: 'Required' },
      color: COLOR(),
    },
  },
  otpverify: {
    group: 'forms2', label: 'OTP verification screen',
    fields: {
      title: { type: 'text', max: 60, i18n: true, default: 'Verify your number', label: 'Heading' },
      subtitle: { type: 'text', max: 140, i18n: true, default: 'Enter the 6-digit code sent to +91 •••••• 4210', label: 'Subtitle' },
      icon: { type: 'icon', default: 'lock', label: 'Header icon' },
      length: { type: 'number', min: 4, max: 8, default: 6, label: 'Number of digits' },
      masked: { type: 'bool', default: false, label: 'Hide digits (••••)' },
      seconds: { type: 'number', min: 10, max: 300, unit: 's', default: 30, label: 'Resend countdown' },
      changeText: { type: 'text', max: 32, i18n: true, default: 'Change phone number', label: 'Secondary link text' },
      changeAction: ACTION_FIELD,
      buttonText: { type: 'text', max: 32, i18n: true, default: 'Verify & Continue', label: 'Verify button text' },
      verifyAction: ACTION_FIELD,
      color: COLOR(),
    },
  },
  searchbar: {
    group: 'form', label: 'Search bar',
    fields: {
      placeholder: { type: 'text', max: 80, i18n: true, default: 'Search products, screens, items…', label: 'Placeholder' },
      variant: { type: 'select', options: [['pill', 'Pill'], ['rounded', 'Rounded box'], ['underlined', 'Underlined']], default: 'pill', label: 'Shape' },
      showClear: { type: 'bool', default: true, label: 'Show clear button' },
      showFilter: { type: 'bool', default: true, label: 'Show filter icon button' },
      filterAction: { type: 'action', default: null, label: 'Filter button action', show: (p) => p.showFilter },
      showMic: { type: 'bool', default: false, label: 'Show voice / mic icon' },
      suggestions: { type: 'textlist', maxItems: 6, max: 24, i18n: true, default: ['Trending', 'Sneakers', 'Deals'], label: 'Quick search tags' },
      color: COLOR(),
    },
  },
  filterchips: {
    group: 'layout', label: 'Filter chips',
    fields: {
      label: { type: 'text', max: 60, i18n: true, default: 'Filter results', label: 'Heading (empty = hide)' },
      multiSelect: { type: 'bool', default: true, label: 'Allow multiple filters' },
      showAll: { type: 'bool', default: true, label: 'Include "All / Reset" chip' },
      allLabel: { type: 'text', max: 20, i18n: true, default: 'All', label: 'Reset chip text', show: (p) => p.showAll },
      showCheck: { type: 'bool', default: true, label: 'Show checkmark on active' },
      scroll: { type: 'bool', default: true, label: 'Horizontal scroll row' },
      items: {
        type: 'objlist', maxItems: 16, label: 'Filter options', itemLabel: 'Filter',
        fields: {
          label: { type: 'text', max: 30, i18n: true, default: 'Filter', label: 'Label' },
          count: { type: 'text', max: 10, default: '', label: 'Count (e.g. 12)' },
          active: { type: 'bool', default: false, label: 'Active at start' },
        },
        default: [
          { label: 'In Stock', count: '24', active: true },
          { label: 'Top Rated', count: '18', active: false },
          { label: 'Free Shipping', count: '12', active: false },
          { label: 'Under ₹999', count: '9', active: false },
        ],
      },
      color: COLOR(),
    },
  },
  emptyillustration: {
    group: 'basic', label: 'Empty state illustration',
    fields: {
      scene: { type: 'select', options: [['search', 'No search results'], ['cart', 'Empty shopping bag'], ['inbox', 'Empty inbox'], ['offline', 'No connection'], ['folder', 'Empty folder'], ['rocket', 'Ready to launch']], default: 'search', label: 'Illustration artwork' },
      badge: { type: 'text', max: 24, i18n: true, default: 'EMPTY VIEW', label: 'Pill badge (empty = hide)' },
      title: { type: 'text', max: 60, i18n: true, default: 'No matching results', label: 'Heading' },
      subtitle: { type: 'text', max: 180, i18n: true, default: 'Try clearing active filters or searching with different keywords.', label: 'Description' },
      button: { type: 'text', max: 30, i18n: true, default: 'Reset Filters', label: 'Primary button (empty = hide)' },
      action: ACTION_FIELD,
      secondaryButton: { type: 'text', max: 30, i18n: true, default: 'Browse All', label: 'Secondary button (empty = hide)' },
      secondaryAction: ACTION_FIELD,
      color: COLOR(),
    },
  },
  skeleton: {
    group: 'layout', label: 'Skeleton loader',
    fields: {
      variant: { type: 'select', options: [['card', 'Product / media cards'], ['list', 'List rows'], ['profile', 'Profile header'], ['article', 'Article lines'], ['grid', '2-column grid']], default: 'list', label: 'Placeholder layout' },
      rows: { type: 'number', min: 1, max: 6, default: 3, label: 'Number of placeholders' },
      showAvatar: { type: 'bool', default: true, label: 'Show avatar / thumbnail' },
      animate: { type: 'bool', default: true, label: 'Shimmer pulse animation' },
      radius: RADIUS(12),
      color: { type: 'color', default: '#E2E8F0', label: 'Base shimmer colour' },
    },
  },
  errorstate: {
    group: 'basic', label: 'Error state',
    fields: {
      preset: { type: 'select', options: [['network', 'No internet / offline'], ['api', 'API request failed'], ['server', 'Server 500 error'], ['notfound', '404 Not found'], ['permission', 'Access denied']], default: 'network', label: 'Error preset' },
      code: { type: 'text', max: 24, default: 'ERR_NETWORK', label: 'Error code badge' },
      title: { type: 'text', max: 60, i18n: true, default: 'Connection lost', label: 'Heading' },
      message: { type: 'textarea', max: 240, i18n: true, default: 'Unable to reach the API server right now. Check your network and try again.', label: 'Error details' },
      retryText: { type: 'text', max: 28, i18n: true, default: 'Retry Request', label: 'Retry button' },
      retryAction: ACTION_FIELD,
      secondaryText: { type: 'text', max: 28, i18n: true, default: 'Go Back', label: 'Secondary button (empty = hide)' },
      secondaryAction: ACTION_FIELD,
      color: { type: 'color', default: '#DC2626', label: 'Error accent colour' },
    },
  },
  pullrefresh: {
    group: 'layout', label: 'Pull to refresh',
    fields: {
      idleText: { type: 'text', max: 50, i18n: true, default: 'Pull down or tap to refresh', label: 'Idle prompt' },
      refreshingText: { type: 'text', max: 50, i18n: true, default: 'Syncing latest updates…', label: 'Refreshing text' },
      updatedText: { type: 'text', max: 40, i18n: true, default: 'Updated just now', label: 'Timestamp label' },
      items: {
        type: 'objlist', maxItems: 12, label: 'Feed records', itemLabel: 'Record',
        fields: {
          title: { type: 'text', max: 60, i18n: true, default: 'Update', label: 'Title' },
          subtitle: { type: 'text', max: 100, i18n: true, default: 'Record details', label: 'Subtitle' },
          badge: { type: 'text', max: 16, default: 'NEW', label: 'Tag' },
        },
        default: [
          { title: 'Order #4891 Confirmed', subtitle: 'Express pickup scheduled for 4:00 PM', badge: 'LIVE' },
          { title: 'Inventory Synced', subtitle: '148 SKU variants updated from warehouse', badge: 'SYNC' },
          { title: 'New Customer Review', subtitle: '5.0 ★ verified buyer rating posted', badge: '★ 5.0' },
        ],
      },
      color: COLOR(),
    },
  },
  infinitescroll: {
    group: 'data', label: 'Infinite scroll',
    fields: {
      title: { type: 'text', max: 60, i18n: true, default: 'Recent Activity', label: 'List heading' },
      pageSize: { type: 'number', min: 2, max: 10, default: 3, label: 'Items per batch' },
      loadingText: { type: 'text', max: 50, i18n: true, default: 'Loading more records…', label: 'Loading label' },
      endText: { type: 'text', max: 50, i18n: true, default: 'You have reached the end', label: 'All loaded label' },
      buttonText: { type: 'text', max: 28, i18n: true, default: 'Load more', label: 'Load more trigger text' },
      items: {
        type: 'objlist', maxItems: 20, label: 'Records pool', itemLabel: 'Record',
        fields: {
          title: { type: 'text', max: 60, i18n: true, default: 'Record', label: 'Title' },
          subtitle: { type: 'text', max: 100, i18n: true, default: 'Metadata line', label: 'Subtitle' },
          badge: { type: 'text', max: 16, default: '#01', label: 'Right badge' },
        },
        default: [
          { title: 'Invoice #INV-1042', subtitle: 'Paid · UPI Instant · Today 10:15 AM', badge: '₹2,450' },
          { title: 'Invoice #INV-1041', subtitle: 'Paid · Card Visa · Yesterday', badge: '₹1,199' },
          { title: 'Invoice #INV-1040', subtitle: 'Refunded · Store Credit · 12 Dec', badge: '₹799' },
          { title: 'Invoice #INV-1039', subtitle: 'Paid · NetBanking · 10 Dec', badge: '₹4,999' },
          { title: 'Invoice #INV-1038', subtitle: 'Paid · UPI Instant · 08 Dec', badge: '₹649' },
          { title: 'Invoice #INV-1037', subtitle: 'Paid · Wallet · 05 Dec', badge: '₹1,850' },
        ],
      },
      color: COLOR(),
    },
  },
  swipeitem: {
    group: 'layout', label: 'Swipeable list item',
    fields: {
      title: { type: 'text', max: 60, i18n: true, default: 'Weekly Product Digest', label: 'Title' },
      subtitle: { type: 'text', max: 120, i18n: true, default: 'Swipe left or right to archive or delete this item', label: 'Subtitle' },
      meta: { type: 'text', max: 24, default: '2m ago', label: 'Time / right label' },
      icon: { type: 'icon', default: 'mail', label: 'Leading icon' },
      leftLabel: { type: 'text', max: 16, i18n: true, default: 'Archive', label: 'Left swipe label' },
      leftColor: { type: 'color', default: '#2563EB', label: 'Left swipe colour' },
      leftAction: ACTION_FIELD,
      rightLabel: { type: 'text', max: 16, i18n: true, default: 'Delete', label: 'Right swipe label' },
      rightColor: { type: 'color', default: '#DC2626', label: 'Right swipe colour' },
      rightAction: ACTION_FIELD,
      color: COLOR(),
    },
  },

  /* ---------- Advanced Mobile & Native Hardware ---------- */
  cameracapture: {
    group: 'mobile', label: 'Camera', feature: 'photo',
    fields: {
      label: { type: 'text', max: 50, i18n: true, default: 'Capture Photo', label: 'Button label' },
      cameraSide: { type: 'select', options: [['rear', 'Rear camera'], ['front', 'Front selfie camera']], default: 'rear', label: 'Default lens' },
      quality: { type: 'number', min: 20, max: 100, unit: '%', default: 85, label: 'Image quality' },
      allowGallery: { type: 'bool', default: true, label: 'Allow gallery fallback' },
      height: { type: 'number', min: 120, max: 420, unit: 'px', default: 190, label: 'Preview height' },
      field: { type: 'column', default: '', label: 'Save photo to DB field', hint: 'Optional column name for Save action' },
      onCapture: ACTION_FIELD,
      color: COLOR(),
    },
  },
  videorecorder: {
    group: 'mobile', label: 'Video recorder', feature: 'photo',
    fields: {
      label: { type: 'text', max: 50, i18n: true, default: 'Record Video', label: 'Button label' },
      cameraSide: { type: 'select', options: [['rear', 'Rear camera'], ['front', 'Front camera']], default: 'rear', label: 'Default camera' },
      maxSeconds: { type: 'number', min: 5, max: 300, unit: 's', default: 60, label: 'Max duration' },
      aspect: { type: 'select', options: [['16:9', '16:9 Landscape'], ['4:3', '4:3 Classic'], ['9:16', '9:16 Vertical']], default: '16:9', label: 'Preview ratio' },
      onRecord: ACTION_FIELD,
      color: COLOR(),
    },
  },
  audiorecorder: {
    group: 'mobile', label: 'Audio recorder', feature: 'audiorecord',
    fields: {
      title: { type: 'text', max: 50, i18n: true, default: 'Voice Note Recorder', label: 'Title' },
      maxSeconds: { type: 'number', min: 10, max: 600, unit: 's', default: 120, label: 'Max duration' },
      quality: { type: 'select', options: [['standard', 'AAC Standard (64 kbps)'], ['high', 'AAC High (128 kbps)']], default: 'high', label: 'Audio quality' },
      showWaveform: { type: 'bool', default: true, label: 'Show live waveform bars' },
      onSave: ACTION_FIELD,
      color: COLOR(),
    },
  },
  docscanner: {
    group: 'mobile', label: 'Document scanner', feature: 'docscan',
    fields: {
      title: { type: 'text', max: 50, i18n: true, default: 'Scan Document', label: 'Card title' },
      subtitle: { type: 'text', max: 100, i18n: true, default: 'Auto-crop edges, sharpen text & export PDF', label: 'Description' },
      button: { type: 'text', max: 30, i18n: true, default: 'Start Scan', label: 'Button text' },
      pageLimit: { type: 'number', min: 1, max: 20, default: 5, label: 'Max pages per scan' },
      mode: { type: 'select', options: [['full', 'Scanner with filters'], ['base', 'Basic cropper']], default: 'full', label: 'Scanner mode' },
      onScan: ACTION_FIELD,
      color: COLOR(),
    },
  },
  biometric: {
    group: 'mobile', label: 'Biometric auth', feature: 'biometric',
    fields: {
      title: { type: 'text', max: 60, i18n: true, default: 'Biometric Lock', label: 'Title' },
      subtitle: { type: 'text', max: 120, i18n: true, default: 'Use Fingerprint or Face Unlock to verify identity', label: 'Subtitle' },
      reason: { type: 'text', max: 120, i18n: true, default: 'Authenticate to continue', label: 'OS prompt message' },
      buttonText: { type: 'text', max: 32, i18n: true, default: 'Unlock with Biometrics', label: 'Button text' },
      biometricOnly: { type: 'bool', default: false, label: 'Biometrics only (disallow PIN fallback)' },
      onSuccess: ACTION_FIELD,
      color: COLOR(),
    },
  },
  nativeshare: {
    group: 'mobile', label: 'Native share', feature: 'share',
    fields: {
      title: { type: 'text', max: 50, i18n: true, default: 'Share with Friends', label: 'Title' },
      shareText: { type: 'textarea', max: 400, i18n: true, default: 'Check out this app built with Oryqen Studio!', label: 'Text to share' },
      shareUrl: { type: 'url', default: 'https://oryqen.live', label: 'Optional link URL' },
      subject: { type: 'text', max: 80, i18n: true, default: 'Shared from app', label: 'Email / share subject' },
      buttonText: { type: 'text', max: 30, i18n: true, default: 'Share Now', label: 'Button text' },
      variant: { type: 'select', options: [['card', 'Share card'], ['button', 'Compact share button']], default: 'card', label: 'Display style' },
      color: COLOR(),
    },
  },
  uploadprogress: {
    group: 'mobile', label: 'File upload progress', feature: 'files',
    fields: {
      title: { type: 'text', max: 50, i18n: true, default: 'Upload Attachment', label: 'Heading' },
      kinds: { type: 'select', options: [['any', 'Any file'], ['image', 'Images only'], ['pdf', 'PDFs only'], ['doc', 'Documents']], default: 'any', label: 'Allowed file types' },
      uploadUrl: { type: 'url', default: '', label: 'Upload endpoint URL (empty = local track)' },
      buttonText: { type: 'text', max: 28, i18n: true, default: 'Choose & Upload', label: 'Button text' },
      showSpeed: { type: 'bool', default: true, label: 'Show size & percentage' },
      onComplete: ACTION_FIELD,
      color: COLOR(),
    },
  },
  bluetooth: {
    group: 'mobile', label: 'Bluetooth', feature: 'bluetooth',
    fields: {
      title: { type: 'text', max: 50, i18n: true, default: 'Bluetooth Devices', label: 'Title' },
      scanButton: { type: 'text', max: 28, i18n: true, default: 'Scan BLE Devices', label: 'Scan button' },
      scanSeconds: { type: 'number', min: 3, max: 30, unit: 's', default: 8, label: 'Scan timeout' },
      serviceUuid: { type: 'text', max: 40, default: '', label: 'Optional Service UUID filter' },
      showRssi: { type: 'bool', default: true, label: 'Show signal strength (dBm)' },
      color: COLOR(),
    },
  },
  nfc: {
    group: 'mobile', label: 'NFC', feature: 'nfc',
    fields: {
      title: { type: 'text', max: 50, i18n: true, default: 'NFC Tag Reader / Writer', label: 'Title' },
      mode: { type: 'select', options: [['read', 'Read NDEF Tag'], ['write', 'Write NDEF Tag']], default: 'read', label: 'NFC mode' },
      writePayload: { type: 'text', max: 200, default: 'https://oryqen.live/tag/101', label: 'Text/URL to write', show: (p) => p.mode === 'write' },
      buttonText: { type: 'text', max: 30, i18n: true, default: 'Tap Phone to NFC Tag', label: 'Start button text' },
      onDetect: ACTION_FIELD,
      color: COLOR(),
    },
  },
  deviceinfo: {
    group: 'mobile', label: 'Device information', feature: 'deviceinfo',
    fields: {
      title: { type: 'text', max: 50, i18n: true, default: 'Device & App Diagnostics', label: 'Title' },
      showModel: { type: 'bool', default: true, label: 'Show model & brand' },
      showOs: { type: 'bool', default: true, label: 'Show Android version & SDK' },
      showAppVersion: { type: 'bool', default: true, label: 'Show app version & build' },
      showScreen: { type: 'bool', default: true, label: 'Show screen size & pixel ratio' },
      color: COLOR(),
    },
  },
  pushinbox: {
    group: 'mobile', label: 'Push notification inbox', feature: 'notifications',
    fields: {
      title: { type: 'text', max: 50, i18n: true, default: 'Notification Inbox', label: 'Heading' },
      allowTestPush: { type: 'bool', default: true, label: 'Show Send Test Notification button' },
      testTitle: { type: 'text', max: 50, i18n: true, default: 'New Update Ready', label: 'Test notification title', show: (p) => p.allowTestPush },
      testBody: { type: 'text', max: 120, i18n: true, default: 'Live Android notification triggered from inbox.', label: 'Test notification body', show: (p) => p.allowTestPush },
      items: {
        type: 'objlist', maxItems: 20, label: 'Starter history', itemLabel: 'Message',
        fields: {
          title: { type: 'text', max: 60, i18n: true, default: 'Alert', label: 'Title' },
          body: { type: 'text', max: 140, i18n: true, default: 'Notification details', label: 'Body' },
          time: { type: 'text', max: 20, default: 'Just now', label: 'Time' },
          unread: { type: 'bool', default: true, label: 'Unread' },
        },
        default: [
          { title: 'Welcome to the App', body: 'Push notifications are active for your account.', time: '2m ago', unread: true },
          { title: 'Security Check Passed', body: 'Android hardware keys verified.', time: '1h ago', unread: false },
        ],
      },
      color: COLOR(),
    },
  },
  permrequest: {
    group: 'mobile', label: 'Permission request', feature: 'permissions',
    fields: {
      title: { type: 'text', max: 50, i18n: true, default: 'App Permissions', label: 'Heading' },
      subtitle: { type: 'text', max: 120, i18n: true, default: 'Grant native device access for core features', label: 'Subtitle' },
      permissions: {
        type: 'objlist', maxItems: 8, label: 'Permissions list', itemLabel: 'Permission',
        fields: {
          kind: { type: 'select', options: [['camera', 'Camera'], ['location', 'Location (GPS)'], ['microphone', 'Microphone'], ['contacts', 'Contacts'], ['notifications', 'Notifications'], ['bluetooth', 'Bluetooth']], default: 'camera', label: 'Permission type' },
          label: { type: 'text', max: 40, i18n: true, default: 'Camera Access', label: 'Display name' },
          reason: { type: 'text', max: 80, i18n: true, default: 'Required for scanning & photos', label: 'Reason' },
        },
        default: [
          { kind: 'camera', label: 'Camera Access', reason: 'Capture photos, video & QR/barcodes' },
          { kind: 'location', label: 'Location (GPS)', reason: 'Turn-by-turn navigation & store pickup' },
          { kind: 'notifications', label: 'Notifications', reason: 'Order & alert updates' },
        ],
      },
      color: COLOR(),
    },
  },
  contactpicker: {
    group: 'mobile', label: 'Contact picker', feature: 'contacts',
    fields: {
      label: { type: 'text', max: 50, i18n: true, default: 'Select Contact', label: 'Heading' },
      buttonText: { type: 'text', max: 30, i18n: true, default: 'Pick from Contacts', label: 'Button text' },
      showEmail: { type: 'bool', default: true, label: 'Show email address' },
      field: { type: 'column', default: '', label: 'Save phone/name to DB field', hint: 'Optional column name for Save action' },
      onPick: ACTION_FIELD,
      color: COLOR(),
    },
  },
  qrgenerator: {
    group: 'mobile', label: 'QR generator', feature: 'qrgen',
    fields: {
      title: { type: 'text', max: 50, i18n: true, default: 'Scan QR Code', label: 'Card title' },
      data: { type: 'text', max: 500, default: 'https://oryqen.live', label: 'QR payload / URL / UPI link' },
      caption: { type: 'text', max: 80, i18n: true, default: 'Scan with any camera or UPI app', label: 'Caption below code' },
      size: { type: 'number', min: 110, max: 260, unit: 'px', default: 168, label: 'QR size' },
      fgColor: { type: 'color', default: '#0F172A', label: 'Module colour' },
      bgColor: { type: 'color', default: '#FFFFFF', label: 'Background colour' },
      allowShare: { type: 'bool', default: true, label: 'Show Share Payload button' },
      color: COLOR(),
    },
  },
  barcodescanner: {
    group: 'mobile', label: 'Barcode scanner', feature: 'scanner',
    fields: {
      title: { type: 'text', max: 50, i18n: true, default: 'Product Barcode Scanner', label: 'Heading' },
      buttonText: { type: 'text', max: 30, i18n: true, default: 'Scan Barcode', label: 'Button text' },
      format: { type: 'select', options: [['all', 'All formats (EAN, UPC, Code128, QR)'], ['retail', 'Retail UPC / EAN-13'], ['code128', 'Logistics Code-128 / 39']], default: 'all', label: 'Barcode formats' },
      field: { type: 'column', default: '', label: 'Save scanned code to field', hint: 'Optional column name' },
      onScan: ACTION_FIELD,
      color: COLOR(),
    },
  },
  mapsnav: {
    group: 'mobile', label: 'Maps navigation', feature: 'map',
    fields: {
      title: { type: 'text', max: 60, i18n: true, default: 'Route & Live Directions', label: 'Heading' },
      destinationName: { type: 'text', max: 60, i18n: true, default: 'Oryqen Flagship Store', label: 'Destination name' },
      lat: { type: 'number', min: -90, max: 90, step: 0.0001, default: 19.0760, label: 'Destination latitude' },
      lng: { type: 'number', min: -180, max: 180, step: 0.0001, default: 72.8777, label: 'Destination longitude' },
      travelMode: { type: 'select', options: [['driving', 'Driving'], ['walking', 'Walking'], ['transit', 'Transit'], ['two_wheeler', 'Two-Wheeler']], default: 'driving', label: 'Navigation mode' },
      height: { type: 'number', min: 140, max: 360, unit: 'px', default: 190, label: 'Map height' },
      buttonText: { type: 'text', max: 30, i18n: true, default: 'Start Live Navigation', label: 'Launch button' },
      color: COLOR(),
    },
  },
  deeplink: {
    group: 'mobile', label: 'Deep link handler', feature: 'deeplink',
    fields: {
      title: { type: 'text', max: 50, i18n: true, default: 'Deep Link Router', label: 'Card title' },
      scheme: { type: 'text', max: 20, default: 'oryqen', label: 'URI Scheme (e.g. oryqen://)' },
      host: { type: 'text', max: 40, default: 'open', label: 'URI Host (optional)' },
      routes: {
        type: 'objlist', maxItems: 12, label: 'Path -> Screen routes', itemLabel: 'Route',
        fields: {
          path: { type: 'text', max: 40, default: '/promo', label: 'Path (e.g. /promo)' },
          screen: { type: 'screen', default: null, nullable: true, label: 'Target screen' },
          label: { type: 'text', max: 40, i18n: true, default: 'Promo Landing', label: 'Description' },
        },
        default: [
          { path: '/product', screen: null, label: 'Product Details Route' },
          { path: '/orders', screen: null, label: 'Orders Tracker Route' },
          { path: '/profile', screen: null, label: 'User Profile Route' },
        ],
      },
      color: COLOR(),
    },
  },
  cloudvault: {
    group: 'storage', label: 'Cloud file vault', feature: 'files',
    fields: {
      title: { type: 'text', max: 50, i18n: true, default: 'My Cloud Files', label: 'Heading' },
      folder: { type: 'text', max: 60, default: '/', label: 'Bucket folder' },
      scope: { type: 'select', options: [['mine', 'User-specific files'], ['all', 'Public & shared bucket']], default: 'mine', label: 'Storage scope' },
      showQuota: { type: 'bool', default: true, label: 'Show user storage quota bar' },
      usedPercent: { type: 'number', min: 0, max: 100, unit: '%', default: 38, label: 'Preview usage %' },
      allowSignedUrl: { type: 'bool', default: true, label: 'Enable Signed URL action' },
      color: COLOR(),
    },
  },
  clouduploader: {
    group: 'storage', label: 'Cloud file uploader', feature: 'files',
    fields: {
      title: { type: 'text', max: 50, i18n: true, default: 'Upload to Cloud Storage', label: 'Heading' },
      buttonText: { type: 'text', max: 28, i18n: true, default: 'Select & Upload File', label: 'Button label' },
      visibility: { type: 'select', options: [['private', 'Private (Signed URL / Owner)'], ['public', 'Public (Direct CDN URL)']], default: 'private', label: 'Default file access' },
      folder: { type: 'text', max: 60, default: '/uploads', label: 'Target folder' },
      maxMb: { type: 'number', min: 1, max: 500, unit: 'MB', default: 15, label: 'Max file size limit' },
      versioning: { type: 'bool', default: true, label: 'Keep file versions' },
      autoThumb: { type: 'bool', default: true, label: 'Generate auto thumbnail' },
      onUploaded: ACTION_FIELD,
      color: COLOR(),
    },
  },
};

export const GROUPS = [
  ['basic', 'Basic'], ['mobile', 'Mobile & Native'], ['storage', 'Storage & Cloud Files'], ['ecommerce', 'E-Commerce'], ['shop', 'Online Shop'], ['social', 'Social & Chat'], ['edu', 'Education'], ['loop', 'Loop Player'], ['clinic', 'Clinic'], ['gym', 'Gym'], ['resto', 'Restaurant'], ['hotel', 'Hotel'], ['property', 'Property'], ['salon', 'Salon & Spa'], ['service', 'Home & Vehicle Services'], ['biz', 'Rental, Projects & Listings'], ['tool', 'Productivity & Utility'], ['food', 'Food Delivery'], ['coaching', 'Coaching & School'], ['money', 'Money Manager'], ['media', 'Media'], ['form', 'Form'], ['layout', 'Layout widgets'],
  ['forms2', 'Advanced form'], ['nav', 'Navigation'], ['content', 'Content'], ['data', 'Charts & data'], ['external', 'Maps & web'], ['phone', 'Phone features'], ['small', 'Small'], ['sections', 'Page sections'], ['pro', 'Pro UI'],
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
    if (c.type === 'cameracapture') set.add('camera');
    if (c.type === 'videorecorder') set.add('videorecord');
    if (c.type === 'mapsnav') set.add('location');
    if (['shoporder', 'shopdetail', 'shopaccount'].includes(c.type)) set.add('share');
    if (c.type === 'tlhome') {
      if (c.props?.look === 'qr') set.add('qrgen');
      if (c.props?.look === 'videoeditor') { set.add('videoedit'); set.add('share'); }
      if (c.props?.look === 'piano') set.add('loopaudio');
      if (['qr', 'invoice', 'billing', 'resume', 'rent'].includes(c.props?.look)) set.add('share');
    }
    if (c.type === 'qrgenerator' && c.props?.allowShare !== false) set.add('share');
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
