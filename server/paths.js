import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const ROOT_DIR = path.resolve(__dirname, '..');
export const DEFAULT_PUBLIC_DIR = path.join(ROOT_DIR, 'public');
export const DEFAULT_VIEWS_DIR = path.join(__dirname, 'views');
export const DEFAULT_ASSETS_DIR = path.join(DEFAULT_PUBLIC_DIR, 'assets');

function resolveEnvDir(envValue, fallbackPath) {
  if (typeof envValue === 'string' && envValue.trim()) {
    return path.resolve(ROOT_DIR, envValue.trim());
  }
  return fallbackPath;
}

export function resolveRuntimePaths(env = process.env) {
  return {
    dataDir: resolveEnvDir(env?.DATA_DIR, path.join(ROOT_DIR, 'data')),
    storageDir: resolveEnvDir(env?.STORAGE_DIR, path.join(ROOT_DIR, 'storage')),
    photosDir: resolveEnvDir(env?.PHOTOS_DIR, path.join(DEFAULT_PUBLIC_DIR, 'photos')),
    publicDir: DEFAULT_PUBLIC_DIR,
    viewsDir: DEFAULT_VIEWS_DIR,
    assetsDir: DEFAULT_ASSETS_DIR
  };
}

const initialPaths = resolveRuntimePaths(process.env);

export const DEFAULT_DATA_DIR = initialPaths.dataDir;
export const DEFAULT_STORAGE_DIR = initialPaths.storageDir;
export const DEFAULT_PHOTOS_DIR = initialPaths.photosDir;

export const ALLOWED_IMAGE_EXTS = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.gif',
  '.svg'
]);

export function isSafePhotoFilename(filename) {
  if (typeof filename !== 'string' || filename.length === 0 || filename.length > 200) {
    return false;
  }
  if (/[\u0000-\u001F\u007F]/.test(filename)) {
    return false;
  }
  if (filename.includes('/') || filename.includes('\\') || filename.includes('..') || filename.startsWith('.')) {
    return false;
  }
  const ext = path.extname(filename).toLowerCase();
  return ALLOWED_IMAGE_EXTS.has(ext);
}

export function captionFromFilename(filename) {
  const base = path.basename(filename, path.extname(filename));
  const cleaned = base
    .replace(/^\d+[-_\s]*/, '')
    .replace(/[-_]+/g, ' ')
    .trim();
  if (!cleaned) return 'Kỷ niệm Xuân 2027';
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}
