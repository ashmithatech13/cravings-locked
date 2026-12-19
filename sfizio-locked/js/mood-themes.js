/**
 * SFIZIO LOCKED. – Mood Theme Definitions & Live Switcher (Phase 1)
 */

export const MOOD_PALETTES = [
  {
    id: 'happy',
    title: 'Happy Mood',
    atmosphere: 'Bright, playful and welcoming',
    swatches: ['#FDE047', '#FB923C', '#FB7185', '#FFF8F0'],
    note: 'Butter yellow, peach, and soft coral for sunlit cravings.',
  },
  {
    id: 'romantic',
    title: 'Romantic Mood',
    atmosphere: 'Dreamy, intimate and elegant',
    swatches: ['#F9A8D4', '#E11D74', '#D8B4FE', '#21101B'],
    note: 'Dusty rose, burgundy, and lavender for candlelit tables.',
  },
  {
    id: 'comfort',
    title: 'Sad / Comfort Mood',
    atmosphere: 'Comforting, peaceful and reassuring',
    swatches: ['#111829', '#A5B4FC', '#FED7AA', '#FFF8F0'],
    note: 'Midnight blue, muted lavender, and warm cream.',
  },
  {
    id: 'adventurous',
    title: 'Adventurous Mood',
    atmosphere: 'Energetic, bold and exploratory',
    swatches: ['#E76F51', '#1A2C21', '#E9C46A', '#FAF3E8'],
    note: 'Burnt orange, forest green, and warm beige.',
  },
  {
    id: 'peaceful',
    title: 'Peaceful Mood',
    atmosphere: 'Relaxing and minimal',
    swatches: ['#6EE7B7', '#BAE6FD', '#192F29', '#FFF8F0'],
    note: 'Sage green, misty blue, and soft cream.',
  },
  {
    id: 'party',
    title: 'Party Mood',
    atmosphere: 'Energetic, expressive and exciting',
    swatches: ['#120B1D', '#A855F7', '#F472B6', '#F5D0FE'],
    note: 'Deep plum, electric violet, and neon-inspired pink.',
  },
  {
    id: 'craving',
    title: 'Food Craving Mood',
    atmosphere: 'Delicious, warm and indulgent',
    swatches: ['#D97706', '#2E1D15', '#FB923C', '#FFF7ED'],
    note: 'Caramel, chocolate brown, peach, and warm vanilla.',
  },
  {
    id: 'bored',
    title: 'Bored Mood',
    atmosphere: 'Playful, spontaneous and refreshing',
    swatches: ['#C084FC', '#FDBA74', '#93C5FD', '#10162B'],
    note: 'Pastel purple, soft orange, baby blue, and deep navy.',
  },
];

const THEME_STORAGE_KEY = 'sfizio_locked_mood_preview';

export function applyMoodPalette(moodId) {
  const palette = MOOD_PALETTES.find((m) => m.id === moodId);
  if (!palette) return null;

  document.documentElement.setAttribute('data-sfizio-mood', palette.id);
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, palette.id);
  } catch {
    // Ignore storage errors in private browsing
  }

  const indicator = document.getElementById('nav-vibe-indicator');
  if (indicator) {
    indicator.textContent = palette.title;
    indicator.hidden = false;
  }

  return palette;
}

export function getSavedMoodPalette() {
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    return null;
  }
}
