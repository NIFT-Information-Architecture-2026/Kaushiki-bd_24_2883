/* ==========================================================================
   Master Application Controller & Router
   Work-Study-Life Sanctuary
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize Theme
  const savedTheme = window.appState.getTheme();
  window.appState.setTheme(savedTheme);

  // 2. Initialize Subsystems
  if (window.updateDynamicGreeting) window.updateDynamicGreeting();
  if (window.renderMainAgenda) window.renderMainAgenda();
  if (window.setupWindUpDayButton) window.setupWindUpDayButton();
  if (window.renderCalendar) window.renderCalendar();
  if (window.setupCalendarNavigation) window.setupCalendarNavigation();
  if (window.renderScheduledPage) window.renderScheduledPage();
  if (window.setupScheduledInteractions) window.setupScheduledInteractions();
  if (window.setupAddTaskModal) window.setupAddTaskModal();
  if (window.setupGoodThingsJar) window.setupGoodThingsJar();
  if (window.setupJournal) window.setupJournal();

  // 3. Navigation Setup
  setupNavigationRouting();
  setupProfileInteractions();

  // 4. Update Jar Date Label to Today
  const jarDateEl = document.getElementById('jar-date-label');
  if (jarDateEl) {
    const now = new Date();
    const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const d = now.getDate();
    const s = (d > 3 && d < 21) ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[d % 10] || 'th');
    jarDateEl.textContent = `${days[now.getDay()]}. ${d}${s} ${months[now.getMonth()]}`;
  }
});

function navigateToScreen(screenId) {
  // Hide all screens
  document.querySelectorAll('.screen-view').forEach(screen => {
    screen.classList.remove('active');
  });

  // Activate target screen
  const targetScreen = document.getElementById(`screen-${screenId}`);
  if (targetScreen) {
    targetScreen.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Update bottom dock active tab
  document.querySelectorAll('.dock-nav-item').forEach(item => {
    if (item.dataset.screen === screenId) {
      item.classList.add('active');
    } else {
      item.classList.remove('active');
    }
  });

  // Screen-specific refreshes
  if (screenId === 'calendar' && window.renderCalendar) {
    window.renderCalendar();
  } else if (screenId === 'scheduled' && window.renderScheduledPage) {
    window.renderScheduledPage();
  } else if (screenId === 'home' && window.renderMainAgenda) {
    window.renderMainAgenda();
  }
}

function setupNavigationRouting() {
  // Bottom Dock items
  document.querySelectorAll('.dock-nav-item').forEach(btn => {
    btn.addEventListener('click', () => {
      const screen = btn.dataset.screen;
      if (screen) navigateToScreen(screen);
    });
  });

  // Elevated (+) Add Task button in bottom dock
  const elevatedAddBtn = document.getElementById('dock-elevated-add');
  if (elevatedAddBtn) {
    elevatedAddBtn.addEventListener('click', () => {
      const modal = document.getElementById('modal-add-task');
      if (modal) modal.classList.add('open');
    });
  }

  // Universal Header Home buttons
  document.querySelectorAll('.btn-nav-home').forEach(btn => {
    btn.addEventListener('click', () => {
      navigateToScreen('home');
    });
  });
}

// Profile avatar: single click -> Profile modal; double-click or 2s long press -> Toggle Day/Night Mode
function setupProfileInteractions() {
  const profileModal = document.getElementById('modal-profile');
  const closeProfileBtn = document.getElementById('btn-close-profile');
  const modeLabel = document.getElementById('profile-mode-label');

  function updateModeLabel() {
    if (!modeLabel) return;
    const isNight = window.appState.getTheme() === 'night';
    modeLabel.textContent = isNight ? 'Night Sanctuary (Dark)' : 'Daytime (Warm Paper)';
  }

  function toggleTheme() {
    const currentTheme = window.appState.getTheme();
    const nextTheme = currentTheme === 'day' ? 'night' : 'day';
    window.appState.setTheme(nextTheme);
    updateModeLabel();
  }

  if (closeProfileBtn && profileModal) {
    closeProfileBtn.addEventListener('click', () => {
      profileModal.classList.remove('open');
    });
    profileModal.addEventListener('click', (e) => {
      if (e.target === profileModal) profileModal.classList.remove('open');
    });
  }

  document.querySelectorAll('.profile-avatar').forEach(avatar => {
    let pressTimer = null;
    let longPressTriggered = false;
    let clickTimeout = null;

    const startPress = () => {
      longPressTriggered = false;
      pressTimer = setTimeout(() => {
        longPressTriggered = true;
        toggleTheme();
      }, 2000);
    };

    const cancelPress = () => {
      if (pressTimer) {
        clearTimeout(pressTimer);
        pressTimer = null;
      }
    };

    avatar.addEventListener('mousedown', startPress);
    avatar.addEventListener('touchstart', startPress, { passive: true });
    avatar.addEventListener('mouseup', cancelPress);
    avatar.addEventListener('mouseleave', cancelPress);
    avatar.addEventListener('touchend', cancelPress);

    avatar.addEventListener('dblclick', (e) => {
      e.preventDefault();
      if (clickTimeout) {
        clearTimeout(clickTimeout);
        clickTimeout = null;
      }
      toggleTheme();
    });

    avatar.addEventListener('click', () => {
      if (longPressTriggered) return;
      if (clickTimeout) return;
      clickTimeout = setTimeout(() => {
        clickTimeout = null;
        updateModeLabel();
        if (profileModal) profileModal.classList.add('open');
      }, 250);
    });
  });
}

window.navigateToScreen = navigateToScreen;
