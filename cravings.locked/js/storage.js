/**
 * CRAVINGS LOCKED – LocalStorage Manager
 * Saves favourites, recently explored places, mood history, and user preferences.
 */

const STORAGE_KEY = 'cravings_locked_v1';

function defaultData() {
  return {
    favourites: [],
    recentlyExplored: [],
    moodHistory: [],
    preferences: {
      moods: [],
      state: '',
      district: '',
      budget: '',
      distance: '',
      companion: '',
      experience: 'both',
    },
  };
}

export function loadAppData() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultData();
    const parsed = JSON.parse(raw);
    return {
      ...defaultData(),
      ...parsed,
      preferences: {
        ...defaultData().preferences,
        ...(parsed.preferences || {}),
      },
    };
  } catch (error) {
    console.warn('Could not read LocalStorage:', error);
    return defaultData();
  }
}

export function saveAppData(data) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.warn('Could not save LocalStorage:', error);
  }
}

export function isFavourite(placeId) {
  const data = loadAppData();
  return data.favourites.includes(placeId);
}

export function toggleFavourite(placeId) {
  const data = loadAppData();
  const exists = data.favourites.includes(placeId);
  const nextFavs = exists
    ? data.favourites.filter((id) => id !== placeId)
    : [placeId, ...data.favourites];

  saveAppData({ ...data, favourites: nextFavs });
  return !exists;
}

export function addRecentlyExplored(placeId) {
  const data = loadAppData();
  const next = [placeId, ...data.recentlyExplored.filter((id) => id !== placeId)].slice(0, 8);
  saveAppData({ ...data, recentlyExplored: next });
}

export function savePreferences(prefs) {
  const data = loadAppData();
  const nextMoods = Array.isArray(prefs.moods) ? prefs.moods : [];
  const nextHistory = [...data.moodHistory];

  if (nextMoods.length > 0) {
    nextHistory.unshift({
      moods: nextMoods,
      state: prefs.state || 'All',
      district: prefs.district || 'All',
      budget: prefs.budget || 'Any',
      companion: prefs.companion || 'Any',
      timestamp: new Date().toISOString(),
    });
  }

  saveAppData({
    ...data,
    preferences: { ...data.preferences, ...prefs },
    moodHistory: nextHistory.slice(0, 10),
  });
}

export function clearAppData() {
  saveAppData(defaultData());
}
