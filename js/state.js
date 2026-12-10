/* ==========================================================================
   State Management & LocalStorage Persistence
   Work-Study-Life Sanctuary
   ========================================================================== */

const STORAGE_KEYS = {
  TASKS: 'sanctuary_tasks',
  MILESTONES: 'sanctuary_milestones',
  JAR_NOTES: 'sanctuary_jar_notes',
  JOURNAL_ENTRIES: 'sanctuary_journal_entries',
  MOOD_COLORS: 'sanctuary_mood_colors',
  THEME_MODE: 'sanctuary_theme_mode'
};

function getTodayDateStr() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const TODAY_STR = getTodayDateStr();

// Initial Sample Data Matching User's Sketches & Direction
const INITIAL_DATA = {
  tasks: [
    {
      id: 'task-1',
      title: 'Zoom meeting for TSR Presentation',
      date: TODAY_STR,
      timeSlot: '11:00\n12:00\n01:00',
      startTime: '11:00 AM',
      endTime: '01:00 PM',
      isCompleted: false,
      isPending: false
    },
    {
      id: 'task-2',
      title: 'Explore Blender',
      date: TODAY_STR,
      timeSlot: '03:00',
      startTime: '03:00 PM',
      endTime: '04:30 PM',
      isCompleted: false,
      isPending: false
    },
    {
      id: 'task-3',
      title: 'Laundry',
      date: TODAY_STR,
      timeSlot: '07:00',
      startTime: '07:00 PM',
      endTime: '08:00 PM',
      isCompleted: false,
      isPending: false
    },
    // Backlog / Leftover tasks on Scheduled page
    {
      id: 'task-4',
      title: 'Budget Review',
      date: TODAY_STR,
      timeSlot: '7:30 pm',
      startTime: '07:30 PM',
      endTime: '08:00 PM',
      isCompleted: false,
      isPending: true
    },
    {
      id: 'task-5',
      title: 'Work on TBR Presentation',
      date: TODAY_STR,
      timeSlot: '11:00 pm\n12:00 am\n01:00 am',
      startTime: '11:00 PM',
      endTime: '01:00 AM',
      isCompleted: false,
      isPending: true
    },
    {
      id: 'task-6',
      title: 'Finish MTA PPT',
      date: TODAY_STR,
      timeSlot: '02:00 am',
      startTime: '02:00 AM',
      endTime: '03:00 AM',
      isCompleted: false,
      isPending: true
    }
  ],

  milestones: [
    {
      id: 'mile-1',
      date: '2026-10-16',
      dayName: 'Fri',
      dayNum: '16',
      title: 'Shoot Day',
      category: 'Work'
    },
    {
      id: 'mile-2',
      date: '2026-10-17',
      dayName: 'Sat',
      dayNum: '17',
      title: "Swati's Bday & 7th day of Dussehra",
      category: 'Holiday'
    },
    {
      id: 'mile-3',
      date: '2026-10-20',
      dayName: 'Tue',
      dayNum: '20',
      title: 'Dusshera',
      category: 'Holiday'
    }
  ],

  jarNotes: [
    {
      id: 'jar-1',
      heading: 'Always Gonna Be You',
      body: "I told you, you are enough, you are vibey, you are everything a person would need. Some people just don't deserve you and that's okay, the people who are with you right now are the people who will always be there with you. Love them, cherish them and always be good with them, and most importantly love yourself because no one can love you the way you can. You are the best person you can have. So go girl! Go do your skin care, dress yourself up, study, make yourself independent and then go out looking like a total bad bitch, why? Oh cause they are ones who are respected and people die to be like. LOVE YOURSELF. ITS ALWAYS GONNA BE YOU.",
      mood: 'Happy',
      color: '#FDF1BA',
      date: '10th Dec, 2026'
    },
    {
      id: 'jar-2',
      heading: 'Every Moment That Made Me',
      body: "For the good times, the hard times, and everything in between. For the moments that made me laugh until I couldn't breathe, and the ones that cracked me open just enough to grow. For the people who stayed, the people who left, and the lessons both left behind. For the quiet mornings, the unexpected turns, and all the ordinary moments that quietly became part of my story. Because one day, all of this will be a memory. And when I look back, I don't want to remember a perfect life. I just want to remember that I was here, that I felt it all, and that I truly lived it.",
      mood: 'Thankful',
      color: '#E8DCF4',
      date: '10th Dec, 2026'
    },
    {
      id: 'jar-3',
      heading: "It's Okay to Rest",
      body: "You're not failing. You're just exhausted. Your brain is tired from carrying everything at once. It's okay to rest. It's okay to let go -for a moment, or for as long as you need. You don't have to do it all right now",
      mood: 'Angry',
      color: '#D2E7D6',
      date: '10th Dec, 2026'
    },
    {
      id: 'jar-4',
      heading: 'True People On My Back',
      body: "i still remember the day how my closses ones came over mile when i really needed them, and that made me so happy that i'm not alone and atleast i got true people on my back.",
      mood: 'Lonely',
      color: '#FAD4DF',
      date: '10th Dec, 2026'
    },
    {
      id: 'jar-5',
      heading: "You've Got This <3",
      body: "let it out. go ahead. you don't deserve whats happening to you, but that doesn't mean you should stop being nice. you can find joy in spreading it to others. talk to God, only he knows what your going through. no one else can really help u except God. and while some may find it fun to bring u down, it's slowly destroying your soul. listen to music. take a shower. jam out not to sad music to happy hyped music. take a shower. read a book. take a break from your phone. doodle. write a to-do list. write in your bullet journal. cry into someone's arm. you've got this! your going to be okay and in a year it won't matter as long as you learn to get yourself together back together. you have a lot of people in your life who love you <3",
      mood: 'Sad',
      color: '#D6E6F8',
      date: '10th Dec, 2026'
    }
  ],

  journalEntries: [
    {
      id: 'journ-1',
      dateDay: 'SAT',
      dateNum: '10',
      fullDate: '10 OCT 2026',
      title: 'bday',
      snippet: 'Celebrated with my favorite people, cake, flowers, and warm candlelight. Feeling so loved and grateful for another year.',
      mediaUrl: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=400&q=80',
      mediaType: 'Photo'
    },
    {
      id: 'journ-2',
      dateDay: 'THRU',
      dateNum: '15',
      fullDate: '15 OCT 2026',
      title: 'diwali',
      snippet: 'Dressed up, lit diyas, and spent the evening surrounded by laughter, warmth, and festive lights.',
      mediaUrl: 'https://images.unsplash.com/photo-1574265935249-7121b33f5a4a?auto=format&fit=crop&w=400&q=80',
      mediaType: 'Photo'
    },
    {
      id: 'journ-3',
      dateDay: 'FRI',
      dateNum: '16',
      fullDate: '16 OCT 2026',
      title: 'a happy dae',
      snippet: 'Fresh flowers, good vibes, and taking a quiet moment to appreciate how far I have come.',
      mediaUrl: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=400&q=80',
      mediaType: 'Video'
    }
  ],

  moodColors: {
    Happy: '#FDF1BA',
    Thankful: '#E8DCF4',
    Angry: '#D2E7D6',
    Lonely: '#FAD4DF',
    Sad: '#D6E6F8'
  }
};

