import { api } from '../api.js';
import { esc, icon, snow, toast } from '../ui.js';

const giftSvg = `
  <svg viewBox="0 0 200 210" aria-hidden="true" focusable="false">
    <ellipse cx="100" cy="196" rx="66" ry="9" fill="rgba(0,0,0,0.22)" />
    <g class="box">
      <rect x="34" y="92" width="132" height="94" rx="10" fill="#FFF8F3" />
      <rect x="90" y="92" width="20" height="94" fill="#D9232E" />
    </g>
    <g class="lid">
      <rect x="24" y="64" width="152" height="32" rx="9" fill="#FFF8F3" />
      <rect x="90" y="64" width="20" height="32" fill="#D9232E" />
      <path d="M100 64c-4-18-18-28-30-22s-2 22 30 22Z" fill="#F5C4C4" />
      <path d="M100 64c4-18 18-28 30-22s2 22-30 22Z" fill="#F5C4C4" />
      <circle cx="100" cy="62" r="7" fill="#E9AFAF" />
    </g>
  </svg>`;

export async function revealPage(root, id) {
  root.innerHTML = `
    <div class="reveal-page">
      <div class="reveal-inner">
        <div class="loading" style="color:rgba(255,255,255,.85)">
          <span class="spinner"></span> Finding your Secret Santa…
        </div>
      </div>
    </div>`;

  let event;
  let receiver;
  try {
    const [eventResult, assignmentResult] = await Promise.all([api.event(id), api.assignment(id)]);
    event = eventResult.event;
    receiver = assignmentResult.receiver;
  } catch (error) {
    root.innerHTML = `
      <div class="reveal-page">
        <div class="reveal-inner">
          <span class="eyebrow">${esc(error.status === 409 ? 'Not yet' : 'One moment')}</span>
          <h1>${error.status === 409 ? 'The names are not drawn yet' : 'We could not reveal your Santa'}</h1>
          <p class="lede">${esc(error.message)}</p>
          <div class="reveal-actions">
            <a class="btn btn-light btn-sm" href="/events/${esc(id)}">Back to the exchange</a>
            <a class="btn btn-ghost btn-sm" href="/dashboard">My events</a>
          </div>
        </div>
      </div>`;
    return;
  }

  const wishlist = receiver.wishlist || [];
  const wishlistHtml = wishlist.length
    ? wishlist.map((item) => `
        <div class="wish-item">
          <h4>${esc(item.title)}</h4>
          ${item.description ? `<p>${esc(item.description)}</p>` : ''}
          ${item.url ? `<a href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">${esc(item.url)}</a>` : ''}
        </div>`).join('')
    : '<p class="wish-empty" style="color:rgba(255,255,255,.7)">No wishlist yet — surprise them with something thoughtful.</p>';

  root.innerHTML = `
    <div class="reveal-page">
      <div class="snow" aria-hidden="true">${snow(38)}</div>
      <div class="reveal-inner">
        <span class="eyebrow">${esc(event.name)}${event.groupName ? ` · ${esc(event.groupName)}` : ''}</span>
        <h1 id="reveal-heading">Your Secret Santa recipient is…</h1>

        <div class="gift-box" id="gift">${giftSvg}</div>

        <div id="reveal-result" hidden>
          <div class="reveal-name">${esc(receiver.name)}</div>
          <p class="lede">Keep it a secret — and make their Christmas a little brighter.</p>
          <div class="wishlist" style="margin-top:24px;text-align:left">
            <h2 class="card-title" style="color:#fff;font-size:16px;margin-bottom:6px">${esc(receiver.name.split(' ')[0])}’s wishlist</h2>
            ${wishlistHtml}
          </div>
        </div>

        <div class="reveal-actions">
          <button class="btn btn-light" type="button" id="unwrap">${icon('gift', 17)} Unwrap my Secret Santa</button>
          <a class="btn btn-ghost btn-sm" href="/events/${esc(id)}">Back to the exchange</a>
        </div>
      </div>
    </div>`;

  const gift = root.querySelector('#gift');
  const button = root.querySelector('#unwrap');
  const result = root.querySelector('#reveal-result');
  const heading = root.querySelector('#reveal-heading');

  button.addEventListener('click', () => {
    button.disabled = true;
    button.textContent = 'Unwrapping…';
    gift.classList.add('is-shaking');
    window.setTimeout(() => {
      gift.classList.add('is-open');
      heading.textContent = 'Ho ho ho! You are treating';
      result.hidden = false;
      button.remove();
      toast('Merry Christmas! Your Secret Santa is revealed.');
    }, 1500);
  });
}
