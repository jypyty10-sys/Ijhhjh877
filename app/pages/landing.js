import { state } from '../api.js';
import { icon, snow, footer } from '../ui.js';
import { mountSantaVideo } from '../santa-video.js';

const scenery = () => `
  <svg viewBox="0 0 1200 760" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="hillFade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#8e1720" stop-opacity="0.5" />
        <stop offset="1" stop-color="#8e1720" stop-opacity="0.08" />
      </linearGradient>
    </defs>
    <path d="M-40 700 L150 566 L268 660 L400 552 L560 690 L742 604 L902 700 L1080 620 L1240 706 L1240 800 L-40 800 Z"
      fill="url(#hillFade)" opacity="0.55" />
    <g fill="#8e1720" opacity="0.22">
      <path d="M118 690 L152 600 L186 690 Z" />
      <path d="M132 640 L152 584 L172 640 Z" />
      <path d="M62 704 L96 622 L130 704 Z" />
      <path d="M20 712 L46 646 L72 712 Z" />
      <path d="M1078 706 L1108 626 L1138 706 Z" />
      <path d="M1128 712 L1156 646 L1184 712 Z" />
    </g>
  </svg>`;

const deco = () => `
  <div class="hero-deco" aria-hidden="true">
    <svg viewBox="0 0 1200 760" preserveAspectRatio="none" fill="none" focusable="false">
      <path d="M292 452 C 232 522 206 606 214 700" stroke="rgba(255,255,255,0.36)" stroke-width="1" />
      <path d="M330 436 C 500 528 706 566 930 646" stroke="rgba(255,255,255,0.28)" stroke-width="1" />
    </svg>
    <div class="gift-badge">Gift<br />Ideas</div>
    <span class="deco-dot small"></span>
    <span class="deco-gift">${icon('gift', 14)}</span>
    <span class="deco-card">${icon('heart', 15)}</span>
  </div>`;

const stepCard = (number, title, text, iconName) => `
  <li class="step">
    <span class="step-number">${number}</span>
    <span class="step-icon">${icon(iconName, 21)}</span>
    <h3>${title}</h3>
    <p>${text}</p>
  </li>`;

const reason = (iconName, title, text) => `
  <li class="reason">
    <span class="reason-icon">${icon(iconName, 19)}</span>
    <div>
      <h3>${title}</h3>
      <p>${text}</p>
    </div>
  </li>`;

export function landing(root) {
  const user = state.user;

  root.innerHTML = `
  <div class="landing">
    <section class="hero-card">
      <div class="hero-scenery">${scenery()}</div>
      <div class="hero-vignette"></div>
      <div class="snow" aria-hidden="true">${snow(46)}</div>

      <header class="site-header">
        <a class="logo" href="/">My Santa</a>
        <nav class="nav" aria-label="Main">
          ${user
            ? `<a class="nav-link" href="/dashboard">Dashboard</a>`
            : `<a class="nav-link" href="/login">Log in</a>`}
          <a class="nav-join" href="${user ? '/create' : '/signup'}">${user ? 'Create' : 'Join'}</a>
        </nav>
      </header>

      <div class="hero-stage">
        <h1 class="hero-title">Secret Santa</h1>
        <div class="hero-santa-video" data-santa-video role="group"
             aria-label="Santa Claus turning his head — drag left or right to turn it yourself">
          <video src="/assets/santa-rotation.mp4" muted playsinline loop preload="auto" autoplay
                 disablepictureinpicture disableremoteplayback aria-hidden="true"></video>
        </div>
        ${deco()}

        <aside class="hero-aside">
          <h2>Invite friends<br />and family</h2>
          <p>Bring everyone together for a fun and simple Secret Santa gift exchange. Make every celebration more joyful and memorable.</p>
          <a class="aside-link" href="/create">Invite friends</a>
        </aside>

        <a class="hero-cta" href="/create">Create Secret Santa</a>
      </div>
    </section>

    <section class="section section-warm" id="how-it-works">
      <div class="section-head">
        <span class="eyebrow">Three little steps</span>
        <h2>How Secret Santa Works</h2>
        <p>No spreadsheets, no paper slips, no awkward group chats. Just one beautiful exchange everyone remembers.</p>
      </div>
      <ol class="steps">
        ${stepCard('01', 'Create Your Event', 'Set up your Christmas gift exchange in a couple of minutes — a name, a date and a budget.', 'gift')}
        ${stepCard('02', 'Invite Your Friends', 'Share one invitation link and everyone joins in a single tap, on any device.', 'mail')}
        ${stepCard('03', 'Discover Your Santa', 'A private random draw reveals who you are treating — and keeps every other name secret.', 'snow')}
      </ol>
    </section>

    <section class="section section-cream">
      <div class="section-head">
        <span class="eyebrow">Why My Santa</span>
        <h2>Make Christmas More Magical</h2>
        <p>Everything a thoughtful gift exchange needs, wrapped in one calm, festive place.</p>
      </div>
      <ul class="reasons">
        ${reason('sparkle', 'Easy event creation', 'Name it, date it, set a budget. Done before the cocoa cools.')}
        ${reason('lock', 'Private random assignments', 'Names are drawn on our server, so nobody can peek at another person’s match.')}
        ${reason('share', 'Simple invitations', 'One link for the whole group, with live join status for the host.')}
        ${reason('list', 'Personalised wishlists', 'Add gift ideas and see exactly what your Secret Santa person hopes for.')}
        ${reason('users', 'Fun group experiences', 'Countdowns, a magical reveal and a little festive sparkle for every exchange.')}
      </ul>
    </section>

    <section class="section section-warm" style="padding-top:0">
      <div class="final-cta">
        <div class="snow" aria-hidden="true">${snow(30)}</div>
        <h2>Ready for a Little Christmas Magic?</h2>
        <p>Bring your friends and family together and create unforgettable Christmas memories.</p>
        <a class="btn btn-light" href="/create">Create Your Secret Santa</a>
      </div>
    </section>

    ${footer()}
  </div>`;

  const title = root.querySelector('.hero-title');
  if (title) title.setAttribute('aria-label', 'Secret Santa');

  mountSantaVideo(root.querySelector('[data-santa-video]'));
}
