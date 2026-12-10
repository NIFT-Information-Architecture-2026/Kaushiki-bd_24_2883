/* ==========================================================================
   My Journal Module (3-Way Views: List, Media, Calendar)
   Work-Study-Life Sanctuary
   ========================================================================== */

let activeJournalTab = 'list'; // 'list' (default), 'media', 'calendar'
let activeMediaFilter = 'All';  // 'All', 'Photo', 'Video'
let journalCalYear = 2026;
let journalCalMonth = 9; // October (0-indexed)

function openJournalDetail(entry, direction = 'vertical') {
  const modal = document.getElementById('modal-journal-detail');
  const scrollContainer = document.getElementById('journal-detail-scroll-container');
  const modeLabel = document.getElementById('journal-detail-mode-label');
  if (!modal || !scrollContainer || !entry) return;

  const entries = window.appState.getJournalEntries();
  const isHorizontal = direction === 'horizontal';

  if (modeLabel) {
    modeLabel.textContent = isHorizontal ? 'MEDIA GALLERY (SWIPE →)' : 'MY JOURNAL (SCROLL ↓)';
  }

  scrollContainer.style.cssText = isHorizontal
    ? 'display: flex; overflow-x: auto; scroll-snap-type: x mandatory; gap: 16px; scroll-behavior: smooth; padding-bottom: 8px;'
    : 'display: flex; flex-direction: column; max-height: 68vh; overflow-y: auto; gap: 24px; scroll-behavior: smooth; padding-right: 4px;';

  scrollContainer.innerHTML = '';

  entries.forEach(item => {
    const slide = document.createElement('div');
    slide.dataset.entryId = item.id;
    slide.style.cssText = isHorizontal
      ? 'flex: 0 0 100%; scroll-snap-align: start; min-width: 100%;'
      : 'padding-bottom: 20px; border-bottom: 1px solid var(--border-subtle);';

    slide.innerHTML = `
      <div style="font-size: 11px; font-weight: 700; letter-spacing: 0.1em; color: var(--text-secondary); margin-bottom: 10px; text-transform: uppercase;">
        ${item.fullDate || `${item.dateNum} OCT 2026`}
      </div>
      ${item.mediaUrl ? `
        <div style="margin-bottom: 14px; border-radius: var(--radius-md); overflow: hidden;">
          <img src="${item.mediaUrl}" alt="${item.title}" style="width: 100%; max-height: 260px; object-fit: cover; display: block;">
        </div>
      ` : ''}
      <h3 class="font-editorial" style="font-size: 22px; font-weight: 700; color: var(--text-primary); margin-bottom: 8px;">${item.title || ''}</h3>
      <p style="font-size: 14px; line-height: 1.65; color: var(--text-primary); white-space: pre-line;">${item.snippet || ''}</p>
    `;
    scrollContainer.appendChild(slide);
  });

  modal.classList.add('open');

  // Scroll to the clicked entry
  setTimeout(() => {
    const targetSlide = scrollContainer.querySelector(`[data-entry-id="${entry.id}"]`);
    if (targetSlide) {
      targetSlide.scrollIntoView({ behavior: 'instant', block: 'start', inline: 'start' });
    }
  }, 40);
}

