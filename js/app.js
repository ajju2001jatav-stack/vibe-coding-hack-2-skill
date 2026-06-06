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
 * Main Flipkart E-Commerce Cooking App coordinator
 */
class CookingApp {
  constructor() {
    this.form = document.getElementById('planner-form');
    this.generateBtn = document.getElementById('generate-btn');
    this.welcomeView = document.getElementById('welcome-view');
    this.loadingView = document.getElementById('loading-view');
    this.searchBar = document.getElementById('header-search');
    this.clearFiltersBtn = document.getElementById('clear-all-filters');
    this.cartHeaderBtn = document.getElementById('cart-header-btn');
    
    // Modal controls
    this.modal = document.getElementById('recipe-modal');
    this.closeModalBtn = document.getElementById('close-modal-btn');
    
    // Sidebar drawer controls
    this.sidebar = document.getElementById('fk-filters-sidebar');
    this.mobileFilterTrigger = document.getElementById('mobile-filter-trigger');
    this.closeFiltersBtn = document.getElementById('close-filters-btn');
    
    this.themeManager = new ThemeManager();
    this.tabManager = new TabManager();
    
    // State variables
    this.currentMeals = [];
    this.currentSubstitutions = [];
    this.cartItems = new Set(); // Stores recipe IDs added to shopping cart
    this.activeCategory = 'all';

    this.init();
  }