class AppState {
  constructor() {
    this.init();
  }

  init() {
    const CURRENT_VERSION = 'v4';
    const savedVersion = localStorage.getItem('sanctuary_data_version');
    if (savedVersion !== CURRENT_VERSION) {
      localStorage.setItem(STORAGE_KEYS.JAR_NOTES, JSON.stringify(INITIAL_DATA.jarNotes));
      localStorage.setItem(STORAGE_KEYS.JOURNAL_ENTRIES, JSON.stringify(INITIAL_DATA.journalEntries));
      localStorage.setItem('sanctuary_data_version', CURRENT_VERSION);
    }

    if (!localStorage.getItem(STORAGE_KEYS.TASKS)) {
      localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(INITIAL_DATA.tasks));
    }
    if (!localStorage.getItem(STORAGE_KEYS.MILESTONES)) {
      localStorage.setItem(STORAGE_KEYS.MILESTONES, JSON.stringify(INITIAL_DATA.milestones));
    }
    if (!localStorage.getItem(STORAGE_KEYS.JAR_NOTES)) {
      localStorage.setItem(STORAGE_KEYS.JAR_NOTES, JSON.stringify(INITIAL_DATA.jarNotes));
    }
    if (!localStorage.getItem(STORAGE_KEYS.JOURNAL_ENTRIES)) {
      localStorage.setItem(STORAGE_KEYS.JOURNAL_ENTRIES, JSON.stringify(INITIAL_DATA.journalEntries));
    }
    if (!localStorage.getItem(STORAGE_KEYS.MOOD_COLORS)) {
      localStorage.setItem(STORAGE_KEYS.MOOD_COLORS, JSON.stringify(INITIAL_DATA.moodColors));
    }
  }

  getTasks() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.TASKS)) || [];
  }

  saveTasks(tasks) {
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
  }

  getMilestones() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.MILESTONES)) || [];
  }

  saveMilestones(milestones) {
    localStorage.setItem(STORAGE_KEYS.MILESTONES, JSON.stringify(milestones));
  }

  getJarNotes() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.JAR_NOTES)) || [];
  }

  saveJarNotes(notes) {
    localStorage.setItem(STORAGE_KEYS.JAR_NOTES, JSON.stringify(notes));
  }

  getJournalEntries() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.JOURNAL_ENTRIES)) || [];
  }

  saveJournalEntries(entries) {
    localStorage.setItem(STORAGE_KEYS.JOURNAL_ENTRIES, JSON.stringify(entries));
  }

  getMoodColors() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.MOOD_COLORS)) || INITIAL_DATA.moodColors;
  }

  saveMoodColors(colors) {
    localStorage.setItem(STORAGE_KEYS.MOOD_COLORS, JSON.stringify(colors));
  }

  getTheme() {
    return localStorage.getItem(STORAGE_KEYS.THEME_MODE) || 'day';
  }

  setTheme(theme) {
    localStorage.setItem(STORAGE_KEYS.THEME_MODE, theme);
    if (theme === 'night') {
      document.body.classList.add('theme-night');
    } else {
      document.body.classList.remove('theme-night');
    }
  }
}

window.appState = new AppState();