function setupJournal() {
  const tabBtns = document.querySelectorAll('.journal-segmented-control .segment-btn');
  const addEntryFab = document.getElementById('fab-add-journal');
  const entryModal = document.getElementById('modal-add-journal');
  const closeEntryModalBtn = document.getElementById('btn-close-journal-modal');
  const entryForm = document.getElementById('form-add-journal');

  // Tab switching
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeJournalTab = btn.dataset.tab;

      document.getElementById('journal-view-list').style.display = activeJournalTab === 'list' ? 'block' : 'none';
      document.getElementById('journal-view-media').style.display = activeJournalTab === 'media' ? 'block' : 'none';
      document.getElementById('journal-view-calendar').style.display = activeJournalTab === 'calendar' ? 'block' : 'none';

      renderJournalActiveTab();
    });
  });

  // FAB Add Entry
  if (addEntryFab && entryModal) {
    addEntryFab.addEventListener('click', () => {
      entryModal.classList.add('open');
    });
  }

  if (closeEntryModalBtn && entryModal) {
    closeEntryModalBtn.addEventListener('click', () => {
      entryModal.classList.remove('open');
    });
  }

  const detailModal = document.getElementById('modal-journal-detail');
  const closeDetailBtn = document.getElementById('btn-close-journal-detail');
  if (closeDetailBtn && detailModal) {
    closeDetailBtn.addEventListener('click', () => detailModal.classList.remove('open'));
    detailModal.addEventListener('click', (e) => {
      if (e.target === detailModal) detailModal.classList.remove('open');
    });
  }

  if (entryForm) {
    entryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('input-journal-title').value.trim();
      const text = document.getElementById('input-journal-text').value.trim();
      const mediaUrl = document.getElementById('input-journal-media-url').value.trim() || 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80';
      const mediaType = document.getElementById('select-journal-media-type').value;

      if (!title) return;

      const now = new Date();
      const days = ['SUN', 'MON', 'TUE', 'WED', 'THRU', 'FRI', 'SAT'];

      const newEntry = {
        id: 'journ-' + Date.now(),
        dateDay: days[now.getDay()],
        dateNum: String(now.getDate()),
        fullDate: `${now.getDate()} OCT 2026`,
        title: title,
        snippet: text,
        mediaUrl: mediaUrl,
        mediaType: mediaType
      };

      const entries = window.appState.getJournalEntries();
      entries.unshift(newEntry);
      window.appState.saveJournalEntries(entries);

      entryForm.reset();
      entryModal.classList.remove('open');
      renderJournalActiveTab();
    });
  }

  renderJournalActiveTab();
}

function renderJournalActiveTab() {
  if (activeJournalTab === 'list') {
    renderJournalList();
  } else if (activeJournalTab === 'media') {
    renderJournalMedia();
  } else if (activeJournalTab === 'calendar') {
    renderJournalCalendarView();
  }
}

// 1. List View (Default)
function renderJournalList() {
  const container = document.getElementById('journal-entries-feed');
  if (!container) return;

  const entries = window.appState.getJournalEntries();
  container.innerHTML = '';

  if (entries.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 40px 16px; color: var(--text-secondary);">
        <p style="font-family: var(--font-editorial); font-size: 16px; margin-bottom: 6px;">Your journal is waiting for its first thought.</p>
        <p style="font-size: 12px;">Tap the pencil button to write an entry.</p>
      </div>
    `;
    return;
  }

  entries.forEach(entry => {
    const card = document.createElement('div');
    card.className = 'journal-entry-card';
    card.innerHTML = `
      <div class="journal-date-badge">
        <span style="font-size: 11px; color: var(--text-secondary);">${entry.dateDay}</span>
        <span style="font-size: 16px; color: var(--text-primary);">${entry.dateNum}</span>
      </div>
      <div class="journal-content-preview">
        <h4 class="journal-entry-title">${entry.title}</h4>
        <p class="journal-entry-text">${entry.snippet}</p>
      </div>
      ${entry.mediaUrl ? `<img src="${entry.mediaUrl}" alt="Journal Thumbnail" class="journal-media-thumb" loading="lazy">` : ''}
    `;
    card.addEventListener('click', () => openJournalDetail(entry));
    container.appendChild(card);
  });
}

// 2. Media View (Filterable Grid)
function renderJournalMedia() {
  const container = document.getElementById('journal-media-grid');
  const filterBtns = document.querySelectorAll('.media-filter-btn');
  if (!container) return;

  filterBtns.forEach(btn => {
    btn.onclick = () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeMediaFilter = btn.dataset.filter;
      renderJournalMedia();
    };
  });

  let entries = window.appState.getJournalEntries().filter(e => e.mediaUrl);
  if (activeMediaFilter !== 'All') {
    entries = entries.filter(e => e.mediaType === activeMediaFilter);
  }

  container.innerHTML = '';

  if (entries.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 32px; color: var(--text-secondary); font-size: 13px;">
        No media found for this filter.
      </div>
    `;
    return;
  }

  entries.forEach(item => {
    const card = document.createElement('div');
    card.style.cssText = `
      position: relative;
      border-radius: var(--radius-md);
      overflow: hidden;
      aspect-ratio: 1;
      box-shadow: var(--shadow-card);
      cursor: pointer;
    `;
    card.innerHTML = `
      <img src="${item.mediaUrl}" alt="${item.title}" style="width: 100%; height: 100%; object-fit: cover;">
      <div style="position: absolute; bottom: 0; left: 0; right: 0; padding: 8px 10px; background: linear-gradient(transparent, rgba(0,0,0,0.7)); color: #fff; font-size: 11px; font-weight: 700; display: flex; justify-content: space-between; align-items: center;">
        <span>${item.fullDate}</span>
        <span style="font-size: 9px; opacity: 0.8; text-transform: uppercase;">${item.mediaType}</span>
      </div>
    `;
    card.addEventListener('click', () => openJournalDetail(item, 'horizontal'));
    container.appendChild(card);
  });
}

