import { api, state } from '../api.js';
import { esc, dateLabel, countdown, topbar, icon, toast } from '../ui.js';

function eventCard(event) {
  const timing = countdown(event.date);
  const timingLabel = !timing
    ? 'Date to be decided'
    : timing.past
      ? 'Already celebrated'
      : timing.days === 0
        ? 'Today!'
        : `${timing.days} day${timing.days === 1 ? '' : 's'} to go`;

  return `
    <a class="event-card" href="/events/${esc(event.id)}">
      <div class="event-meta">
        <span class="chip">${event.role === 'host' ? 'You host' : 'You joined'}</span>
        ${event.drawn
          ? '<span class="chip chip-ok">Names drawn</span>'
          : '<span class="chip chip-wait">Awaiting draw</span>'}
      </div>
      <h3>${esc(event.name)}</h3>
      <div class="event-meta">
        <span class="chip chip-neutral">${esc(dateLabel(event.date))}</span>
        <span class="chip chip-neutral">${event.participantCount} ${event.participantCount === 1 ? 'person' : 'people'}</span>
        ${event.budget ? `<span class="chip chip-neutral">${esc(event.budget)}</span>` : ''}
      </div>
      <div class="card-foot">
        <span class="card-note">${esc(timingLabel)}</span>
        <span class="chip">Open ${icon('arrow', 13)}</span>
      </div>
    </a>`;
}

export async function dashboardPage(root) {
  root.innerHTML = `
    <div class="app-shell">
      ${topbar(state.user, 'dashboard')}
      <main class="page">
        <div class="page-head">
          <div>
            <h1 class="page-title">My Events</h1>
            <p class="page-sub">Every exchange you host or take part in, all in one festive place.</p>
          </div>
          <a class="btn btn-primary" href="/create">${icon('plus', 17)} New exchange</a>
        </div>
        <div class="event-grid">
          <div class="skeleton"></div>
          <div class="skeleton"></div>
        </div>
      </main>
    </div>`;

  const grid = root.querySelector('.event-grid');

  try {
    const { events } = await api.events();
    if (!grid.isConnected) return;

    if (!events.length) {
      grid.outerHTML = `
        <div class="empty">
          <h3>No exchanges yet</h3>
          <p>Start your first Secret Santa, invite the people you love and let the magic begin.</p>
          <a class="btn btn-primary" href="/create">${icon('gift', 17)} Create Secret Santa</a>
        </div>`;
      return;
    }

    const upcoming = events.filter((event) => !event.drawn);
    const drawn = events.filter((event) => event.drawn);
    const section = (title, list) =>
      list.length
        ? `<section style="margin-bottom:34px">
             <h2 class="card-title" style="margin-bottom:14px">${title}</h2>
             <div class="event-grid">${list.map(eventCard).join('')}</div>
           </section>`
        : '';

    root.querySelector('.event-grid').outerHTML = `
      ${section('Upcoming Secret Santa events', upcoming)}
      ${section('Already drawn', drawn)}`;
  } catch (error) {
    if (!grid.isConnected) return;
    toast(error.message, 'error');
    grid.outerHTML = '<p class="card-note">We could not load your events. Please refresh the page.</p>';
  }
}
