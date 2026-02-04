/**
 * Expense Split - Ausgaben für Gruppen aufteilen
 * Productivity Tool #8
 */

// Data Storage
let group = JSON.parse(localStorage.getItem('expenseSplit_group')) || null;
let expenses = JSON.parse(localStorage.getItem('expenseSplit_expenses')) || [];

// DOM Elements
const setupSection = document.getElementById('setup-section');
const appSection = document.getElementById('app-section');

// Initialize
function init() {
    if (group && group.participants.length > 0) {
        showApp();
    } else {
        showSetup();
    }
    
    setupEventListeners();
    document.getElementById('expense-date').valueAsDate = new Date();
}

// Setup Event Listeners
function setupEventListeners() {
    // Add participant
    document.getElementById('add-participant').addEventListener('click', addParticipantInput);
    
    // Start
    document.getElementById('start-btn').addEventListener('click', startGroup);
    
    // Edit group
    document.getElementById('edit-group').addEventListener('click', () => {
        if (confirm('Gruppe wirklich bearbeiten? Alle Ausgaben bleiben erhalten.')) {
            showSetup();
        }
    });
    
    // Reset
    document.getElementById('reset-btn').addEventListener('click', () => {
        if (confirm('Neue Gruppe erstellen? Alle Daten werden gelöscht.')) {
            localStorage.removeItem('expenseSplit_group');
            localStorage.removeItem('expenseSplit_expenses');
            group = null;
            expenses = [];
            location.reload();
        }
    });
    
    // Export
    document.getElementById('export-btn').addEventListener('click', exportData);
    
    // Expense form
    document.getElementById('expense-form').addEventListener('submit', addExpense);
    
    // Split actions
    document.getElementById('select-all').addEventListener('click', () => toggleAllParticipants(true));
    document.getElementById('select-none').addEventListener('click', () => toggleAllParticipants(false));
}

// Add Participant Input
function addParticipantInput() {
    const container = document.getElementById('participants-list');
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'participant-input';
    input.placeholder = 'Name eingeben...';
    container.appendChild(input);
    input.focus();
}

// Start Group
function startGroup() {
    const inputs = document.querySelectorAll('.participant-input');
    const participants = Array.from(inputs)
        .map(input => input.value.trim())
        .filter(name => name.length > 0);
    
    if (participants.length < 2) {
        alert('Bitte gib mindestens 2 Personen ein.');
        return;
    }
    
    const groupName = document.getElementById('group-name').value.trim() || 'Neue Gruppe';
    const currency = document.getElementById('currency').value;
    
    group = {
        name: groupName,
        participants: [...new Set(participants)], // Remove duplicates
        currency: currency
    };
    
    saveGroup();
    showApp();
}

// Show Setup
function showSetup() {
    setupSection.classList.remove('hidden');
    appSection.classList.add('hidden');
    
    // Pre-fill if editing
    if (group) {
        document.getElementById('group-name').value = group.name;
        document.getElementById('currency').value = group.currency;
        
        const container = document.getElementById('participants-list');
        container.innerHTML = '';
        
        group.participants.forEach(name => {
            const input = document.createElement('input');
            input.type = 'text';
            input.className = 'participant-input';
            input.value = name;
            container.appendChild(input);
        });
        
        // Add one empty input
        addParticipantInput();
    }
}

// Show App
function showApp() {
    setupSection.classList.add('hidden');
    appSection.classList.remove('hidden');
    
    document.getElementById('display-group-name').textContent = group.name;
    
    updatePayerSelect();
    updateSplitOptions();
    updateAll();
}

// Update Payer Select
function updatePayerSelect() {
    const select = document.getElementById('expense-payer');
    select.innerHTML = group.participants.map(p => 
        `<option value="${escapeHtml(p)}">${escapeHtml(p)}</option>`
    ).join('');
}

