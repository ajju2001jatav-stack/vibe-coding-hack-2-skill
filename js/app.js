import { PlannerService } from './services.js';
import { parseTimeToMinutes, formatCurrency } from './utils.js';

/**
 * Manages App Light/Dark theme states
 */
class ThemeManager {
  constructor() {
    this.themeToggle = document.getElementById('theme-toggle');
    this.init();
  }

  init() {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    this.updateIcon(savedTheme);

    this.themeToggle.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme');
      const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
      
      document.documentElement.setAttribute('data-theme', newTheme);
      localStorage.setItem('theme', newTheme);
      this.updateIcon(newTheme);
    });
  }

  updateIcon(theme) {
    this.themeToggle.innerHTML = theme === 'dark' 
      ? `<span class="material-symbols-outlined">light_mode</span>`
      : `<span class="material-symbols-outlined">dark_mode</span>`;
  }
}

/**
 * Manages Tab Navigation transitions
 */
class TabManager {
  constructor() {
    this.tabsBar = document.getElementById('tabs-bar');
    this.tabBtns = document.querySelectorAll('.tab-btn');
    this.tabContents = document.querySelectorAll('.tab-content');
    this.init();
  }

  init() {
    this.tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const targetId = btn.dataset.target;

        this.tabBtns.forEach(b => b.classList.remove('active'));
        this.tabContents.forEach(c => c.classList.add('hidden'));

        btn.classList.add('active');
        document.getElementById(targetId).classList.remove('hidden');
      });
    });
  }

  showTabs() {
    this.tabsBar.classList.remove('hidden');
  }

  hideTabs() {
    this.tabsBar.classList.add('hidden');
  }

  activateTab(targetId) {
    const targetBtn = document.querySelector(`.tab-btn[data-target="${targetId}"]`);
    if (targetBtn) {
      targetBtn.click();
    }
  }
}

/**
 * Main application coordinator
 */
class CookingApp {
  constructor() {
    this.form = document.getElementById('planner-form');
    this.generateBtn = document.getElementById('generate-btn');
    this.welcomeView = document.getElementById('welcome-view');
    this.loadingView = document.getElementById('loading-view');
    
    this.themeManager = new ThemeManager();
    this.tabManager = new TabManager();
    
    this.init();
  }

  init() {
    this.form.addEventListener('submit', (e) => this.handleFormSubmit(e));
  }

