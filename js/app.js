/**
 * ==========================================================================
 * BLUEHORIZON BUDGET TRACKER - MAIN APPLICATION LOGIC
 * Handles state management, UI rendering, event listeners, and LocalStorage.
 * ==========================================================================
 */

// Global State
let transactions = [];
let activeTab = 'dashboard';

// DOM Elements Cache
const elements = {
  // Navigation
  tabBtnDashboard: document.getElementById('tab-btn-dashboard'),
  tabBtnTransactions: document.getElementById('tab-btn-transactions'),
  viewDashboard: document.getElementById('view-dashboard'),
  viewTransactions: document.getElementById('view-transactions'),
  pageTitle: document.getElementById('page-title'),
  pageSubtitle: document.getElementById('page-subtitle'),
  dateDisplay: document.getElementById('date-display'),
  menuToggleBtn: document.getElementById('menu-toggle-btn'),
  drawerCloseBtn: document.getElementById('drawer-close-btn'),
  mobileDrawer: document.getElementById('mobile-drawer'),
  drawerItems: document.querySelectorAll('.drawer-item'),
  
  // Action Buttons
  openAddModalBtn: document.getElementById('open-add-modal-btn'),
  closeModalBtn: document.getElementById('close-modal-btn'),
  cancelModalBtn: document.getElementById('cancel-modal-btn'),
  addModal: document.getElementById('add-modal'),
  viewAllRecentBtn: document.getElementById('view-all-recent-btn'),
  
  // Transaction Form
  transactionForm: document.getElementById('transaction-form'),
  typeExpense: document.getElementById('type-expense'),
  typeIncome: document.getElementById('type-income'),
  txTitle: document.getElementById('tx-title'),
  txAmount: document.getElementById('tx-amount'),
  txDate: document.getElementById('tx-date'),
  txCategory: document.getElementById('tx-category'),
  
  // Dashboard Stats Cards
  totalBalance: document.getElementById('total-balance'),
  totalIncome: document.getElementById('total-income'),
  totalExpense: document.getElementById('total-expense'),
  recentTransactionsList: document.getElementById('recent-transactions-list'),
  
  // Transactions Ledger
  searchInput: document.getElementById('search-input'),
  filterType: document.getElementById('filter-type'),
  filterCategory: document.getElementById('filter-category'),
  resetFiltersBtn: document.getElementById('reset-filters-btn'),
  fullTransactionsList: document.getElementById('full-transactions-list'),
  ledgerCount: document.getElementById('ledger-count'),
  emptyState: document.getElementById('empty-state-view')
};

// Categories Definitions
const categoriesList = {
  expense: ['Food', 'Travel', 'Shopping', 'Bills', 'Entertainment', 'Other'],
  income: ['Salary', 'Investment', 'Side Hustle', 'Other']
};

/**
 * Initialize application
 */
document.addEventListener('DOMContentLoaded', () => {
  initDateDisplay();
  loadData();
  setupEventListeners();
  populateCategorySelects();
  updateUI();
});

/**
 * Display current date in the header
 */
function initDateDisplay() {
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  const today = new Date();
  elements.dateDisplay.textContent = today.toLocaleDateString('en-US', options);
}

/**
 * Load data from local storage or pre-populate with mock data
 */
function loadData() {
  const saved = localStorage.getItem('bluehorizon_transactions');
  if (saved) {
    transactions = JSON.parse(saved);
  } else {
    generateMockData();
    saveData();
  }
}

/**
 * Save data to local storage
 */
function saveData() {
  localStorage.setItem('bluehorizon_transactions', JSON.stringify(transactions));
}

/**
 * Populate realistic mock data relative to current date (to demonstrate trailing months)
 */
