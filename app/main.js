import { api, state } from './api.js';
import { toast } from './ui.js';
import { landing } from './pages/landing.js';
import { authPage } from './pages/auth.js';
import { createPage } from './pages/create.js';
import { dashboardPage } from './pages/dashboard.js';
import { eventPage } from './pages/event.js';
import { revealPage } from './pages/reveal.js';
import { joinPage } from './pages/join.js';
import { profilePage } from './pages/profile.js';

const root = document.getElementById('app');

const routes = [
  { re: /^\/$/, view: (el) => landing(el) },
  { re: /^\/login$/, view: (el) => authPage(el, 'login') },
  { re: /^\/signup$/, view: (el) => authPage(el, 'signup') },
  { re: /^\/create$/, view: (el) => createPage(el), auth: true },
  { re: /^\/dashboard$/, view: (el) => dashboardPage(el), auth: true },
  { re: /^\/profile$/, view: (el) => profilePage(el), auth: true },
  { re: /^\/events\/([^/]+)\/reveal$/, view: (el, id) => revealPage(el, id), auth: true },
  { re: /^\/events\/([^/]+)$/, view: (el, id) => eventPage(el, id), auth: true },
  { re: /^\/join\/([^/]+)$/, view: (el, token) => joinPage(el, token) },
];

export function navigate(path, { replace = false } = {}) {
  if (path === location.pathname + location.search) {
    render();
    return;
  }
  if (replace) history.replaceState({}, '', path);
  else history.pushState({}, '', path);
  render();
}

function notFound(el) {
  el.innerHTML = `
    <main class="auth-wrap">
      <div class="card card-pad auth-card" style="text-align:center">
        <span class="wordmark" style="font-size:38px;color:var(--red)">My Santa</span>
        <h1 style="margin-top:10px">This page wandered off</h1>
        <p class="lede">The page you were looking for is not here any more.</p>
        <a class="btn btn-primary" style="margin-top:22px" href="/">Back to the home page</a>
      </div>
    </main>`;
}

function errorPage(el, message) {
  el.innerHTML = `
    <main class="auth-wrap">
      <div class="card card-pad auth-card" style="text-align:center">
        <h1>Something went wrong</h1>
        <p class="lede">${message}</p>
        <a class="btn btn-primary" style="margin-top:22px" href="/dashboard">Back to my events</a>
      </div>
    </main>`;
}

async function render() {
  const path = location.pathname.replace(/\/+$/, '') || '/';
  window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });

  const route = routes.find((item) => item.re.test(path));
  if (!route) {
    notFound(root);
    return;
  }

  if (route.auth && !state.user) {
    navigate(`/login?next=${encodeURIComponent(path)}`, { replace: true });
    return;
  }

  const params = path.match(route.re).slice(1);
  try {
    await route.view(root, ...params);
  } catch (error) {
    console.error(error);
    if (error.status === 401) {
      state.user = null;
      navigate(`/login?next=${encodeURIComponent(path)}`, { replace: true });
      return;
    }
    if (error.status === 404) {
      notFound(root);
      return;
    }
    errorPage(root, error.message || 'Please try again in a moment.');
  }
}

document.addEventListener('click', async (event) => {
  const logout = event.target.closest('[data-action="logout"]');
  if (logout) {
    event.preventDefault();
    try {
      await api.logout();
    } catch {
      /* the cookie is cleared client-side either way */
    }
    state.user = null;
    toast('You are logged out. See you soon!');
    navigate('/');
    return;
  }

  const link = event.target.closest('a[href]');
  if (!link) return;
  const href = link.getAttribute('href');
  if (!href || href.startsWith('http') || href.startsWith('#') || href.startsWith('mailto:')) return;
  if (link.target && link.target !== '_self') return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
  event.preventDefault();
  navigate(href);
});

window.addEventListener('popstate', render);

async function boot() {
  try {
    const { user } = await api.me();
    state.user = user;
  } catch {
    state.user = null;
  }
  await render();
}

boot();
