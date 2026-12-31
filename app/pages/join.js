import { api, state } from '../api.js';
import { esc, icon, snow, toast, dateLabel } from '../ui.js';

export async function joinPage(root, token) {
  root.innerHTML = `
    <div class="app-shell">
      <main class="auth-wrap">
        <div class="loading"><span class="spinner"></span> Opening your invitation…</div>
      </main>
    </div>`;

  let invite;
  try {
    const result = await api.invite(token);
    invite = result.invite;
  } catch (error) {
    root.innerHTML = `
      <div class="app-shell">
        <main class="auth-wrap">
          <div class="card card-pad auth-card" style="text-align:center">
            <span class="wordmark" style="font-size:38px;color:var(--red)">My Santa</span>
            <h1 style="margin-top:10px">Invitation not found</h1>
            <p class="lede">${esc(error.message)}</p>
            <a class="btn btn-primary" style="margin-top:22px" href="/">Back to the home page</a>
          </div>
        </main>
      </div>`;
    return;
  }

  const user = state.user;
  const next = `/join/${token}`;

  const head = `
    <div class="join-head">
      <div class="snow" aria-hidden="true">${snow(18)}</div>
      <h1>${esc(invite.name)}</h1>
      ${invite.groupName ? `<p class="group">${esc(invite.groupName)}</p>` : ''}
      <div class="event-meta" style="position:relative;z-index:2;margin-top:16px">
        <span class="chip">${esc(dateLabel(invite.date))}</span>
        <span class="chip">${invite.participantCount} people</span>
        ${invite.budget ? `<span class="chip">${esc(invite.budget)}</span>` : ''}
      </div>
    </div>`;

  const summary = `
    <p class="card-note" style="font-size:14px">
      ${esc(invite.hostName)} invited you to a Secret Santa gift exchange.
      ${invite.description ? `<br><br>${esc(invite.description)}` : ''}
    </p>`;

  if (user) {
    root.innerHTML = `
      <div class="app-shell">
        <main class="auth-wrap">
          <div class="card join-card">
            ${head}
            <div class="join-body">
              ${summary}
              <p class="form-error" hidden></p>
              <button class="btn btn-primary btn-block" style="margin-top:20px" type="button" id="join-btn">
                ${icon('gift', 17)} ${invite.alreadyJoined ? 'Open the exchange' : `Join as ${esc(user.name)}`}
              </button>
              <p class="form-foot">Logged in as ${esc(user.email)} · <a href="/dashboard">My events</a></p>
            </div>
          </div>
        </main>
      </div>`;

    const button = root.querySelector('#join-btn');
    const errorBox = root.querySelector('.form-error');

    button.addEventListener('click', async () => {
      if (invite.alreadyJoined) {
        history.pushState({}, '', `/events/${invite.id}`);
        window.dispatchEvent(new PopStateEvent('popstate'));
        return;
      }
      button.disabled = true;
      button.textContent = 'Joining…';
      try {
        const result = await api.join(token);
        toast('You are in! Merry Christmas.');
        history.pushState({}, '', `/events/${result.eventId}`);
        window.dispatchEvent(new PopStateEvent('popstate'));
      } catch (error) {
        errorBox.textContent = error.message;
        errorBox.hidden = false;
        button.disabled = false;
        button.innerHTML = `${icon('gift', 17)} Join the exchange`;
      }
    });
    return;
  }

  root.innerHTML = `
    <div class="app-shell">
      <main class="auth-wrap">
        <div class="card join-card">
          ${head}
          <div class="join-body">
            ${summary}
            <h2 class="card-title" style="margin-top:20px">Join the exchange</h2>
            <p class="card-note">Create a quick account so your Secret Santa stays private.</p>
            <form id="join-form" style="margin-top:16px" novalidate>
              <label class="field">
                <span class="field-label">Your name</span>
                <input class="input" name="name" autocomplete="name" placeholder="Jamie Parker" required>
              </label>
              <label class="field">
                <span class="field-label">Email</span>
                <input class="input" name="email" type="email" autocomplete="email" placeholder="you@example.com" required>
              </label>
              <label class="field">
                <span class="field-label">Password</span>
                <input class="input" name="password" type="password" autocomplete="new-password" placeholder="At least 8 characters" required>
              </label>
              <p class="form-error" hidden></p>
              <button class="btn btn-primary btn-block" type="submit">${icon('gift', 17)} Join and see the exchange</button>
            </form>
            <p class="form-foot">Already have an account?
              <a href="/login?next=${encodeURIComponent(next)}">Log in</a>
            </p>
          </div>
        </div>
      </main>
    </div>`;

  const form = root.querySelector('#join-form');
  const errorBox = root.querySelector('.form-error');
  const button = form.querySelector('button[type="submit"]');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    errorBox.hidden = true;
    const data = new FormData(form);
    button.disabled = true;
    button.textContent = 'Joining…';
    try {
      const { user: created } = await api.signup({
        name: String(data.get('name') || '').trim(),
        email: String(data.get('email') || '').trim(),
        password: String(data.get('password') || ''),
      });
      state.user = created;
      const result = await api.join(token);
      toast('You are in! Merry Christmas.');
      history.pushState({}, '', `/events/${result.eventId}`);
      window.dispatchEvent(new PopStateEvent('popstate'));
    } catch (error) {
      errorBox.textContent = error.message;
      errorBox.hidden = false;
      button.disabled = false;
      button.innerHTML = `${icon('gift', 17)} Join and see the exchange`;
    }
  });
}