function generateMockData() {
  const today = new Date();
  
  // Helper to format Date objects as YYYY-MM-DD
  const format = (d) => d.toISOString().split('T')[0];
  
  // Helper to subtract months
  const subMonths = (date, count) => {
    const d = new Date(date);
    d.setMonth(d.getMonth() - count);
    return d;
  };

  // Helper to subtract days
  const subDays = (date, count) => {
    const d = new Date(date);
    d.setDate(d.getDate() - count);
    return d;
  };

  // Current Month Dates
  const curMonth = today;
  const prevMonth1 = subMonths(today, 1);
  const prevMonth2 = subMonths(today, 2);
  const prevMonth3 = subMonths(today, 3);
  const prevMonth4 = subMonths(today, 4);
  const prevMonth5 = subMonths(today, 5);

  transactions = [
    // Trailing Month 5
    { id: '1', title: 'Salary Deposit', amount: 4800.00, type: 'income', category: 'Salary', date: format(subDays(prevMonth5, 10)) },
    { id: '2', title: 'Monthly Apartment Rent', amount: 1100.00, type: 'expense', category: 'Bills', date: format(subDays(prevMonth5, 9)) },
    { id: '3', title: 'Costco Wholesale Groceries', amount: 184.20, type: 'expense', category: 'Food', date: format(subDays(prevMonth5, 5)) },
    { id: '4', title: 'Department Store Shopping', amount: 120.00, type: 'expense', category: 'Shopping', date: format(subDays(prevMonth5, 2)) },

    // Trailing Month 4
    { id: '5', title: 'Salary Deposit', amount: 4800.00, type: 'income', category: 'Salary', date: format(subDays(prevMonth4, 10)) },
    { id: '6', title: 'Monthly Apartment Rent', amount: 1100.00, type: 'expense', category: 'Bills', date: format(subDays(prevMonth4, 9)) },
    { id: '7', title: 'Electric & Heating Bill', amount: 145.50, type: 'expense', category: 'Bills', date: format(subDays(prevMonth4, 6)) },
    { id: '8', title: 'Train Tickets Weekend Trip', amount: 75.00, type: 'expense', category: 'Travel', date: format(subDays(prevMonth4, 3)) },

    // Trailing Month 3
    { id: '9', title: 'Salary Deposit', amount: 4800.00, type: 'income', category: 'Salary', date: format(subDays(prevMonth3, 10)) },
    { id: '10', title: 'Monthly Apartment Rent', amount: 1100.00, type: 'expense', category: 'Bills', date: format(subDays(prevMonth3, 9)) },
    { id: '11', title: 'Weekly Supermarket Run', amount: 135.80, type: 'expense', category: 'Food', date: format(subDays(prevMonth3, 7)) },
    { id: '12', title: 'Freelance Mobile App Dev', amount: 950.00, type: 'income', category: 'Side Hustle', date: format(subDays(prevMonth3, 4)) },
    { id: '13', title: 'Cinema & Movie Tickets', amount: 32.00, type: 'expense', category: 'Entertainment', date: format(subDays(prevMonth3, 2)) },

    // Trailing Month 2
    { id: '14', title: 'Salary Deposit', amount: 4800.00, type: 'income', category: 'Salary', date: format(subDays(prevMonth2, 10)) },
    { id: '15', title: 'Monthly Apartment Rent', amount: 1100.00, type: 'expense', category: 'Bills', date: format(subDays(prevMonth2, 9)) },
    { id: '16', title: 'Gas Station Refuel', amount: 55.00, type: 'expense', category: 'Travel', date: format(subDays(prevMonth2, 6)) },
    { id: '17', title: 'Local Coffee Shop', amount: 12.40, type: 'expense', category: 'Food', date: format(subDays(prevMonth2, 3)) },

    // Trailing Month 1
    { id: '18', title: 'Salary Deposit', amount: 4800.00, type: 'income', category: 'Salary', date: format(subDays(prevMonth1, 10)) },
    { id: '19', title: 'Monthly Apartment Rent', amount: 1100.00, type: 'expense', category: 'Bills', date: format(subDays(prevMonth1, 9)) },
    { id: '20', title: 'Amazon Office Supplies', amount: 98.60, type: 'expense', category: 'Shopping', date: format(subDays(prevMonth1, 7)) },
    { id: '21', title: 'Restaurant Dining Out', amount: 82.50, type: 'expense', category: 'Food', date: format(subDays(prevMonth1, 4)) },
    { id: '22', title: 'Concert Tickets Event', amount: 120.00, type: 'expense', category: 'Entertainment', date: format(subDays(prevMonth1, 2)) },

    // Current Month (Up to Today)
    { id: '23', title: 'Salary Deposit', amount: 4800.00, type: 'income', category: 'Salary', date: format(subDays(curMonth, 10)) },
    { id: '24', title: 'Monthly Apartment Rent', amount: 1100.00, type: 'expense', category: 'Bills', date: format(subDays(curMonth, 9)) },
    { id: '25', title: 'Organic Market Groceries', amount: 154.60, type: 'expense', category: 'Food', date: format(subDays(curMonth, 7)) },
    { id: '26', title: 'Gas Station Refuel', amount: 52.00, type: 'expense', category: 'Travel', date: format(subDays(curMonth, 4)) },
    { id: '27', title: 'Dividend Payouts Portfolio', amount: 150.00, type: 'income', category: 'Investment', date: format(subDays(curMonth, 3)) },
    { id: '28', title: 'Netflix & Spotify Subs', amount: 25.98, type: 'expense', category: 'Entertainment', date: format(subDays(curMonth, 2)) }
  ];
}