// Update Split Options
function updateSplitOptions() {
    const container = document.getElementById('split-with');
    container.innerHTML = group.participants.map(p => `
        <label class="split-option selected">
            <input type="checkbox" value="${escapeHtml(p)}" checked>
            <span>${escapeHtml(p)}</span>
        </label>
    `).join('');
    
    // Add click handlers
    container.querySelectorAll('.split-option').forEach(label => {
        label.addEventListener('click', () => {
            const checkbox = label.querySelector('input');
            checkbox.checked = !checkbox.checked;
            label.classList.toggle('selected', checkbox.checked);
        });
    });
}

// Toggle All Participants
function toggleAllParticipants(select) {
    document.querySelectorAll('#split-with .split-option').forEach(label => {
        const checkbox = label.querySelector('input');
        checkbox.checked = select;
        label.classList.toggle('selected', select);
    });
}

// Add Expense
function addExpense(e) {
    e.preventDefault();
    
    const desc = document.getElementById('expense-desc').value.trim();
    const amount = parseFloat(document.getElementById('expense-amount').value);
    const payer = document.getElementById('expense-payer').value;
    const date = document.getElementById('expense-date').value;
    
    const selectedParticipants = Array.from(document.querySelectorAll('#split-with input:checked'))
        .map(cb => cb.value);
    
    if (selectedParticipants.length === 0) {
        alert('Bitte wähle mindestens eine Person aus, zwischen denen die Kosten aufgeteilt werden.');
        return;
    }
    
    const expense = {
        id: Date.now().toString(),
        desc,
        amount,
        payer,
        date,
        splitBetween: selectedParticipants
    };
    
    expenses.push(expense);
    saveExpenses();
    
    // Reset form
    document.getElementById('expense-desc').value = '';
    document.getElementById('expense-amount').value = '';
    document.getElementById('expense-date').valueAsDate = new Date();
    toggleAllParticipants(true);
    
    updateAll();
}

// Delete Expense
function deleteExpense(id) {
    if (!confirm('Ausgabe wirklich löschen?')) return;
    
    expenses = expenses.filter(e => e.id !== id);
    saveExpenses();
    updateAll();
}

// Update All
function updateAll() {
    updateStats();
    renderExpenses();
    renderBalances();
    renderSettlements();
}

// Update Stats
function updateStats() {
    const total = expenses.reduce((sum, e) => sum + e.amount, 0);
    const perPerson = group.participants.length > 0 ? total / group.participants.length : 0;
    
    document.getElementById('total-expenses').textContent = formatCurrency(total);
    document.getElementById('per-person').textContent = formatCurrency(perPerson);
    document.getElementById('transaction-count').textContent = expenses.length;
}

