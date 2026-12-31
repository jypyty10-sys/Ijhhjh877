import fs from 'node:fs';
import path from 'node:path';

const DATA_DIR = process.env.DATA_DIR || path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

const shape = () => ({ users: [], sessions: {}, events: [], participants: [] });

let db = null;
let timer = null;

export function getDb() {
  if (db) return db;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  try {
    db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  } catch {
    db = shape();
  }
  const base = shape();
  for (const key of Object.keys(base)) {
    if (!db[key] || typeof db[key] !== 'object') db[key] = base[key];
  }
  return db;
}

export function flush() {
  if (!db) return;
  if (timer) {
    clearTimeout(timer);
    timer = null;
  }
  const tmp = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db));
  fs.renameSync(tmp, DB_FILE);
}

/** Debounced write so a burst of requests only touches the file once. */
export function save() {
  if (timer) return;
  timer = setTimeout(() => {
    timer = null;
    try {
      flush();
    } catch (err) {
      console.error('[store] write failed:', err.message);
    }
  }, 30);
  timer.unref?.();
}

process.on('exit', () => {
  try {
    flush();
  } catch {
    /* ignore */
  }
});
