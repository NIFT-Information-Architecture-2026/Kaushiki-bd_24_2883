/* ==========================================================================
   Scheduled & Backlog Module (Pending/Scheduled Page)
   Work-Study-Life Sanctuary
   ========================================================================== */

let selectedScheduledDate = new Date();

function formatScheduledDateStr(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function renderScheduledHeaderAndPills() {
  const headerEl = document.getElementById('scheduled-date-header');
  const pillsContainer = document.getElementById('scheduled-day-pills');
  if (!pillsContainer) return;

  const dayNamesFull = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const dayNamesShort = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const dNum = selectedScheduledDate.getDate();
  const suffix = (dNum > 3 && dNum < 21) ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[dNum % 10] || 'th');
  if (headerEl) {
    headerEl.textContent = `${dayNamesFull[selectedScheduledDate.getDay()]}, ${dNum}${suffix} ${monthNames[selectedScheduledDate.getMonth()]}`;
  }

  const today = new Date();
  const todayStr = formatScheduledDateStr(today);
  const selectedStr = formatScheduledDateStr(selectedScheduledDate);
  pillsContainer.innerHTML = '';

  // Render 4 days ending on today (3 previous days + today)
  for (let offset = -3; offset <= 0; offset++) {
    const dayObj = new Date(today);
    dayObj.setDate(today.getDate() + offset);
    const dayStr = formatScheduledDateStr(dayObj);
    const isActive = dayStr === selectedStr;
    const isPast = dayStr < todayStr;

    const pill = document.createElement('div');
    pill.className = `day-pill-item ${isActive ? 'active' : ''}`;
    pill.style.cssText = `
      border: 1px solid ${isActive ? 'var(--accent-day)' : 'var(--border-subtle)'};
      padding: 6px 8px;
      border-radius: var(--radius-sm);
      background-color: ${isActive ? 'var(--accent-day)' : 'var(--surface-card)'};
      opacity: ${isPast && !isActive ? '0.5' : '1'};
    `;
    pill.innerHTML = `
      <span class="day-name" style="color: ${isActive ? 'rgba(255,255,255,0.85)' : 'var(--text-secondary)'};">${dayNamesShort[dayObj.getDay()]}</span>
      <span style="font-size: 13px; font-weight: 700; color: ${isActive ? '#FFFFFF' : 'var(--text-primary)'};">${dayObj.getDate()}</span>
    `;

    pill.addEventListener('click', () => {
      selectedScheduledDate = dayObj;
      renderScheduledPage();
    });

    pillsContainer.appendChild(pill);
  }
}

function renderScheduledPage() {
  renderScheduledHeaderAndPills();

  const container = document.getElementById('scheduled-tasks-container');
  if (!container) return;

  const activeDateStr = formatScheduledDateStr(selectedScheduledDate);
  // Show tasks scheduled for this date, plus any uncompleted tasks rolled over from earlier dates
  const tasks = window.appState.getTasks().filter(t =>
    t.date === activeDateStr || (!t.isCompleted && t.date < activeDateStr)
  );
  container.innerHTML = '';

  if (tasks.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 32px 16px; color: var(--text-secondary);">
        <p style="font-family: var(--font-editorial); font-size: 16px;">No pending tasks for the day</p>
      </div>
    `;
    return;
  }

  tasks.forEach(task => {
    const card = document.createElement('div');
    card.className = `task-item-card ${task.isCompleted ? 'is-done show-tick' : ''}`;
    card.dataset.id = task.id;

    const formattedTime = task.timeSlot.replace(/\n/g, '<br>');

    card.innerHTML = `
      <div class="task-time-col">
        ${formattedTime}
      </div>
      <div class="task-content-col">
        <span class="task-title-text">${task.title}</span>
        <button class="task-tick-btn" title="Mark as done">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
        </button>
      </div>
    `;

    card.addEventListener('click', (e) => {
      if (e.target.closest('.task-tick-btn')) return;
      card.classList.toggle('show-tick');
    });

    const tickBtn = card.querySelector('.task-tick-btn');
    tickBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const allTasks = window.appState.getTasks();
      const target = allTasks.find(t => t.id === task.id);
      if (target) {
        target.isCompleted = !target.isCompleted;
        window.appState.saveTasks(allTasks);
        renderScheduledPage();
      }
    });

    container.appendChild(card);
  });
}

function setupScheduledInteractions() {
  const quickAddBtn = document.getElementById('btn-scheduled-quick-add');
  if (quickAddBtn) {
    quickAddBtn.addEventListener('click', () => {
      const modal = document.getElementById('modal-add-task');
      if (modal) modal.classList.add('open');
    });
  }
}

window.renderScheduledPage = renderScheduledPage;
window.setupScheduledInteractions = setupScheduledInteractions;