// Render Expenses
function renderExpenses() {
    const container = document.getElementById('expenses-list');
    const emptyState = document.getElementById('no-expenses');
    
    if (expenses.length === 0) {
        container.innerHTML = '';
        emptyState.classList.remove('hidden');
        return;
    }
    
    emptyState.classList.add('hidden');
    
    // Sort by date (newest first)
    const sorted = [...expenses].sort((a, b) => new Date(b.date) - new Date(a.date));
    
    container.innerHTML = sorted.map(expense => {
        const dateStr = expense.date 
            ? new Date(expense.date).toLocaleDateString('de-DE')
            : 'Kein Datum';
        
        return `
            <div class="expense-item">
                <div class="expense-icon">💰</div>
                <div class="expense-details">
                    <div class="expense-desc">${escapeHtml(expense.desc)}</div>
                    <div class="expense-meta">
                        ${dateStr} • Bezahlt von ${escapeHtml(expense.payer)} • 
                        Geteilt: ${expense.splitBetween.length} Personen
                    </div>
                </div>
                <div class="expense-amount">${formatCurrency(expense.amount)}</div>
                <div class="expense-actions">
                    <button class="btn-icon" onclick="deleteExpense('${expense.id}')" title="Löschen">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

// Render Balances
function renderBalances() {
    const container = document.getElementById('balances-list');
    const balances = calculateBalances();
    
    const sorted = Object.entries(balances).sort((a, b) => b[1] - a[1]);
    
    container.innerHTML = sorted.map(([person, balance]) => {
        const isPositive = balance > 0.01;
        const isNegative = balance < -0.01;
        const className = isPositive ? 'positive' : isNegative ? 'negative' : 'neutral';
        const prefix = isPositive ? '+' : '';
        
        return `
            <div class="balance-item">
                <div class="balance-person">
                    <div class="balance-avatar">${getInitials(person)}</div>
                    <span class="balance-name">${escapeHtml(person)}</span>
                </div>
                <div class="balance-amount ${className}">${prefix}${formatCurrency(balance)}</div>
            </div>
        `;
    }).join('');
}

// Render Settlements
function renderSettlements() {
    const container = document.getElementById('settlements-list');
    const settlements = calculateSettlements();
    
    if (settlements.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-check-circle"></i>
                <p>Alles ausgeglichen! ✨</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = settlements.map(s => `
        <div class="settlement-item">
            <span class="settlement-from">${escapeHtml(s.from)}</span>
            <i class="fas fa-arrow-right settlement-arrow"></i>
            <span class="settlement-to">${escapeHtml(s.to)}</span>
            <span class="settlement-amount">${formatCurrency(s.amount)}</span>
        </div>
    `).join('');
}

// Calculate Balances
function calculateBalances() {
    const balances = {};
    
    // Initialize balances
    group.participants.forEach(p => balances[p] = 0);
    
    // Calculate
    expenses.forEach(expense => {
        const share = expense.amount / expense.splitBetween.length;
        
        // Payer gets credit
        balances[expense.payer] += expense.amount;
        
        // Each participant owes their share
        expense.splitBetween.forEach(person => {
            balances[person] -= share;
        });
    });
    
    // Round to 2 decimal places
    Object.keys(balances).forEach(key => {
        balances[key] = Math.round(balances[key] * 100) / 100;
    });
    
    return balances;
}

// Calculate Settlements
function calculateSettlements() {
    const balances = calculateBalances();
    const settlements = [];
    
    // Separate debtors and creditors
    const debtors = [];
    const creditors = [];
    
    Object.entries(balances).forEach(([person, balance]) => {
        if (balance < -0.01) {
            debtors.push({ person, amount: -balance });
        } else if (balance > 0.01) {
            creditors.push({ person, amount: balance });
        }
    });
    
    // Calculate settlements
    while (debtors.length > 0 && creditors.length > 0) {
        const debtor = debtors[0];
        const creditor = creditors[0];
        
        const amount = Math.min(debtor.amount, creditor.amount);
        
        settlements.push({
            from: debtor.person,
            to: creditor.person,
            amount: Math.round(amount * 100) / 100
        });
        
        debtor.amount -= amount;
        creditor.amount -= amount;
        
        if (debtor.amount < 0.01) debtors.shift();
        if (creditor.amount < 0.01) creditors.shift();
    }
    
    return settlements;
}

// Export Data
function exportData() {
    const data = {
        group,
        expenses,
        exportedAt: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${group.name.replace(/\s+/g, '_')}_ausgaben.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// Save to LocalStorage
function saveGroup() {
    localStorage.setItem('expenseSplit_group', JSON.stringify(group));
}

function saveExpenses() {
    localStorage.setItem('expenseSplit_expenses', JSON.stringify(expenses));
}

// Helper Functions
function formatCurrency(amount) {
    const currency = group?.currency || '€';
    return new Intl.NumberFormat('de-DE', {
        style: 'currency',
        currency: currency === '€' ? 'EUR' : currency === '$' ? 'USD' : currency === '£' ? 'GBP' : 'CHF'
    }).format(amount);
}

function getInitials(name) {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Expose to global scope
window.deleteExpense = deleteExpense;

// Start
init();
