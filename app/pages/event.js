import { api, state } from '../api.js';
import { esc, initials, topbar, icon, toast, dateLabel, countdown, snow, confirmDialog } from '../ui.js';

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const field = document.createElement('textarea');
    field.value = text;
    field.style.position = 'fixed';
    field.style.opacity = '0';
    document.body.append(field);
    field.select();
    const ok = document.execCommand('copy');
    field.remove();
    return ok;
  }
}

export async function eventPage(root, id) {
  root.innerHTML = `
    <div class="app-shell">
      ${topbar(state.user, 'dashboard')}
      <main class="page">
        <div class="loading"><span class="spinner"></span>Opening your exchange…</div>
      </main>
    </div>`;

  const { event } = await api.event(id);
  renderEvent(root, event);
}

function renderEvent(root, event) {
  const inviteUrl = `${location.origin}/join/${event.inviteToken}`;
  const canEdit = event.isHost && !event.drawn;
  const timing = countdown(event.date);
  const wishlist = event.me?.wishlist || [];

  const people = event.participants
    .map((person) => `
      <li class="person">
        <span class="avatar" style="width:32px;height:32px;font-size:12px">${esc(initials(person.name))}</span>
        <div style="min-width:0">
          <div class="person-name">${esc(person.name)}${person.isMe ? ' <span class="chip chip-neutral">You</span>' : ''}${person.isHost ? ' <span class="chip">Host</span>' : ''}</div>
          <div class="person-email">${esc(person.email || (person.status === 'joined' ? 'Joined the exchange' : 'Invitation sent'))}</div>
        </div>
        <div class="spacer"></div>
        <span class="chip ${person.status === 'joined' ? 'chip-ok' : 'chip-wait'}">${person.status === 'joined' ? 'Joined' : 'Invited'}</span>
        ${canEdit && !person.isHost
          ? `<button class="icon-btn" type="button" data-remove-person="${esc(person.id)}" aria-label="Remove ${esc(person.name)}">${icon('close', 14)}</button>`
          : ''}
      </li>`)
    .join('');

  const wishRows = wishlist.length
    ? wishlist.map((item, index) => `
        <div class="wish-item">
          <div style="display:flex;gap:10px;align-items:flex-start">
            <div style="flex:1;min-width:0">
              <h4>${esc(item.title)}</h4>
              ${item.description ? `<p>${esc(item.description)}</p>` : ''}
              ${item.url ? `<a href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">${esc(item.url)}</a>` : ''}
            </div>
            <button class="icon-btn" type="button" data-wish-remove="${index}" aria-label="Remove ${esc(item.title)}">${icon('close', 14)}</button>
          </div>
        </div>`).join('')
    : '<p class="wish-empty">No ideas yet. Add a few gift ideas so your Secret Santa knows what you love.</p>';

  const countdownCard = timing && !timing.past
    ? `<div class="countdown">
         <div class="countdown-unit"><strong>${timing.days}</strong><span>Days</span></div>
         <div class="countdown-unit"><strong>${timing.hours}</strong><span>Hours</span></div>
         <div class="countdown-unit"><strong>${timing.minutes}</strong><span>Minutes</span></div>
       </div>`
    : `<p class="card-note">${event.date ? 'This celebration has already happened.' : 'No date set for this exchange yet.'}</p>`;

  const drawCard = (() => {
    if (event.drawn) {
      return `
        <h2 class="card-title">The names are drawn</h2>
        <p class="card-note">Everyone can reveal their Secret Santa privately. Nobody else can see who you got.</p>
        <a class="btn btn-primary btn-block" style="margin-top:14px" href="/events/${esc(event.id)}/reveal">${icon('gift', 17)} Reveal my Secret Santa</a>`;
    }
    if (event.isHost) {
      const ready = event.participantCount >= 3;
      return `
        <h2 class="card-title">Draw the names</h2>
        <p class="card-note">${ready
          ? 'Once you draw, everyone receives one person at random — and never themselves.'
          : 'You need at least three people before the names can be drawn.'}</p>
        <button class="btn btn-primary btn-block" style="margin-top:14px" type="button" data-draw ${ready ? '' : 'disabled'}>
          ${icon('snow', 17)} Draw the names
        </button>`;
    }
    return `
      <h2 class="card-title">Waiting for the draw</h2>
      <p class="card-note">Your host will draw the names soon. You will reveal your Secret Santa here.</p>`;
  })();

  root.innerHTML = `
    <div class="app-shell">
      ${topbar(state.user, 'dashboard')}
      <main class="page">
        <section class="event-hero">
          <div class="snow" aria-hidden="true">${snow(24)}</div>
          <h1>${esc(event.name)}</h1>
          ${event.groupName ? `<p class="group">${esc(event.groupName)}</p>` : ''}
          <div class="event-meta">
            <span class="chip">${icon('calendar', 13)} ${esc(dateLabel(event.date))}</span>
            <span class="chip">${icon('users', 13)} ${event.participantCount} people</span>
            ${event.budget ? `<span class="chip">${icon('wallet', 13)} ${esc(event.budget)}</span>` : ''}
            <span class="chip">${event.drawn ? 'Names drawn' : 'Awaiting draw'}</span>
          </div>
          ${event.description ? `<p class="lede" style="position:relative;z-index:2;margin-top:16px;max-width:56ch;font-size:14px;font-weight:300;line-height:1.65;color:rgba(255,255,255,.9)">${esc(event.description)}</p>` : ''}
          <div class="hero-actions">
            <button class="btn btn-light btn-sm" type="button" data-copy>${icon('copy', 15)} Copy invitation link</button>
            <button class="btn btn-ghost btn-sm" type="button" data-share>${icon('share', 15)} Share</button>
            ${event.drawn ? `<a class="btn btn-light btn-sm" href="/events/${esc(event.id)}/reveal">${icon('gift', 15)} Reveal my Secret Santa</a>` : ''}
          </div>
        </section>

        <div class="grid-two" style="margin-top:24px">
          <div class="stack">
            <section class="card card-pad">
              <h2 class="card-title">Who is joining</h2>
              <p class="card-note">${event.joinedCount} of ${event.participantCount} people have joined.</p>
              <ul class="people">${people}</ul>
              ${canEdit ? `
                <form id="add-person-form" style="margin-top:18px">
                  <div class="person-row">
                    <input class="input" name="name" placeholder="Name" aria-label="New participant name" required>
                    <input class="input person-email-input" name="email" type="email" placeholder="Email (optional)" aria-label="New participant email">
                    <button class="icon-btn" type="submit" aria-label="Add person">${icon('plus', 15)}</button>
                  </div>
                  <p class="form-error" hidden></p>
                </form>` : ''}
            </section>

            ${event.me ? `
              <section class="card card-pad">
                <h2 class="card-title">My wishlist</h2>
                <p class="card-note">Your Secret Santa sees this list — and nobody else does.</p>
                <div class="wishlist" id="my-wishlist">${wishRows}</div>
                <form id="wish-form" style="margin-top:16px">
                  <div class="field">
                    <input class="input" name="title" placeholder="Gift idea (a wool scarf, a book about the sea…)" aria-label="Gift idea" required>
                  </div>
                  <div class="field">
                    <textarea class="input" name="description" placeholder="A little more detail (optional)" aria-label="Gift details"></textarea>
                  </div>
                  <div class="field">
                    <input class="input" name="url" type="url" placeholder="Link to the product (optional)" aria-label="Product link">
                  </div>
                  <p class="form-error" hidden></p>
                  <button class="btn btn-ghost btn-sm" type="submit">${icon('plus', 15)} Add idea</button>
                </form>
              </section>` : ''}
          </div>

          <div class="stack">
            <section class="card card-pad">
              <h2 class="card-title">Countdown</h2>
              <p class="card-note">${esc(dateLabel(event.date))}</p>
              ${countdownCard}
            </section>

            <section class="card card-pad">
              <h2 class="card-title">Invitation link</h2>
              <p class="card-note">Send this link to everyone you want to include. They can join in one tap.</p>
              <div class="invite-box">
                <input class="input" id="invite-url" value="${esc(inviteUrl)}" readonly aria-label="Invitation link">
                <button class="btn btn-ghost btn-sm" type="button" data-copy>${icon('copy', 15)} Copy</button>
              </div>
            </section>

            <section class="card card-pad">${drawCard}</section>

            ${event.isHost ? `
              <section class="card card-pad">
                <h2 class="card-title">Host tools</h2>
                <p class="card-note">Deleting removes the exchange, its wishlists and its assignments for everyone.</p>
                <button class="btn btn-quiet" type="button" data-delete style="color:var(--red-deep);margin-top:10px">
                  ${icon('trash', 15)} Delete this exchange
                </button>
              </section>` : ''}
          </div>
        </div>
      </main>
    </div>`;

  const refresh = async () => {
    const { event: fresh } = await api.event(event.id);
    renderEvent(root, fresh);
  };

  root.querySelectorAll('[data-copy]').forEach((button) => {
    button.addEventListener('click', async () => {
      const ok = await copyText(inviteUrl);
      toast(ok ? 'Invitation link copied.' : 'Copy the link from the box below.', ok ? 'ok' : 'error');
    });
  });

  root.querySelector('[data-share]')?.addEventListener('click', async () => {
    const payload = {
      title: event.name,
      text: `You are invited to ${event.name} on My Santa!`,
      url: inviteUrl,
    };
    if (navigator.share) {
      try {
        await navigator.share(payload);
        return;
      } catch {
        /* the user dismissed the share sheet */
      }
    }
    const ok = await copyText(inviteUrl);
    toast(ok ? 'Invitation link copied — ready to paste anywhere.' : 'Copy the link from the box below.', ok ? 'ok' : 'error');
  });

  root.querySelector('#add-person-form')?.addEventListener('submit', async (event_) => {
    event_.preventDefault();
    const form = event_.currentTarget;
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const email = String(data.get('email') || '').trim();
    if (!name) return;
    try {
      await api.addParticipant(event.id, { name, email });
      toast(`${name} was added to the exchange.`);
      await refresh();
    } catch (error) {
      const box = form.querySelector('.form-error');
      box.textContent = error.message;
      box.hidden = false;
    }
  });

  root.querySelectorAll('[data-remove-person]').forEach((button) => {
    button.addEventListener('click', async () => {
      try {
        await api.removeParticipant(event.id, button.dataset.removePerson);
        toast('Person removed.');
        await refresh();
      } catch (error) {
        toast(error.message, 'error');
      }
    });
  });

  root.querySelector('[data-draw]')?.addEventListener('click', async (event_) => {
    const button = event_.currentTarget;
    const confirmed = await confirmDialog({
      title: 'Draw the names?',
      message: 'Everyone receives one person at random, and never themselves. This cannot be undone.',
      confirmLabel: 'Draw the names',
    });
    if (!confirmed) return;
    button.disabled = true;
    button.textContent = 'Drawing…';
    try {
      await api.draw(event.id);
      toast('The names are drawn. Merry Christmas!');
      await refresh();
    } catch (error) {
      toast(error.message, 'error');
      button.disabled = false;
      button.innerHTML = `${icon('snow', 17)} Draw the names`;
    }
  });

  root.querySelectorAll('[data-wish-remove]').forEach((button) => {
    button.addEventListener('click', async () => {
      const index = Number(button.dataset.wishRemove);
      const next = wishlist.filter((_, position) => position !== index);
      try {
        await api.saveWishlist(event.id, next);
        toast('Wishlist updated.');
        await refresh();
      } catch (error) {
        toast(error.message, 'error');
      }
    });
  });

  root.querySelector('#wish-form')?.addEventListener('submit', async (event_) => {
    event_.preventDefault();
    const form = event_.currentTarget;
    const data = new FormData(form);
    const title = String(data.get('title') || '').trim();
    if (!title) return;
    const next = [
      ...wishlist,
      {
        title,
        description: String(data.get('description') || '').trim(),
        url: String(data.get('url') || '').trim(),
      },
    ];
    try {
      await api.saveWishlist(event.id, next);
      toast('Idea added to your wishlist.');
      await refresh();
    } catch (error) {
      const box = form.querySelector('.form-error');
      box.textContent = error.message;
      box.hidden = false;
    }
  });

  root.querySelector('[data-delete]')?.addEventListener('click', async () => {
    const confirmed = await confirmDialog({
      title: `Delete “${event.name}”?`,
      message: 'This removes the exchange, its wishlists and its assignments for everyone.',
      confirmLabel: 'Delete exchange',
      danger: true,
    });
    if (!confirmed) return;
    try {
      await api.deleteEvent(event.id);
      toast('Exchange deleted.');
      history.pushState({}, '', '/dashboard');
      window.dispatchEvent(new PopStateEvent('popstate'));
    } catch (error) {
      toast(error.message, 'error');
    }
  });
}
