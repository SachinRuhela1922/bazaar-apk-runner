// Shared Assets Studio catalog, supported module types, format matching, and schema usage scanner.
// Used by both backend (validation, storage, CDN routing) and web (Assets Studio manager & pickers).

export const ASSET_MODULES = [
  {
    id: 'images',
    label: 'Images',
    extensions: ['.png', '.jpg', '.jpeg', '.webp', '.svg', '.gif', '.avif'],
    mimes: ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml', 'image/gif', 'image/avif'],
    desc: 'PNG, JPG, JPEG, WebP, SVG, GIF, AVIF',
    accept: '.png,.jpg,.jpeg,.webp,.svg,.gif,.avif,image/*',
  },
  {
    id: 'videos',
    label: 'Videos',
    extensions: ['.mp4', '.webm', '.mov'],
    mimes: ['video/mp4', 'video/webm', 'video/quicktime'],
    desc: 'MP4, WebM, MOV',
    accept: '.mp4,.webm,.mov,video/mp4,video/webm,video/quicktime',
  },
  {
    id: 'audio',
    label: 'Audio',
    extensions: ['.mp3', '.wav', '.aac', '.m4a', '.ogg'],
    mimes: ['audio/mpeg', 'audio/wav', 'audio/x-wav', 'audio/aac', 'audio/mp4', 'audio/x-m4a', 'audio/ogg'],
    desc: 'MP3, WAV, AAC, M4A, OGG',
    accept: '.mp3,.wav,.aac,.m4a,.ogg,audio/*',
  },
  {
    id: 'icons',
    label: 'Icons',
    extensions: ['.svg', '.ico', '.png'],
    mimes: ['image/svg+xml', 'image/x-icon', 'image/vnd.microsoft.icon', 'image/png'],
    desc: 'SVG, icon packs, custom icons',
    accept: '.svg,.ico,.png,image/svg+xml',
  },
  {
    id: 'illustrations',
    label: 'Illustrations',
    extensions: ['.svg', '.json', '.riv'],
    mimes: ['image/svg+xml', 'application/json', 'application/octet-stream'],
    desc: 'SVG, Lottie, Rive',
    accept: '.svg,.json,.riv',
  },
  {
    id: 'fonts',
    label: 'Fonts',
    extensions: ['.ttf', '.otf', '.woff', '.woff2'],
    mimes: ['font/ttf', 'font/otf', 'font/woff', 'font/woff2', 'application/font-woff', 'application/x-font-ttf'],
    desc: 'TTF, OTF, WOFF, WOFF2',
    accept: '.ttf,.otf,.woff,.woff2,font/*',
  },
  {
    id: 'documents',
    label: 'Documents',
    extensions: ['.pdf', '.docx', '.xlsx'],
    mimes: [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    ],
    desc: 'PDF, DOCX, XLSX',
    accept: '.pdf,.docx,.xlsx,application/pdf',
  },
  {
    id: 'animations',
    label: 'Animations',
    extensions: ['.json', '.riv'],
    mimes: ['application/json', 'application/octet-stream'],
    desc: 'Lottie JSON, Rive (.riv)',
    accept: '.json,.riv,application/json',
  },
  {
    id: '3d',
    label: '3D Assets',
    extensions: ['.glb', '.gltf'],
    mimes: ['model/gltf-binary', 'model/gltf+json', 'application/octet-stream'],
    desc: 'GLB, glTF',
    accept: '.glb,.gltf,model/gltf-binary,model/gltf+json',
  },
  {
    id: 'design',
    label: 'Design Files',
    extensions: ['.fig', '.sketch', '.xd', '.psd', '.ai', '.zip'],
    mimes: ['application/octet-stream', 'application/zip', 'image/vnd.adobe.photoshop'],
    desc: 'FIG, Sketch, XD, PSD, AI, Design ZIP',
    accept: '.fig,.sketch,.xd,.psd,.ai,.zip',
  },
];

export const MODULE_MAP = Object.fromEntries(ASSET_MODULES.map((m) => [m.id, m]));
export const VALID_MODULES = new Set(ASSET_MODULES.map((m) => m.id));
export const ALL_EXTENSIONS = [...new Set(ASSET_MODULES.flatMap((m) => m.extensions))];
export const ACCEPT_ALL_ASSETS = ALL_EXTENSIONS.join(',');

export function extOf(filename = '') {
  const idx = String(filename).lastIndexOf('.');
  return idx >= 0 ? String(filename).slice(idx).toLowerCase() : '';
}