/**
 * Bind DOM Event Listeners
 */
function setupEventListeners() {
  // Navigation Tab Switching (Desktop)
  elements.tabBtnDashboard.addEventListener('click', (e) => {
    e.preventDefault();
    switchTab('dashboard');
  });
  elements.tabBtnTransactions.addEventListener('click', (e) => {
    e.preventDefault();
    switchTab('transactions');
  });

  // Mobile Drawer Toggle
  elements.menuToggleBtn.addEventListener('click', () => {
    elements.mobileDrawer.classList.add('open');
  });
  elements.drawerCloseBtn.addEventListener('click', () => {
    elements.mobileDrawer.classList.remove('open');
  });

  // Mobile Drawer Items Click
  elements.drawerItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const tab = item.getAttribute('data-tab');
      switchTab(tab);
      elements.mobileDrawer.classList.remove('open');
    });
  });

  // Add Transaction Modal Controls
  elements.openAddModalBtn.addEventListener('click', () => {
    // Set default date to today
    const today = new Date().toISOString().split('T')[0];
    elements.txDate.value = today;
    
    // Reset form fields
    elements.transactionForm.reset();
    elements.typeExpense.checked = true;
    updateDynamicFormCategories();
    
    elements.addModal.classList.add('open');
  });

  const closeFormModal = () => {
    elements.addModal.classList.remove('open');
  };
  elements.closeModalBtn.addEventListener('click', closeFormModal);
  elements.cancelModalBtn.addEventListener('click', closeFormModal);

  // Close modal when clicking on the outside overlay
  elements.addModal.addEventListener('click', (e) => {
    if (e.target === elements.addModal) {
      closeFormModal();
    }
  });

  // Dynamic Categories Toggle in Form
  elements.typeExpense.addEventListener('change', updateDynamicFormCategories);
  elements.typeIncome.addEventListener('change', updateDynamicFormCategories);

  // Form Submit
  elements.transactionForm.addEventListener('submit', (e) => {
    e.preventDefault();
    submitTransactionForm();
  });

  // Dashboard View All Button
  elements.viewAllRecentBtn.addEventListener('click', () => {
    switchTab('transactions');
  });

  // Ledger Filter Inputs
  elements.searchInput.addEventListener('input', () => {
    renderLedger();
  });
  elements.filterType.addEventListener('change', () => {
    populateLedgerCategoriesFilter();
    renderLedger();
  });
  elements.filterCategory.addEventListener('change', () => {
    renderLedger();
  });
  elements.resetFiltersBtn.addEventListener('click', () => {
    elements.searchInput.value = '';
    elements.filterType.value = 'all';
    populateLedgerCategoriesFilter();
    elements.filterCategory.value = 'all';
    renderLedger();
    showToast('Filters cleared successfully', 'info');
  });
}