  /**
   * Main submit form controller
   */
  async handleFormSubmit(e) {
    e.preventDefault();

    // 1. Gather form parameters
    const peopleCount = parseInt(document.getElementById('people-count').value) || 2;
    const goal = document.getElementById('nutrition-goal').value;
    const skill = document.getElementById('skill-level').value;
    const timeLimit = parseInt(document.getElementById('prep-time').value) || 30;
    const budgetLimit = parseFloat(document.getElementById('budget-input').value) || 25;
    const allergies = document.getElementById('allergies-input').value.trim();
    const homeIngredients = document.getElementById('home-ingredients').value.trim();
    const cuisines = document.getElementById('cuisine-pref').value.trim();
    const apiKey = document.getElementById('api-key-input').value.trim();

    const dietCheckboxes = document.querySelectorAll('input[name="diet"]:checked');
    const diets = Array.from(dietCheckboxes).map(cb => cb.value);

    const equipCheckboxes = document.querySelectorAll('input[name="equipment"]:checked');
    const equipment = Array.from(equipCheckboxes).map(cb => cb.value);

    const params = {
      peopleCount,
      diets,
      goal,
      skill,
      timeLimit,
      budgetLimit,
      allergies,
      homeIngredients,
      cuisines,
      equipment
    };

    // 2. Set UI loading states
    this.welcomeView.classList.add('hidden');
    this.tabManager.hideTabs();
    document.querySelectorAll('.tab-content').forEach(c => c.classList.add('hidden'));
    this.loadingView.classList.remove('hidden');
    this.generateBtn.disabled = true;

    try {
      let result;
      if (apiKey) {
        document.getElementById('loading-text').innerText = 'Consulting SousChef AI with your preferences...';
        result = await PlannerService.generatePlanFromGemini(params, apiKey);
      } else {
        document.getElementById('loading-text').innerText = 'Scanning recipe catalog...';
        await new Promise(resolve => setTimeout(resolve, 1000));
        result = PlannerService.generatePlanFromLocal(params);
      }

      // 3. Render outputs
      this.renderMealPlan(result.meals, peopleCount);
      this.renderTodoList(result.meals);
      this.renderGroceriesAndBudget(result.meals, budgetLimit, peopleCount, homeIngredients);
      this.renderSubstitutions(result.substitutions);

      // 4. Update UI to Content
      this.loadingView.classList.add('hidden');
      this.tabManager.showTabs();
      this.tabManager.activateTab('meal-plan-tab');

    } catch (err) {
      console.error(err);
      alert(`Generation failed: ${err.message}. Reverting to offline matching database.`);
      
      const fallback = PlannerService.generatePlanFromLocal(params);
      this.renderMealPlan(fallback.meals, peopleCount);
      this.renderTodoList(fallback.meals);
      this.renderGroceriesAndBudget(fallback.meals, budgetLimit, peopleCount, homeIngredients);
      this.renderSubstitutions(fallback.substitutions);

      this.loadingView.classList.add('hidden');
      this.tabManager.showTabs();
      this.tabManager.activateTab('meal-plan-tab');
    } finally {
      this.generateBtn.disabled = false;
    }
  }

  /**
   * Render B/L/D + Snacks recipes
   */
  renderMealPlan(meals, peopleCount) {
    const container = document.getElementById('meal-cards-container');
    if (!container) return;

    container.innerHTML = meals.map(meal => {
      const dietTags = (meal.diet || []).map(tag => `
        <span class="diet-tag ${tag.toLowerCase()}">${tag}</span>
      `).join('');

      const instructionsHtml = meal.instructions.map(inst => `
        <li>${inst}</li>
      `).join('');

      const mealBadgeStyle = this.getBadgeColorStyle(meal.meal);

      return `
        <div class="meal-card glass-panel">
          <div class="meal-meta">
            <span class="meal-badge" style="background: ${mealBadgeStyle}">${meal.meal}</span>
            <h3 class="meal-name">${meal.name}</h3>
            
            <div style="display: flex; flex-direction: column; gap: 0.35rem; margin: 0.5rem 0;">
              <div class="meal-time">
                <span class="material-symbols-outlined" style="font-size: 16px;">schedule</span>
                <span>${meal.time} Prep</span>
              </div>
              <div class="meal-time">
                <span class="material-symbols-outlined" style="font-size: 16px;">local_fire_department</span>
                <span>${meal.calories} kcal</span>
              </div>
              <div class="meal-time">
                <span class="material-symbols-outlined" style="font-size: 16px;">payments</span>
                <span>${formatCurrency(meal.cost * peopleCount)} (${formatCurrency(meal.cost)} serving)</span>
              </div>
            </div>
            
            <div class="meal-diet-tags">${dietTags}</div>
          </div>
          <div>
            <h4 style="font-family: var(--font-title); margin-bottom: 0.75rem; font-weight: 700;">Instructions:</h4>
            <ol class="meal-instructions">
              ${instructionsHtml}
            </ol>
          </div>
        </div>
      `;
    }).join('');
  }

  getBadgeColorStyle(mealType) {
    switch (mealType) {
      case 'Breakfast': return 'var(--accent-secondary)';
      case 'Lunch': return 'var(--accent-purple)';
      case 'Dinner': return 'var(--accent-primary)';
      default: return 'var(--accent-warning)';
    }
  }

