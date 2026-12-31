import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getDb, save } from './store.js';
import { newId, newToken, hashPassword, verifyPassword, drawAssignments } from './auth.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PORT = Number(process.env.PORT || 3000);
const COOKIE = 'ms_session';
const SESSION_DAYS = 30;

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/* ------------------------------------------------------------------ utils */

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.mp3': 'audio/mpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

const str = (value, max) => String(value ?? '').trim().slice(0, max);
const email = (value) => String(value ?? '').trim().toLowerCase();
const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);

function parseCookies(header = '') {
  const out = {};
  for (const part of header.split(';')) {
    const index = part.indexOf('=');
    if (index > 0) out[part.slice(0, index).trim()] = decodeURIComponent(part.slice(index + 1).trim());
  }
  return out;
}

function readBody(req, limit = 200_000) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > limit) {
        reject(new HttpError(413, 'That request is too large.'));
        req.destroy();
      }
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        const parsed = JSON.parse(raw);
        resolve(parsed && typeof parsed === 'object' ? parsed : {});
      } catch {
        reject(new HttpError(400, 'Invalid request body.'));
      }
    });
    req.on('error', reject);
  });
}

function send(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

const publicUser = (user) => ({ id: user.id, name: user.name, email: user.email });

/* --------------------------------------------------------------- sessions */

function currentUser(req) {
  const token = parseCookies(req.headers.cookie || '')[COOKIE];
  if (!token) return null;
  const db = getDb();
  const session = db.sessions[token];
  if (!session) return null;
  const user = db.users.find((item) => item.id === session.userId);
  if (!user) return null;
  return user;
}

function startSession(req, res, user) {
  const db = getDb();
  const token = newToken();
  db.sessions[token] = { userId: user.id, createdAt: new Date().toISOString() };
  save();
  const secure = String(req.headers['x-forwarded-proto'] || '').includes('https');
  const cookie = [
    `${COOKIE}=${token}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${SESSION_DAYS * 24 * 60 * 60}`,
  ];
  if (secure) cookie.push('Secure');
  res.setHeader('Set-Cookie', cookie.join('; '));
}

function endSession(req, res) {
  const db = getDb();
  const token = parseCookies(req.headers.cookie || '')[COOKIE];
  if (token && db.sessions[token]) {
    delete db.sessions[token];
    save();
  }
  res.setHeader('Set-Cookie', `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`);
}

/* ----------------------------------------------------------------- events */

const participantsOf = (db, eventId) => db.participants.filter((p) => p.eventId === eventId);

function myParticipant(db, event, user) {
  if (!user) return null;
  return (
    participantsOf(db, event.id).find(
      (p) => p.userId === user.id || (p.email && p.email === email(user.email)),
    ) || null
  );
}

const canSee = (db, event, user) =>
  !!user && (event.ownerId === user.id || !!myParticipant(db, event, user));

function eventSummary(db, event, user) {
  const people = participantsOf(db, event.id);
  const me = myParticipant(db, event, user);
  return {
    id: event.id,
    name: event.name,
    date: event.date,
    groupName: event.groupName,
    budget: event.budget,
    drawn: !!event.drawnAt,
    participantCount: people.length,
    joinedCount: people.filter((p) => p.status === 'joined').length,
    role: event.ownerId === user.id ? 'host' : 'guest',
    hasAssignment: !!(event.drawnAt && me),
  };
}

function eventDetail(db, event, user) {
  const people = participantsOf(db, event.id);
  const me = myParticipant(db, event, user);
  const isHost = event.ownerId === user.id;
  return {
    ...eventSummary(db, event, user),
    description: event.description,
    inviteToken: event.inviteToken,
    isHost,
    me: me ? { id: me.id, name: me.name, status: me.status, wishlist: me.wishlist || [] } : null,
    participants: people
      .slice()
      .sort((a, b) => (a.joinedAt || '').localeCompare(b.joinedAt || ''))
      .map((p) => ({
        id: p.id,
        name: p.name,
        status: p.status,
        isMe: !!me && p.id === me.id,
        isHost: p.userId === event.ownerId,
        email: isHost || (me && p.id === me.id) ? p.email : undefined,
        wishlistCount: (p.wishlist || []).length,
      })),
  };
}

function inviteSummary(db, event, user) {
  const host = db.users.find((u) => u.id === event.ownerId);
  const me = myParticipant(db, event, user);
  return {
    id: event.id,
    token: event.inviteToken,
    name: event.name,
    date: event.date,
    groupName: event.groupName,
    budget: event.budget,
    description: event.description,
    hostName: host ? host.name : 'Your host',
    participantCount: participantsOf(db, event.id).length,
    alreadyJoined: !!me,
    drawn: !!event.drawnAt,
  };
}

function cleanWishlist(items) {
  if (!Array.isArray(items)) return [];
  return items
    .slice(0, 12)
    .map((item) => ({
      id: newId(),
      title: str(item?.title, 80),
      description: str(item?.description, 300),
      url: /^https?:\/\//i.test(String(item?.url ?? '').trim()) ? str(item?.url, 300) : '',
    }))
    .filter((item) => item.title);
}

/* -------------------------------------------------------------------- API */

async function handleApi(req, res, url) {
  const db = getDb();
  const user = currentUser(req);
  const segments = url.pathname.split('/').filter(Boolean); // api, ...
  const method = req.method;
  const [, area, ...rest] = segments;

  /* ---- auth ---- */
  if (area === 'auth') {
    const action = rest[0];

    if (action === 'signup' && method === 'POST') {
      const body = await readBody(req);
      const name = str(body.name, 60);
      const address = email(body.email);
      const password = String(body.password ?? '');
      if (!name) throw new HttpError(400, 'Please tell us your name.');
      if (!isEmail(address)) throw new HttpError(400, 'Please enter a valid email address.');
      if (password.length < 8) throw new HttpError(400, 'Use at least 8 characters for your password.');
      if (db.users.some((u) => u.email === address)) {
        throw new HttpError(409, 'An account with that email already exists.');
      }
      const { salt, hash } = hashPassword(password);
      const created = {
        id: newId(),
        name,
        email: address,
        salt,
        hash,
        createdAt: new Date().toISOString(),
      };
      db.users.push(created);
      save();
      startSession(req, res, created);
      return send(res, 201, { user: publicUser(created) });
    }

    if (action === 'login' && method === 'POST') {
      const body = await readBody(req);
      const address = email(body.email);
      const password = String(body.password ?? '');
      const found = db.users.find((u) => u.email === address);
      if (!found || !verifyPassword(password, found.salt, found.hash)) {
        throw new HttpError(401, 'Email or password is incorrect.');
      }
      startSession(req, res, found);
      return send(res, 200, { user: publicUser(found) });
    }

    if (action === 'logout' && method === 'POST') {
      endSession(req, res);
      return send(res, 200, { ok: true });
    }

    if (action === 'me' && method === 'GET') {
      return send(res, 200, { user: user ? publicUser(user) : null });
    }

    if (action === 'me' && method === 'PATCH') {
      if (!user) throw new HttpError(401, 'Please log in first.');
      const body = await readBody(req);
      const name = str(body.name, 60);
      if (!name) throw new HttpError(400, 'Please tell us your name.');
      user.name = name;
      save();
      return send(res, 200, { user: publicUser(user) });
    }
  }

  /* ---- events ---- */
  if (area === 'events') {
    if (!user) throw new HttpError(401, 'Please log in first.');

    if (!rest.length && method === 'GET') {
      const mine = db.events
        .filter((event) => canSee(db, event, user))
        .sort((a, b) => String(a.date).localeCompare(String(b.date)));
      return send(res, 200, { events: mine.map((event) => eventSummary(db, event, user)) });
    }

    if (!rest.length && method === 'POST') {
      const body = await readBody(req);
      const name = str(body.name, 80);
      if (!name) throw new HttpError(400, 'Your exchange needs a name.');
      const date = /^\d{4}-\d{2}-\d{2}$/.test(String(body.date ?? '')) ? String(body.date) : '';
      const budget = str(body.budget, 40);
      const event = {
        id: newId(),
        ownerId: user.id,
        name,
        date,
        groupName: str(body.groupName, 60),
        budget,
        description: str(body.description, 500),
        inviteToken: newToken().slice(0, 24),
        createdAt: new Date().toISOString(),
        drawnAt: null,
        assignments: [],
      };
      db.events.push(event);

      const host = {
        id: newId(),
        eventId: event.id,
        name: str(body.hostName, 60) || user.name,
        email: email(user.email),
        userId: user.id,
        status: 'joined',
        joinedAt: new Date().toISOString(),
        wishlist: [],
      };
      db.participants.push(host);

      const invited = Array.isArray(body.participants) ? body.participants.slice(0, 60) : [];
      for (const person of invited) {
        const personName = str(person?.name, 60);
        if (!personName) continue;
        db.participants.push({
          id: newId(),
          eventId: event.id,
          name: personName,
          email: isEmail(email(person?.email)) ? email(person.email) : '',
          userId: null,
          status: 'invited',
          joinedAt: null,
          wishlist: [],
        });
      }
      save();
      return send(res, 201, { event: eventDetail(db, event, user) });
    }

    const event = db.events.find((item) => item.id === rest[0]);
    if (!event) throw new HttpError(404, 'That exchange could not be found.');
    const isHost = event.ownerId === user.id;

    if (rest.length === 1 && method === 'GET') {
      if (!canSee(db, event, user)) throw new HttpError(403, 'You are not part of this exchange.');
      return send(res, 200, { event: eventDetail(db, event, user) });
    }

    if (rest.length === 1 && method === 'DELETE') {
      if (!isHost) throw new HttpError(403, 'Only the host can delete this exchange.');
      db.events = db.events.filter((item) => item.id !== event.id);
      db.participants = db.participants.filter((p) => p.eventId !== event.id);
      save();
      return send(res, 200, { ok: true });
    }

    if (rest[1] === 'participants' && method === 'POST') {
      if (!isHost) throw new HttpError(403, 'Only the host can invite people.');
      if (event.drawnAt) throw new HttpError(409, 'Names are locked once the draw has happened.');
      const body = await readBody(req);
      const name = str(body.name, 60);
      if (!name) throw new HttpError(400, 'Please add a name.');
      const address = email(body.email);
      if (address && !isEmail(address)) throw new HttpError(400, 'That email address looks incomplete.');
      if (participantsOf(db, event.id).length >= 60) {
        throw new HttpError(400, 'An exchange can hold up to 60 people.');
      }
      if (address && participantsOf(db, event.id).some((p) => p.email === address)) {
        throw new HttpError(409, 'That person is already on the list.');
      }
      const person = {
        id: newId(),
        eventId: event.id,
        name,
        email: address,
        userId: null,
        status: 'invited',
        joinedAt: null,
        wishlist: [],
      };
      db.participants.push(person);
      save();
      return send(res, 201, { event: eventDetail(db, event, user) });
    }

    if (rest[1] === 'participants' && rest[2] && method === 'DELETE') {
      if (!isHost) throw new HttpError(403, 'Only the host can remove people.');
      if (event.drawnAt) throw new HttpError(409, 'Names are locked once the draw has happened.');
      const person = participantsOf(db, event.id).find((p) => p.id === rest[2]);
      if (!person) throw new HttpError(404, 'That person is not on the list.');
      if (person.userId === event.ownerId) throw new HttpError(400, 'The host cannot be removed.');
      db.participants = db.participants.filter((p) => p.id !== person.id);
      save();
      return send(res, 200, { event: eventDetail(db, event, user) });
    }

    if (rest[1] === 'draw' && method === 'POST') {
      if (!isHost) throw new HttpError(403, 'Only the host can draw the names.');
      if (event.drawnAt) throw new HttpError(409, 'The names have already been drawn.');
      const people = participantsOf(db, event.id);
      if (people.length < 3) throw new HttpError(400, 'You need at least three people to draw names.');
      event.assignments = drawAssignments(people.map((p) => p.id));
      event.drawnAt = new Date().toISOString();
      save();
      return send(res, 200, { drawn: true, participantCount: people.length });
    }

    if (rest[1] === 'assignment' && method === 'GET') {
      if (!canSee(db, event, user)) throw new HttpError(403, 'You are not part of this exchange.');
      if (!event.drawnAt) throw new HttpError(409, 'The names have not been drawn yet.');
      const me = myParticipant(db, event, user);
      if (!me) throw new HttpError(403, 'You are not on the participant list yet.');
      const pair = event.assignments.find((item) => item.giverId === me.id);
      const receiver = pair && participantsOf(db, event.id).find((p) => p.id === pair.receiverId);
      if (!receiver) throw new HttpError(404, 'Your assignment could not be found.');
      return send(res, 200, {
        receiver: {
          id: receiver.id,
          name: receiver.name,
          wishlist: receiver.wishlist || [],
        },
      });
    }

    if (rest[1] === 'wishlist' && !rest[2] && method === 'PUT') {
      const me = myParticipant(db, event, user);
      if (!me) throw new HttpError(403, 'You are not on the participant list yet.');
      const body = await readBody(req);
      me.wishlist = cleanWishlist(body.items);
      save();
      return send(res, 200, { wishlist: me.wishlist });
    }

    if (rest[1] === 'wishlist' && rest[2] && method === 'GET') {
      const me = myParticipant(db, event, user);
      if (!me) throw new HttpError(403, 'You are not on the participant list yet.');
      const target = participantsOf(db, event.id).find((p) => p.id === rest[2]);
      if (!target) throw new HttpError(404, 'That wishlist could not be found.');
      const pair = event.assignments.find((item) => item.giverId === me.id);
      const allowed = target.id === me.id || (pair && pair.receiverId === target.id);
      if (!allowed) throw new HttpError(403, 'That wishlist belongs to someone else.');
      return send(res, 200, {
        wishlist: target.wishlist || [],
        name: target.name,
        isMine: target.id === me.id,
      });
    }
  }

  /* ---- invitations ---- */
  if (area === 'invites' && rest[0]) {
    const event = db.events.find((item) => item.inviteToken === rest[0]);
    if (!event) throw new HttpError(404, 'This invitation link is not valid any more.');

    if (!rest[1] && method === 'GET') {
      return send(res, 200, { invite: inviteSummary(db, event, user) });
    }

    if (rest[1] === 'join' && method === 'POST') {
      if (!user) throw new HttpError(401, 'Please log in or create an account to join.');
      const people = participantsOf(db, event.id);
      const existing = people.find((p) => p.email && p.email === email(user.email));
      if (existing) {
        if (existing.userId && existing.userId !== user.id) {
          throw new HttpError(409, 'That email is already taking part in this exchange.');
        }
        existing.userId = user.id;
        existing.status = 'joined';
        existing.joinedAt = existing.joinedAt || new Date().toISOString();
        save();
        return send(res, 200, { eventId: event.id, joined: true });
      }
      if (event.drawnAt) throw new HttpError(409, 'The names for this exchange have already been drawn.');
      if (people.length >= 60) throw new HttpError(400, 'This exchange is full.');
      db.participants.push({
        id: newId(),
        eventId: event.id,
        name: user.name,
        email: email(user.email),
        userId: user.id,
        status: 'joined',
        joinedAt: new Date().toISOString(),
        wishlist: [],
      });
      save();
      return send(res, 200, { eventId: event.id, joined: true });
    }
  }

  throw new HttpError(404, 'Not found.');
}

/* ----------------------------------------------------------------- static */

function serveStatic(req, res, url) {
  const clean = decodeURIComponent(url.pathname);
  const target = path.join(ROOT, clean);
  if (!target.startsWith(ROOT)) {
    res.writeHead(403).end('Forbidden');
    return;
  }
  fs.readFile(target, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(target).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-store',
    });
    res.end(data);
  });
}

function serveAppShell(res) {
  fs.readFile(path.join(ROOT, 'index.html'), (err, data) => {
    if (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('App shell missing');
      return;
    }
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'same-origin',
    });
    res.end(data);
  });
}

/* ----------------------------------------------------------------- server */

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

  if (url.pathname.startsWith('/api/')) {
    try {
      await handleApi(req, res, url);
    } catch (err) {
      const status = err instanceof HttpError ? err.status : 500;
      if (status === 500) console.error('[api]', err);
      if (!res.headersSent) {
        send(res, status, { error: status === 500 ? 'Something went wrong. Please try again.' : err.message });
      }
    }
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405).end('Method not allowed');
    return;
  }

  // Only the frontend bundle is public; server code and data stay private.
  const isStatic =
    url.pathname.startsWith('/assets/') ||
    url.pathname.startsWith('/app/') ||
    url.pathname === '/styles.css' ||
    url.pathname === '/index.html';

  if (isStatic) {
    serveStatic(req, res, url);
    return;
  }
  serveAppShell(res);
});

server.listen(PORT, '0.0.0.0', () => {
  getDb();
  console.log(`My Santa listening on http://0.0.0.0:${PORT}`);
});
