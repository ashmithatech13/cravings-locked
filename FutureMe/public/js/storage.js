/**
 * FutureMe – LocalStorage Data Manager
 * Persists user profile, goals, habits, XP, achievements, letters, and preferences.
 */

export const STORAGE_KEY = 'futureme_state_v1';

const MOTIVATIONAL_MESSAGES = [
  'Small daily actions compound into an extraordinary future.',
  'Discipline is choosing what you want most over what you want right now.',
  'Your future self is watching—make today count.',
  'Clarity precedes mastery. Keep building your vision one step at a time.',
  'Consistency beats intensity when building a life you are proud of.',
  'Every habit you complete today is a vote for the person you are becoming.',
  'You do not need to see the whole staircase—just take the next deliberate step.',
];

export function createEmptyState() {
  return {
    profile: null,
    goals: [],
    habits: [],
    xp: 0,
    streak: 0,
    achievements: [],
    letters: [],
    preferences: {
      lastVisitedView: 'landing',
    },
    updatedAt: null,
  };
}

export function createDemoState() {
  const today = new Date().toISOString().slice(0, 10);
  return {
    profile: {
      name: 'Alex',
      dreamCareer: 'AI Product Founder & Creative Technologist',
      idealLifestyle: 'Location-independent, energized mornings, deep creative work, and time for travel and family.',
      personalAmbitions: 'Launch a product used by thousands of people and mentor aspiring builders.',
      financialGoals: 'Build a 12-month emergency fund and reach $150k/year in sustainable income.',
      healthGoals: 'Run a half-marathon, strength train 4x a week, and sleep 7.5+ hours nightly.',
      skills: 'System architecture, public speaking, Three.js, product design, and storytelling.',
      fiveYearVision: 'Leading a small, high-impact studio building tools that help people design better lives, living near the coast.',
      createdAt: today,
    },
    goals: [
      {
        id: 'demo-goal-1',
        title: 'Launch FutureMe MVP',
        category: 'Career',
        description: 'Ship a polished interactive personal growth web app.',
        targetDate: '2026-12-31',
        progress: 65,
        completed: false,
      },
      {
        id: 'demo-goal-2',
        title: 'Build 6-Month Runway',
        category: 'Finance',
        description: 'Automate monthly savings into high-yield reserve.',
        targetDate: '2027-03-01',
        progress: 100,
        completed: true,
      },
    ],
    habits: [
      {
        id: 'demo-habit-1',
        title: '45 min Deep Focus Work',
        streak: 5,
        completedDates: [today],
      },
      {
        id: 'demo-habit-2',
        title: 'Morning Mobility & Run',
        streak: 3,
        completedDates: [],
      },
    ],
    xp: 240,
    streak: 5,
    achievements: ['First Step', 'Visionary'],
    letters: [],
    preferences: {
      lastVisitedView: 'dashboard',
    },
    updatedAt: new Date().toISOString(),
  };
}

export function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createEmptyState();
    }
    const parsed = JSON.parse(raw);
    return {
      ...createEmptyState(),
      ...parsed,
      preferences: {
        ...createEmptyState().preferences,
        ...(parsed.preferences || {}),
      },
    };
  } catch (error) {
    console.warn('Could not read FutureMe state from LocalStorage:', error);
    return createEmptyState();
  }
}

export function saveState(state) {
  try {
    const nextState = {
      ...state,
      updatedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    return nextState;
  } catch (error) {
    console.error('Could not save FutureMe state to LocalStorage:', error);
    return state;
  }
}

export function saveProfile(profileData) {
  const state = loadState();
  const isNewProfile = !state.profile;
  const nextXp = isNewProfile ? Math.max(state.xp, 50) : state.xp;
  const nextAchievements = Array.isArray(state.achievements) ? [...state.achievements] : [];

  if (isNewProfile && !nextAchievements.includes('Visionary')) {
    nextAchievements.push('Visionary');
  }

  const nextState = saveState({
    ...state,
    profile: {
      ...profileData,
      createdAt: state.profile?.createdAt || new Date().toISOString().slice(0, 10),
    },
    xp: nextXp,
    achievements: nextAchievements,
    preferences: {
      ...state.preferences,
      lastVisitedView: 'dashboard',
    },
  });

  return nextState;
}

export function resetToDemoData() {
  const demo = createDemoState();
  return saveState(demo);
}

export function clearAllData() {
  const empty = createEmptyState();
  return saveState(empty);
}

export function getLevelInfo(xp = 0) {
  const safeXp = Math.max(0, Number(xp) || 0);
  const xpPerLevel = 150;
  const level = Math.floor(safeXp / xpPerLevel) + 1;
  const currentLevelXp = safeXp % xpPerLevel;
  const progressPercent = Math.round((currentLevelXp / xpPerLevel) * 100);

  const titles = [
    'Dreamer',
    'Explorer',
    'Architect',
    'Pathfinder',
    'Trailblazer',
    'Visionary',
    'Luminary',
  ];
  const title = titles[Math.min(level - 1, titles.length - 1)];

  return {
    level,
    title,
    xp: safeXp,
    currentLevelXp,
    xpPerLevel,
    progressPercent,
  };
}

export function getOverallProgress(state) {
  const goals = Array.isArray(state.goals) ? state.goals : [];
  const hasProfile = Boolean(state.profile);

  if (goals.length === 0) {
    return hasProfile ? 25 : 0;
  }

  const goalAvg =
    goals.reduce((sum, goal) => sum + (goal.completed ? 100 : Number(goal.progress) || 0), 0) /
    goals.length;

  return Math.round(goalAvg);
}

export function getDailyMotivationalMessage() {
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
  );
  return MOTIVATIONAL_MESSAGES[dayOfYear % MOTIVATIONAL_MESSAGES.length];
}