/**
 * Switch Active Page Pane
 * @param {string} tab - 'dashboard' | 'transactions'
 */
function switchTab(tab) {
  activeTab = tab;
  
  // Set tab active flags on sidebar links
  if (tab === 'dashboard') {
    elements.tabBtnDashboard.classList.add('active');
    elements.tabBtnTransactions.classList.remove('active');
    
    elements.viewDashboard.classList.add('active');
    elements.viewTransactions.classList.remove('active');
    
    elements.pageTitle.textContent = 'Dashboard';
    elements.pageSubtitle.textContent = 'Welcome back! Here is your financial overview.';
  } else {
    elements.tabBtnDashboard.classList.remove('active');
    elements.tabBtnTransactions.classList.add('active');
    
    elements.viewDashboard.classList.remove('active');
    elements.viewTransactions.classList.add('active');
    
    elements.pageTitle.textContent = 'Transactions Ledger';
    elements.pageSubtitle.textContent = 'View, search, and manage your complete payment history.';
    
    renderLedger();
  }

  // Sync active states in Mobile Drawer
  elements.drawerItems.forEach(item => {
    if (item.getAttribute('data-tab') === tab) {
      item.classList.add('active');
    } else {
      item.classList.remove('active');
    }
  });

  updateUI();
}

/**
 * Update Categories Select element in modal form dynamically
 */
function updateDynamicFormCategories() {
  const type = elements.typeExpense.checked ? 'expense' : 'income';
  const categories = categoriesList[type];
  
  elements.txCategory.innerHTML = '';
  categories.forEach(cat => {
    const opt = document.createElement('option');
    opt.value = cat;
    opt.textContent = cat;
    elements.txCategory.appendChild(opt);
  });
}

/**
 * Populate category drop-downs at startup
 */
function populateCategorySelects() {
  updateDynamicFormCategories();
  populateLedgerCategoriesFilter();
}

/**
 * Populate Ledger Categories Filter based on selected Type Filter
 */
function populateLedgerCategoriesFilter() {
  const selectedType = elements.filterType.value;
  let list = [];
  
  if (selectedType === 'all') {
    list = [...categoriesList.income, ...categoriesList.expense];
  } else {
    list = categoriesList[selectedType];
  }
  
  // Remove duplicates from total combined list
  const uniqueCategories = [...new Set(list)];
  
  elements.filterCategory.innerHTML = '<option value="all">All Categories</option>';
  uniqueCategories.forEach(cat => {
    const opt = document.createElement('option');
    opt.value = cat;
    opt.textContent = cat;
    elements.filterCategory.appendChild(opt);
  });
}

/**
 * Trigger UI calculation updates and re-rendering of sections
 */
function updateUI() {
  calculateStats();
  renderRecentTransactions();
  if (activeTab === 'transactions') {
    renderLedger();
  }
  
  // Update Chart.js drawings
  if (typeof updateDashboardCharts === 'function') {
    updateDashboardCharts(transactions);
  }
}

/**
 * Loop over state array to calculate balance, income, expenses
 */
function calculateStats() {
  let incomeTotal = 0;
  let expenseTotal = 0;
  
  transactions.forEach(tx => {
    const amt = parseFloat(tx.amount);
    if (tx.type === 'income') {
      incomeTotal += amt;
    } else {
      expenseTotal += amt;
    }
  });
  
  const balanceTotal = incomeTotal - expenseTotal;
  
  // Update dashboard stat panels
  elements.totalBalance.textContent = formatCurrency(balanceTotal);
  elements.totalIncome.textContent = formatCurrency(incomeTotal);
  elements.totalExpense.textContent = formatCurrency(expenseTotal);
  
  // Adjust balance text color if negative
  if (balanceTotal < 0) {
    elements.totalBalance.style.color = 'var(--danger)';
  } else {
    elements.totalBalance.style.color = 'var(--text-main)';
  }
}

/**
 * Render the last 5 transactions on the Dashboard Overview
 */
