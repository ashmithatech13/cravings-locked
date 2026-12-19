/**
 * CRAVINGS LOCKED – Reusable Place Filters
 */

export function filterPlaces(places, criteria = {}) {
  const query = (criteria.query || '').trim().toLowerCase();

  return places.filter((place) => {
    if (criteria.type && place.type !== criteria.type) return false;
    if (criteria.category && place.category !== criteria.category) return false;
    if (criteria.state && place.state !== criteria.state) return false;
    if (criteria.district && place.district !== criteria.district) return false;
    if (criteria.budget && place.budgetTier !== criteria.budget) return false;
    if (criteria.hiddenGemsOnly && !place.isHiddenGem) return false;

    if (criteria.dietary && Array.isArray(place.dietary)) {
      if (!place.dietary.includes(criteria.dietary)) return false;
    }

    if (criteria.mood && Array.isArray(place.moodTags)) {
      if (!place.moodTags.includes(criteria.mood)) return false;
    }

    if (query) {
      const haystack = `${place.name} ${place.city} ${place.district} ${place.state} ${place.category} ${place.description}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }

    return true;
  });
}
