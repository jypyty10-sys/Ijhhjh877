import { api, state } from '../api.js';
import { esc, topbar, icon, toast, dateLabel } from '../ui.js';

const STEPS = ['Event details', 'Participants', 'Review'];

export function createPage(root) {
  const draft = {
    name: '',
    date: '',
    groupName: '',
    budget: '',
    description: '',
    participants: [{ name: '', email: '' }, { name: '', email: '' }],
  };
  let step = 1;

  root.innerHTML = `
    <div class="app-shell">
      ${topbar(state.user, 'create')}
      <main class="page page-narrow">
        <div class="page-head">
          <div>
            <h1 class="page-title">Create Secret Santa</h1>
            <p class="page-sub">Three short steps and your exchange is ready to share.</p>
          </div>
        </div>
        <div class="wizard-steps" id="wizard-steps"></div>
        <div class="card card-pad" id="wizard-body"></div>
      </main>
    </div>`;

  const stepsHost = root.querySelector('#wizard-steps');
  const body = root.querySelector('#wizard-body');

  function renderSteps() {
    stepsHost.innerHTML = STEPS.map((label, index) => {
      const number = index + 1;
      const stateClass = number === step ? 'is-active' : number < step ? 'is-done' : '';
      return `<span class="wizard-step ${stateClass}"><span class="num">${number}</span>${label}</span>
        ${number < STEPS.length ? '<span class="wizard-sep"></span>' : ''}`;
    }).join('');
  }

  function renderBody() {
    renderSteps();

    if (step === 1) {
      body.innerHTML = `
        <form novalidate>
          <label class="field">
            <span class="field-label">Event name</span>
            <input class="input" name="name" value="${esc(draft.name)}" placeholder="Christmas at the Parkers" required>
          </label>
          <div class="field-row">
            <label class="field">
              <span class="field-label">Event date</span>
              <input class="input" name="date" type="date" value="${esc(draft.date)}">
            </label>
            <label class="field">
              <span class="field-label">Group name</span>
              <input class="input" name="groupName" value="${esc(draft.groupName)}" placeholder="The Parker family">
            </label>
          </div>
          <label class="field">
            <span class="field-label">Gift budget</span>
            <input class="input" name="budget" value="${esc(draft.budget)}" placeholder="€20 – €30">
          </label>
          <label class="field">
            <span class="field-label">Event description (optional)</span>
            <textarea class="input" name="description" placeholder="Secret Santa for the whole family — bring one wrapped gift and your best Christmas jumper.">${esc(draft.description)}</textarea>
          </label>
          <p class="form-error" hidden></p>
          <div class="wizard-foot">
            <span class="card-note">Step 1 of 3</span>
            <button class="btn btn-primary" type="submit">Continue</button>
          </div>
        </form>`;

      const form = body.querySelector('form');
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        const data = new FormData(form);
        draft.name = String(data.get('name') || '').trim();
        draft.date = String(data.get('date') || '');
        draft.groupName = String(data.get('groupName') || '').trim();
        draft.budget = String(data.get('budget') || '').trim();
        draft.description = String(data.get('description') || '').trim();

        if (!draft.name) {
          const error = body.querySelector('.form-error');
          error.textContent = 'Give your exchange a name first.';
          error.hidden = false;
          return;
        }
        step = 2;
        renderBody();
      });
      return;
    }

    if (step === 2) {
      body.innerHTML = `
        <h2 class="card-title">Who is taking part?</h2>
        <p class="card-note">You are already on the list as ${esc(state.user.name)}. Add everyone else — names alone are fine, an email just makes their invitation personal.</p>
        <div class="people-list" id="people-list"></div>
        <button class="btn btn-ghost btn-sm" style="margin-top:12px" type="button" id="add-person">${icon('plus', 15)} Add another person</button>
        <p class="form-hint">You can also add people later from the exchange page.</p>
        <div class="wizard-foot">
          <button class="btn btn-quiet" type="button" id="back">Back</button>
          <button class="btn btn-primary" type="button" id="next">Continue</button>
        </div>`;

      const list = body.querySelector('#people-list');

      const renderPeople = () => {
        list.innerHTML = draft.participants
          .map((person, index) => `
            <div class="person-row">
              <input class="input" data-index="${index}" data-field="name" value="${esc(person.name)}" placeholder="Name" aria-label="Participant ${index + 1} name">
              <input class="input person-email-input" data-index="${index}" data-field="email" type="email" value="${esc(person.email)}" placeholder="Email (optional)" aria-label="Participant ${index + 1} email">
              <button class="icon-btn" type="button" data-remove="${index}" aria-label="Remove participant ${index + 1}">${icon('close', 15)}</button>
            </div>`)
          .join('');
      };
      renderPeople();

      list.addEventListener('input', (event) => {
        const input = event.target.closest('input[data-index]');
        if (!input) return;
        draft.participants[Number(input.dataset.index)][input.dataset.field] = input.value;
      });

      list.addEventListener('click', (event) => {
        const remove = event.target.closest('[data-remove]');
        if (!remove) return;
        draft.participants.splice(Number(remove.dataset.remove), 1);
        if (!draft.participants.length) draft.participants.push({ name: '', email: '' });
        renderPeople();
      });

      body.querySelector('#add-person').addEventListener('click', () => {
        draft.participants.push({ name: '', email: '' });
        renderPeople();
        const inputs = list.querySelectorAll('input[data-field="name"]');
        inputs[inputs.length - 1]?.focus();
      });

      body.querySelector('#back').addEventListener('click', () => {
        step = 1;
        renderBody();
      });

      body.querySelector('#next').addEventListener('click', () => {
        step = 3;
        renderBody();
      });
      return;
    }

    const people = draft.participants.filter((person) => person.name.trim());
    body.innerHTML = `
      <h2 class="card-title">A last look before the magic</h2>
      <p class="card-note">Everything here can still be changed after you create the exchange.</p>
      <dl class="review-list">
        <div class="review-row"><dt>Event</dt><dd>${esc(draft.name)}</dd></div>
        <div class="review-row"><dt>Date</dt><dd>${esc(dateLabel(draft.date))}</dd></div>
        ${draft.groupName ? `<div class="review-row"><dt>Group</dt><dd>${esc(draft.groupName)}</dd></div>` : ''}
        ${draft.budget ? `<div class="review-row"><dt>Gift budget</dt><dd>${esc(draft.budget)}</dd></div>` : ''}
        <div class="review-row"><dt>People</dt><dd>${people.length + 1}</dd></div>
      </dl>
      ${draft.description ? `<p class="card-note" style="margin-top:16px">${esc(draft.description)}</p>` : ''}
      <p class="form-error" hidden></p>
      <div class="wizard-foot">
        <button class="btn btn-quiet" type="button" id="back">Back</button>
        <button class="btn btn-primary" type="button" id="create">${icon('gift', 17)} Create exchange</button>
      </div>`;

    body.querySelector('#back').addEventListener('click', () => {
      step = 2;
      renderBody();
    });

    body.querySelector('#create').addEventListener('click', async (event) => {
      const button = event.currentTarget;
      button.disabled = true;
      button.textContent = 'Creating…';
      try {
        const { event: created } = await api.createEvent({
          ...draft,
          participants: people,
        });
        toast('Your exchange is ready — now invite everyone!');
        history.pushState({}, '', `/events/${created.id}`);
        window.dispatchEvent(new PopStateEvent('popstate'));
      } catch (error) {
        const box = body.querySelector('.form-error');
        box.textContent = error.message;
        box.hidden = false;
        button.disabled = false;
        button.innerHTML = `${icon('gift', 17)} Create exchange`;
      }
    });
  }

  renderBody();
}