function renderRecentTransactions() {
  // Sort descending by date, then ID (newest first)
  const sorted = [...transactions].sort((a, b) => {
    const dateCompare = new Date(b.date) - new Date(a.date);
    if (dateCompare !== 0) return dateCompare;
    return b.id - a.id;
  });
  
  const limit = sorted.slice(0, 5);
  elements.recentTransactionsList.innerHTML = '';
  
  if (limit.length === 0) {
    elements.recentTransactionsList.innerHTML = `
      <tr>
        <td colspan="6" class="text-center" style="color: var(--text-muted); padding: 2rem;">
          No transactions recorded yet. Add one above!
        </td>
      </tr>
    `;
    return;
  }
  
  limit.forEach(tx => {
    const row = buildTransactionRow(tx);
    elements.recentTransactionsList.appendChild(row);
  });
}

/**
 * Filter ledger state and output to Transactions View list
 */
function renderLedger() {
  const searchQuery = elements.searchInput.value.toLowerCase().trim();
  const typeFilter = elements.filterType.value;
  const categoryFilter = elements.filterCategory.value;
  
  let filtered = transactions.filter(tx => {
    // 1. Search Query Match
    const matchesSearch = tx.title.toLowerCase().includes(searchQuery);
    
    // 2. Type Filter Match
    const matchesType = typeFilter === 'all' || tx.type === typeFilter;
    
    // 3. Category Filter Match
    const matchesCategory = categoryFilter === 'all' || tx.category === categoryFilter;
    
    return matchesSearch && matchesType && matchesCategory;
  });
  
  // Sort filtered ledger chronologically descending
  filtered.sort((a, b) => {
    const dateCompare = new Date(b.date) - new Date(a.date);
    if (dateCompare !== 0) return dateCompare;
    return b.id - a.id;
  });
  
  elements.fullTransactionsList.innerHTML = '';
  elements.ledgerCount.textContent = `${filtered.length} Transaction${filtered.length === 1 ? '' : 's'}`;
  
  if (filtered.length === 0) {
    elements.emptyState.classList.remove('hidden');
  } else {
    elements.emptyState.classList.add('hidden');
    filtered.forEach(tx => {
      const row = buildTransactionRow(tx);
      elements.fullTransactionsList.appendChild(row);
    });
  }
}

/**
 * Generate standard HTML row structure for a transaction
 * @param {Object} tx - Transaction data object
 * @returns {HTMLTableRowElement}
 */
function buildTransactionRow(tx) {
  const tr = document.createElement('tr');
  tr.id = `tx-row-${tx.id}`;
  
  // Formatted date string
  const dateObj = new Date(tx.date);
  const formattedDate = dateObj.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC' // Prevent timezone shift offsets
  });

  // Class for category badge styling
  const cleanCatClass = tx.category.toLowerCase().replace(/\s+/g, '-');
  const typeColorClass = tx.type === 'income' ? 'text-success' : 'text-danger';
  const typeIconClass = tx.type === 'income' ? 'avatar-income' : 'avatar-expense';
  const typeIcon = tx.type === 'income' ? 'fa-arrow-trend-up' : 'fa-arrow-trend-down';
  const displaySign = tx.type === 'income' ? '+' : '-';
  
  tr.innerHTML = `
    <td>
      <div class="tx-title-container">
        <div class="tx-avatar ${typeIconClass}">
          <i class="fa-solid ${typeIcon}"></i>
        </div>
        <span style="font-weight: 500; color: var(--text-main);">${escapeHTML(tx.title)}</span>
      </div>
    </td>
    <td>
      <span class="badge badge-${cleanCatClass}">${escapeHTML(tx.category)}</span>
    </td>
    <td>
      <span style="color: var(--text-muted); font-size: 0.8125rem;">${formattedDate}</span>
    </td>
    <td>
      <div class="type-indicator">
        <span class="indicator-dot ${tx.type}"></span>
        <span style="font-weight: 500; font-size: 0.8125rem; text-transform: capitalize;">${tx.type}</span>
      </div>
    </td>
    <td class="text-right ${typeColorClass}" style="font-weight: 600;">
      ${displaySign} $${parseFloat(tx.amount).toFixed(2)}
    </td>
    <td class="text-center">
      <button class="btn-delete" data-id="${tx.id}" aria-label="Delete Transaction">
        <i class="fa-regular fa-trash-can"></i>
      </button>
    </td>
  `;

  // Bind individual delete button
  const deleteBtn = tr.querySelector('.btn-delete');
  deleteBtn.addEventListener('click', () => {
    deleteTransaction(tx.id);
  });
  
  return tr;
}

