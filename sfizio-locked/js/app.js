/**
 * SFIZIO LOCKED. – Phase 1 Homepage Controller
 */

import { MOOD_PALETTES, applyMoodPalette, getSavedMoodPalette } from './mood-themes.js';

const navToggle = document.getElementById('nav-toggle');
const navMenu = document.getElementById('nav-menu');
const swatchGrid = document.getElementById('mood-swatch-grid');
const atmosphereLabel = document.getElementById('active-atmosphere-label');
const toastEl = document.getElementById('sfizio-toast');

function showToast(message) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.hidden = false;
  window.clearTimeout(toastEl._timer);
  toastEl._timer = window.setTimeout(() => {
    toastEl.hidden = true;
  }, 2600);
}

// Mobile Menu Toggle
if (navToggle && navMenu) {
  navToggle.addEventListener('click', () => {
    const isOpen = navMenu.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });

  navMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

// Render Mood Palette Preview Swatches
function renderMoodSwatches(activeId) {
  if (!swatchGrid) return;
  swatchGrid.innerHTML = '';

  MOOD_PALETTES.forEach((palette) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `editorial-card mood-swatch-btn ${palette.id === activeId ? 'is-active' : ''}`;
    btn.innerHTML = `
      <strong style="font-family:var(--font-serif);font-size:1.15rem;">${palette.title}</strong>
      <span style="font-size:0.84rem;color:var(--text-secondary);">${palette.atmosphere}</span>
      <span style="font-size:0.8rem;color:var(--text-muted);">${palette.note}</span>
      <div class="swatch-dots" aria-hidden="true">
        ${palette.swatches.map((hex) => `<span class="swatch-dot" style="background:${hex};"></span>`).join('')}
      </div>
    `;
    btn.addEventListener('click', () => {
      const applied = applyMoodPalette(palette.id);
      if (applied && atmosphereLabel) {
        atmosphereLabel.textContent = `${applied.title} — ${applied.atmosphere}`;
      }
      renderMoodSwatches(palette.id);
      showToast(`Atmosphere shifted to ${palette.title}`);
    });
    swatchGrid.appendChild(btn);
  });
}

// Restore saved preview mood if present
const savedMood = getSavedMoodPalette() || 'craving';
const initial = applyMoodPalette(savedMood);
if (initial && atmosphereLabel) {
  atmosphereLabel.textContent = `${initial.title} — ${initial.atmosphere}`;
}
renderMoodSwatches(savedMood);
