// Live-Dashboard-Logik: holt den aktuellen Status von /api/portal?slug=... und
// rendert Route-Rail + Checkliste + Statuskarte entsprechend.

const PHASE_LABELS = ['Anfrage', 'Angebot', 'Vertrag', 'Objektübergabe', 'Ersteinsatz', 'Laufender Betrieb'];

const BASE_TASKS = [
  ['Anfrage erfasst (Firma, Ansprechpartner, Bedarf)', 'Termin für Objektbegehung vereinbart'],
  ['Objektbegehung durchgeführt', 'Leistungsverzeichnis & Preis kalkuliert', 'Angebot versendet'],
  ['Angebot angenommen', 'Dienstleistungsvertrag erstellt', 'Vertrag von beiden Seiten unterschrieben'],
  ['Schlüssel-/Zugangsübergabe dokumentiert', 'Reinigungsplan erstellt', 'Reinigungskraft eingeteilt & eingewiesen'],
  ['Erste Reinigung durchgeführt', 'Feedbackgespräch nach Erstreinigung'],
  ['Objekt in laufende Tourenplanung übernommen', 'Unterlagen im Kundenordner abgelegt', 'Regelmäßige Qualitätssicherung aktiv'],
];

const PHASE_HINTS = [
  'Ihre Anfrage ist bei uns eingegangen.',
  'Wir erstellen Ihr individuelles Reinigungskonzept.',
  'Formalitäten für den Start Ihrer Zusammenarbeit.',
  'Diese Schritte stimmen wir aktuell mit Ihnen ab.',
  'Ihr erster Reinigungstermin wird eng begleitet.',
  'Herzlich willkommen! Der Regelbetrieb läuft.',
];

function buildPhases(currentPhase) {
  return BASE_TASKS.map((tasks, i) => {
    const statuses = tasks.map((_, ti) => {
      if (i < currentPhase) return 'done';
      if (i === currentPhase) return ti === 0 ? 'active' : 'pending';
      return 'pending';
    });
    return {
      title: `Phase ${i + 1} · ${PHASE_LABELS[i]}`,
      hint: PHASE_HINTS[i],
      tasks: tasks.map((t, ti) => ({ t, s: statuses[ti] })),
    };
  });
}

function renderRail(phases, currentPhase, activeIdx) {
  document.querySelectorAll('.stop').forEach((el, i) => {
    el.classList.remove('done', 'current');
    if (i < currentPhase) el.classList.add('done');
    if (i === activeIdx) el.classList.add('current');
  });
  const pct = (currentPhase / (phases.length - 1)) * 100;
  document.getElementById('railFill').style.width = `calc(${pct}% * 0.94)`;
}

function renderPhase(phases, currentPhase, i) {
  const p = phases[i];
  document.getElementById('phaseTitle').textContent = p.title;
  document.getElementById('phaseHint').textContent = p.hint;
  document.getElementById('statPhase').textContent = `${currentPhase + 1} / ${phases.length}`;
  const list = document.getElementById('taskList');
  list.innerHTML = '';
  p.tasks.forEach((task) => {
    const row = document.createElement('div');
    row.className = 'task ' + (task.s === 'done' ? 'done' : task.s === 'active' ? 'active' : '');
    const tagHtml =
      task.s === 'done'
        ? `<span class="tag done">ERLEDIGT</span>`
        : task.s === 'active'
        ? `<span class="tag pending">IN ARBEIT</span>`
        : `<span class="tag open">OFFEN</span>`;
    row.innerHTML = `<div class="task-check"></div><div class="task-body"><strong>${task.t}</strong></div>${tagHtml}`;
    list.appendChild(row);
  });
  renderRail(phases, currentPhase, i);
}

function setText(id, value) {
  const el = document.getElementById(id);
  if (el && value !== null && value !== undefined && value !== '') el.textContent = value;
}

function showLiveBadge(ok) {
  const el = document.getElementById('liveBadge');
  if (!el) return;
  el.textContent = ok ? '● Live aus Notion' : '○ Zuletzt gespeicherter Stand';
  el.classList.toggle('live-ok', ok);
  el.classList.toggle('live-fallback', !ok);
}

async function initDashboard(slug, fallbackPhase) {
  let currentPhase = fallbackPhase;
  let phases = buildPhases(currentPhase);
  let activeIdx = currentPhase;

  document.querySelectorAll('.stop').forEach((el) => {
    el.addEventListener('click', () => {
      activeIdx = parseInt(el.dataset.i, 10);
      renderPhase(phases, currentPhase, activeIdx);
    });
  });

  renderPhase(phases, currentPhase, activeIdx);

  try {
    const res = await fetch(`/api/portal?slug=${encodeURIComponent(slug)}`, { cache: 'no-store' });
    if (!res.ok) throw new Error('bad status ' + res.status);
    const data = await res.json();

    currentPhase = typeof data.currentPhase === 'number' ? data.currentPhase : fallbackPhase;
    phases = buildPhases(currentPhase);
    activeIdx = currentPhase;
    renderPhase(phases, currentPhase, activeIdx);

    setText('nextStepValue', data.nextStep);
    setText('feeValue', data.fee);
    setText('startDateValue', data.startDate);
    if (data.updatedAt) {
      const d = new Date(data.updatedAt);
      setText('updatedValue', d.toLocaleDateString('de-DE') + ' ' + d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }));
    }
    showLiveBadge(true);
  } catch (err) {
    showLiveBadge(false);
    console.error('Live-Update fehlgeschlagen, zeige zuletzt gespeicherten Stand:', err);
  }

  const msgBtn = document.getElementById('msgBtn');
  const msgChoices = document.getElementById('msgChoices');
  if (msgBtn && msgChoices) {
    msgBtn.addEventListener('click', () => {
      const isHidden = msgChoices.hasAttribute('hidden');
      if (isHidden) {
        msgChoices.removeAttribute('hidden');
        msgBtn.setAttribute('aria-expanded', 'true');
      } else {
        msgChoices.setAttribute('hidden', '');
        msgBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }
}
