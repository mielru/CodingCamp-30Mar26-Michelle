'use strict';

// ============================================================
// 1. STATE
// ============================================================

let transactions = [];
let currentMonth = ''; // e.g. "2026-04"
let currentSort = 'recent';
let currentPage = 1;
const PAGE_SIZE = 8;

const CATEGORIES = ['Food', 'Fun', 'Transport', 'Other'];

const CATEGORY_COLORS = {
  Food: '#FF6384',
  Fun: '#FFCE56',
  Transport: '#36A2EB',
  Other: '#FF9F40',
};

const LS_KEYS = {
  TRANSACTIONS: 'spendly_transactions',
  THEME: 'spendly_theme',
};

// ============================================================
// 2. LOCALSTORAGE
// ============================================================

function loadTransactions() {
  try {
    const raw = localStorage.getItem(LS_KEYS.TRANSACTIONS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch (e) {
    console.error('spendly: failed to load transactions from LocalStorage', e);
    return [];
  }
}

function saveTransactions(txns) {
  try {
    localStorage.setItem(LS_KEYS.TRANSACTIONS, JSON.stringify(txns));
  } catch (e) {
    console.error('spendly: failed to save transactions to LocalStorage', e);
  }
}

function loadTheme() {
  try {
    return localStorage.getItem(LS_KEYS.THEME) || null;
  } catch (e) {
    return null;
  }
}

function saveTheme(theme) {
  try {
    localStorage.setItem(LS_KEYS.THEME, theme);
  } catch (e) {
    console.error('spendly: failed to save theme', e);
  }
}

// ============================================================
// 3. DATA HELPERS
// ============================================================

function generateId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  // Fallback: timestamp + random suffix
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

// ============================================================
// VALIDATION HELPERS
// ============================================================

/**
 * Validates a transaction name.
 * @param {string} name
 * @returns {string|null} error message or null if valid
 */
function validateName(name) {
  if (typeof name !== 'string' || name.trim() === '') {
    return 'Name is required';
  }
  return null;
}

/**
 * Validates a transaction amount.
 * Must be a positive integer (no decimals, no negatives, not zero).
 * @param {*} amount
 * @returns {string|null} error message or null if valid
 */
function validateAmount(amount) {
  if (amount === '' || amount === null || amount === undefined) {
    return 'Amount is required';
  }
  const num = Number(amount);
  if (isNaN(num)) {
    return 'Amount must be a number';
  }
  if (num <= 0) {
    return 'Amount must be greater than zero';
  }
  if (!Number.isInteger(num)) {
    return 'Amount must be a positive integer';
  }
  return null;
}

/**
 * Validates a transaction category.
 * @param {string} category
 * @returns {string|null} error message or null if valid
 */
function validateCategory(category) {
  if (!category || !CATEGORIES.includes(category)) {
    return 'Category is required.';
  }
  return null;
}

/**
 * Validates a transaction date string.
 * @param {string} date
 * @returns {string|null} error message or null if valid
 */
function validateDate(date) {
  if (!date || typeof date !== 'string' || date.trim() === '') {
    return 'Date is required';
  }
  if (isNaN(Date.parse(date))) {
    return 'Date must be a valid date string';
  }
  return null;
}

/**
 * Validates all form fields for a new transaction.
 * @param {{ name: string, amount: *, category: string, date: string }} formData
 * @returns {{ valid: boolean, errors: { name: string|null, amount: string|null, category: string|null, date: string|null } }}
 */
function validateFormData({ name, amount, category, date }) {
  const errors = {
    name: validateName(name),
    amount: validateAmount(amount),
    category: validateCategory(category),
    date: validateDate(date),
  };
  const valid = Object.values(errors).every(e => e === null);
  return { valid, errors };
}

/**
 * Validates a complete stored transaction object (data integrity check).
 * @param {*} data
 * @returns {string[]} array of error messages (empty means valid)
 */
function validateTransaction(data) {
  const errors = [];
  if (!data || typeof data !== 'object') {
    return ['Transaction must be an object'];
  }
  if (!data.id || typeof data.id !== 'string') {
    errors.push('Transaction id is required');
  }
  const nameErr = validateName(data.name);
  if (nameErr) errors.push(nameErr);

  const amountErr = validateAmount(data.amount);
  if (amountErr) errors.push(amountErr);

  const categoryErr = validateCategory(data.category);
  if (categoryErr) errors.push(categoryErr);

  const dateErr = validateDate(data.date);
  if (dateErr) errors.push(dateErr);

  return errors;
}

function addTransaction(txns, name, amount, category, date) {
  const id = generateId();
  const tx = { id, name, amount, category, date };
  return [...txns, tx];
}

function deleteTransaction(txns, id) {
  return txns.filter(tx => tx.id !== id);
}

function filterByMonth(txns, month, year) {
  return txns.filter(tx => {
    const d = new Date(tx.date);
    return d.getFullYear() === year && d.getMonth() === month;
  });
}

function aggregateByCategory(txns) {
  return txns.reduce((acc, tx) => {
    acc[tx.category] = (acc[tx.category] || 0) + tx.amount;
    return acc;
  }, {});
}

function calculateTotal(txns) {
  return txns.reduce((sum, tx) => sum + tx.amount, 0);
}

function formatCurrency(amount) {
  // Format as Indonesian Rupiah: "Rp 25.000" (dot as thousands separator, no decimals)
  return 'Rp ' + amount.toLocaleString('id-ID', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

function getMonthKey(dateStr) {
  // Returns "YYYY-MM" from a date string
  const d = new Date(dateStr);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

function getAvailableMonths(txns) {
  // Returns sorted unique month keys from transactions
  const keys = txns.map(tx => getMonthKey(tx.date));
  const unique = [...new Set(keys)];
  return unique.sort();
}

function formatDate(isoString) {
  // Returns "1 Apr 2026, 12:30pm" format
  const d = new Date(isoString);
  const day = d.getDate();
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const month = monthNames[d.getMonth()];
  const year = d.getFullYear();
  const hours = d.getHours();
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'pm' : 'am';
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${day} ${month} ${year}, ${hour12}:${minutes}${ampm}`;
}

function getCategoryTotals(txns) {
  // Returns { Food: 213000, Transport: 50000, ... }
  return aggregateByCategory(txns);
}

function getFilteredTransactions(txns, month, sort) {
  // Filter by month key (e.g. "2026-04"), then sort
  let filtered = month
    ? txns.filter(tx => getMonthKey(tx.date) === month)
    : txns.slice();

  switch (sort) {
    case 'amount-desc':
      filtered.sort((a, b) => b.amount - a.amount);
      break;
    case 'amount-asc':
      filtered.sort((a, b) => a.amount - b.amount);
      break;
    case 'category-az':
      filtered.sort((a, b) => a.category.localeCompare(b.category));
      break;
    case 'recent':
    default:
      filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
      break;
  }

  return filtered;
}

function calculateCategoryPercentages(txns) {
  // Returns array of { category, amount, percentage, color }
  const totals = aggregateByCategory(txns);
  const grand = calculateTotal(txns);
  return Object.entries(totals).map(([category, amount]) => ({
    category,
    amount,
    percentage: grand > 0 ? (amount / grand) * 100 : 0,
    color: CATEGORY_COLORS[category] || '#999999',
  }));
}

// ============================================================
// TOAST & MODAL
// ============================================================

function showToast(message) {
  let toast = document.getElementById('spendly-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'spendly-toast';
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);
  }
  // Reset animation by removing class, forcing reflow, then re-adding
  toast.classList.remove('toast--visible');
  toast.textContent = message;
  clearTimeout(toast._timer);
  // Force reflow so transition re-triggers
  void toast.offsetWidth;
  toast.classList.add('toast--visible');
  toast._timer = setTimeout(() => toast.classList.remove('toast--visible'), 2500);
}

function showDeleteModal(txName, onConfirm) {
  // Remove any existing modal to avoid stale event listeners
  const existing = document.getElementById('spendly-modal');
  if (existing) existing.remove();

  const overlay = document.createElement('div');
  overlay.id = 'spendly-modal';
  overlay.className = 'modal-overlay';
  overlay.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <p class="modal__title" id="modal-title">Delete Transaction</p>
      <p class="modal__body">You are going to delete transaction <strong>"${txName}"</strong>.</p>
      <div class="modal__actions">
        <button class="modal__btn modal__btn--cancel" id="modal-cancel">Cancel</button>
        <button class="modal__btn modal__btn--delete" id="modal-confirm">Delete</button>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);

  // Trigger animation on next frame
  requestAnimationFrame(() => overlay.classList.add('modal--visible'));

  function close() {
    overlay.classList.remove('modal--visible');
    setTimeout(() => overlay.remove(), 220);
  }

  overlay.querySelector('#modal-cancel').addEventListener('click', close);
  overlay.querySelector('#modal-confirm').addEventListener('click', () => {
    close();
    onConfirm();
  });
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
}

function renderForm(container, onSubmit) {
  const today = new Date().toISOString().split('T')[0];

  const categoryOptions = CATEGORIES.map(
    cat => `<option value="${cat}">${cat}</option>`
  ).join('');

  container.innerHTML = `
    <form id="transaction-form" novalidate>
      <div class="form-row">
        <div class="form-field">
          <label for="txn-name">Item Name</label>
          <input type="text" id="txn-name" name="name" placeholder="e.g. Lunch" autocomplete="off" />
          <span class="field-error" id="error-name" aria-live="polite"></span>
        </div>
        <div class="form-field">
          <label for="txn-amount">Amount (Rp)</label>
          <input type="number" id="txn-amount" name="amount" placeholder="e.g. 25000" min="1" step="1" />
          <span class="field-error" id="error-amount" aria-live="polite"></span>
        </div>
        <div class="form-field">
          <label for="txn-category">Category</label>
          <select id="txn-category" name="category">
            <option value="">Select category</option>
            ${categoryOptions}
          </select>
          <span class="field-error" id="error-category" aria-live="polite"></span>
        </div>
        <div class="form-field">
          <label for="txn-date">Date</label>
          <input type="date" id="txn-date" name="date" value="${today}" />
          <span class="field-error" id="error-date" aria-live="polite"></span>
        </div>
        <div class="form-field form-field--submit">
          <label>&nbsp;</label>
          <button type="submit" id="btn-add">Add Transaction</button>
        </div>
      </div>
    </form>
  `;

  const form = container.querySelector('#transaction-form');

  function getFormData() {
    return {
      name: form.querySelector('#txn-name').value,
      amount: form.querySelector('#txn-amount').value,
      category: form.querySelector('#txn-category').value,
      date: form.querySelector('#txn-date').value,
    };
  }

  function clearErrors() {
    form.querySelectorAll('.field-error').forEach(el => {
      el.textContent = '';
    });
    form.querySelectorAll('.input-error').forEach(el => {
      el.classList.remove('input-error');
    });
  }

  function showErrors(errors) {
    clearErrors();
    const fieldMap = {
      name: { errorEl: '#error-name', inputEl: '#txn-name' },
      amount: { errorEl: '#error-amount', inputEl: '#txn-amount' },
      category: { errorEl: '#error-category', inputEl: '#txn-category' },
      date: { errorEl: '#error-date', inputEl: '#txn-date' },
    };
    Object.entries(errors).forEach(([field, msg]) => {
      if (msg && fieldMap[field]) {
        const errorEl = form.querySelector(fieldMap[field].errorEl);
        const inputEl = form.querySelector(fieldMap[field].inputEl);
        if (errorEl) errorEl.textContent = msg;
        if (inputEl) inputEl.classList.add('input-error');
      }
    });
  }

  function reset() {
    form.querySelector('#txn-name').value = '';
    form.querySelector('#txn-amount').value = '';
    form.querySelector('#txn-category').value = '';
    form.querySelector('#txn-date').value = new Date().toISOString().split('T')[0];
    clearErrors();
  }

  function handleSubmit(e) {
    e.preventDefault();
    clearErrors();

    const data = getFormData();
    const { valid, errors } = validateFormData(data);

    if (!valid) {
      showErrors(errors);
      return;
    }

    onSubmit({
      name: data.name.trim(),
      amount: Number(data.amount),
      category: data.category,
      date: data.date,
    });

    reset();
  }

  form.addEventListener('submit', handleSubmit);
}

function renderTotalCard(container, transactions) {
  const filtered = getFilteredTransactions(transactions, currentMonth, currentSort);
  const total = calculateTotal(filtered);
  const count = filtered.length;

  // Format month label e.g. "April 2026"
  let monthLabel = '';
  if (currentMonth) {
    const [year, month] = currentMonth.split('-');
    const d = new Date(Number(year), Number(month) - 1, 1);
    monthLabel = d.toLocaleString('en-US', { month: 'long', year: 'numeric' });
  } else {
    const now = new Date();
    monthLabel = now.toLocaleString('en-US', { month: 'long', year: 'numeric' });
  }

  // Build month dropdown — always include current calendar month
  const now = new Date();
  const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const monthsWithData = getAvailableMonths(transactions);
  const allMonths = monthsWithData.includes(todayKey)
    ? monthsWithData
    : [...monthsWithData, todayKey].sort();

  const optionsHtml = allMonths.map(key => {
    const [y, m] = key.split('-');
    const label = new Date(Number(y), Number(m) - 1, 1)
      .toLocaleString('en-US', { month: 'long', year: 'numeric' });
    const selected = key === currentMonth ? ' selected' : '';
    return `<option value="${key}"${selected}>${label}</option>`;
  }).join('');

  container.innerHTML = `
    <div class="total-card">
      <div class="total-card__header">
        <h2 class="total-card__heading">Total Expenses in ${monthLabel}</h2>
        <select id="month-select" aria-label="Select month">
          ${optionsHtml}
        </select>
      </div>
      <span class="total-card__amount">${formatCurrency(total)}</span>
      <span class="total-card__count">${count} transaction${count !== 1 ? 's' : ''}</span>
    </div>
  `;

  container.querySelector('#month-select').addEventListener('change', function () {
    handleMonthChange(this.value);
  });
}

function renderTransactionList(container, transactions, onDelete) {
  const total = transactions.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const start = (safePage - 1) * PAGE_SIZE;
  const pageItems = transactions.slice(start, start + PAGE_SIZE);

  // Sort dropdown — label shows "Sort: Recent" etc.
  const sortOptions = [
    { value: 'recent',      label: 'Recent' },
    { value: 'amount-desc', label: 'Amount ↓' },
    { value: 'amount-asc',  label: 'Amount ↑' },
    { value: 'category-az', label: 'Category A–Z' },
  ];
  const sortOptionsHtml = sortOptions.map(opt =>
    `<option value="${opt.value}"${currentSort === opt.value ? ' selected' : ''}>Sort: ${opt.label}</option>`
  ).join('');

  // Transaction items
  let itemsHtml = '';
  if (pageItems.length === 0) {
    itemsHtml = `<div class="tx-empty">No transactions yet. Add a transaction to see your expenses breakdown.</div>`;
  } else {
    itemsHtml = pageItems.map(tx => {
      const color = CATEGORY_COLORS[tx.category] || '#999999';
      return `
        <div class="tx-item" data-id="${tx.id}">
          <div class="tx-item__left">
            <span class="tx-name">${tx.name}</span>
          </div>
          <div class="tx-item__meta">
            <span class="tx-badge" style="background:${color};color:#fff">${tx.category}</span>
            <span class="tx-date">${formatDate(tx.date)}</span>
          </div>
          <div class="tx-item__right">
            <span class="tx-amount">${formatCurrency(tx.amount)}</span>
            <button class="tx-delete" aria-label="Delete transaction" data-id="${tx.id}" data-name="${tx.name.replace(/"/g, '&quot;')}">✕</button>
          </div>
        </div>
      `;
    }).join('');
  }

  // Pagination — always visible, ← Prev  1  2  of N pages  Next →
  const prevDisabled = safePage === 1 ? ' disabled' : '';
  const nextDisabled = safePage === totalPages ? ' disabled' : '';
  const pageButtons = Array.from({ length: totalPages }, (_, i) => {
    const p = i + 1;
    const cls = p === safePage ? 'page-btn page-btn--active' : 'page-btn';
    return `<button class="${cls}" data-page="${p}">${p}</button>`;
  }).join('');
  const paginationHtml = `
    <div class="pagination">
      <button class="page-btn page-btn--nav"${prevDisabled} data-page="${safePage - 1}">← Prev</button>
      ${pageButtons}
      <span class="pagination__info">of ${totalPages} page${totalPages !== 1 ? 's' : ''}</span>
      <button class="page-btn page-btn--nav"${nextDisabled} data-page="${safePage + 1}">Next →</button>
    </div>
  `;

  container.innerHTML = `
    <div class="tx-header">
      <span class="tx-title">Transactions (${total})</span>
      <select class="tx-sort" aria-label="Sort transactions">
        ${sortOptionsHtml}
      </select>
    </div>
    <div class="tx-list">
      ${itemsHtml}
    </div>
    ${paginationHtml}
  `;

  // Sort change
  container.querySelector('.tx-sort').addEventListener('change', function () {
    handleSortChange(this.value);
  });

  // Delete buttons — show confirmation modal
  container.querySelectorAll('.tx-delete').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const name = btn.dataset.name || 'this transaction';
      showDeleteModal(name, () => onDelete(id));
    });
  });

  // Pagination buttons
  container.querySelectorAll('[data-page]').forEach(btn => {
    if (!btn.disabled) {
      btn.addEventListener('click', () => handlePageChange(Number(btn.dataset.page)));
    }
  });
}

let chartInstance = null;

function renderChart(canvas, transactions) {
  // Destroy existing chart instance before creating a new one
  if (chartInstance) {
    chartInstance.destroy();
    chartInstance = null;
  }

  const parent = canvas.parentElement;

  if (!transactions || transactions.length === 0) {
    // Empty state: hide canvas, show message
    canvas.style.display = 'none';
    let emptyMsg = parent.querySelector('.chart-empty');
    if (!emptyMsg) {
      emptyMsg = document.createElement('p');
      emptyMsg.className = 'chart-empty';
      emptyMsg.textContent = 'No transactions yet. Add a transaction to see your expenses breakdown.';
      parent.appendChild(emptyMsg);
    }
    emptyMsg.style.display = '';
    return;
  }

  // Hide empty state, show canvas
  canvas.style.display = '';
  const emptyMsg = parent.querySelector('.chart-empty');
  if (emptyMsg) emptyMsg.style.display = 'none';

  const data = calculateCategoryPercentages(transactions);
  const labels = data.map(d => d.category);
  const amounts = data.map(d => d.amount);
  const colors = data.map(d => d.color);

  try {
    chartInstance = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{
          data: amounts,
          backgroundColor: colors,
          borderWidth: 2,
        }],
      },
      options: {
        cutout: '65%',
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: function (context) {
                const item = data[context.dataIndex];
                return `${item.category}: ${item.percentage.toFixed(1)}%`;
              },
            },
          },
        },
      },
    });
  } catch (e) {
    console.error('spendly: chart rendering failed', e);
    canvas.style.display = 'none';
    let fallback = parent.querySelector('.chart-fallback');
    if (!fallback) {
      fallback = document.createElement('p');
      fallback.className = 'chart-fallback';
      parent.appendChild(fallback);
    }
    fallback.textContent = 'Chart unavailable. ' +
      data.map(d => `${d.category}: ${d.percentage.toFixed(1)}%`).join(', ');
  }
}

function renderLegend(container, transactions) {
  if (!container) return;

  if (!transactions || transactions.length === 0) {
    container.innerHTML = '';
    return;
  }

  const data = calculateCategoryPercentages(transactions);

  container.innerHTML = data.map(d => `
    <div class="legend-row">
      <span class="legend-dot" style="background:${d.color}"></span>
      <span class="legend-category">${d.category}</span>
      <span class="legend-amount">${formatCurrency(d.amount)}</span>
      <span class="legend-pct">${d.percentage.toFixed(1)}%</span>
    </div>
  `).join('');
}

function renderThemeToggle(button, theme) {
  if (!button) return;
  button.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  const icon = button.querySelector('.theme-icon');
  if (icon) icon.textContent = theme === 'dark' ? '☀️' : '🌙';
  const label = button.querySelector('.theme-label');
  if (label) label.textContent = theme === 'dark' ? 'Light Mode' : 'Dark Mode';
}

// ============================================================
// 5. EVENT HANDLERS
// ============================================================

function renderAll() {
  // Chart always sorted by amount desc, independent of currentSort
  const filteredForChart = getFilteredTransactions(transactions, currentMonth, 'amount-desc');
  const filteredForList = getFilteredTransactions(transactions, currentMonth, currentSort);
  const totalCardContainer = document.getElementById('total-card-container');
  const listContainer = document.getElementById('transaction-list-container');
  const chartCanvas = document.getElementById('spending-chart');
  const legendContainer = document.getElementById('chart-legend');

  if (totalCardContainer) renderTotalCard(totalCardContainer, transactions);
  if (listContainer) renderTransactionList(listContainer, filteredForList, handleDeleteTransaction);
  if (chartCanvas) renderChart(chartCanvas, filteredForChart);
  if (legendContainer) renderLegend(legendContainer, filteredForChart);
}

function handleMonthChange(val) {
  currentMonth = val;
  currentPage = 1;
  renderAll();
}

// Sort change — only re-renders the list, not the chart/legend
function handleSortChange(val) {
  currentSort = val;
  currentPage = 1;
  const listContainer = document.getElementById('transaction-list-container');
  if (listContainer) {
    const filtered = getFilteredTransactions(transactions, currentMonth, currentSort);
    renderTransactionList(listContainer, filtered, handleDeleteTransaction);
  }
}

function handlePageChange(page) {
  currentPage = page;
  const listContainer = document.getElementById('transaction-list-container');
  if (listContainer) {
    const filtered = getFilteredTransactions(transactions, currentMonth, currentSort);
    renderTransactionList(listContainer, filtered, handleDeleteTransaction);
  }
}

function handleAddTransaction(data) {
  transactions = addTransaction(transactions, data.name, data.amount, data.category, data.date);
  saveTransactions(transactions);
  const newMonth = getMonthKey(data.date);
  if (!currentMonth || newMonth > currentMonth) {
    currentMonth = newMonth;
  }
  currentPage = 1;
  renderAll();
  showToast('Transaction added');
}

function handleDeleteTransaction(id) {
  transactions = deleteTransaction(transactions, id);
  saveTransactions(transactions);
  const available = getAvailableMonths(transactions);
  if (available.length > 0 && !available.includes(currentMonth)) {
    currentMonth = available[available.length - 1];
  } else if (available.length === 0) {
    const now = new Date();
    currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  }
  currentPage = 1;
  renderAll();
  showToast('Transaction deleted');
}

function handleThemeToggle() {
  const currentTheme = document.body.classList.contains('dark') ? 'dark' : 'light';
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  if (newTheme === 'dark') {
    document.body.classList.add('dark');
  } else {
    document.body.classList.remove('dark');
  }
  saveTheme(newTheme);
  const button = document.getElementById('theme-toggle');
  renderThemeToggle(button, newTheme);
}

// ============================================================
// 6. INIT
// ============================================================

function init() {
  // 1. Load transactions
  transactions = loadTransactions();

  // 2. Load and apply saved theme
  const savedTheme = loadTheme();
  if (savedTheme === 'dark') {
    document.body.classList.add('dark');
  }
  const initialTheme = savedTheme === 'dark' ? 'dark' : 'light';

  // 3. Always default to current calendar month on load
  const now = new Date();
  currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  // 4. Render form
  const formContainer = document.getElementById('transaction-form-container');
  if (formContainer) renderForm(formContainer, handleAddTransaction);

  // 5. Render all components
  renderAll();

  // 6. Attach theme toggle
  const themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', handleThemeToggle);
    // 7. Render initial theme toggle state
    renderThemeToggle(themeBtn, initialTheme);
  }
}

document.addEventListener('DOMContentLoaded', init);