/**
 * Handle new transaction submit
 */
function submitTransactionForm() {
  const type = elements.typeExpense.checked ? 'expense' : 'income';
  const title = elements.txTitle.value.trim();
  const amount = parseFloat(elements.txAmount.value);
  const date = elements.txDate.value;
  const category = elements.txCategory.value;
  
  // Validation checks
  if (!title || isNaN(amount) || amount <= 0 || !date || !category) {
    showToast('Please fill out all form fields correctly.', 'error');
    return;
  }
  
  const newTx = {
    id: Date.now().toString(), // simple ID string
    title,
    amount,
    type,
    category,
    date
  };
  
  transactions.push(newTx);
  saveData();
  updateUI();
  
  // Close Modal
  elements.addModal.classList.remove('open');
  elements.transactionForm.reset();
  
  showToast(`Transaction "${title}" added successfully!`, 'success');
}

/**
 * Delete individual transaction item by ID
 * @param {string} id - Transaction ID
 */
function deleteTransaction(id) {
  const index = transactions.findIndex(tx => tx.id === id);
  if (index !== -1) {
    const deletedTitle = transactions[index].title;
    
    // Add slide-out fade animation to the DOM element first
    const row = document.getElementById(`tx-row-${id}`);
    if (row) {
      row.style.transform = 'translateX(20px)';
      row.style.opacity = '0';
      row.style.transition = 'all var(--transition-normal)';
      
      // Remove item after animation completes
      setTimeout(() => {
        transactions.splice(index, 1);
        saveData();
        updateUI();
        showToast(`Deleted transaction: "${deletedTitle}"`, 'warning');
      }, 250);
    } else {
      transactions.splice(index, 1);
      saveData();
      updateUI();
      showToast(`Deleted transaction: "${deletedTitle}"`, 'warning');
    }
  }
}

/**
 * Helper: Format cash float value
 * @param {number} amt - float currency value
 * @returns {string}
 */
function formatCurrency(amt) {
  const isNeg = amt < 0;
  const absAmt = Math.abs(amt);
  return `${isNeg ? '-' : ''}$${absAmt.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
}

/**
 * Helper: Escape HTML strings to prevent XSS injections
 * @param {string} str - unsafe user text input
 * @returns {string}
 */
function escapeHTML(str) {
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}

/**
 * Toast Notification system to pop elegant updates
 * @param {string} message - Message text
 * @param {string} type - 'success' | 'warning' | 'error' | 'info'
 */
function showToast(message, type = 'success') {
  // Check if a toast container exists, otherwise create it
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }
  
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  // Icon selector
  let icon = 'fa-circle-check';
  if (type === 'warning') icon = 'fa-triangle-exclamation';
  if (type === 'error') icon = 'fa-circle-xmark';
  if (type === 'info') icon = 'fa-circle-info';
  
  toast.innerHTML = `
    <i class="fa-solid ${icon}"></i>
    <span>${message}</span>
  `;
  
  container.appendChild(toast);
  
  // Trigger entry animation frame
  requestAnimationFrame(() => {
    toast.classList.add('show');
  });
  
  // Remove toast element after 3 seconds
  setTimeout(() => {
    toast.classList.remove('show');
    // Remove element completely from DOM after exit transitions complete
    setTimeout(() => {
      toast.remove();
      if (container.children.length === 0) {
        container.remove();
      }
    }, 300);
  }, 3000);
}
