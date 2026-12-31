import { api, state } from '../api.js';
import { esc, initials, topbar, toast, icon } from '../ui.js';

export function profilePage(root) {
  const user = state.user;

  root.innerHTML = `
    <div class="app-shell">
      ${topbar(user, 'profile')}
      <main class="page page-narrow">
        <div class="page-head">
          <div>
            <h1 class="page-title">Your profile</h1>
            <p class="page-sub">The name and email your friends see when they invite you to an exchange.</p>
          </div>
        </div>

        <div class="card card-pad">
          <div style="display:flex;align-items:center;gap:14px;margin-bottom:24px">
            <span class="avatar" style="width:52px;height:52px;font-size:17px">${esc(initials(user.name))}</span>
            <div>
              <div style="font-weight:600;font-size:16px">${esc(user.name)}</div>
              <div style="font-size:13px;color:var(--ink-soft)">${esc(user.email)}</div>
            </div>
          </div>

          <form novalidate>
            <label class="field">
              <span class="field-label">Display name</span>
              <input class="input" name="name" value="${esc(user.name)}" autocomplete="name" required>
            </label>
            <label class="field">
              <span class="field-label">Email</span>
              <input class="input" value="${esc(user.email)}" disabled>
            </label>
            <p class="form-error" hidden></p>
            <button class="btn btn-primary" type="submit">Save changes</button>
          </form>
        </div>

        <div class="card card-pad" style="margin-top:20px">
          <h2 class="card-title">Session</h2>
          <p class="card-note">Log out on this device. Your exchanges stay exactly where they are.</p>
          <button class="btn btn-ghost btn-sm" style="margin-top:14px" data-action="logout">${icon('logout', 16)} Log out</button>
        </div>
      </main>
    </div>`;

  const form = root.querySelector('form');
  const errorBox = root.querySelector('.form-error');
  const button = form.querySelector('button[type="submit"]');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    errorBox.hidden = true;
    const name = String(new FormData(form).get('name') || '').trim();
    if (!name) {
      errorBox.textContent = 'Please tell us your name.';
      errorBox.hidden = false;
      return;
    }
    button.disabled = true;
    try {
      const { user: updated } = await api.updateProfile({ name });
      state.user = updated;
      toast('Profile saved.');
      profilePage(root);
    } catch (error) {
      errorBox.textContent = error.message;
      errorBox.hidden = false;
    } finally {
      button.disabled = false;
    }
  });
}
