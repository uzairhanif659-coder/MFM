// State Management
let transactions = JSON.parse(localStorage.getItem('mfm_transactions')) || [
    { id: 1, type: 'income', category: 'Zakat', amount: 5000, description: 'Ramadan Zakat', date: '2026-02-15' },
    { id: 2, type: 'income', category: 'General', amount: 1200, description: 'Friday Collection', date: '2026-02-20' },
    { id: 3, type: 'expense', category: 'Salary', amount: 2500, description: 'Imam Salary', date: '2026-02-01' },
    { id: 4, type: 'income', category: 'Sadaqah', amount: 300, description: 'Child box donation', date: '2026-02-18' }
];

let currentView = 'dashboard';

// DOM Elements
const viewContainer = document.getElementById('view-container');
const navLinks = document.querySelectorAll('.nav-links li');
const pageTitle = document.getElementById('page-title');
const modal = document.getElementById('transaction-modal');
const addBtn = document.getElementById('add-transaction-btn');
const closeBtn = document.querySelector('.close-modal');
const transactionForm = document.getElementById('transaction-form');
const loginBtn = document.getElementById('logout-btn');
const loginForm = document.getElementById('login-form');
const loginScreen = document.getElementById('login-screen');
const appScreen = document.getElementById('app');
const themeBtn = document.getElementById('theme-toggle');
const themeIcon = document.getElementById('theme-icon');
const googleBtn = document.getElementById('google-signin-btn');

// Initialize
function init() {
    initTheme();
    checkAuth();
    renderView();
    setupEventListeners();
}

function checkAuth() {
    const isAuth = sessionStorage.getItem('mfm_auth') === 'true';
    if (isAuth) {
        loginScreen.style.display = 'none';
        appScreen.style.display = 'flex';
    } else {
        loginScreen.style.display = 'flex';
        appScreen.style.display = 'none';
    }
}

function initTheme() {
    const isDark = localStorage.getItem('mfm_theme') === 'dark';
    if (isDark) {
        document.body.classList.add('dark');
        if (themeIcon) themeIcon.setAttribute('data-lucide', 'sun');
    } else {
        document.body.classList.remove('dark');
        if (themeIcon) themeIcon.setAttribute('data-lucide', 'moon');
    }
}

// Renderers
function renderView() {
    navLinks.forEach(link => {
        link.classList.toggle('active', link.dataset.view === currentView);
    });

    switch (currentView) {
        case 'dashboard':
            renderDashboard();
            break;
        case 'transactions':
            renderTransactions();
            break;
        case 'categories':
            renderCategories();
            break;
        case 'reports':
            renderReports();
            break;
        default:
            viewContainer.innerHTML = `<h2>View coming soon...</h2>`;
    }

    // Re-create lucide icons for new content
    if (window.lucide) {
        lucide.createIcons();
    }
}

