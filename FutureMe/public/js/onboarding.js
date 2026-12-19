/**
 * FutureMe – Future Self Creator (Interactive Onboarding)
 */

import { loadState, saveProfile, resetToDemoData } from './storage.js';

const STEP_FIELDS = [
  ['name', 'dreamCareer', 'idealLifestyle'],
  ['personalAmbitions', 'financialGoals', 'healthGoals'],
  ['skills', 'fiveYearVision'],
];

const FIELD_LABELS = {
  name: 'your name',
  dreamCareer: 'your dream career',
  idealLifestyle: 'your ideal lifestyle',
  personalAmbitions: 'your personal ambitions',
  financialGoals: 'your financial goals',
  healthGoals: 'your health and fitness goals',
  skills: 'skills you want to develop',
  fiveYearVision: 'where you imagine yourself in five years',
};

export function initOnboarding({ onComplete }) {
  const form = document.getElementById('onboarding-form');
  if (!form) return { open: () => {} };

  const stepPanels = Array.from(form.querySelectorAll('.wizard-step'));
  const stepDots = Array.from(document.querySelectorAll('.wizard-step-dot'));
  const progressFill = document.getElementById('wizard-progress-fill');
  const prevBtn = document.getElementById('wizard-prev-btn');
  const nextBtn = document.getElementById('wizard-next-btn');
  const submitBtn = document.getElementById('wizard-submit-btn');
  const errorBox = document.getElementById('onboarding-error');
  const titleEl = document.getElementById('onboarding-title');
  const demoBtn = document.getElementById('load-demo-btn');
  const cancelEditBtn = document.getElementById('onboarding-cancel-btn');

  let currentStep = 0;

  function showError(message) {
    if (!errorBox) return;
    errorBox.textContent = message;
    errorBox.hidden = !message;
  }

  function clearFieldErrors() {
    form.querySelectorAll('.field-error').forEach((el) => el.classList.remove('field-error'));
    showError('');
  }

  function updateStepUI() {
    stepPanels.forEach((panel, index) => {
      panel.hidden = index !== currentStep;
    });

    stepDots.forEach((dot, index) => {
      dot.classList.toggle('is-active', index === currentStep);
      dot.classList.toggle('is-complete', index < currentStep);
    });

    if (progressFill) {
      const pct = ((currentStep + 1) / stepPanels.length) * 100;
      progressFill.style.width = `${pct}%`;
    }

    if (prevBtn) {
      prevBtn.hidden = currentStep === 0;
    }

    const isLast = currentStep === stepPanels.length - 1;
    if (nextBtn) nextBtn.hidden = isLast;
    if (submitBtn) submitBtn.hidden = !isLast;
  }

  function validateStep(stepIndex) {
    clearFieldErrors();
    const fields = STEP_FIELDS[stepIndex] || [];

    for (const fieldName of fields) {
      const input = form.elements.namedItem(fieldName);
      if (!input) continue;
      const value = input.value.trim();
      if (!value) {
        input.classList.add('field-error');
        input.focus();
        showError(`Please share ${FIELD_LABELS[fieldName] || 'this field'} to continue.`);
        return false;
      }
      if (fieldName === 'name' && value.length < 2) {
        input.classList.add('field-error');
        input.focus();
        showError('Please enter at least 2 characters for your name.');
        return false;
      }
    }

    return true;
  }

  function populateFromProfile(profile) {
    const allFields = STEP_FIELDS.flat();
    allFields.forEach((fieldName) => {
      const input = form.elements.namedItem(fieldName);
      if (input) {
        input.value = profile?.[fieldName] || '';
      }
    });
  }

  function open(isEditing = false) {
    const state = loadState();
    currentStep = 0;
    clearFieldErrors();
    populateFromProfile(state.profile);

    if (titleEl) {
      titleEl.textContent = isEditing && state.profile
        ? 'Refine Your Future Self'
        : 'Create Your Future Self';
    }
    if (cancelEditBtn) {
      cancelEditBtn.hidden = !state.profile;
    }

    updateStepUI();
    const firstInput = form.elements.namedItem('name');
    if (firstInput) {
      window.setTimeout(() => firstInput.focus(), 60);
    }
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (!validateStep(currentStep)) return;
      currentStep = Math.min(stepPanels.length - 1, currentStep + 1);
      updateStepUI();
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      clearFieldErrors();
      currentStep = Math.max(0, currentStep - 1);
      updateStepUI();
    });
  }

  if (demoBtn) {
    demoBtn.addEventListener('click', () => {
      const demoState = resetToDemoData();
      if (typeof onComplete === 'function') {
        onComplete(demoState);
      }
    });
  }

  if (cancelEditBtn) {
    cancelEditBtn.addEventListener('click', () => {
      const state = loadState();
      if (state.profile && typeof onComplete === 'function') {
        onComplete(state);
      }
    });
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!validateStep(currentStep)) return;

    const profileData = {
      name: form.elements.namedItem('name').value.trim(),
      dreamCareer: form.elements.namedItem('dreamCareer').value.trim(),
      idealLifestyle: form.elements.namedItem('idealLifestyle').value.trim(),
      personalAmbitions: form.elements.namedItem('personalAmbitions').value.trim(),
      financialGoals: form.elements.namedItem('financialGoals').value.trim(),
      healthGoals: form.elements.namedItem('healthGoals').value.trim(),
      skills: form.elements.namedItem('skills').value.trim(),
      fiveYearVision: form.elements.namedItem('fiveYearVision').value.trim(),
    };

    const nextState = saveProfile(profileData);
    if (typeof onComplete === 'function') {
      onComplete(nextState);
    }
  });

  updateStepUI();

  return { open };
}
