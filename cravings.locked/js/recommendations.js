/**
 * CRAVINGS LOCKED – Rule-Based Weighted Recommendation Engine
 * Transparent JavaScript scoring (no fabricated AI claims).
 */

import { PLACES_DATA } from './places-data.js';
import { getMoodById } from './moods.js';

const BUDGET_ORDER = {
  'under-200': 1,
  '200-500': 2,
  '500-1000': 3,
  '1000-2000': 4,
  '2000+': 5,
};

export function scorePlace(place, prefs) {
  let score = 20; // Baseline score
  const reasons = [];

  const selectedMoods = Array.isArray(prefs.moods) ? prefs.moods : [];
  if (selectedMoods.length > 0) {
    const matchedMoods = selectedMoods.filter((m) => place.moodTags.includes(m));
    if (matchedMoods.length > 0) {
      const moodRatio = matchedMoods.length / selectedMoods.length;
      score += Math.round(35 * moodRatio);
      const moodLabels = matchedMoods
        .map((id) => getMoodById(id)?.title || id)
        .join(' & ');
      reasons.push(`Matches your ${moodLabels} vibe`);
    }

    const categoryBoost = selectedMoods.some((m) =>
      getMoodById(m)?.preferredCategories?.includes(place.category)
    );
    if (categoryBoost) {
      score += 10;
    }
  }

  if (prefs.state) {
    if (place.state === prefs.state) {
      score += 15;
      if (prefs.district && place.district === prefs.district) {
        score += 15;
        reasons.push(`Located in ${place.district}`);
      } else if (!prefs.district) {
        reasons.push(`In ${place.state}`);
      }
    } else {
      score -= 18;
    }
  }

  if (prefs.budget && BUDGET_ORDER[prefs.budget] && BUDGET_ORDER[place.budgetTier]) {
    const target = BUDGET_ORDER[prefs.budget];
    const actual = BUDGET_ORDER[place.budgetTier];
    if (actual <= target) {
      score += 12;
      reasons.push(`Fits your ${place.priceRange} budget`);
    } else if (actual === target + 1) {
      score += 3;
    } else {
      score -= 10;
    }
  }

  if (prefs.companion && place.companions.includes(prefs.companion)) {
    score += 10;
    reasons.push(`Great for ${prefs.companion}`);
  }

  if (prefs.experience && prefs.experience !== 'both') {
    if (place.type === prefs.experience) {
      score += 8;
    } else {
      score -= 8;
    }
  }

  const matchPercent = Math.max(35, Math.min(99, Math.round(score)));
  if (reasons.length === 0) {
    reasons.push(`Popular ${place.category.toLowerCase()} spot in ${place.district}`);
  }

  return {
    ...place,
    matchPercent,
    reasons,
  };
}

export function sortResults(items, sortBy = 'best-match') {
  const copy = [...items];
  switch (sortBy) {
    case 'popularity':
      return copy.sort((a, b) => (b.popularityScore || 0) - (a.popularityScore || 0));
    case 'budget-asc':
      return copy.sort(
        (a, b) => (BUDGET_ORDER[a.budgetTier] || 99) - (BUDGET_ORDER[b.budgetTier] || 99)
      );
    case 'distance':
      return copy.sort((a, b) => {
        const aHas = Array.isArray(a.coordinates) ? 0 : 1;
        const bHas = Array.isArray(b.coordinates) ? 0 : 1;
        return aHas - bHas || b.matchPercent - a.matchPercent;
      });
    case 'best-match':
    default:
      return copy.sort((a, b) => b.matchPercent - a.matchPercent);
  }
}

export function generateRecommendations(prefs, sortBy = 'best-match') {
  const scored = PLACES_DATA.map((place) => scorePlace(place, prefs));
  const sorted = sortResults(scored, sortBy);

  return {
    bestMatch: sorted[0] || null,
    topMatches: sorted.slice(0, 5),
    foodMatches: sorted.filter((p) => p.type === 'food').slice(0, 6),
    hangoutMatches: sorted.filter((p) => p.type === 'hangout').slice(0, 6),
    budgetAlternatives: sorted
      .filter((p) => p.budgetTier === 'under-200' || p.budgetTier === '200-500')
      .slice(0, 4),
    hiddenGems: sorted.filter((p) => p.isHiddenGem).slice(0, 4),
    allSorted: sorted,
  };
}