  /**
   * Render chronologically sorted checklists
   */
  renderTodoList(meals) {
    const container = document.getElementById('todo-list');
    if (!container) return;

    let tasks = [];
    meals.forEach(m => {
      (m.tasks || []).forEach(t => {
        tasks.push({ ...t, mealName: m.name });
      });
    });

    tasks.sort((a, b) => parseTimeToMinutes(a.time) - parseTimeToMinutes(b.time));

    if (tasks.length === 0) {
      container.innerHTML = `<p style="color: var(--text-secondary);">No preparation tasks required.</p>`;
      return;
    }

    container.innerHTML = tasks.map((task, idx) => `
      <div class="todo-item" id="todo-${idx}">
        <input type="checkbox" id="todo-cb-${idx}" aria-label="Mark task as complete">
        <span class="todo-time-badge">${task.time}</span>
        <span class="todo-text">${task.task} <span style="color: var(--text-muted); font-size: 0.8rem;">(${task.mealName})</span></span>
      </div>
    `).join('');

    // Register checkbox container clicks
    container.querySelectorAll('.todo-item').forEach(item => {
      const cb = item.querySelector('input[type="checkbox"]');
      item.addEventListener('click', (e) => {
        if (e.target !== cb) cb.checked = !cb.checked;
        if (cb.checked) {
          item.classList.add('checked');
        } else {
          item.classList.remove('checked');
        }
      });
    });
  }

  /**
   * Render grocery categories and evaluate budget deficits
   */
  renderGroceriesAndBudget(meals, budgetLimit, peopleCount, homeIngredients) {
    const categoriesContainer = document.getElementById('grocery-categories-container');
    if (!categoriesContainer) return;

    const homeIngList = homeIngredients.toLowerCase().split(',').map(h => h.trim()).filter(Boolean);

    // Consolidate ingredient costs and quantities
    let ingredients = [];
    meals.forEach(meal => {
      (meal.ingredients || []).forEach(ing => {
        ingredients.push({
          ...ing,
          scaledCost: ing.cost * peopleCount
        });
      });
    });

    const consolidated = [];
    ingredients.forEach(item => {
      const existing = consolidated.find(c => c.name.toLowerCase() === item.name.toLowerCase());
      if (existing) {
        existing.scaledCost += item.scaledCost;
      } else {
        consolidated.push({ ...item });
      }
    });

    // Compute totals and group
    const grouped = {};
    let totalGroceryCost = 0;
    let totalDailyCost = 0;

    consolidated.forEach(ing => {
      const isOwned = homeIngList.some(homeItem => 
        ing.name.toLowerCase().includes(homeItem) || homeItem.includes(ing.name.toLowerCase())
      );
      ing.isOwned = isOwned;

      const purchaseCost = isOwned ? 0 : ing.scaledCost;
      totalGroceryCost += purchaseCost;
      totalDailyCost += ing.scaledCost;

      const category = ing.category || 'Pantry';
      if (!grouped[category]) grouped[category] = [];
      grouped[category].push(ing);
    });

    totalGroceryCost = Math.round(totalGroceryCost * 100) / 100;
    totalDailyCost = Math.round(totalDailyCost * 100) / 100;

    // Render lists
    categoriesContainer.innerHTML = Object.keys(grouped).map((cat, catIdx) => {
      const itemsHtml = grouped[cat].map((item, itemIdx) => `
        <div class="grocery-item ${item.isOwned ? 'checked' : ''}">
          <div class="grocery-item-left">
            <input type="checkbox" id="gro-cb-${catIdx}-${itemIdx}" ${item.isOwned ? 'checked' : ''} aria-label="Purchase ingredient">
            <span class="item-name">${item.name} <span style="color: var(--text-muted); font-size: 0.8rem;">(${item.qty})</span> ${item.isOwned ? '<span class="tag-badge" style="font-size:0.6rem; padding: 0.1rem 0.3rem;">Owned</span>' : ''}</span>
          </div>
          <span class="item-cost">${formatCurrency(item.isOwned ? 0 : item.scaledCost)}</span>
        </div>
      `).join('');

      return `
        <div class="grocery-category-box">
          <h4 class="grocery-category-title">${cat}</h4>
          <div class="grocery-list-items">
            ${itemsHtml}
          </div>
        </div>
      `;
    }).join('');

    // Toggler interactions
    categoriesContainer.querySelectorAll('.grocery-item').forEach(item => {
      const cb = item.querySelector('input[type="checkbox"]');
      item.addEventListener('click', (e) => {
        if (e.target !== cb) cb.checked = !cb.checked;
        if (cb.checked) {
          item.classList.add('checked');
        } else {
          item.classList.remove('checked');
        }
      });
    });

    // Update scorecard and advisory
    this.updateBudgetDetails(totalGroceryCost, totalDailyCost, budgetLimit);
  }

