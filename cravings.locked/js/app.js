/**
 * CRAVINGS LOCKED – Shared UI, Navigation, Modal, Cards & Surprise Me
 */

import { applyMoodTheme, getMoodById } from './moods.js';
import { PLACES_DATA } from './places-data.js';
import {
  loadAppData,
  isFavourite,
  toggleFavourite,
  addRecentlyExplored,
} from './storage.js';

export function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str ?? '';
  return div.innerHTML;
}

export function showToast(message) {
  let toast = document.getElementById('global-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'global-toast';
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.hidden = false;
  window.clearTimeout(toast._timer);
  toast._timer = window.setTimeout(() => {
    toast.hidden = true;
  }, 2800);
}

export function initSharedChrome() {
  // Mobile nav toggle
  const toggle = document.getElementById('nav-toggle');
  const menu = document.getElementById('nav-menu');
  if (toggle && menu) {
    toggle.addEventListener('click', () => {
      const open = menu.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    menu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        menu.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Restore active mood theme from LocalStorage
  const data = loadAppData();
  const activeMood = data.preferences?.moods?.[0];
  if (activeMood) {
    applyMoodTheme(activeMood);
  }

  // Ensure modal exists & wire close events
  ensurePlaceModal();
}

function ensurePlaceModal() {
  if (document.getElementById('place-detail-modal')) return;
  const modal = document.createElement('div');
  modal.id = 'place-detail-modal';
  modal.className = 'modal-backdrop';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-labelledby', 'modal-place-title');
  modal.hidden = true;
  modal.innerHTML = `
    <div class="glass-card modal-card">
      <button type="button" class="modal-close" id="modal-place-close" aria-label="Close details">&times;</button>
      <div id="modal-place-body"></div>
    </div>
  `;
  document.body.appendChild(modal);

  const close = () => {
    modal.hidden = true;
  };
  document.getElementById('modal-place-close').addEventListener('click', close);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) close();
  });
}

export function openPlaceModal(place) {
  ensurePlaceModal();
  addRecentlyExplored(place.id);

  const modal = document.getElementById('place-detail-modal');
  const body = document.getElementById('modal-place-body');
  const saved = isFavourite(place.id);
  const moodsHtml = (place.moodTags || [])
    .map((id) => {
      const m = getMoodById(id);
      return `<span class="tag-chip">${m ? `${m.emoji} ${escapeHtml(m.title)}` : escapeHtml(id)}</span>`;
    })
    .join('');

  const mapLinksHtml = Array.isArray(place.coordinates)
    ? `<a class="btn btn-glass btn-sm" target="_blank" rel="noopener" href="https://www.openstreetmap.org/?mlat=${place.coordinates[0]}&mlon=${place.coordinates[1]}#map=14/${place.coordinates[0]}/${place.coordinates[1]}">OpenStreetMap</a>
       <a class="btn btn-glass btn-sm" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${place.coordinates[0]},${place.coordinates[1]}">Google Maps</a>`
    : `<span class="tag-chip">Approximate area: ${escapeHtml(place.city)}, ${escapeHtml(place.district)}</span>`;

  body.innerHTML = `
    <div style="margin-bottom:14px;display:flex;gap:8px;flex-wrap:wrap;">
      <span class="pill-badge">${escapeHtml(place.category)}</span>
      ${place.isDemo ? '<span class="pill-badge pill-demo">Sample / Demo Listing</span>' : ''}
      ${place.isHiddenGem ? '<span class="pill-badge">Hidden Gem</span>' : ''}
    </div>
    <h2 id="modal-place-title" class="place-title" style="font-size:1.65rem;margin-bottom:8px;">
      ${escapeHtml(place.name)}
    </h2>
    <p style="margin:0 0 14px;color:var(--text-secondary);">
      ${escapeHtml(place.city)}, ${escapeHtml(place.district)}, ${escapeHtml(place.state)} &bull; ${escapeHtml(place.priceRange)}
    </p>
    <p style="margin:0 0 16px;">${escapeHtml(place.description)}</p>
    <div style="margin-bottom:16px;">
      <strong style="font-size:0.85rem;color:var(--text-secondary);">Best Suited Moods</strong>
      <div class="place-tags" style="margin-top:8px;">${moodsHtml}</div>
    </div>
    <div style="margin-bottom:20px;">
      <strong style="font-size:0.85rem;color:var(--text-secondary);">Facilities &amp; Notes</strong>
      <div class="place-tags" style="margin-top:8px;">
        ${(place.facilities || []).map((f) => `<span class="tag-chip">${escapeHtml(f)}</span>`).join('')}
      </div>
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;">
      <div style="display:flex;flex-wrap:wrap;gap:8px;">${mapLinksHtml}</div>
      <button type="button" class="btn btn-primary btn-sm" id="modal-fav-btn">
        ${saved ? 'Saved in Favourites' : 'Save to Favourites'}
      </button>
    </div>
  `;

  document.getElementById('modal-fav-btn').addEventListener('click', (e) => {
    const nowSaved = toggleFavourite(place.id);
    e.currentTarget.textContent = nowSaved ? 'Saved in Favourites' : 'Save to Favourites';
    showToast(nowSaved ? `Saved "${place.name}" to Favourites` : `Removed "${place.name}" from Favourites`);
    window.dispatchEvent(new CustomEvent('cravings:favourites-changed'));
  });

  modal.hidden = false;
}

export function createPlaceCard(place, { showReasons = false } = {}) {
  const card = document.createElement('article');
  card.className = 'glass-card place-card aurora-hover fade-in-up';

  const saved = isFavourite(place.id);
  const moodBadges = (place.moodTags || [])
    .slice(0, 3)
    .map((id) => {
      const m = getMoodById(id);
      return `<span class="tag-chip">${m ? `${m.emoji} ${escapeHtml(m.title)}` : escapeHtml(id)}</span>`;
    })
    .join('');

  const matchBadge =
    typeof place.matchPercent === 'number'
      ? `<span class="pill-badge pill-match">${place.matchPercent}% Match</span>`
      : '';

  const demoBadge = place.isDemo
    ? `<span class="pill-badge pill-demo">Demo Listing</span>`
    : place.isHiddenGem
    ? `<span class="pill-badge">Hidden Gem</span>`
    : '';

  const reasonsHtml =
    showReasons && Array.isArray(place.reasons) && place.reasons.length > 0
      ? `<div class="place-reasons"><strong>Why it fits:</strong> ${escapeHtml(place.reasons.join(' • '))}</div>`
      : '';

  card.innerHTML = `
    <div class="place-media">
      <img src="${escapeHtml(place.imageUrl)}" alt="${escapeHtml(place.name)}" loading="lazy" />
      <div class="place-media-badges">
        ${matchBadge || `<span class="pill-badge">${escapeHtml(place.category)}</span>`}
        ${demoBadge}
      </div>
    </div>
    <div class="place-body">
      <div class="place-meta">
        <span>${escapeHtml(place.city)}, ${escapeHtml(place.district)}</span>
        <span>${escapeHtml(place.priceRange)}</span>
      </div>
      <h3 class="place-title">${escapeHtml(place.name)}</h3>
      <p class="place-desc">${escapeHtml(place.description)}</p>
      ${reasonsHtml}
      <div class="place-tags">${moodBadges}</div>
      <div class="place-actions">
        <button type="button" class="btn btn-glass btn-sm view-details-btn">View Details</button>
        <button type="button" class="btn btn-glass btn-sm fav-btn ${saved ? 'is-saved' : ''}" aria-pressed="${saved}">
          ${saved ? '♥ Saved' : '♡ Save'}
        </button>
      </div>
    </div>
  `;

  // Graceful missing image fallback
  const img = card.querySelector('img');
  img.addEventListener('error', () => {
    const media = card.querySelector('.place-media');
    img.remove();
    const fallback = document.createElement('div');
    fallback.className = 'place-media-fallback';
    fallback.textContent = `${place.name} • ${place.district}`;
    media.prepend(fallback);
  });

  card.querySelector('.view-details-btn').addEventListener('click', () => {
    openPlaceModal(place);
  });

  card.querySelector('.fav-btn').addEventListener('click', (e) => {
    const nowSaved = toggleFavourite(place.id);
    const btn = e.currentTarget;
    btn.classList.toggle('is-saved', nowSaved);
    btn.setAttribute('aria-pressed', String(nowSaved));
    btn.textContent = nowSaved ? '♥ Saved' : '♡ Save';
    showToast(nowSaved ? `Saved "${place.name}"` : `Removed "${place.name}"`);
    window.dispatchEvent(new CustomEvent('cravings:favourites-changed'));
  });

  return card;
}

export function pickSurprisePlace(prefs = {}) {
  const pool = PLACES_DATA.filter((p) => {
    if (prefs.state && p.state !== prefs.state) return false;
    if (Array.isArray(prefs.moods) && prefs.moods.length > 0) {
      return prefs.moods.some((m) => p.moodTags.includes(m));
    }
    return true;
  });
  const source = pool.length > 0 ? pool : PLACES_DATA;
  return source[Math.floor(Math.random() * source.length)];
}
