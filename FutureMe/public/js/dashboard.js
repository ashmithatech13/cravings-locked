/**
 * FutureMe – Personal Dashboard Controller
 */

import {
  loadState,
  resetToDemoData,
  getLevelInfo,
  getOverallProgress,
  getDailyMotivationalMessage,
} from './storage.js';

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text ?? '';
  return div.innerHTML;
}

export function initDashboard({ onEditProfile, onBackToLanding }) {
  const welcomeEl = document.getElementById('dashboard-welcome');
  const motivationEl = document.getElementById('dashboard-motivation');
  const levelBadgeEl = document.getElementById('dash-level-badge');
  const xpValueEl = document.getElementById('dash-xp');
  const streakValueEl = document.getElementById('dash-streak');
  const activeGoalsCountEl = document.getElementById('dash-active-goals-count');
  const completedGoalsCountEl = document.getElementById('dash-completed-goals-count');
  const habitsCountEl = document.getElementById('dash-habits-count');

  const levelProgressLabelEl = document.getElementById('dash-level-progress-label');
  const levelProgressBarEl = document.getElementById('dash-level-progress-bar');
  const overallProgressLabelEl = document.getElementById('dash-overall-progress-label');
  const overallProgressBarEl = document.getElementById('dash-overall-progress-bar');

  const profileGridEl = document.getElementById('dash-profile-grid');
  const goalsPreviewEl = document.getElementById('dash-goals-preview');
  const habitsPreviewEl = document.getElementById('dash-habits-preview');
  const achievementsListEl = document.getElementById('dash-achievements-list');

  const editProfileBtn = document.getElementById('edit-profile-btn');
  const resetDemoBtn = document.getElementById('reset-demo-btn');
  const backUniverseBtn = document.getElementById('back-universe-btn');

  function render(providedState) {
    const state = providedState || loadState();
    const profile = state.profile;
    if (!profile) return;

    const goals = Array.isArray(state.goals) ? state.goals : [];
    const habits = Array.isArray(state.habits) ? state.habits : [];
    const activeGoals = goals.filter((g) => !g.completed);
    const completedGoals = goals.filter((g) => g.completed);
    const achievements = Array.isArray(state.achievements) ? state.achievements : [];

    const levelInfo = getLevelInfo(state.xp);
    const overallProgress = getOverallProgress(state);

    if (welcomeEl) {
      welcomeEl.textContent = `Welcome to your future, ${profile.name}. Your journey starts today.`;
    }
    if (motivationEl) {
      motivationEl.textContent = getDailyMotivationalMessage();
    }
    if (levelBadgeEl) {
      levelBadgeEl.textContent = `Level ${levelInfo.level} • ${levelInfo.title}`;
    }
    if (xpValueEl) {
      xpValueEl.textContent = `${levelInfo.xp} XP`;
    }
    if (streakValueEl) {
      streakValueEl.textContent = `${state.streak || 0} days`;
    }
    if (activeGoalsCountEl) {
      activeGoalsCountEl.textContent = String(activeGoals.length);
    }
    if (completedGoalsCountEl) {
      completedGoalsCountEl.textContent = String(completedGoals.length);
    }
    if (habitsCountEl) {
      habitsCountEl.textContent = String(habits.length);
    }

    if (levelProgressLabelEl) {
      levelProgressLabelEl.textContent = `${levelInfo.currentLevelXp} / ${levelInfo.xpPerLevel} XP to Level ${levelInfo.level + 1}`;
    }
    if (levelProgressBarEl) {
      levelProgressBarEl.style.width = `${levelInfo.progressPercent}%`;
    }
    if (overallProgressLabelEl) {
      overallProgressLabelEl.textContent = `${overallProgress}%`;
    }
    if (overallProgressBarEl) {
      overallProgressBarEl.style.width = `${overallProgress}%`;
    }

    // Future Self Profile Details
    if (profileGridEl) {
      const profileItems = [
        { label: 'Dream Career', value: profile.dreamCareer },
        { label: 'Ideal Lifestyle', value: profile.idealLifestyle },
        { label: 'Personal Ambitions', value: profile.personalAmbitions },
        { label: 'Financial Goals', value: profile.financialGoals },
        { label: 'Health & Fitness', value: profile.healthGoals },
        { label: 'Skills to Develop', value: profile.skills },
        { label: '5-Year Vision', value: profile.fiveYearVision, full: true },
      ];

      profileGridEl.innerHTML = profileItems
        .map(
          (item) => `
          <div class="profile-detail ${item.full ? 'profile-detail-full' : ''}">
            <span class="profile-detail-label">${escapeHtml(item.label)}</span>
            <p class="profile-detail-value">${escapeHtml(item.value)}</p>
          </div>`
        )
        .join('');
    }

    // Active Goals Preview
    if (goalsPreviewEl) {
      if (activeGoals.length === 0) {
        goalsPreviewEl.innerHTML = `
          <div class="empty-state">
            <p>No active goals yet. Your Goal Builder will let you create and track milestones here.</p>
          </div>`;
      } else {
        goalsPreviewEl.innerHTML = activeGoals
          .slice(0, 3)
          .map(
            (goal) => `
            <div class="preview-item">
              <div class="preview-item-head">
                <strong>${escapeHtml(goal.title)}</strong>
                <span class="pill-tag">${escapeHtml(goal.category)}</span>
              </div>
              <div class="mini-progress">
                <div class="mini-progress-fill" style="width: ${Number(goal.progress) || 0}%"></div>
              </div>
            </div>`
          )
          .join('');
      }
    }

    // Daily Habits Preview
    if (habitsPreviewEl) {
      if (habits.length === 0) {
        habitsPreviewEl.innerHTML = `
          <div class="empty-state">
            <p>No daily habits added yet. Your Daily Habit Tracker will power your streaks and XP here.</p>
          </div>`;
      } else {
        const today = new Date().toISOString().slice(0, 10);
        habitsPreviewEl.innerHTML = habits
          .slice(0, 4)
          .map((habit) => {
            const doneToday = Array.isArray(habit.completedDates) && habit.completedDates.includes(today);
            return `
            <div class="preview-item preview-habit">
              <span>${escapeHtml(habit.title)}</span>
              <span class="pill-tag ${doneToday ? 'is-done' : ''}">
                ${doneToday ? 'Done today' : `${habit.streak || 0}d streak`}
              </span>
            </div>`;
          })
          .join('');
      }
    }

    // Achievements
    if (achievementsListEl) {
      if (achievements.length === 0) {
        achievementsListEl.innerHTML = '<span class="pill-tag">First Step Awaits</span>';
      } else {
        achievementsListEl.innerHTML = achievements
          .map((badge) => `<span class="pill-tag is-badge">&#9733; ${escapeHtml(badge)}</span>`)
          .join('');
      }
    }
  }

  if (editProfileBtn) {
    editProfileBtn.addEventListener('click', () => {
      if (typeof onEditProfile === 'function') {
        onEditProfile();
      }
    });
  }

  if (resetDemoBtn) {
    resetDemoBtn.addEventListener('click', () => {
      const confirmed = window.confirm(
        'Reset your workspace with sample demo data? This will overwrite your current saved profile.'
      );
      if (!confirmed) return;
      const demoState = resetToDemoData();
      render(demoState);
    });
  }

  if (backUniverseBtn) {
    backUniverseBtn.addEventListener('click', () => {
      if (typeof onBackToLanding === 'function') {
        onBackToLanding();
      }
    });
  }

  return { render };
}
