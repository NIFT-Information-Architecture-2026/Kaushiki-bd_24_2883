/* ==========================================================================
   Tasks & Agenda Module (Main Page)
   Work-Study-Life Sanctuary
   ========================================================================== */

let selectedMainDate = new Date();

function formatDateStr(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getOrdinalSuffix(day) {
  if (day > 3 && day < 21) return 'th';
  switch (day % 10) {
    case 1: return 'st';
    case 2: return 'nd';
    case 3: return 'rd';
    default: return 'th';
  }
}

function renderMainWeekStrip() {
  const monthLabel = document.getElementById('main-month-label');
  const weekRow = document.getElementById('main-week-days-row');
  const dateHeader = document.getElementById('main-date-header');
  if (!weekRow) return;

  const monthNamesFull = [
    'JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
    'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'
  ];
  const dayNamesFull = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const dayNamesShort = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  if (monthLabel) {
    monthLabel.textContent = monthNamesFull[selectedMainDate.getMonth()];
  }

  if (dateHeader) {
    const dNum = selectedMainDate.getDate();
    dateHeader.textContent = `${dayNamesFull[selectedMainDate.getDay()]}, ${dNum}${getOrdinalSuffix(dNum)}`;
  }

  // Find Monday of the current selected week
  const currentDay = selectedMainDate.getDay(); // 0=Sun..6=Sat
  const diffToMonday = currentDay === 0 ? -6 : 1 - currentDay;
  const monday = new Date(selectedMainDate);
  monday.setDate(selectedMainDate.getDate() + diffToMonday);

  const selectedStr = formatDateStr(selectedMainDate);
  weekRow.innerHTML = '';

  for (let i = 0; i < 7; i++) {
    const dayObj = new Date(monday);
    dayObj.setDate(monday.getDate() + i);
    const dayStr = formatDateStr(dayObj);

    const pill = document.createElement('div');
    pill.className = `day-pill-item ${dayStr === selectedStr ? 'active' : ''}`;
    pill.innerHTML = `
      <span class="day-name">${dayNamesShort[dayObj.getDay()]}</span>
      <span class="day-number">${dayObj.getDate()}</span>
    `;

    pill.addEventListener('click', () => {
      selectedMainDate = dayObj;
      renderMainWeekStrip();
      renderMainAgenda();
    });

    weekRow.appendChild(pill);
  }
}

function renderMainAgenda() {
  renderMainWeekStrip();

  const container = document.getElementById('main-tasks-container');
  if (!container) return;

  const activeDateStr = formatDateStr(selectedMainDate);
  const tasks = window.appState.getTasks().filter(t => !t.isPending && t.date === activeDateStr);
  container.innerHTML = '';

  if (tasks.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 32px 16px; color: var(--text-secondary);">
        <p style="font-family: var(--font-editorial); font-size: 16px; margin-bottom: 6px;">A clean slate for this day.</p>
        <p style="font-size: 12px;">Tap the (+) button below to add your priority tasks.</p>
      </div>
    `;
    return;
  }

  tasks.forEach(task => {
    const card = document.createElement('div');
    card.className = `task-item-card ${task.isCompleted ? 'is-done show-tick' : ''}`;
    card.dataset.id = task.id;

    // Format multiline time slots (e.g., 11:00 / 12:00 / 01:00)
    const formattedTime = task.timeSlot.replace(/\n/g, '<br>');

    card.innerHTML = `
      <div class="task-time-col">
        ${formattedTime}
      </div>
      <div class="task-content-col">
        <span class="task-title-text">${task.title}</span>
        <button class="task-tick-btn" title="Mark as done" aria-label="Mark task done">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
        </button>
      </div>
    `;

    // Step 1: Click card reveals tick button
    card.addEventListener('click', (e) => {
      if (e.target.closest('.task-tick-btn')) return;
      card.classList.toggle('show-tick');
    });

    // Step 2: Click tick button marks completed (light grey / sand tint)
    const tickBtn = card.querySelector('.task-tick-btn');
    tickBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const allTasks = window.appState.getTasks();
      const target = allTasks.find(t => t.id === task.id);
      if (target) {
        target.isCompleted = !target.isCompleted;
        window.appState.saveTasks(allTasks);
        renderMainAgenda();
      }
    });

    container.appendChild(card);
  });
}

function setupWindUpDayButton() {
  const btn = document.getElementById('btn-wind-up-day');
  if (!btn) return;

  btn.addEventListener('click', () => {
    // 1. Activate warm coffee shop night theme
    window.appState.setTheme('night');

    // 2. Smoothly switch to Good Things Jar screen
    if (window.navigateToScreen) {
      window.navigateToScreen('jar');
    }
  });
}

window.renderMainAgenda = renderMainAgenda;
window.setupWindUpDayButton = setupWindUpDayButton;
