export const esc = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (char) => {
    switch (char) {
      case '&': return '&amp;';
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '"': return '&quot;';
      default: return '&#39;';
    }
  });

export const initials = (name) =>
  String(name || '?')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] || '')
    .join('')
    .toUpperCase();

const ICONS = {
  gift: '<path d="M20 12v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-8"/><path d="M2 8h20v4H2z"/><path d="M12 8v13"/><path d="M12 8S10.4 3.5 8 3.5A2.5 2.5 0 0 0 8 8.5h4Z"/><path d="M12 8s1.6-4.5 4-4.5a2.5 2.5 0 0 1 0 5h-4Z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/>',
  snow: '<path d="M12 2v20M3.5 7l17 10M20.5 7l-17 10"/><path d="M12 6.5 9.5 4M12 6.5 14.5 4M12 17.5 9.5 20M12 17.5l2.5 2.5"/>',
  lock: '<rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
  users: '<circle cx="9" cy="8" r="3.4"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16.5 5.6a3.4 3.4 0 0 1 0 6.4M18 14.2a6.5 6.5 0 0 1 3.5 5.8"/>',
  share: '<circle cx="18" cy="5.5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="18.5" r="2.6"/><path d="m8.4 10.7 7.2-3.9M8.4 13.3l7.2 3.9"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2.4"/><path d="M15 5.5A2.5 2.5 0 0 0 12.5 3H6a2.5 2.5 0 0 0-2.5 2.5V13"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2.6"/><path d="M8 3v4M16 3v4M3 10h18"/>',
  check: '<path d="m4 12.5 5 5L20 6.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  arrow: '<path d="M4 12h15M13 6l6 6-6 6"/>',
  sparkle: '<path d="M12 3.5 13.7 9l5.5 1.7-5.5 1.7L12 18l-1.7-5.6L4.8 10.7 10.3 9 12 3.5Z"/>',
  wallet: '<rect x="3" y="6" width="18" height="13" rx="2.6"/><path d="M3 10h18"/><circle cx="17" cy="14.5" r="1.1"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-9.4A4.1 4.1 0 0 1 12 7.6a4.1 4.1 0 0 1 7.5 3C19.5 15.4 12 20 12 20Z"/>',
  logout: '<path d="M15 4h3.5A1.5 1.5 0 0 1 20 5.5v13A1.5 1.5 0 0 1 18.5 20H15"/><path d="M10 8l-4 4 4 4M6 12h9"/>',
  pencil: '<path d="M4 20h4L20 8l-4-4L4 16v4Z"/><path d="m14 6 4 4"/>',
  trash: '<path d="M4 7h16M9 7V4.5h6V7M6 7l1 13h10l1-13"/>',
};

export const icon = (name, size = 20) =>
  `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name] || ''}</svg>`;

export function snow(count = 40) {
  let out = '';
  for (let index = 0; index < count; index += 1) {
    const size = (Math.random() * 3.4 + 1.6).toFixed(1);
    const left = (Math.random() * 100).toFixed(2);
    const duration = (Math.random() * 16 + 13).toFixed(1);
    const delay = (Math.random() * -30).toFixed(1);
    const drift = (Math.random() * 70 - 35).toFixed(0);
    const opacity = (Math.random() * 0.4 + 0.28).toFixed(2);
    const glow = Math.random() > 0.84 ? ' class="glow"' : '';
    out += `<i${glow} style="left:${left}%;width:${size}px;height:${size}px;opacity:${opacity};--drift:${drift}px;animation-duration:${duration}s;animation-delay:${delay}s"></i>`;
  }
  return out;
}

export function toast(message, kind = 'ok') {
  const host = document.getElementById('toasts');
  if (!host) return;
  const node = document.createElement('div');
  node.className = `toast${kind === 'error' ? ' is-error' : ''}`;
  node.textContent = message;
  host.append(node);
  window.setTimeout(() => {
    node.classList.add('is-out');
    window.setTimeout(() => node.remove(), 260);
  }, 3800);
}

export function confirmDialog({ title, message, confirmLabel = 'Confirm', danger = false }) {
  return new Promise((resolve) => {
    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.innerHTML = `
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <h3 id="modal-title">${esc(title)}</h3>
        <p>${esc(message)}</p>
        <div class="modal-actions">
          <button class="btn btn-quiet" type="button" data-cancel>Cancel</button>
          <button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" type="button" data-confirm>${esc(confirmLabel)}</button>
        </div>
      </div>`;

    const onKey = (event) => {
      if (event.key === 'Escape') close(false);
    };
    const close = (value) => {
      document.removeEventListener('keydown', onKey);
      backdrop.remove();
      resolve(value);
    };

    backdrop.querySelector('[data-cancel]').addEventListener('click', () => close(false));
    backdrop.querySelector('[data-confirm]').addEventListener('click', () => close(true));
    backdrop.addEventListener('click', (event) => {
      if (event.target === backdrop) close(false);
    });
    document.addEventListener('keydown', onKey);
    document.body.append(backdrop);
    backdrop.querySelector('[data-confirm]').focus();
  });
}

export function dateLabel(value) {
  if (!value) return 'Date to be decided';
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function countdown(value) {
  if (!value) return null;
  const target = new Date(`${value}T12:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  const diff = target.getTime() - Date.now();
  if (diff <= 0) return { past: true, days: 0, hours: 0, minutes: 0 };
  return {
    past: false,
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff % 86400000) / 3600000),
    minutes: Math.floor((diff % 3600000) / 60000),
  };
}

export function topbar(user, active = '') {
  const link = (href, label, key, extra = '') =>
    `<a href="${href}" class="${active === key ? 'is-active' : ''}${extra ? ` ${extra}` : ''}">${label}</a>`;
  return `
    <header class="topbar">
      <div class="topbar-inner">
        <a class="wordmark" href="/">My Santa</a>
        <nav class="topbar-nav" aria-label="Main">
          ${link('/dashboard', 'My events', 'dashboard')}
          ${link('/create', 'New exchange', 'create', 'hide-sm')}
          ${link('/profile', 'Profile', 'profile', 'hide-sm')}
          <button type="button" data-action="logout">Log out</button>
          <span class="avatar" aria-hidden="true">${esc(initials(user?.name))}</span>
        </nav>
      </div>
    </header>`;
}

export const footer = () => `
  <footer class="site-footer">
    <div class="footer-inner">
      <a class="wordmark" href="/">My Santa</a>
      <div class="footer-links">
        <a href="/">Home</a>
        <a href="/create">Create an exchange</a>
        <a href="/login">Log in</a>
      </div>
      <p class="footer-note">Made for friends, families and everyone who still believes in a little Christmas magic.</p>
    </div>
  </footer>`;