// 3. Calendar View (Thumbnails on dates with entries + Month Arrows)
function renderJournalCalendarView() {
  const container = document.getElementById('journal-calendar-months-container');
  if (!container) return;

  const monthNames = [
    'JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
    'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'
  ];

  const entries = window.appState.getJournalEntries();
  const entryDateMap = {};
  entries.forEach(e => {
    entryDateMap[String(Number(e.dateNum))] = e;
  });

  const firstDayIndex = new Date(journalCalYear, journalCalMonth, 1).getDay();
  const adjustedFirstDay = (firstDayIndex === 0) ? 6 : firstDayIndex - 1;
  const daysInMonth = new Date(journalCalYear, journalCalMonth + 1, 0).getDate();

  container.innerHTML = `
    <div style="margin-bottom: 24px;">
      <div class="calendar-month-header" style="padding: 4px 0 12px; margin-bottom: 8px;">
        <button id="btn-journal-prev-month" class="month-nav-btn" aria-label="Previous Month">‹</button>
        <span class="font-editorial" style="font-size: 17px; font-weight: 700; letter-spacing: 0.05em;">${monthNames[journalCalMonth]} ${journalCalYear}</span>
        <button id="btn-journal-next-month" class="month-nav-btn" aria-label="Next Month">›</button>
      </div>
      <div class="calendar-grid" style="padding: 0;">
        ${['M','T','W','T','F','S','S'].map(d => `<div class="calendar-weekday-label">${d}</div>`).join('')}
        ${Array.from({length: adjustedFirstDay}, () => '<div class="calendar-day-cell empty"></div>').join('')}
        ${Array.from({length: daysInMonth}, (_, i) => {
          const day = i + 1;
          const entry = entryDateMap[String(day)];
          if (entry && entry.mediaUrl) {
            return `
              <div class="calendar-day-cell journal-cal-entry" data-entry-id="${entry.id}" style="background-image: url('${entry.mediaUrl}'); background-size: cover; background-position: center; color: #fff; text-shadow: 0 1px 3px rgba(0,0,0,0.8); font-weight: 700; cursor: pointer;">
                ${day}
              </div>
            `;
          }
          return `<div class="calendar-day-cell">${day}</div>`;
        }).join('')}
      </div>
    </div>
  `;

  const prevBtn = document.getElementById('btn-journal-prev-month');
  const nextBtn = document.getElementById('btn-journal-next-month');
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      journalCalMonth--;
      if (journalCalMonth < 0) { journalCalMonth = 11; journalCalYear--; }
      renderJournalCalendarView();
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      journalCalMonth++;
      if (journalCalMonth > 11) { journalCalMonth = 0; journalCalYear++; }
      renderJournalCalendarView();
    });
  }

  container.querySelectorAll('.journal-cal-entry').forEach(cell => {
    cell.addEventListener('click', () => {
      const entry = entries.find(e => e.id === cell.dataset.entryId);
      if (entry) openJournalDetail(entry);
    });
  });
}

window.setupJournal = setupJournal;
