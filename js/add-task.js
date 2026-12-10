/* ==========================================================================
   Add Task Module (Modal Sheet)
   Work-Study-Life Sanctuary
   ========================================================================== */

function populateAddTaskDateDropdowns() {
  const dateSelect = document.getElementById('select-task-date');
  const monthSelect = document.getElementById('select-task-month');
  const yearSelect = document.getElementById('select-task-year');
  if (!dateSelect || !monthSelect || !yearSelect) return;

  const now = new Date();
  const currentDay = now.getDate();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  // 1 to 31
  dateSelect.innerHTML = '';
  for (let d = 1; d <= 31; d++) {
    const val = String(d).padStart(2, '0');
    const opt = document.createElement('option');
    opt.value = val;
    opt.textContent = d;
    if (d === currentDay) opt.selected = true;
    dateSelect.appendChild(opt);
  }

  // JAN to DEC
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  monthSelect.innerHTML = '';
  months.forEach((mName, idx) => {
    const val = String(idx + 1).padStart(2, '0');
    const opt = document.createElement('option');
    opt.value = val;
    opt.textContent = mName;
    if (idx + 1 === currentMonth) opt.selected = true;
    monthSelect.appendChild(opt);
  });

  // 2025 to 2030
  yearSelect.innerHTML = '';
  for (let y = 2025; y <= 2030; y++) {
    const opt = document.createElement('option');
    opt.value = String(y);
    opt.textContent = y;
    if (y === currentYear) opt.selected = true;
    yearSelect.appendChild(opt);
  }
}

function formatTimeInput(raw) {
  const cleaned = raw.trim().toUpperCase();
  if (!cleaned) return '';

  // Already has AM/PM and colon
  if (/^\d{1,2}:\d{2}\s?(AM|PM)$/.test(cleaned)) {
    return cleaned.replace(/\s?(AM|PM)$/, ' $1');
  }

  // Extract digits (e.g. "0920" -> "09", "20"; "1300" -> "13", "00"; "9" -> "9", "00")
  const digits = cleaned.replace(/\D/g, '');
  if (!digits) return raw;

  let hours = 0;
  let mins = 0;

  if (digits.length <= 2) {
    hours = parseInt(digits, 10);
    mins = 0;
  } else if (digits.length === 3) {
    hours = parseInt(digits.slice(0, 1), 10);
    mins = parseInt(digits.slice(1, 3), 10);
  } else {
    hours = parseInt(digits.slice(0, 2), 10);
    mins = parseInt(digits.slice(2, 4), 10);
  }

  if (isNaN(hours) || isNaN(mins) || mins > 59 || hours > 23) return raw;

  let period = cleaned.includes('PM') ? 'PM' : cleaned.includes('AM') ? 'AM' : null;
  if (!period) {
    if (hours >= 12) {
      period = 'PM';
      if (hours > 12) hours -= 12;
    } else {
      period = 'AM';
      if (hours === 0) hours = 12;
    }
  } else {
    if (hours === 0) hours = 12;
    if (hours > 12) hours -= 12;
  }

  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')} ${period}`;
}

function setupAddTaskModal() {
  populateAddTaskDateDropdowns();

  const modal = document.getElementById('modal-add-task');
  const form = document.getElementById('form-add-task');
  const closeBtn = document.getElementById('btn-close-add-task');
  const startInput = document.getElementById('input-start-time');
  const endInput = document.getElementById('input-end-time');

  if (!modal || !form) return;

  // Auto-format time inputs when user finishes typing
  [startInput, endInput].forEach(inp => {
    if (!inp) return;
    inp.addEventListener('blur', () => {
      if (inp.value.trim()) {
        inp.value = formatTimeInput(inp.value);
      }
    });
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      modal.classList.remove('open');
    });
  }

  // Close when clicking overlay outside sheet
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.classList.remove('open');
    }
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const title = document.getElementById('input-task-title').value.trim();
    const dateNum = document.getElementById('select-task-date').value;
    const month = document.getElementById('select-task-month').value;
    const year = document.getElementById('select-task-year').value;
    const startTime = formatTimeInput(startInput.value) || '09:00 AM';
    const endTime = formatTimeInput(endInput.value) || '10:00 AM';
    const enableNotif = document.getElementById('check-send-notif').checked;
    const notifCadence = document.querySelector('input[name="notif_cadence"]:checked')?.value || 'once';

    if (!title) return;

    const newTask = {
      id: 'task-' + Date.now(),
      title: title,
      date: `${year}-${month}-${dateNum}`,
      timeSlot: `${startTime}`,
      startTime: startTime,
      endTime: endTime,
      isCompleted: false,
      isPending: false,
      notification: enableNotif ? notifCadence : null
    };

    const tasks = window.appState.getTasks();
    tasks.push(newTask);
    window.appState.saveTasks(tasks);

    // Reset and re-default dropdowns to today
    form.reset();
    populateAddTaskDateDropdowns();
    modal.classList.remove('open');

    // Refresh UI
    if (window.renderMainAgenda) window.renderMainAgenda();
    if (window.renderScheduledPage) window.renderScheduledPage();
  });
}

window.setupAddTaskModal = setupAddTaskModal;