function renderDashboard() {
    pageTitle.textContent = 'Dashboard';

    const totals = calculateTotals();

    viewContainer.innerHTML = `
        <div class="stats-grid">
            <div class="stat-card">
                <div class="stat-icon" style="background: rgba(16, 185, 129, 0.1); color: #059669;">
                    <i data-lucide="wallet"></i>
                </div>
                <h3>Total Balance</h3>
                <div class="stat-value">₨ ${formatNumber(totals.balance)}</div>
                <div class="stat-trend trend-up"><i data-lucide="trending-up"></i> Stable</div>
            </div>
            <div class="stat-card">
                <div class="stat-icon" style="background: rgba(59, 130, 246, 0.1); color: #3b82f6;">
                    <i data-lucide="hand-coins"></i>
                </div>
                <h3>Total Income</h3>
                <div class="stat-value">₨ ${formatNumber(totals.income)}</div>
                <div class="stat-trend trend-up"><i data-lucide="arrow-up-right"></i> Monthly</div>
            </div>
            <div class="stat-card">
                <div class="stat-icon" style="background: rgba(239, 68, 68, 0.1); color: #ef4444;">
                    <i data-lucide="trending-down"></i>
                </div>
                <h3>Total Expenses</h3>
                <div class="stat-value">₨ ${formatNumber(totals.expenses)}</div>
                <div class="stat-trend trend-down"><i data-lucide="arrow-down-right"></i> Spent</div>
            </div>
            <div class="stat-card">
                <div class="stat-icon" style="background: rgba(217, 119, 6, 0.1); color: #d97706;">
                    <i data-lucide="heart"></i>
                </div>
                <h3>Zakat Fund</h3>
                <div class="stat-value">₨ ${formatNumber(totals.zakat)}</div>
                <div class="stat-trend">Restricted Fund</div>
            </div>
        </div>

        <div class="card">
            <div class="card-header">
                <h2>Recent Transactions</h2>
                <button class="btn" style="padding: 0.5rem;" onclick="setView('transactions')">View All</button>
            </div>
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Category</th>
                        <th>Description</th>
                        <th>Type</th>
                        <th>Amount</th>
                    </tr>
                </thead>
                <tbody>
                    ${transactions.slice(-5).reverse().map(t => `
                        <tr>
                            <td>${t.date}</td>
                            <td><span class="cat-badge">${t.category}</span></td>
                            <td>${t.description || '-'}</td>
                            <td><span class="badge badge-${t.type}">${t.type}</span></td>
                            <td style="font-weight: 600; color: ${t.type === 'income' ? '#059669' : '#dc2626'}">
                                ${t.type === 'income' ? '+' : '-'}₨ ${formatNumber(t.amount)}
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function renderTransactions() {
    pageTitle.textContent = 'All Transactions';

    viewContainer.innerHTML = `
        <div class="card">
            <div class="card-header">
                <h2>Transaction History</h2>
                <input type="text" placeholder="Search..." id="search-tx" style="padding: 0.5rem; border-radius: 8px; border: 1px solid var(--border);">
            </div>
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Category</th>
                        <th>Description</th>
                        <th>Type</th>
                        <th>Amount</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody id="transactions-list">
                    ${transactions.slice().reverse().map(t => `
                        <tr>
                            <td>${t.date}</td>
                            <td><span class="cat-badge">${t.category}</span></td>
                            <td>${t.description || '-'}</td>
                            <td><span class="badge badge-${t.type}">${t.type}</span></td>
                            <td style="font-weight: 600; color: ${t.type === 'income' ? '#059669' : '#dc2626'}">
                                ${t.type === 'income' ? '+' : '-'}₨ ${formatNumber(t.amount)}
                            </td>
                            <td>
                                <button onclick="deleteTransaction(${t.id})" style="background:none; border:none; color:#ef4444; cursor:pointer;">
                                    <i data-lucide="trash-2" style="width:16px;"></i>
                                </button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function renderReports() {
    pageTitle.textContent = 'Financial Reports';

    // Simple report summary
    const totals = calculateTotals();
    const categories = ['Zakat', 'Fitrana', 'Sadaqah', 'General'];

    viewContainer.innerHTML = `
        <div class="card" style="padding: 2.5rem;">
            <div style="margin-bottom: 2rem;">
                <h2 style="font-size: 1.5rem; margin-bottom: 0.5rem;">Fund Utilization Report</h2>
                <p style="color: var(--text-muted);">Summary of all islamic funds and their current balances.</p>
            </div>
            
            <div style="display: grid; gap: 2rem;">
                ${categories.map(cat => {
        const inc = transactions.filter(t => t.category === cat && t.type === 'income').reduce((s, t) => s + t.amount, 0);
        const exp = transactions.filter(t => t.category === cat && t.type === 'expense').reduce((s, t) => s + t.amount, 0);
        const bal = inc - exp;
        const percent = inc > 0 ? (exp / inc) * 100 : 0;

        return `
                        <div>
                            <div style="display: flex; justify-content: space-between; margin-bottom: 0.75rem; align-items: center;">
                                <div style="display: flex; align-items: center; gap: 0.5rem;">
                                    <span style="width: 12px; height: 12px; border-radius: 50%; background: var(--primary);"></span>
                                    <span style="font-weight: 600;">${cat} Fund</span>
                                </div>
                                <span style="font-family: 'Outfit';">₨ ${formatNumber(bal)} <span style="font-size: 0.75rem; color: var(--text-muted);">/ ₨ ${formatNumber(inc)}</span></span>
                            </div>
                            <div style="height: 10px; background: #f3f4f6; border-radius: 10px; overflow: hidden; border: 1px solid var(--border);">
                                <div style="width: ${Math.min(percent, 100)}%; height: 100%; background: linear-gradient(90deg, var(--primary), #10b981); transition: width 1s ease-out;"></div>
                            </div>
                            <div style="display: flex; justify-content: space-between; font-size: 0.75rem; color: var(--text-muted); margin-top: 0.5rem;">
                                <span>Utilization Rate</span>
                                <span style="font-weight: 600; color: var(--primary);">${Math.round(percent)}%</span>
                            </div>
                        </div>
                    `;
    }).join('')}
            </div>
            
            <div style="margin-top: 3.5rem; border-top: 1px solid var(--border); padding-top: 2rem; display: flex; gap: 1rem;">
                <button class="btn btn-primary" onclick="window.print()">
                    <i data-lucide="printer"></i> Export PDF Report
                </button>
                <button class="btn" style="border: 1px solid var(--border);" onclick="alert('Sent to register email!')">
                    <i data-lucide="mail"></i> Email to Trustees
                </button>
            </div>
        </div>
    `;

    if (window.lucide) lucide.createIcons();
}

function renderCategories() {
    pageTitle.textContent = 'Fund Categories';
    const cats = ['Zakat', 'Fitrana', 'Sadaqah', 'General', 'Salary', 'Maintenance', 'Utility'];

    viewContainer.innerHTML = `
        <div class="stats-grid">
            ${cats.map(cat => {
        const total = transactions.filter(t => t.category === cat)
            .reduce((sum, t) => sum + (t.type === 'income' ? t.amount : -t.amount), 0);
        return `
                    <div class="stat-card">
                        <h3>${cat}</h3>
                        <div class="stat-value">₨ ${formatNumber(total)}</div>
                    </div>
                `;
    }).join('')}
        </div>
    `;
}

// Helpers
function calculateTotals() {
    let income = 0;
    let expenses = 0;
    let zakat = 0;

    transactions.forEach(t => {
        if (t.type === 'income') {
            income += t.amount;
            if (t.category === 'Zakat') zakat += t.amount;
        } else {
            expenses += t.amount;
            if (t.category === 'Zakat') zakat -= t.amount;
        }
    });

    return { income, expenses, balance: income - expenses, zakat };
}

function formatNumber(num) {
    return num.toLocaleString('en-IN');
}

function setView(view) {
    currentView = view;
    renderView();
}

function deleteTransaction(id) {
    if (confirm('Are you sure you want to delete this transaction?')) {
        transactions = transactions.filter(t => t.id !== id);
        saveState();
        renderView();
    }
}

function saveState() {
    localStorage.setItem('mfm_transactions', JSON.stringify(transactions));
}

// Event Listeners
function setupEventListeners() {
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            currentView = link.dataset.view;
            renderView();
        });
    });

    addBtn.addEventListener('click', () => modal.classList.add('active'));
    closeBtn.addEventListener('click', () => modal.classList.remove('active'));

    loginBtn.addEventListener('click', () => {
        sessionStorage.removeItem('mfm_auth');
        checkAuth();
    });

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const user = document.getElementById('username').value;
        const pass = document.getElementById('password').value;

        if (user === 'admin' && pass === 'admin123') {
            sessionStorage.setItem('mfm_auth', 'true');
            checkAuth();
            renderView();
        } else {
            alert('Invalid credentials! Hint: admin / admin123');
        }
    });

    if (googleBtn) {
        googleBtn.addEventListener('click', () => {
            // Mock google sign in
            sessionStorage.setItem('mfm_auth', 'true');
            checkAuth();
            renderView();
        });
    }

    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            const isDark = document.body.classList.toggle('dark');
            localStorage.setItem('mfm_theme', isDark ? 'dark' : 'light');
            if (themeIcon) {
                themeIcon.setAttribute('data-lucide', isDark ? 'sun' : 'moon');
                if (window.lucide) lucide.createIcons();
            }
        });
    }

    window.onclick = (event) => {
        if (event.target === modal) modal.classList.remove('active');
    };

    // Global listener for search input (delegation)
    document.addEventListener('input', (e) => {
        if (e.target.id === 'search-tx') {
            const query = e.target.value.toLowerCase();
            const rows = document.querySelectorAll('#transactions-list tr');
            rows.forEach(row => {
                const text = row.innerText.toLowerCase();
                row.style.display = text.includes(query) ? '' : 'none';
            });
        }
    });

    transactionForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const type = document.querySelector('input[name="type"]:checked').value;
        const category = document.getElementById('category').value;
        const amount = parseFloat(document.getElementById('amount').value);
        const description = document.getElementById('description').value;
        const date = document.getElementById('date').value;

        const newTx = {
            id: Date.now(),
            type,
            category,
            amount,
            description,
            date
        };

        transactions.push(newTx);
        saveState();
        modal.classList.remove('active');
        transactionForm.reset();
        renderView();
    });
}

// Expose to window for global access (like onclick handlers)
window.deleteTransaction = deleteTransaction;
window.setView = setView;

init();