  init() {
    // Mobile filter drawer toggles
    this.mobileFilterTrigger.addEventListener('click', () => {
      this.sidebar.classList.add('show');
    });

    this.closeFiltersBtn.addEventListener('click', () => {
      this.sidebar.classList.remove('show');
    });

    // Collapsible side filters listener
    const sectionTriggers = document.querySelectorAll('.section-trigger');
    sectionTriggers.forEach(trigger => {
      trigger.addEventListener('click', () => {
        const section = trigger.parentElement;
        section.classList.toggle('active');
      });
    });

    // Form generation trigger
    this.form.addEventListener('submit', (e) => this.handleFormSubmit(e));

    // Search bar filtering
    this.searchBar.addEventListener('input', () => this.handleSearch());

    // Clear filters
    this.clearFiltersBtn.addEventListener('click', () => this.clearAllFilters());

    // Header Cart click directs to Cart tab
    this.cartHeaderBtn.addEventListener('click', () => {
      if (!document.getElementById('tabs-bar').classList.contains('hidden')) {
        this.tabManager.activateTab('grocery-tab');
      }
    });

    // Modal close
    this.closeModalBtn.addEventListener('click', () => this.modal.close());
    this.modal.addEventListener('click', (e) => {
      if (e.target === this.modal) this.modal.close();
    });

    // Category navbar selectors
    const catBtns = document.querySelectorAll('.cat-item');
    catBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        catBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.activeCategory = btn.dataset.category;
        
        if (this.currentMeals.length > 0) {
          this.tabManager.activateTab('meal-plan-tab');
          this.renderProducts();
        }
      });
    });
  }

  clearAllFilters() {
    this.form.reset();
    document.querySelectorAll('input[type="checkbox"]').forEach(cb => cb.checked = false);
    // Keep stove & oven checked by default
    document.querySelector('input[value="stove"]').checked = true;
    document.querySelector('input[value="oven"]').checked = true;
  }

  /**
   * Main submit form controller
   */
  async handleFormSubmit(e) {
    e.preventDefault();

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

    // UI Loading transitions
    this.welcomeView.classList.add('hidden');
    this.tabManager.hideTabs();
    document.querySelectorAll('.tab-content').forEach(c => c.classList.add('hidden'));
    this.loadingView.classList.remove('hidden');
    this.generateBtn.disabled = true;

    try {
      let result;
      if (apiKey) {
        document.getElementById('loading-text').innerText = 'SousChef AI is compiling your meal choices...';
        result = await PlannerService.generatePlanFromGemini(params, apiKey);
      } else {
        document.getElementById('loading-text').innerText = 'Querying recipe catalogs...';
        await new Promise(resolve => setTimeout(resolve, 800));
        result = PlannerService.generatePlanFromLocal(params);
      }

      this.currentMeals = result.meals;
      this.currentSubstitutions = result.substitutions;

      // Seed all generated recipe IDs into cart by default
      this.cartItems = new Set(this.currentMeals.map(m => m.id || m.name));

      // Render all outputs
      this.renderProducts();
      this.renderTodoList(this.currentMeals);
      this.renderGroceriesAndBudget();
      this.renderSubstitutions(this.currentSubstitutions);
      this.updateCartCount();

      // UI Content transitions
      this.loadingView.classList.add('hidden');
      this.sidebar.classList.remove('show');
      this.tabManager.showTabs();
      this.tabManager.activateTab('meal-plan-tab');

    } catch (err) {
      console.error(err);
      alert(`AI Execution Error: ${err.message}. Using offline fallback algorithm.`);
      
      const fallback = PlannerService.generatePlanFromLocal(params);
      this.currentMeals = fallback.meals;
      this.currentSubstitutions = fallback.substitutions;
      this.cartItems = new Set(this.currentMeals.map(m => m.id || m.name));

      this.renderProducts();
      this.renderTodoList(fallback.meals);
      this.renderGroceriesAndBudget();
      this.renderSubstitutions(fallback.substitutions);
      this.updateCartCount();

      this.loadingView.classList.add('hidden');
      this.sidebar.classList.remove('show');
      this.tabManager.showTabs();
      this.tabManager.activateTab('meal-plan-tab');
    } finally {
      this.generateBtn.disabled = false;
    }
  }

  updateCartCount() {
    const badge = document.getElementById('cart-count');
    if (!badge) return;

    // Count consolidated grocery items added to the cart
    let activeIngredientsCount = 0;
    this.currentMeals.forEach(meal => {
      const id = meal.id || meal.name;
      if (this.cartItems.has(id)) {
        activeIngredientsCount += (meal.ingredients || []).length;
      }
    });

    badge.innerText = activeIngredientsCount;
  }

  /**
   * Search header filtering loop
   */
  handleSearch() {
    if (this.currentMeals.length === 0) return;
    this.tabManager.activateTab('meal-plan-tab');
    this.renderProducts();
  }

  /**
   * Renders Flipkart E-commerce recipe grid listings
   */
  renderProducts() {
    const grid = document.getElementById('products-grid');
    if (!grid) return;

    const query = this.searchBar.value.toLowerCase().trim();

    // Filter meals by categories and search strings
    let filtered = this.currentMeals;
    
    if (this.activeCategory !== 'all') {
      filtered = filtered.filter(m => m.meal === this.activeCategory);
    }

    if (query) {
      filtered = filtered.filter(m => 
        m.name.toLowerCase().includes(query) || 
        m.ingredients.some(ing => ing.name.toLowerCase().includes(query))
      );
    }

    if (filtered.length === 0) {
      grid.innerHTML = `<p style="color: var(--text-secondary); grid-column: 1/-1; text-align: center; padding: 2rem;">No matching meals found. Try search keywords or adjust filters.</p>`;
      return;
    }

    grid.innerHTML = filtered.map(meal => {
      const id = meal.id || meal.name;
      const isAdded = this.cartItems.has(id);
      
      // Calculate mock original crossed out price & ratings based on recipe string hash (deterministic)
      const hash = this.getStringHash(meal.name);
      const rating = (4.2 + (hash % 8) / 10).toFixed(1);
      const ratingCount = 30 + (hash % 300);
      const origCost = meal.cost * 1.35;
      const pct = 25;

      const peopleCount = parseInt(document.getElementById('people-count').value) || 2;

      return `
        <div class="product-card" data-id="${id}">
          <div class="product-image-box">
            <span class="material-symbols-outlined photo-icon">restaurant</span>
            <span class="card-tag ${meal.meal.toLowerCase()}">${meal.meal}</span>
          </div>
          
          <div class="product-details">
            <h3 class="product-name">${meal.name}</h3>
            
            <div class="product-ratings">
              <span class="rating-badge">${rating} <span class="material-symbols-outlined star">star</span></span>
              <span class="rating-count">(${ratingCount})</span>
            </div>
            
            <div style="font-size: 0.8rem; color: var(--text-secondary); margin-bottom: 0.5rem; display: flex; flex-direction: column; gap: 0.2rem;">
              <div>Prep: <strong>${meal.time}</strong> | Calories: <strong>${meal.calories} kcal</strong></div>
            </div>

            <div class="product-prices">
              <span class="price-current">${formatCurrency(meal.cost * peopleCount)}</span>
              <span class="price-original">${formatCurrency(origCost * peopleCount)}</span>
              <span class="price-discount">${pct}% off</span>
            </div>

            <div class="product-actions">
              <button class="btn-card-cart" data-id="${id}">
                <span class="material-symbols-outlined" style="font-size: 16px;">${isAdded ? 'remove_shopping_cart' : 'add_shopping_cart'}</span>
                <span>${isAdded ? 'Remove' : 'Add to Cart'}</span>
              </button>
              <button class="btn-card-buy" data-id="${id}">
                <span class="material-symbols-outlined" style="font-size: 16px;">menu_book</span>
                <span>Cook Now</span>
              </button>
            </div>
          </div>
        </div>
      `;
    }).join('');

    // Attach card event triggers
    grid.querySelectorAll('.product-card').forEach(card => {
      const id = card.dataset.id;
      const addCartBtn = card.querySelector('.btn-card-cart');
      const cookNowBtn = card.querySelector('.btn-card-buy');

      addCartBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggleCartItem(id);
      });

      cookNowBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.showRecipeModal(id);
      });
    });
  }

  getStringHash(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return Math.abs(hash);
  }

  toggleCartItem(recipeId) {
    if (this.cartItems.has(recipeId)) {
      this.cartItems.delete(recipeId);
    } else {
      this.cartItems.add(recipeId);
    }
    this.renderProducts();
    this.renderGroceriesAndBudget();
    this.updateCartCount();
  }

  /**
   * Render Recipe Instruction details modal
   */
  showRecipeModal(recipeId) {
    const meal = this.currentMeals.find(m => (m.id || m.name) === recipeId);
    if (!meal) return;

    document.getElementById('modal-recipe-name').innerText = meal.name;
    
    const ingredientsHtml = (meal.ingredients || []).map(ing => `
      <div class="modal-ing-item">
        <span class="material-symbols-outlined" style="font-size: 14px; color: var(--fk-blue);">arrow_forward</span>
        <span>${ing.name} <strong style="color: var(--text-primary);">(${ing.qty})</strong></span>
      </div>
    `).join('');

    const instructionsHtml = (meal.instructions || []).map(inst => `
      <li style="margin-bottom: 0.5rem; font-size: 0.9rem; color: var(--text-secondary);">${inst}</li>
    `).join('');

    document.getElementById('modal-recipe-body').innerHTML = `
      <div>
        <div style="display: flex; gap: 1rem; margin-bottom: 1rem; font-size: 0.85rem; color: var(--text-secondary);">
          <div>Time: <strong>${meal.time}</strong></div>
          <div>|</div>
          <div>Calories: <strong>${meal.calories} kcal</strong></div>
        </div>
        
        <h4>Ingredients Required:</h4>
        <div class="modal-ingredients-list">
          ${ingredientsHtml}
        </div>

        <h4>Cooking Instructions:</h4>
        <ol style="margin-left: 1.25rem; margin-top: 0.5rem; line-height: 1.5;">
          ${instructionsHtml}
        </ol>
      </div>
    `;

    this.modal.showModal();
  }

  /**
   * Render Cooking Timeline checklists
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
   * Render grocery category checkout cart list
   */
  renderGroceriesAndBudget() {
    const categoriesContainer = document.getElementById('grocery-categories-container');
    if (!categoriesContainer) return;

    const homeIngredients = document.getElementById('home-ingredients').value.trim();
    const homeIngList = homeIngredients.toLowerCase().split(',').map(h => h.trim()).filter(Boolean);
    const peopleCount = parseInt(document.getElementById('people-count').value) || 2;
    const budgetLimit = parseFloat(document.getElementById('budget-input').value) || 30;

    // Gather ingredients ONLY from recipes active in the cart
    let activeIngredients = [];
    this.currentMeals.forEach(meal => {
      const id = meal.id || meal.name;
      if (this.cartItems.has(id)) {
        (meal.ingredients || []).forEach(ing => {
          activeIngredients.push({
            ...ing,
            scaledCost: ing.cost * peopleCount
          });
        });
      }
    });

    // Consolidate ingredient totals
    const consolidated = [];
    activeIngredients.forEach(item => {
      const existing = consolidated.find(c => c.name.toLowerCase() === item.name.toLowerCase());
      if (existing) {
        existing.scaledCost += item.scaledCost;
      } else {
        consolidated.push({ ...item });
      }
    });

    const grouped = {};
    let totalGroceryCost = 0; // Cost of items to purchase
    let totalDailyCost = 0;    // Cost of scaled portions

    consolidated.forEach(ing => {
      const isOwned = homeIngList.some(homeItem => 
        ing.name.toLowerCase().includes(homeItem) || homeItem.includes(ing.name.toLowerCase())
      );
      ing.isOwned = isOwned;

      const finalCost = isOwned ? 0 : ing.scaledCost;
      totalGroceryCost += finalCost;
      totalDailyCost += ing.scaledCost;

      const category = ing.category || 'Pantry';
      if (!grouped[category]) grouped[category] = [];
      grouped[category].push(ing);
    });

    totalGroceryCost = Math.round(totalGroceryCost * 100) / 100;
    totalDailyCost = Math.round(totalDailyCost * 100) / 100;

    // Render category layouts
    if (consolidated.length === 0) {
      categoriesContainer.innerHTML = `<p style="color: var(--text-secondary); text-align: center; padding: 2rem;">Your checkout cart is empty. Add recipes from the Store tab!</p>`;
    } else {
      categoriesContainer.innerHTML = Object.keys(grouped).map((cat, catIdx) => {
        const itemsHtml = grouped[cat].map((item, itemIdx) => `
          <div class="grocery-item ${item.isOwned ? 'checked' : ''}">
            <div class="grocery-item-left">
              <input type="checkbox" id="gro-cb-${catIdx}-${itemIdx}" ${item.isOwned ? 'checked' : ''} aria-label="Purchase ingredient">
              <span class="item-name">${item.name} <span style="color: var(--text-muted); font-size: 0.8rem;">(${item.qty})</span> ${item.isOwned ? '<span class="tag-badge" style="font-size:0.6rem; padding: 0.1rem 0.3rem; margin-left: 0.3rem;">Owned</span>' : ''}</span>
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

      // Staging checkbox triggers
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
    }

    // Update Flipkart Budget totals panel
    this.updatePriceDetailsPanel(totalGroceryCost, totalDailyCost, budgetLimit);
  }

  updatePriceDetailsPanel(totalGroceryCost, totalDailyCost, budgetLimit) {
    const totalCostEl = document.getElementById('budget-total-cost');
    const mealCostEl = document.getElementById('budget-meal-cost');
    const statusEl = document.getElementById('budget-status-text');
    const checkoutBillEl = document.getElementById('checkout-total-bill');
    const barEl = document.getElementById('budget-bar-fill');
    const adviceEl = document.getElementById('budget-advice-text');

    totalCostEl.innerText = formatCurrency(totalDailyCost);
    mealCostEl.innerText = formatCurrency(totalDailyCost / 3); // Average cost per meal
    checkoutBillEl.innerText = formatCurrency(totalGroceryCost);

    const pct = Math.min(100, (totalGroceryCost / budgetLimit) * 100);
    barEl.style.width = `${pct}%`;

    if (totalGroceryCost > budgetLimit) {
      barEl.classList.add('over');
      checkoutBillEl.className = 'budget-amount over';
      
      const deficit = totalGroceryCost - budgetLimit;
      statusEl.innerText = `Over Budget by ${formatCurrency(deficit)}`;
      statusEl.className = 'budget-status-text over';

      adviceEl.innerHTML = `
        Your plan exceeds the daily budget by <strong>${formatCurrency(deficit)}</strong>.<br><br>
        <strong>Savings advice:</strong>
        <ul style="margin-left: 1.2rem; margin-top: 0.5rem;">
          <li>Swap premium items using the <strong>Ingredient Swaps</strong> tab (e.g. beef to chicken).</li>
          <li>We noticed you have home ingredients. Add more items to "Ingredients at Home" filter to subtract their cost!</li>
        </ul>
      `;
    } else {
      barEl.classList.remove('over');
      checkoutBillEl.className = 'budget-amount under';
      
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
   * Render substitutions list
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
