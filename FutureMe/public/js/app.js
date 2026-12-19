/**
 * FutureMe – Main Application & View Controller
 */

import { loadState, saveState } from './storage.js';
import { initOnboarding } from './onboarding.js';
import { initDashboard } from './dashboard.js';

const header = document.getElementById('site-header');
const navToggle = document.getElementById('nav-toggle');
const navMenu = document.getElementById('nav-menu');
const navLinks = document.querySelectorAll('.nav-link');
const navDashboardItem = document.getElementById('nav-dashboard-item');
const navDashboardBtn = document.getElementById('nav-dashboard-btn');
const navCtaBtn = document.getElementById('nav-cta-btn');
const warpOverlay = document.getElementById('warp-overlay');

const landingView = document.getElementById('landing-view');
const onboardingView = document.getElementById('onboarding-view');
const dashboardView = document.getElementById('dashboard-view');

// --------------------------------------------------------------------------
// Header & Mobile Navigation
// --------------------------------------------------------------------------
function handleScroll() {
  if (!header) return;
  header.classList.toggle('is-scrolled', window.scrollY > 24);
}
window.addEventListener('scroll', handleScroll, { passive: true });
handleScroll();

function closeMobileMenu() {
  if (!navMenu || !navToggle) return;
  navMenu.classList.remove('is-open');
  navToggle.setAttribute('aria-expanded', 'false');
}

if (navToggle && navMenu) {
  navToggle.addEventListener('click', () => {
    const isOpen = navMenu.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });

  navLinks.forEach((link) => {
    link.addEventListener('click', closeMobileMenu);
  });
}

// --------------------------------------------------------------------------
// Entrance Reveal Animations
// --------------------------------------------------------------------------
const revealItems = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 }
  );
  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add('is-visible'));
}

// --------------------------------------------------------------------------
// View Switching & State Restoration
// --------------------------------------------------------------------------
function updateNavForProfile(state) {
  const hasProfile = Boolean(state?.profile);
  if (navDashboardItem) {
    navDashboardItem.hidden = !hasProfile;
  }
  if (navCtaBtn) {
    navCtaBtn.textContent = hasProfile ? 'Open Dashboard' : 'Get Started';
  }
}

function showView(viewName, { persist = true } = {}) {
  if (landingView) landingView.hidden = viewName !== 'landing';
  if (onboardingView) onboardingView.hidden = viewName !== 'onboarding';
  if (dashboardView) dashboardView.hidden = viewName !== 'dashboard';

  if (warpOverlay) {
    warpOverlay.classList.remove('is-active');
  }
  if (viewName === 'landing' && window.FutureMeScene?.resetCamera) {
    window.FutureMeScene.resetCamera();
  }

  if (persist) {
    const current = loadState();
    saveState({
      ...current,
      preferences: {
        ...current.preferences,
        lastVisitedView: viewName,
      },
    });
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

const dashboard = initDashboard({
  onEditProfile: () => {
    onboarding.open(true);
    showView('onboarding', { persist: false });
  },
  onBackToLanding: () => {
    showView('landing');
  },
});

const onboarding = initOnboarding({
  onComplete: (nextState) => {
    updateNavForProfile(nextState);
    dashboard.render(nextState);
    showView('dashboard');
  },
});

function enterFutureExperience() {
  const state = loadState();
  updateNavForProfile(state);

  if (state.profile) {
    dashboard.render(state);
    showView('dashboard');
  } else {
    onboarding.open(false);
    showView('onboarding', { persist: false });
  }
}

function activatePortalSequence() {
  closeMobileMenu();
  if (warpOverlay) {
    warpOverlay.classList.add('is-active');
  }
  window.setTimeout(() => {
    enterFutureExperience();
  }, 560);
}

// Listen for 3D canvas portal clicks
window.addEventListener('futureme:portal-enter', activatePortalSequence);

// Listen for UI triggers ("Get Started", "Activate Portal", etc.)
document.querySelectorAll('[data-action="enter-portal"]').forEach((button) => {
  button.addEventListener('click', () => {
    if (window.FutureMeScene && typeof window.FutureMeScene.enterPortal === 'function') {
      window.FutureMeScene.enterPortal();
    } else {
      activatePortalSequence();
    }
  });
});

// Navbar links back to landing sections
document.querySelectorAll('[data-nav-view="landing"]').forEach((link) => {
  link.addEventListener('click', () => {
    if (landingView && landingView.hidden) {
      showView('landing');
    }
  });
});

if (navDashboardBtn) {
  navDashboardBtn.addEventListener('click', () => {
    closeMobileMenu();
    const state = loadState();
    if (state.profile) {
      dashboard.render(state);
      showView('dashboard');
    }
  });
}

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeMobileMenu();
  }
});

// Restore saved session on load
const initialState = loadState();
updateNavForProfile(initialState);
if (initialState.profile && initialState.preferences?.lastVisitedView === 'dashboard') {
  dashboard.render(initialState);
  showView('dashboard', { persist: false });
} else {
  showView('landing', { persist: false });
}