export function detectAssetModule(filename = '', mime = '', preferredModule = '') {
  const ext = extOf(filename);
  if (preferredModule && VALID_MODULES.has(preferredModule)) {
    const def = MODULE_MAP[preferredModule];
    if (def.extensions.includes(ext) || def.mimes.includes(mime)) return preferredModule;
  }
  if (['.mp4', '.webm', '.mov'].includes(ext) || mime.startsWith('video/')) return 'videos';
  if (['.mp3', '.wav', '.aac', '.m4a', '.ogg'].includes(ext) || mime.startsWith('audio/')) return 'audio';
  if (['.ttf', '.otf', '.woff', '.woff2'].includes(ext) || mime.startsWith('font/')) return 'fonts';
  if (['.pdf', '.docx', '.xlsx'].includes(ext)) return 'documents';
  if (['.glb', '.gltf'].includes(ext)) return '3d';
  if (['.fig', '.sketch', '.xd', '.psd', '.ai', '.zip'].includes(ext)) return 'design';
  if (['.riv', '.json'].includes(ext)) return 'animations';
  if (['.ico'].includes(ext)) return 'icons';
  if (['.png', '.jpg', '.jpeg', '.webp', '.svg', '.gif', '.avif'].includes(ext) || mime.startsWith('image/')) return 'images';
  return null;
}

export function inferMimeFromExt(ext = '', claimed = '') {
  const map = {
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.svg': 'image/svg+xml',
    '.gif': 'image/gif',
    '.avif': 'image/avif',
    '.mp4': 'video/mp4',
    '.webm': 'video/webm',
    '.mov': 'video/quicktime',
    '.mp3': 'audio/mpeg',
    '.wav': 'audio/wav',
    '.aac': 'audio/aac',
    '.m4a': 'audio/mp4',
    '.ogg': 'audio/ogg',
    '.ico': 'image/x-icon',
    '.ttf': 'font/ttf',
    '.otf': 'font/otf',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
    '.pdf': 'application/pdf',
    '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    '.json': 'application/json',
    '.riv': 'application/octet-stream',
    '.glb': 'model/gltf-binary',
    '.gltf': 'model/gltf+json',
    '.fig': 'application/octet-stream',
    '.sketch': 'application/octet-stream',
    '.xd': 'application/octet-stream',
    '.psd': 'image/vnd.adobe.photoshop',
    '.ai': 'application/postscript',
    '.zip': 'application/zip',
  };
  return map[ext] || claimed || 'application/octet-stream';
}

export function formatBytes(bytes = 0) {
  const n = Number(bytes) || 0;
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

const HEX24 = /^[a-f0-9]{24}$/i;
const ASSET_PATH_RE = /\/api\/(?:assets|uploads)\/([a-f0-9]{24})/gi;

/**
 * Scans the entire app schema and returns Map<assetId, Array<usage>> so Assets Studio can show
 * exact screen + component references and detect unused assets.
 */
export function scanAssetUsage(schema) {
  const map = new Map();
  if (!schema || typeof schema !== 'object') return map;

  const add = (id, entry) => {
    if (!id) return;
    const key = String(id).toLowerCase();
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(entry);
  };

  const inspectValue = (val, fieldPath, ctx) => {
    if (typeof val === 'string' && val) {
      if (HEX24.test(val) && (fieldPath.endsWith('Upload') || fieldPath.endsWith('customIcon') || fieldPath.endsWith('Asset'))) {
        add(val, { ...ctx, field: fieldPath });
      } else {
        ASSET_PATH_RE.lastIndex = 0;
        let m;
        while ((m = ASSET_PATH_RE.exec(val))) add(m[1], { ...ctx, field: fieldPath });
      }
      return;
    }
    if (Array.isArray(val)) {
      val.forEach((item, idx) => inspectValue(item, `${fieldPath}[${idx}]`, ctx));
      return;
    }
    if (val && typeof val === 'object') {
      for (const [k, v] of Object.entries(val)) inspectValue(v, fieldPath ? `${fieldPath}.${k}` : k, ctx);
    }
  };

  const walkComponents = (list, screen) => {
    for (const c of list || []) {
      const ctx = {
        area: 'screen',
        screenId: screen.id,
        screenName: screen.name || 'Screen',
        componentId: c.id,
        componentType: c.type,
        componentLabel: c.props?.name || c.props?.title || c.props?.label || c.type,
      };
      if (c.props) inspectValue(c.props, '', ctx);
      if (c.style) inspectValue(c.style, 'style', ctx);
      if (c.children) walkComponents(c.children, screen);
    }
  };

  for (const s of schema.screens || []) walkComponents(s.components, s);

  if (schema.topbar) inspectValue(schema.topbar, '', { area: 'topbar', componentLabel: 'Top Bar' });
  if (schema.navbar) inspectValue(schema.navbar, '', { area: 'navbar', componentLabel: 'Bottom Navbar' });
  if (schema.sidebar) inspectValue(schema.sidebar, '', { area: 'sidebar', componentLabel: 'Sidebar' });

  for (const sysKey of ['splash', 'onboarding', 'fab', 'cartbar', 'minibar', 'loginwall', 'design', 'footer', 'announcement', 'trustbar', 'quickcontact', 'globalsearch', 'popups', 'appvars', 'ecomheader', 'categorystrip', 'filterbar', 'cartdrawer']) {
    if (schema[sysKey]) inspectValue(schema[sysKey], '', { area: 'system', componentLabel: `System: ${sysKey}` });
  }

  return map;
}