  updateBudgetDetails(totalGroceryCost, totalDailyCost, budgetLimit) {
    const totalCostEl = document.getElementById('budget-total-cost');
    const mealCostEl = document.getElementById('budget-meal-cost');
    const barEl = document.getElementById('budget-bar-fill');
    const statusEl = document.getElementById('budget-status-text');
    const adviceEl = document.getElementById('budget-advice-text');

    totalCostEl.innerText = formatCurrency(totalGroceryCost);
    mealCostEl.innerText = formatCurrency(totalDailyCost);

    const pct = Math.min(100, (totalGroceryCost / budgetLimit) * 100);
    barEl.style.width = `${pct}%`;

    if (totalGroceryCost > budgetLimit) {
      barEl.classList.add('over');
      totalCostEl.className = 'budget-amount over';
      
      const deficit = totalGroceryCost - budgetLimit;
      statusEl.innerText = `Over Budget by ${formatCurrency(deficit)}`;
      statusEl.className = 'budget-status-text over';

      adviceEl.innerHTML = `
        Your plan exceeds the daily budget by <strong>${formatCurrency(deficit)}</strong>.<br><br>
        <strong>Savings advice:</strong>
        <ul style="margin-left: 1.2rem; margin-top: 0.5rem;">
          <li>Swap premium items using the <strong>Substitutions</strong> tab (e.g. beef to chicken, milk to water).</li>
          <li>Opt for bulk pantry ingredients to lower unit purchase cost.</li>
        </ul>
      `;
    } else {
      barEl.classList.remove('over');
      totalCostEl.className = 'budget-amount under';
      
      const surplus = budgetLimit - totalGroceryCost;
      statusEl.innerText = `Within Budget (Surplus: ${formatCurrency(surplus)})`;
      statusEl.className = 'budget-status-text under';

      adviceEl.innerHTML = `
        Good news! Your plan fits comfortably within your daily limit. You have a buffer of <strong>${formatCurrency(surplus)}</strong>.<br><br>
        <strong>Tip:</strong> Keep saving, or upgrade your pantry ingredients for organic options.
      `;
    }
  }

  /**
   * Render ingredient substitutions swaps
   */
  renderSubstitutions(subs) {
    const container = document.getElementById('substitution-grid');
    if (!container) return;

    if (!subs || subs.length === 0) {
      container.innerHTML = `<p style="color: var(--text-secondary);">No substitutions suggestions generated.</p>`;
      return;
    }

    container.innerHTML = subs.map(sub => {
      const optionsHtml = sub.substitutes.map(opt => `
        <div class="sub-option-item">
          <div class="sub-option-name">
            <span>${opt.name}</span>
            <span class="sub-option-tag">${opt.diet}</span>
          </div>
          <div class="sub-option-notes">${opt.notes}</div>
        </div>
      `).join('');

      return `
        <div class="sub-card glass-panel">
          <h4>Swap for: ${sub.ingredient}</h4>
          <div class="sub-options-list">
            ${optionsHtml}
          </div>
        </div>
      `;
    }).join('');
  }
}

// Initialize Orchestrator on Page Load
new CookingApp();
