import { api, state } from '../api.js';
import { toast } from '../ui.js';

export function authPage(root, mode) {
  const signup = mode === 'signup';
  const params = new URLSearchParams(location.search);
  const next = params.get('next') || '/dashboard';
  const switchHref = (path) =>
    next && next !== '/dashboard' ? `${path}?next=${encodeURIComponent(next)}` : path;

  root.innerHTML = `
    <div class="app-shell">
      <main class="auth-wrap">
        <div class="card card-pad auth-card">
          <a class="wordmark" href="/">My Santa</a>
          <h1>${signup ? 'Join the Christmas fun' : 'Welcome back'}</h1>
          <p class="lede">${signup
            ? 'Create your account to start a Secret Santa or to join an exchange you were invited to.'
            : 'Log in to see your exchanges, your wishlist and your Secret Santa.'}</p>

          <form class="auth-form" novalidate>
            ${signup
              ? `<label class="field">
                   <span class="field-label">Your name</span>
                   <input class="input" name="name" autocomplete="name" placeholder="Jamie Parker" required>
                 </label>`
              : ''}
            <label class="field">
              <span class="field-label">Email</span>
              <input class="input" name="email" type="email" autocomplete="email" placeholder="you@example.com" required>
            </label>
            <label class="field">
              <span class="field-label">Password</span>
              <input class="input" name="password" type="password"
                     autocomplete="${signup ? 'new-password' : 'current-password'}"
                     placeholder="${signup ? 'At least 8 characters' : 'Your password'}" required>
            </label>
            <p class="form-error" hidden></p>
            <button class="btn btn-primary btn-block" type="submit">${signup ? 'Create account' : 'Log in'}</button>
          </form>

          <p class="form-foot">${signup
            ? `Already have an account? <a href="${switchHref('/login')}">Log in</a>`
            : `New here? <a href="${switchHref('/signup')}">Create an account</a>`}</p>
        </div>
      </main>
    </div>`;

  const form = root.querySelector('form');
  const errorBox = root.querySelector('.form-error');
  const button = form.querySelector('button[type="submit"]');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    errorBox.hidden = true;
    const data = new FormData(form);
    const payload = {
      email: String(data.get('email') || '').trim(),
      password: String(data.get('password') || ''),
    };
    if (signup) payload.name = String(data.get('name') || '').trim();

    button.disabled = true;
    button.textContent = signup ? 'Creating your account…' : 'Logging in…';
    try {
      const result = signup ? await api.signup(payload) : await api.login(payload);
      state.user = result.user;
      toast(signup ? `Welcome to My Santa, ${result.user.name}!` : `Welcome back, ${result.user.name}!`);
      history.pushState({}, '', next);
      window.dispatchEvent(new PopStateEvent('popstate'));
    } catch (error) {
      errorBox.textContent = error.message;
      errorBox.hidden = false;
      button.disabled = false;
      button.textContent = signup ? 'Create account' : 'Log in';
    }
  });
}
