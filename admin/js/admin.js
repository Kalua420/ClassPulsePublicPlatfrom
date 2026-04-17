// Admin Dashboard JavaScript
// API Base URL
const API_BASE = '../api/admin';

// Cache for data
const cache = {
    stats: null,
    demos: null,
    messages: null,
    lastFetch: {}
};
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

// State
let currentUser = null;
let currentTab = 'dashboard';

// DOM Elements
const loginScreen = document.getElementById('loginScreen');
const dashboard = document.getElementById('dashboard');
const loginForm = document.getElementById('loginForm');
const loginError = document.getElementById('loginError');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    setupEventListeners();
    updateTime();
    setInterval(updateTime, 1000);
});

// Check authentication
async function checkAuth() {
    try {
        const res = await fetch(`${API_BASE}/auth.php?action=check`, { credentials: 'include' });
        const data = await res.json();
        if (data.authenticated) {
            currentUser = data.user;
            showDashboard();
        } else {
            showLogin();
        }
    } catch (e) {
        showLogin();
    }
}

// Show login screen
function showLogin() {
    loginScreen.style.display = 'flex';
    dashboard.classList.remove('active');
}

// Show dashboard
function showDashboard() {
    loginScreen.style.display = 'none';
    dashboard.classList.add('active');
    updateUserInfo();
    loadDashboardData();
}


// Update user info in sidebar
function updateUserInfo() {
    if (!currentUser) return;
    document.getElementById('userName').textContent = currentUser.full_name || currentUser.username;
    document.getElementById('userRole').textContent = formatRole(currentUser.role);
    document.getElementById('userInitials').textContent = getInitials(currentUser.full_name || currentUser.username);
}

function getInitials(name) {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

function formatRole(role) {
    return role.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
}

// Setup event listeners
function setupEventListeners() {
    // Login form
    loginForm.addEventListener('submit', handleLogin);
    
    // Forgot password form
    document.getElementById('forgotForm').addEventListener('submit', handleForgotPassword);
    
    // Logout
    document.getElementById('logoutBtn').addEventListener('click', handleLogout);
    
    // Navigation
    document.querySelectorAll('.nav-link[data-tab]').forEach(link => {
        link.addEventListener('click', () => switchTab(link.dataset.tab));
    });
    document.querySelectorAll('.card-link[data-tab]').forEach(link => {
        link.addEventListener('click', () => switchTab(link.dataset.tab));
    });
    
    // Sidebar toggle
    document.getElementById('sidebarToggle').addEventListener('click', () => {
        document.getElementById('sidebar').classList.toggle('collapsed');
    });
    
    // Mobile menu
    document.getElementById('mobileMenuBtn').addEventListener('click', () => {
        document.getElementById('sidebar').classList.toggle('open');
    });
    
    // Search
    document.getElementById('demoSearch')?.addEventListener('input', debounce(filterDemos, 300));
}

// Handle login
async function handleLogin(e) {
    e.preventDefault();
    const formData = new FormData(loginForm);
    const btn = loginForm.querySelector('button');
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Signing in...';
    
    try {
        const res = await fetch(`${API_BASE}/auth.php?action=login`, {
            method: 'POST',
            body: formData,
            credentials: 'include'
        });
        const data = await res.json();
        
        if (data.success) {
            currentUser = data.user;
            showDashboard();
            showToast('Welcome back!', 'success');
        } else {
            loginError.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${data.message}`;
            loginError.classList.add('show');
        }
    } catch (e) {
        loginError.innerHTML = '<i class="fas fa-exclamation-circle"></i> Connection error. Please try again.';
        loginError.classList.add('show');
    }
    
    btn.disabled = false;
    btn.innerHTML = '<span>Sign In</span><i class="fas fa-arrow-right"></i>';
}

// Handle logout
async function handleLogout() {
    try {
        await fetch(`${API_BASE}/auth.php?action=logout`, { credentials: 'include' });
    } catch (e) {}
    currentUser = null;
    cache.stats = cache.demos = cache.messages = null;
    window.location.href = 'index.html';
}

// Switch tab
function switchTab(tab) {
    currentTab = tab;
    
    // Update nav
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
    document.querySelector(`.nav-link[data-tab="${tab}"]`)?.classList.add('active');
    
    // Update content
    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    document.getElementById(`tab-${tab}`)?.classList.add('active');
    
    // Update header
    const titles = { dashboard: 'Dashboard', 'demo-requests': 'Demo Requests', messages: 'Messages', products: 'Products', screenshots: 'Screenshots', 'email-marketing': 'Email Marketing', settings: 'Settings' };
    document.getElementById('pageTitle').textContent = titles[tab] || tab;
    document.getElementById('breadcrumbPage').textContent = titles[tab] || tab;
    
    // Load data
    loadTabData(tab);
    
    // Close mobile menu
    document.getElementById('sidebar').classList.remove('open');
}

// Load tab data
function loadTabData(tab) {
    switch(tab) {
        case 'dashboard': loadDashboardData(); break;
        case 'demo-requests': loadDemoRequests(); break;
        case 'messages': loadMessages(); break;
        case 'products': loadProducts(); break;
        case 'screenshots': loadScreenshots(); break;
        case 'email-marketing': loadEmailMarketing(); break;
        case 'settings': loadSettings(); break;
    }
}

// Check cache validity
function isCacheValid(key) {
    return cache[key] && cache.lastFetch[key] && (Date.now() - cache.lastFetch[key] < CACHE_TTL);
}


// Load dashboard data
async function loadDashboardData() {
    if (!isCacheValid('stats')) {
        try {
            const res = await fetch(`${API_BASE}/stats.php`, { credentials: 'include' });
            const data = await res.json();
            if (data.success) {
                cache.stats = data.stats;
                cache.lastFetch.stats = Date.now();
            }
        } catch (e) {
            console.error('Failed to load stats:', e);
        }
    }
    renderStats();
    loadRecentItems();
}

// Render stats
function renderStats() {
    const stats = cache.stats || {};
    const grid = document.getElementById('statsGrid');
    grid.innerHTML = `
        <div class="stat-card">
            <div class="stat-icon purple"><i class="fas fa-calendar-check"></i></div>
            <div class="stat-value">${stats.demo_requests || 0}</div>
            <div class="stat-label">Demo Requests</div>
            <div class="stat-trend up"><i class="fas fa-arrow-up"></i> ${stats.pending_demos || 0} pending</div>
        </div>
        <div class="stat-card">
            <div class="stat-icon pink"><i class="fas fa-envelope"></i></div>
            <div class="stat-value">${stats.messages || 0}</div>
            <div class="stat-label">Messages</div>
            <div class="stat-trend up"><i class="fas fa-arrow-up"></i> ${stats.unread_messages || 0} unread</div>
        </div>
        <div class="stat-card">
            <div class="stat-icon green"><i class="fas fa-images"></i></div>
            <div class="stat-value">${stats.screenshots || 0}</div>
            <div class="stat-label">Screenshots</div>
        </div>
    `;
}

// Load recent items
async function loadRecentItems() {
    // Recent demos
    try {
        const res = await fetch(`${API_BASE}/demo-requests.php?limit=5`, { credentials: 'include' });
        const data = await res.json();
        const container = document.getElementById('recentDemos');
        if (data.success && data.data.length) {
            container.innerHTML = data.data.map(d => `
                <div class="recent-item">
                    <div class="recent-icon demo"><i class="fas fa-user"></i></div>
                    <div class="recent-info">
                        <div class="recent-title">${escapeHtml(d.name)}</div>
                        <div class="recent-meta">${d.service || '-'} • ${formatDate(d.created_at)}</div>
                    </div>
                    <span class="status-badge ${d.status}">${d.status}</span>
                </div>
            `).join('');
        } else {
            container.innerHTML = '<div class="empty-state"><p>No demo requests yet</p></div>';
        }
    } catch (e) {
        document.getElementById('recentDemos').innerHTML = '<div class="empty-state"><p>Failed to load</p></div>';
    }
    
    // Recent messages
    try {
        const res = await fetch(`${API_BASE}/messages.php?limit=5`, { credentials: 'include' });
        const data = await res.json();
        const container = document.getElementById('recentMessages');
        if (data.success && data.data.length) {
            container.innerHTML = data.data.map(m => `
                <div class="recent-item" onclick="viewMessage(${m.id})">
                    <div class="recent-icon msg"><i class="fas fa-envelope"></i></div>
                    <div class="recent-info">
                        <div class="recent-title">${escapeHtml(m.name)}</div>
                        <div class="recent-meta">${escapeHtml(m.subject)} • ${formatDate(m.created_at)}</div>
                    </div>
                    <span class="status-badge ${m.status}">${m.status}</span>
                </div>
            `).join('');
        } else {
            container.innerHTML = '<div class="empty-state"><p>No messages yet</p></div>';
        }
    } catch (e) {
        document.getElementById('recentMessages').innerHTML = '<div class="empty-state"><p>Failed to load</p></div>';
    }
}

// Load demo requests
async function loadDemoRequests(status = '') {
    if (!isCacheValid('demos')) {
        try {
            const res = await fetch(`${API_BASE}/demo-requests.php`, { credentials: 'include' });
            const data = await res.json();
            if (data.success) {
                cache.demos = data.data;
                cache.lastFetch.demos = Date.now();
                updateBadge('demoBadge', data.data.filter(d => d.status === 'pending').length);
            }
        } catch (e) {
            console.error('Failed to load demos:', e);
        }
    }
    renderDemoFilters();
    renderDemos(status);
}

function renderDemoFilters() {
    const statuses = ['all', 'pending', 'contacted', 'completed'];
    document.getElementById('demoFilters').innerHTML = statuses.map(s => 
        `<button class="filter-pill ${s === 'all' ? 'active' : ''}" onclick="filterDemosByStatus('${s}')">${s === 'all' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}</button>`
    ).join('');
}

function filterDemosByStatus(status) {
    document.querySelectorAll('#demoFilters .filter-pill').forEach(p => p.classList.remove('active'));
    event.target.classList.add('active');
    renderDemos(status === 'all' ? '' : status);
}

function renderDemos(status = '') {
    let demos = cache.demos || [];
    if (status) demos = demos.filter(d => d.status === status);
    
    const tbody = document.querySelector('#demoTable tbody');
    if (!demos.length) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center" style="padding:40px;color:var(--gray)">No demo requests found</td></tr>';
        return;
    }
    
    tbody.innerHTML = demos.map(d => `
        <tr>
            <td><strong>${escapeHtml(d.name)}</strong><br><small style="color:var(--gray)">${escapeHtml(d.institution || '-')}</small></td>
            <td>${escapeHtml(d.email)}<br><small style="color:var(--gray)">${escapeHtml(d.phone || '-')}</small></td>
            <td>${escapeHtml(d.service || '-')}</td>
            <td><span class="status-badge ${d.status}">${d.status}</span></td>
            <td>${formatDate(d.created_at)}</td>
            <td>
                <div class="action-btns">
                    <button class="action-btn view" onclick="viewDemoRequest(${d.id})" title="View & Reply"><i class="fas fa-eye"></i></button>
                    <button class="action-btn edit" onclick="editDemo(${d.id})" title="Edit"><i class="fas fa-edit"></i></button>
                    <button class="action-btn delete" onclick="deleteDemo(${d.id})" title="Delete"><i class="fas fa-trash"></i></button>
                </div>
            </td>
        </tr>
    `).join('');
}

function filterDemos() {
    const search = document.getElementById('demoSearch').value.toLowerCase();
    const demos = (cache.demos || []).filter(d => 
        d.name.toLowerCase().includes(search) || 
        d.email.toLowerCase().includes(search) ||
        (d.institution && d.institution.toLowerCase().includes(search))
    );
    const tbody = document.querySelector('#demoTable tbody');
    if (!demos.length) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center" style="padding:40px;color:var(--gray)">No results found</td></tr>';
        return;
    }
    tbody.innerHTML = demos.map(d => `
        <tr>
            <td><strong>${escapeHtml(d.name)}</strong><br><small style="color:var(--gray)">${escapeHtml(d.institution || '-')}</small></td>
            <td>${escapeHtml(d.email)}<br><small style="color:var(--gray)">${escapeHtml(d.phone || '-')}</small></td>
            <td>${escapeHtml(d.service || '-')}</td>
            <td><span class="status-badge ${d.status}">${d.status}</span></td>
            <td>${formatDate(d.created_at)}</td>
            <td>
                <div class="action-btns">
                    <button class="action-btn view" onclick="viewDemoRequest(${d.id})" title="View & Reply"><i class="fas fa-eye"></i></button>
                    <button class="action-btn edit" onclick="editDemo(${d.id})" title="Edit"><i class="fas fa-edit"></i></button>
                    <button class="action-btn delete" onclick="deleteDemo(${d.id})" title="Delete"><i class="fas fa-trash"></i></button>
                </div>
            </td>
        </tr>
    `).join('');
}


function editDemo(id) {
    const demo = cache.demos?.find(d => d.id === id);
    if (!demo) return;
    
    document.getElementById('editDemoId').value = demo.id;
    document.getElementById('editDemoName').value = demo.name || '';
    document.getElementById('editDemoEmail').value = demo.email || '';
    document.getElementById('editDemoPhone').value = demo.phone || '';
    document.getElementById('editDemoInstitution').value = demo.institution || '';
    document.getElementById('editDemoService').value = demo.service || 'classpulse';
    document.getElementById('editDemoStatus').value = demo.status || 'pending';
    document.getElementById('editDemoNotes').value = demo.notes || '';
    
    document.getElementById('demoEditModal').classList.add('show');
}

async function saveDemoEdit() {
    const id = document.getElementById('editDemoId').value;
    const data = {
        id: parseInt(id),
        name: document.getElementById('editDemoName').value,
        email: document.getElementById('editDemoEmail').value,
        phone: document.getElementById('editDemoPhone').value,
        institution: document.getElementById('editDemoInstitution').value,
        service: document.getElementById('editDemoService').value,
        status: document.getElementById('editDemoStatus').value,
        notes: document.getElementById('editDemoNotes').value
    };
    
    try {
        const res = await fetch(`${API_BASE}/demo-requests.php`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
            credentials: 'include'
        });
        const result = await res.json();
        if (result.success) {
            cache.demos = null;
            cache.stats = null;
            loadDemoRequests();
            closeModal('demoEditModal');
            showToast('Demo request updated', 'success');
        } else {
            showToast(result.message || 'Update failed', 'error');
        }
    } catch (e) {
        showToast('Failed to update', 'error');
    }
}

async function deleteDemo(id) {
    if (!confirm('Delete this demo request?')) return;
    try {
        const res = await fetch(`${API_BASE}/demo-requests.php?id=${id}`, {
            method: 'DELETE',
            credentials: 'include'
        });
        const data = await res.json();
        if (data.success) {
            cache.demos = null;
            cache.stats = null;
            loadDemoRequests();
            showToast('Demo request deleted', 'success');
        }
    } catch (e) {
        showToast('Failed to delete', 'error');
    }
}

// Load messages
async function loadMessages(status = '') {
    if (!isCacheValid('messages')) {
        try {
            const res = await fetch(`${API_BASE}/messages.php`, { credentials: 'include' });
            const data = await res.json();
            if (data.success) {
                cache.messages = data.data;
                cache.lastFetch.messages = Date.now();
                updateBadge('msgBadge', data.data.filter(m => m.status === 'unread').length);
            }
        } catch (e) {
            console.error('Failed to load messages:', e);
        }
    }
    renderMsgFilters();
    renderMessages(status);
}

function renderMsgFilters() {
    const statuses = ['all', 'unread', 'read'];
    document.getElementById('msgFilters').innerHTML = statuses.map(s => 
        `<button class="filter-pill ${s === 'all' ? 'active' : ''}" onclick="filterMsgsByStatus('${s}')">${s === 'all' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}</button>`
    ).join('');
}

function filterMsgsByStatus(status) {
    document.querySelectorAll('#msgFilters .filter-pill').forEach(p => p.classList.remove('active'));
    event.target.classList.add('active');
    renderMessages(status === 'all' ? '' : status);
}

function renderMessages(status = '') {
    let messages = cache.messages || [];
    if (status) messages = messages.filter(m => m.status === status);
    
    const container = document.getElementById('messagesList');
    if (!messages.length) {
        container.innerHTML = '<div class="card"><div class="empty-state"><div class="empty-icon"><i class="fas fa-envelope-open"></i></div><h3>No messages</h3><p>Messages will appear here</p></div></div>';
        updateMessageSelectionUI();
        return;
    }
    
    container.innerHTML = messages.map(m => `
        <div class="message-card ${m.status} ${selectedMessages.has(m.id) ? 'selected' : ''}" data-id="${m.id}">
            <label class="message-checkbox" onclick="event.stopPropagation();">
                <input type="checkbox" ${selectedMessages.has(m.id) ? 'checked' : ''} onchange="toggleMessageSelection(${m.id}, this.checked)">
            </label>
            <div class="message-content" onclick="viewMessage(${m.id})">
                <div class="message-header">
                    <span class="message-from">${escapeHtml(m.name)}</span>
                    <span class="message-date">${formatDate(m.created_at)}</span>
                </div>
                <div class="message-subject">${escapeHtml(m.subject)}</div>
                <div class="message-preview">${escapeHtml(m.message)}</div>
            </div>
            <button class="message-delete-btn" onclick="event.stopPropagation(); showDeleteConfirm([${m.id}])" title="Delete">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `).join('');
    
    updateMessageSelectionUI();
}

// Message Selection State
let selectedMessages = new Set();
let pendingDeleteIds = [];

// Toggle single message selection
function toggleMessageSelection(id, checked) {
    if (checked) {
        selectedMessages.add(id);
    } else {
        selectedMessages.delete(id);
    }
    
    // Update card visual state
    const card = document.querySelector(`.message-card[data-id="${id}"]`);
    if (card) {
        card.classList.toggle('selected', checked);
    }
    
    updateMessageSelectionUI();
}

// Toggle select all messages
function toggleSelectAllMessages() {
    const checkbox = document.getElementById('selectAllMessages');
    const messages = cache.messages || [];
    
    if (checkbox.checked) {
        messages.forEach(m => selectedMessages.add(m.id));
    } else {
        selectedMessages.clear();
    }
    
    // Update all card checkboxes
    document.querySelectorAll('.message-card').forEach(card => {
        const id = parseInt(card.dataset.id);
        const cb = card.querySelector('input[type="checkbox"]');
        if (cb) cb.checked = checkbox.checked;
        card.classList.toggle('selected', checkbox.checked);
    });
    
    updateMessageSelectionUI();
}

// Update selection UI
function updateMessageSelectionUI() {
    const count = selectedMessages.size;
    const deleteBtn = document.getElementById('deleteSelectedBtn');
    const countSpan = document.getElementById('selectedCount');
    const selectAllCb = document.getElementById('selectAllMessages');
    const messages = cache.messages || [];
    
    if (deleteBtn) {
        deleteBtn.style.display = count > 0 ? 'inline-flex' : 'none';
    }
    if (countSpan) {
        countSpan.textContent = count;
    }
    if (selectAllCb && messages.length > 0) {
        selectAllCb.checked = count === messages.length;
        selectAllCb.indeterminate = count > 0 && count < messages.length;
    }
}

// Show delete confirmation modal
function showDeleteConfirm(ids) {
    pendingDeleteIds = ids;
    const messages = cache.messages || [];
    const toDelete = messages.filter(m => ids.includes(m.id));
    
    const title = document.getElementById('deleteConfirmTitle');
    const text = document.getElementById('deleteConfirmText');
    const details = document.getElementById('deleteConfirmDetails');
    
    if (ids.length === 1) {
        title.textContent = 'Delete Message?';
        text.textContent = 'This action cannot be undone. The message will be permanently deleted.';
    } else {
        title.textContent = `Delete ${ids.length} Messages?`;
        text.textContent = `This action cannot be undone. All ${ids.length} selected messages will be permanently deleted.`;
    }
    
    // Show preview of messages to be deleted
    if (toDelete.length <= 5) {
        details.innerHTML = toDelete.map(m => `
            <div class="delete-item-preview">
                <i class="fas fa-envelope"></i>
                <span class="item-email">${escapeHtml(m.name)}</span>
                <span class="item-subject">${escapeHtml(m.subject)}</span>
            </div>
        `).join('');
    } else {
        details.innerHTML = toDelete.slice(0, 3).map(m => `
            <div class="delete-item-preview">
                <i class="fas fa-envelope"></i>
                <span class="item-email">${escapeHtml(m.name)}</span>
                <span class="item-subject">${escapeHtml(m.subject)}</span>
            </div>
        `).join('') + `
            <div class="delete-item-preview" style="color:var(--text-muted);justify-content:center;">
                <i class="fas fa-ellipsis-h"></i>
                <span>and ${toDelete.length - 3} more messages</span>
            </div>
        `;
    }
    
    document.getElementById('deleteConfirmModal').classList.add('show');
}

// Delete selected messages (opens confirmation)
function deleteSelectedMessages() {
    if (selectedMessages.size === 0) return;
    showDeleteConfirm(Array.from(selectedMessages));
}

// Confirm and execute deletion
async function confirmDeleteMessages() {
    if (pendingDeleteIds.length === 0) return;
    
    const btn = document.getElementById('confirmDeleteBtn');
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Deleting...';
    
    try {
        const res = await fetch(`${API_BASE}/messages.php`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ids: pendingDeleteIds }),
            credentials: 'include'
        });
        
        const data = await res.json();
        
        if (data.success) {
            // Clear selection for deleted items
            pendingDeleteIds.forEach(id => selectedMessages.delete(id));
            
            // Refresh data
            cache.messages = null;
            cache.stats = null;
            await loadMessages();
            
            closeModal('deleteConfirmModal');
            showToast(`${pendingDeleteIds.length} message(s) deleted`, 'success');
        } else {
            showToast(data.message || 'Failed to delete messages', 'error');
        }
    } catch (e) {
        showToast('Failed to delete messages', 'error');
    } finally {
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-trash"></i> Yes, Delete';
        pendingDeleteIds = [];
    }
}

async function viewMessage(id) {
    const msg = cache.messages?.find(m => m.id === id);
    if (!msg) return;
    
    document.getElementById('modalSubject').textContent = msg.subject;
    document.getElementById('modalMeta').innerHTML = `<strong>${escapeHtml(msg.name)}</strong> &lt;${escapeHtml(msg.email)}&gt; • ${formatDate(msg.created_at)}`;
    document.getElementById('modalBody').textContent = msg.message;
    document.getElementById('modalReply').href = `mailto:${msg.email}?subject=Re: ${encodeURIComponent(msg.subject)}`;
    
    // Setup reply form
    document.getElementById('replyToEmail').value = msg.email;
    document.getElementById('replyToName').value = msg.name;
    document.getElementById('replyMessageId').value = msg.id;
    document.getElementById('replyOriginalSubject').value = msg.subject;
    document.getElementById('replySubject').value = `Re: ${msg.subject}`;
    document.getElementById('replyMessage').value = '';
    
    // Reset reply form state
    document.getElementById('replyFormContainer').classList.remove('show');
    document.querySelector('.reply-toggle').classList.remove('active');
    
    // Reset and load previous replies
    document.getElementById('repliesListContainer').classList.remove('show');
    document.querySelector('.replies-header').classList.remove('active');
    loadPreviousReplies(msg.id, msg.email);
    
    document.getElementById('messageModal').classList.add('show');
    
    // Mark as read
    if (msg.status === 'unread') {
        try {
            await fetch(`${API_BASE}/messages.php`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id, status: 'read' }),
                credentials: 'include'
            });
            msg.status = 'read';
            cache.stats = null;
            updateBadge('msgBadge', cache.messages.filter(m => m.status === 'unread').length);
            renderMessages();
        } catch (e) {}
    }
}

// Load previous replies for a message
async function loadPreviousReplies(messageId, email) {
    const repliesList = document.getElementById('repliesList');
    const repliesCount = document.getElementById('repliesCount');
    
    repliesList.innerHTML = '<div class="no-replies"><i class="fas fa-spinner fa-spin"></i><p>Loading replies...</p></div>';
    
    try {
        const res = await fetch(`${API_BASE}/message-replies.php?message_id=${messageId}&email=${encodeURIComponent(email)}`, {
            credentials: 'include'
        });
        const data = await res.json();
        
        if (data.success && data.data.length > 0) {
            repliesCount.textContent = `(${data.data.length})`;
            repliesList.innerHTML = data.data.map(reply => `
                <div class="reply-item">
                    <div class="reply-item-header">
                        <span class="reply-item-subject">${escapeHtml(reply.subject)}</span>
                        <span class="reply-item-date">${formatReplyDate(reply.sent_at)}</span>
                    </div>
                    <div class="reply-item-body">${escapeHtml(reply.body)}</div>
                    <div class="reply-item-meta">
                        <i class="fas fa-check-circle"></i>
                        <span>Sent${reply.sent_by_name ? ' by ' + escapeHtml(reply.sent_by_name) : ''}</span>
                    </div>
                </div>
            `).join('');
        } else {
            repliesCount.textContent = '(0)';
            repliesList.innerHTML = '<div class="no-replies"><i class="fas fa-inbox"></i><p>No replies sent yet</p></div>';
        }
    } catch (e) {
        repliesCount.textContent = '(0)';
        repliesList.innerHTML = '<div class="no-replies"><i class="fas fa-exclamation-circle"></i><p>Failed to load replies</p></div>';
    }
}

// Toggle replies section
function toggleRepliesSection() {
    const container = document.getElementById('repliesListContainer');
    const header = document.querySelector('.replies-header');
    container.classList.toggle('show');
    header.classList.toggle('active');
}

// Format reply date
function formatReplyDate(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Toggle Reply Form
function toggleReplyForm() {
    const container = document.getElementById('replyFormContainer');
    const toggle = document.querySelector('.reply-toggle');
    container.classList.toggle('show');
    toggle.classList.toggle('active');
    
    if (container.classList.contains('show')) {
        document.getElementById('replyMessage').focus();
    }
}

// Clear Reply Form
function clearReplyForm() {
    const originalSubject = document.getElementById('replyOriginalSubject').value;
    document.getElementById('replySubject').value = `Re: ${originalSubject}`;
    document.getElementById('replyMessage').value = '';
    document.getElementById('replyMessage').focus();
}

// Reply Templates
const replyTemplates = {
    demo_scheduled: {
        subject: 'Your Demo Has Been Scheduled - ClassPulse',
        message: `Thank you for your interest in ClassPulse!

We're excited to inform you that your demo has been scheduled. Our team will reach out to you shortly with the meeting details including the date, time, and meeting link.

During the demo, we'll walk you through:
• Complete attendance management system
• Real-time notifications and reports
• Admin, Teacher, and Student portals
• Mobile app features
• Customization options for your institution

If you have any specific requirements or questions you'd like us to address during the demo, please feel free to reply to this email.

We look forward to showing you how ClassPulse can transform attendance management at your institution!`
    },
    demo_followup: {
        subject: 'Following Up on Your Demo Request - ClassPulse',
        message: `I hope this email finds you well!

I'm following up on your recent demo request for ClassPulse. We'd love to schedule a convenient time to show you our attendance management system in action.

Could you please let us know your preferred:
• Date and time for the demo
• Any specific features you'd like us to focus on
• Number of participants who will be joining

The demo typically takes about 30-45 minutes, and we can customize it based on your institution's specific needs.

Looking forward to hearing from you!`
    },
    thank_you: {
        subject: 'Thank You for Contacting ClassPulse',
        message: `Thank you for reaching out to us!

We truly appreciate you taking the time to contact ClassPulse. Your message has been received and our team is reviewing it.

We strive to respond to all inquiries within 24-48 business hours. If your matter is urgent, please don't hesitate to call us directly.

In the meantime, feel free to explore our website to learn more about our attendance management solutions and how we've helped institutions streamline their processes.

Thank you for considering ClassPulse!`
    },
    more_info: {
        subject: 'Re: Your Inquiry - Additional Information Needed',
        message: `Thank you for your interest in ClassPulse!

To better assist you and provide the most relevant information, could you please share a few more details:

1. What type of institution are you from? (School/College/University/Corporate)
2. Approximate number of students/employees to be managed?
3. Are you currently using any attendance management system?
4. What specific challenges are you looking to solve?
5. Do you have a preferred timeline for implementation?

This information will help us tailor our response and recommend the best solution for your needs.

Looking forward to your response!`
    },
    pricing: {
        subject: 'ClassPulse Pricing Information',
        message: `Thank you for your interest in ClassPulse pricing!

Our pricing is customized based on your institution's specific requirements, including:
• Number of users (students, teachers, admins)
• Features and modules needed
• Implementation and training requirements
• Support level preferred

To provide you with an accurate quote, we'd love to schedule a brief call to understand your needs better. Alternatively, you can share the following details:

1. Institution type and name
2. Estimated number of users
3. Key features you're interested in

We also offer:
✓ Free demo and consultation
✓ Flexible payment options
✓ Special pricing for educational institutions

Would you like to schedule a call to discuss further?`
    },
    support: {
        subject: 'Re: Support Request - ClassPulse',
        message: `Thank you for reaching out to ClassPulse Support!

We've received your support request and our technical team is looking into it. Here's what you can expect:

• Our team will investigate the issue
• We'll respond with a solution or update within 24 hours
• For urgent issues, we may reach out via phone

In the meantime, here are some helpful resources:
• User Guide: [Link to documentation]
• FAQ Section: [Link to FAQ]
• Video Tutorials: [Link to tutorials]

If you have any additional information that might help us resolve your issue faster, please reply to this email.

We appreciate your patience and are committed to resolving this promptly!`
    }
};

// Use Reply Template
function useReplyTemplate(templateKey) {
    const template = replyTemplates[templateKey];
    if (!template) return;
    
    const recipientName = document.getElementById('replyToName').value;
    const greeting = recipientName ? `Dear ${recipientName},\n\n` : 'Hello,\n\n';
    const signature = '\n\nBest regards,\nClassPulse Team';
    
    document.getElementById('replySubject').value = template.subject;
    document.getElementById('replyMessage').value = greeting + template.message + signature;
    
    // Highlight the message area briefly
    const textarea = document.getElementById('replyMessage');
    textarea.focus();
    textarea.style.borderColor = 'var(--success)';
    setTimeout(() => {
        textarea.style.borderColor = '';
    }, 1000);
    
    showToast('Template applied!', 'success');
}

// Reply Form Submit Handler
document.getElementById('replyForm')?.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const btn = document.getElementById('sendReplyBtn');
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
    
    const messageId = document.getElementById('replyMessageId').value;
    const toEmail = document.getElementById('replyToEmail').value;
    const toName = document.getElementById('replyToName').value;
    
    const replyData = {
        message_id: messageId,
        to_email: toEmail,
        to_name: toName,
        subject: document.getElementById('replySubject').value,
        message: document.getElementById('replyMessage').value
    };
    
    try {
        const res = await fetch(`${API_BASE}/send-reply.php`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(replyData),
            credentials: 'include'
        });
        
        const data = await res.json();
        
        if (data.success) {
            showToast('Reply sent successfully!', 'success');
            
            // Clear and close reply form
            document.getElementById('replyMessage').value = '';
            toggleReplyForm();
            
            // Refresh the replies list
            loadPreviousReplies(messageId, toEmail);
            
            // Auto-expand replies section to show the new reply
            const repliesContainer = document.getElementById('repliesListContainer');
            const repliesHeader = document.querySelector('.replies-header');
            if (!repliesContainer.classList.contains('show')) {
                repliesContainer.classList.add('show');
                repliesHeader.classList.add('active');
            }
        } else {
            showToast(data.message || 'Failed to send reply', 'error');
        }
    } catch (e) {
        showToast('Failed to send reply. Please try again.', 'error');
    } finally {
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-paper-plane"></i> Send Reply';
    }
});

function closeModal(id) {
    document.getElementById(id).classList.remove('show');
}


// ===== Demo Request Reply Functions =====

// View Demo Request with Reply Feature
function viewDemoRequest(id) {
    const demo = cache.demos?.find(d => d.id === id);
    if (!demo) return;
    
    // Build demo details HTML
    const detailsHtml = `
        <div class="demo-details-grid">
            <div class="demo-detail-item">
                <label><i class="fas fa-user"></i> Name</label>
                <span>${escapeHtml(demo.name)}</span>
            </div>
            <div class="demo-detail-item">
                <label><i class="fas fa-envelope"></i> Email</label>
                <span>${escapeHtml(demo.email)}</span>
            </div>
            <div class="demo-detail-item">
                <label><i class="fas fa-phone"></i> Phone</label>
                <span>${escapeHtml(demo.phone || '-')}</span>
            </div>
            <div class="demo-detail-item">
                <label><i class="fas fa-building"></i> Institution</label>
                <span>${escapeHtml(demo.institution || '-')}</span>
            </div>
            <div class="demo-detail-item">
                <label><i class="fas fa-users"></i> Students Count</label>
                <span>${escapeHtml(demo.students_count || '-')}</span>
            </div>
            <div class="demo-detail-item">
                <label><i class="fas fa-box"></i> Service</label>
                <span>${escapeHtml(demo.service || '-')}</span>
            </div>
            <div class="demo-detail-item">
                <label><i class="fas fa-info-circle"></i> Status</label>
                <span class="status-badge ${demo.status}">${demo.status}</span>
            </div>
            <div class="demo-detail-item">
                <label><i class="fas fa-calendar"></i> Requested On</label>
                <span>${formatDate(demo.created_at)}</span>
            </div>
        </div>
        ${demo.message ? `<div class="demo-message-section"><label><i class="fas fa-comment"></i> Message</label><p>${escapeHtml(demo.message)}</p></div>` : ''}
        ${demo.notes ? `<div class="demo-notes-section"><label><i class="fas fa-sticky-note"></i> Notes</label><p>${escapeHtml(demo.notes)}</p></div>` : ''}
    `;
    
    document.getElementById('demoModalMeta').innerHTML = `<strong>${escapeHtml(demo.name)}</strong> &lt;${escapeHtml(demo.email)}&gt; • ${formatDate(demo.created_at)}`;
    document.getElementById('demoModalBody').innerHTML = detailsHtml;
    document.getElementById('demoModalReply').href = `mailto:${demo.email}?subject=Re: Demo Request - ClassPulse`;
    
    // Setup reply form
    document.getElementById('demoReplyToEmail').value = demo.email;
    document.getElementById('demoReplyToName').value = demo.name;
    document.getElementById('demoReplyDemoId').value = demo.id;
    document.getElementById('demoReplySubject').value = `Re: Demo Request - ClassPulse`;
    document.getElementById('demoReplyMessage').value = '';
    
    // Reset reply form state
    document.getElementById('demoReplyFormContainer').classList.remove('show');
    document.querySelector('#demoViewModal .reply-toggle').classList.remove('active');
    
    // Reset and load previous replies
    document.getElementById('demoRepliesListContainer').classList.remove('show');
    document.querySelector('#demoViewModal .replies-header').classList.remove('active');
    loadDemoPreviousReplies(demo.id, demo.email);
    
    // Store current demo id for edit
    window.currentViewDemoId = demo.id;
    
    document.getElementById('demoViewModal').classList.add('show');
}

// Open edit modal from view modal
function openDemoEditFromView() {
    closeModal('demoViewModal');
    if (window.currentViewDemoId) {
        editDemo(window.currentViewDemoId);
    }
}

// Load previous replies for a demo request
async function loadDemoPreviousReplies(demoId, email) {
    const repliesList = document.getElementById('demoRepliesList');
    const repliesCount = document.getElementById('demoRepliesCount');
    
    repliesList.innerHTML = '<div class="no-replies"><i class="fas fa-spinner fa-spin"></i><p>Loading replies...</p></div>';
    
    try {
        const res = await fetch(`${API_BASE}/message-replies.php?demo_id=${demoId}&email=${encodeURIComponent(email)}`, {
            credentials: 'include'
        });
        const data = await res.json();
        
        if (data.success && data.data.length > 0) {
            repliesCount.textContent = `(${data.data.length})`;
            repliesList.innerHTML = data.data.map(reply => `
                <div class="reply-item">
                    <div class="reply-item-header">
                        <span class="reply-item-subject">${escapeHtml(reply.subject)}</span>
                        <span class="reply-item-date">${formatReplyDate(reply.sent_at)}</span>
                    </div>
                    <div class="reply-item-body">${escapeHtml(reply.body)}</div>
                    <div class="reply-item-meta">
                        <i class="fas fa-check-circle"></i>
                        <span>Sent${reply.sent_by_name ? ' by ' + escapeHtml(reply.sent_by_name) : ''}</span>
                    </div>
                </div>
            `).join('');
        } else {
            repliesCount.textContent = '(0)';
            repliesList.innerHTML = '<div class="no-replies"><i class="fas fa-inbox"></i><p>No replies sent yet</p></div>';
        }
    } catch (e) {
        repliesCount.textContent = '(0)';
        repliesList.innerHTML = '<div class="no-replies"><i class="fas fa-exclamation-circle"></i><p>Failed to load replies</p></div>';
    }
}

// Toggle demo replies section
function toggleDemoRepliesSection() {
    const container = document.getElementById('demoRepliesListContainer');
    const header = document.querySelector('#demoViewModal .replies-header');
    container.classList.toggle('show');
    header.classList.toggle('active');
}

// Toggle Demo Reply Form
function toggleDemoReplyForm() {
    const container = document.getElementById('demoReplyFormContainer');
    const toggle = document.querySelector('#demoViewModal .reply-toggle');
    container.classList.toggle('show');
    toggle.classList.toggle('active');
    
    if (container.classList.contains('show')) {
        document.getElementById('demoReplyMessage').focus();
    }
}

// Clear Demo Reply Form
function clearDemoReplyForm() {
    document.getElementById('demoReplySubject').value = 'Re: Demo Request - ClassPulse';
    document.getElementById('demoReplyMessage').value = '';
    document.getElementById('demoReplyMessage').focus();
}

// Use Demo Reply Template
function useDemoReplyTemplate(templateKey) {
    const template = replyTemplates[templateKey];
    if (!template) return;
    
    const recipientName = document.getElementById('demoReplyToName').value;
    const greeting = recipientName ? `Dear ${recipientName},\n\n` : 'Hello,\n\n';
    const signature = '\n\nBest regards,\nClassPulse Team';
    
    document.getElementById('demoReplySubject').value = template.subject;
    document.getElementById('demoReplyMessage').value = greeting + template.message + signature;
    
    // Highlight the message area briefly
    const textarea = document.getElementById('demoReplyMessage');
    textarea.focus();
    textarea.style.borderColor = 'var(--success)';
    setTimeout(() => {
        textarea.style.borderColor = '';
    }, 1000);
    
    showToast('Template applied!', 'success');
}

// Demo Reply Form Submit Handler
document.getElementById('demoReplyForm')?.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const btn = document.getElementById('sendDemoReplyBtn');
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
    
    const demoId = document.getElementById('demoReplyDemoId').value;
    const toEmail = document.getElementById('demoReplyToEmail').value;
    const toName = document.getElementById('demoReplyToName').value;
    
    const replyData = {
        demo_id: demoId,
        to_email: toEmail,
        to_name: toName,
        subject: document.getElementById('demoReplySubject').value,
        message: document.getElementById('demoReplyMessage').value
    };
    
    try {
        const res = await fetch(`${API_BASE}/send-reply.php`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(replyData),
            credentials: 'include'
        });
        
        const data = await res.json();
        
        if (data.success) {
            showToast('Reply sent successfully!', 'success');
            
            // Clear and close reply form
            document.getElementById('demoReplyMessage').value = '';
            toggleDemoReplyForm();
            
            // Refresh the replies list
            loadDemoPreviousReplies(demoId, toEmail);
            
            // Auto-expand replies section to show the new reply
            const repliesContainer = document.getElementById('demoRepliesListContainer');
            const repliesHeader = document.querySelector('#demoViewModal .replies-header');
            if (!repliesContainer.classList.contains('show')) {
                repliesContainer.classList.add('show');
                repliesHeader.classList.add('active');
            }
        } else {
            showToast(data.message || 'Failed to send reply', 'error');
        }
    } catch (e) {
        showToast('Failed to send reply. Please try again.', 'error');
    } finally {
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-paper-plane"></i> Send Reply';
    }
});


// ===== Products Management =====
let productsData = [];
let editingProductId = null;

async function loadProducts() {
    try {
        const res = await fetch(`${API_BASE}/products.php`, { credentials: 'include' });
        const data = await res.json();
        if (data.success) {
            productsData = data.data;
            renderProducts();
        }
    } catch (e) {
        console.error('Failed to load products:', e);
    }
}

function renderProducts() {
    const container = document.getElementById('productsContainer');
    if (!productsData.length) {
        container.innerHTML = '<div class="card"><div class="empty-state"><div class="empty-icon"><i class="fas fa-box-open"></i></div><h3>No Products</h3><p>Add your first product above</p></div></div>';
        return;
    }
    
    let html = '<div class="products-grid">';
    productsData.forEach(p => {
        const features = Array.isArray(p.features) ? p.features : [];
        html += `
            <div class="product-card ${p.is_featured ? 'featured' : ''}" data-id="${p.id}">
                <span class="product-status ${p.is_active ? 'active' : 'inactive'}">${p.is_active ? 'Active' : 'Inactive'}</span>
                ${p.is_featured ? '<span class="product-featured"><i class="fas fa-star"></i></span>' : ''}
                <div class="product-icon"><i class="${p.icon || 'fas fa-box'}"></i></div>
                <div class="product-info">
                    <h4>${escapeHtml(p.name)}</h4>
                    <p class="product-tagline">${escapeHtml(p.tagline || '')}</p>
                    ${p.page_file ? `<a href="../${p.page_file}" target="_blank" class="product-link"><i class="fas fa-external-link-alt"></i> View Page</a>` : ''}
                </div>
                <div class="product-features">
                    ${features.slice(0, 3).map(f => `<span class="feature-tag">${escapeHtml(f)}</span>`).join('')}
                    ${features.length > 3 ? `<span class="feature-more">+${features.length - 3} more</span>` : ''}
                </div>
                <div class="product-actions">
                    <button class="btn-edit" onclick="editProduct(${p.id})" title="Edit"><i class="fas fa-edit"></i></button>
                    <button class="btn-toggle" onclick="toggleProduct(${p.id})" title="Toggle Status"><i class="fas fa-eye${p.is_active ? '-slash' : ''}"></i></button>
                    <button class="btn-star" onclick="toggleProductFeatured(${p.id})" title="Toggle Featured"><i class="fas fa-star"></i></button>
                    <button class="btn-del" onclick="deleteProduct(${p.id})" title="Delete"><i class="fas fa-trash"></i></button>
                </div>
            </div>
        `;
    });
    html += '</div>';
    container.innerHTML = html;
}

// Product form handling
document.getElementById('productForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;
    const btn = document.getElementById('productSubmitBtn');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
    btn.disabled = true;
    
    const formData = new FormData(form);
    
    // Convert features textarea to array
    const featuresText = document.getElementById('prodFeatures').value;
    const featuresArray = featuresText.split('\n').map(f => f.trim()).filter(f => f);
    formData.set('features', JSON.stringify(featuresArray));
    formData.set('is_featured', document.getElementById('prodFeatured').checked ? 'true' : 'false');
    
    try {
        if (editingProductId) {
            const res = await fetch(`${API_BASE}/products.php`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id: editingProductId,
                    name: formData.get('name'),
                    slug: formData.get('slug'),
                    tagline: formData.get('tagline'),
                    description: formData.get('description'),
                    icon: formData.get('icon'),
                    features: featuresArray,
                    display_order: parseInt(formData.get('display_order')) || 0,
                    page_file: formData.get('page_file'),
                    demo_url: formData.get('demo_url')
                }),
                credentials: 'include'
            });
            const data = await res.json();
            
            if (data.success) {
                const imageFile = document.getElementById('prodImage').files[0];
                if (imageFile) {
                    const imgFormData = new FormData();
                    imgFormData.append('action', 'update_image');
                    imgFormData.append('id', editingProductId);
                    imgFormData.append('image', imageFile);
                    await fetch(`${API_BASE}/products.php`, { method: 'POST', body: imgFormData, credentials: 'include' });
                }
                showToast('Product updated!', 'success');
                cancelProductEdit();
                loadProducts();
            } else {
                showToast(data.message || 'Update failed', 'error');
            }
        } else {
            const res = await fetch(`${API_BASE}/products.php`, {
                method: 'POST',
                body: formData,
                credentials: 'include'
            });
            const data = await res.json();
            if (data.success) {
                showToast('Product created!', 'success');
                form.reset();
                loadProducts();
            } else {
                showToast(data.message || 'Creation failed', 'error');
            }
        }
    } catch (e) {
        showToast('Operation failed', 'error');
    }
    
    btn.innerHTML = originalText;
    btn.disabled = false;
});

function editProduct(id) {
    const p = productsData.find(prod => prod.id === id);
    if (!p) return;
    
    editingProductId = id;
    document.getElementById('prodName').value = p.name;
    document.getElementById('prodSlug').value = p.slug;
    document.getElementById('prodIcon').value = p.icon || 'fas fa-box';
    document.getElementById('prodOrder').value = p.display_order;
    document.getElementById('prodTagline').value = p.tagline || '';
    document.getElementById('prodDesc').value = p.description || '';
    document.getElementById('prodPageFile').value = p.page_file || '';
    document.getElementById('prodDemoUrl').value = p.demo_url || '';
    document.getElementById('prodFeatured').checked = p.is_featured;
    
    const features = Array.isArray(p.features) ? p.features : [];
    document.getElementById('prodFeatures').value = features.join('\n');
    
    document.getElementById('productFormTitle').textContent = 'Edit Product';
    document.getElementById('productSubmitBtn').innerHTML = '<i class="fas fa-save"></i> <span>Update Product</span>';
    document.getElementById('cancelProductEditBtn').style.display = 'inline-flex';
    
    document.getElementById('tab-products').scrollIntoView({ behavior: 'smooth' });
}

function cancelProductEdit() {
    editingProductId = null;
    document.getElementById('productForm').reset();
    document.getElementById('productFormTitle').textContent = 'Add New Product';
    document.getElementById('productSubmitBtn').innerHTML = '<i class="fas fa-save"></i> <span>Save Product</span>';
    document.getElementById('cancelProductEditBtn').style.display = 'none';
}

async function toggleProduct(id) {
    try {
        const res = await fetch(`${API_BASE}/products.php`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id, toggle_active: true }),
            credentials: 'include'
        });
        const data = await res.json();
        if (data.success) {
            showToast('Status toggled', 'success');
            loadProducts();
        }
    } catch (e) {
        showToast('Failed to toggle', 'error');
    }
}

async function toggleProductFeatured(id) {
    try {
        const res = await fetch(`${API_BASE}/products.php`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id, toggle_featured: true }),
            credentials: 'include'
        });
        const data = await res.json();
        if (data.success) {
            showToast('Featured status toggled', 'success');
            loadProducts();
        }
    } catch (e) {
        showToast('Failed to toggle', 'error');
    }
}

async function deleteProduct(id) {
    if (!confirm('Delete this product?')) return;
    try {
        const res = await fetch(`${API_BASE}/products.php?id=${id}`, { method: 'DELETE', credentials: 'include' });
        const data = await res.json();
        if (data.success) {
            showToast('Product deleted', 'success');
            loadProducts();
        }
    } catch (e) {
        showToast('Failed to delete', 'error');
    }
}


// ===== Screenshots Management =====
let screenshotsData = [];
let screenshotRoles = [];
let currentSSIndex = 0;
let currentSSList = [];
let editingScreenshotId = null;

async function loadScreenshots() {
    try {
        const res = await fetch(`${API_BASE}/screenshots.php`, { credentials: 'include' });
        const data = await res.json();
        if (data.success) {
            screenshotsData = data.data;
            screenshotRoles = data.roles || [];
            populateRoleSelect();
            renderScreenshots();
        }
    } catch (e) {
        console.error('Failed to load screenshots:', e);
    }
}

function populateRoleSelect() {
    const select = document.getElementById('ssRole');
    select.innerHTML = '<option value="">Select Role</option>' + 
        screenshotRoles.map(r => `<option value="${r}">${formatRoleName(r)}</option>`).join('');
}

function formatRoleName(role) {
    return role.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
}

function renderScreenshots() {
    const container = document.getElementById('screenshotsContainer');
    if (!screenshotsData.length) {
        container.innerHTML = '<div class="card"><div class="empty-state"><div class="empty-icon"><i class="fas fa-images"></i></div><h3>No Screenshots</h3><p>Upload your first screenshot above</p></div></div>';
        return;
    }
    
    const grouped = {};
    screenshotRoles.forEach(r => grouped[r] = []);
    screenshotsData.forEach(s => {
        if (grouped[s.user_role]) grouped[s.user_role].push(s);
    });
    
    const roleIcons = {
        super_admin: 'crown',
        department_admin: 'user-tie',
        teacher: 'chalkboard-teacher',
        student: 'user-graduate'
    };
    
    let html = '';
    for (const role of screenshotRoles) {
        const items = grouped[role];
        html += `
            <div class="role-section">
                <div class="role-header">
                    <div class="role-icon-box ${role}"><i class="fas fa-${roleIcons[role] || 'user'}"></i></div>
                    <h4>${formatRoleName(role)} (${items.length})</h4>
                </div>
                ${items.length ? `
                    <div class="screenshots-grid">
                        ${items.map((s, idx) => `
                            <div class="screenshot-card" data-role="${role}" data-idx="${idx}">
                                <span class="ss-status ${s.is_active ? 'active' : 'inactive'}">${s.is_active ? 'Active' : 'Inactive'}</span>
                                <img src="${s.image_url}" alt="${escapeHtml(s.title)}" onclick="openSSPreview('${role}', ${idx})">
                                <div class="ss-info">
                                    <h5>${escapeHtml(s.title)}</h5>
                                    <p>Order: ${s.display_order}</p>
                                </div>
                                <div class="ss-actions">
                                    <button class="btn-edit" onclick="editScreenshot(${s.id})"><i class="fas fa-edit"></i></button>
                                    <button class="btn-toggle" onclick="toggleScreenshot(${s.id})"><i class="fas fa-eye${s.is_active ? '-slash' : ''}"></i></button>
                                    <button class="btn-del" onclick="deleteScreenshot(${s.id})"><i class="fas fa-trash"></i></button>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                ` : '<div class="card" style="padding:30px;text-align:center;color:var(--gray);">No screenshots for this role</div>'}
            </div>
        `;
    }
    container.innerHTML = html;
}

// Screenshot form handling
document.getElementById('screenshotForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;
    const btn = document.getElementById('uploadBtn');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Uploading...';
    btn.disabled = true;
    
    const formData = new FormData(form);
    const fileInput = document.getElementById('ssFile');
    const hasNewFile = fileInput.files && fileInput.files.length > 0;
    
    try {
        if (editingScreenshotId) {
            const res = await fetch(`${API_BASE}/screenshots.php`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id: editingScreenshotId,
                    user_role: formData.get('user_role'),
                    title: formData.get('title'),
                    description: formData.get('description'),
                    display_order: parseInt(formData.get('display_order')) || 0
                }),
                credentials: 'include'
            });
            const data = await res.json();
            
            if (data.success) {
                if (hasNewFile) {
                    const imageFormData = new FormData();
                    imageFormData.append('action', 'update_image');
                    imageFormData.append('id', editingScreenshotId);
                    imageFormData.append('screenshot', fileInput.files[0]);
                    
                    const imgRes = await fetch(`${API_BASE}/screenshots.php`, {
                        method: 'POST',
                        body: imageFormData,
                        credentials: 'include'
                    });
                    const imgData = await imgRes.json();
                    if (!imgData.success) {
                        showToast(imgData.message || 'Image update failed', 'error');
                    }
                }
                showToast('Screenshot updated!', 'success');
                cancelEdit();
                loadScreenshots();
                cache.stats = null;
            } else {
                showToast(data.message || 'Update failed', 'error');
            }
        } else {
            const res = await fetch(`${API_BASE}/screenshots.php`, {
                method: 'POST',
                body: formData,
                credentials: 'include'
            });
            const data = await res.json();
            if (data.success) {
                showToast('Screenshot uploaded!', 'success');
                form.reset();
                loadScreenshots();
                cache.stats = null;
            } else {
                showToast(data.message || 'Upload failed', 'error');
            }
        }
    } catch (e) {
        showToast('Operation failed', 'error');
    }
    
    btn.innerHTML = originalText;
    btn.disabled = false;
});

function editScreenshot(id) {
    const ss = screenshotsData.find(s => s.id === id);
    if (!ss) return;
    
    editingScreenshotId = id;
    document.getElementById('ssRole').value = ss.user_role;
    document.getElementById('ssTitle').value = ss.title;
    document.getElementById('ssDesc').value = ss.description || '';
    document.getElementById('ssOrder').value = ss.display_order;
    document.getElementById('ssFile').removeAttribute('required');
    document.getElementById('imageRequired').textContent = '';
    document.getElementById('uploadFormTitle').textContent = 'Edit Screenshot';
    document.getElementById('uploadBtn').innerHTML = '<i class="fas fa-save"></i> <span>Update Screenshot</span>';
    document.getElementById('cancelEditBtn').style.display = 'inline-flex';
    
    document.getElementById('tab-screenshots').scrollIntoView({ behavior: 'smooth' });
}

function cancelEdit() {
    editingScreenshotId = null;
    document.getElementById('screenshotForm').reset();
    document.getElementById('ssFile').setAttribute('required', '');
    document.getElementById('imageRequired').textContent = '*';
    document.getElementById('uploadFormTitle').textContent = 'Upload New Screenshot';
    document.getElementById('uploadBtn').innerHTML = '<i class="fas fa-cloud-upload-alt"></i> <span>Upload Screenshot</span>';
    document.getElementById('cancelEditBtn').style.display = 'none';
}

async function toggleScreenshot(id) {
    try {
        const res = await fetch(`${API_BASE}/screenshots.php`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id, toggle_active: true }),
            credentials: 'include'
        });
        const data = await res.json();
        if (data.success) {
            showToast('Status toggled', 'success');
            loadScreenshots();
        }
    } catch (e) {
        showToast('Failed to toggle', 'error');
    }
}

async function deleteScreenshot(id) {
    if (!confirm('Delete this screenshot?')) return;
    try {
        const res = await fetch(`${API_BASE}/screenshots.php?id=${id}`, {
            method: 'DELETE',
            credentials: 'include'
        });
        const data = await res.json();
        if (data.success) {
            showToast('Screenshot deleted', 'success');
            loadScreenshots();
            cache.stats = null;
        }
    } catch (e) {
        showToast('Failed to delete', 'error');
    }
}

// Screenshot Preview
function openSSPreview(role, idx) {
    currentSSList = screenshotsData.filter(s => s.user_role === role);
    currentSSIndex = idx;
    updateSSPreview();
    document.getElementById('ssPreviewModal').classList.add('show');
    document.body.style.overflow = 'hidden';
}

function updateSSPreview() {
    const ss = currentSSList[currentSSIndex];
    if (!ss) return;
    document.getElementById('ssPreviewImg').src = ss.image_url;
    document.getElementById('ssPreviewTitle').textContent = ss.title;
    document.getElementById('ssPreviewDesc').textContent = ss.description || '';
}

function navigateSS(dir) {
    currentSSIndex = (currentSSIndex + dir + currentSSList.length) % currentSSList.length;
    updateSSPreview();
}

function closeSSPreview() {
    document.getElementById('ssPreviewModal').classList.remove('show');
    document.body.style.overflow = '';
}

// Keyboard navigation for screenshot preview
document.addEventListener('keydown', (e) => {
    const modal = document.getElementById('ssPreviewModal');
    if (!modal.classList.contains('show')) return;
    if (e.key === 'Escape') closeSSPreview();
    if (e.key === 'ArrowLeft') navigateSS(-1);
    if (e.key === 'ArrowRight') navigateSS(1);
});

document.getElementById('ssPreviewModal')?.addEventListener('click', (e) => {
    if (e.target.id === 'ssPreviewModal') closeSSPreview();
});


// Refresh data
function refreshData() {
    cache.stats = cache.demos = cache.messages = null;
    cache.lastFetch = {};
    loadTabData(currentTab);
    showToast('Data refreshed', 'info');
}

// Update badge
function updateBadge(id, count) {
    const badge = document.getElementById(id);
    if (badge) {
        badge.textContent = count;
        badge.classList.toggle('show', count > 0);
    }
}

// Update time
function updateTime() {
    const now = new Date();
    document.getElementById('headerTime').textContent = now.toLocaleString('en-US', { 
        weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
}

// Toast notification
function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    const icons = { success: 'check-circle', error: 'exclamation-circle', info: 'info-circle' };
    toast.innerHTML = `<i class="fas fa-${icons[type]} toast-icon"></i><span class="toast-message">${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 4000);
}

// Utility functions
function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function formatDate(dateStr) {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now - date;
    
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff/60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff/3600000)}h ago`;
    if (diff < 604800000) return `${Math.floor(diff/86400000)}d ago`;
    
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function debounce(fn, delay) {
    let timeout;
    return (...args) => {
        clearTimeout(timeout);
        timeout = setTimeout(() => fn(...args), delay);
    };
}

// Close modal on escape
document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
        document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
    }
});

// Close modal on overlay click
document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', e => {
        if (e.target === overlay) overlay.classList.remove('show');
    });
});

// ===== Settings Management =====
let siteSettings = {};

async function loadSettings() {
    try {
        const res = await fetch(`${API_BASE}/settings.php`, { credentials: 'include' });
        const data = await res.json();
        if (data.success) {
            siteSettings = data.data;
            populateSettingsForm();
        }
    } catch (e) {
        console.error('Failed to load settings:', e);
        showToast('Failed to load settings', 'error');
    }
}

function populateSettingsForm() {
    Object.keys(siteSettings).forEach(key => {
        const input = document.getElementById(`setting_${key}`);
        if (input) {
            if (input.tagName === 'SELECT') {
                input.value = siteSettings[key];
            } else {
                input.value = siteSettings[key];
            }
        }
    });
}

// Settings form handlers
document.getElementById('siteInfoForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    saveSettings(['site_name', 'site_tagline', 'address_holding', 'site_address'], 'siteInfo');
});

document.getElementById('contactInfoForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    saveSettings(['site_email', 'support_email', 'site_phone'], 'contactInfo');
});

document.getElementById('securityForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    saveSettings(['max_login_attempts', 'lockout_duration', 'session_lifetime'], 'security');
});

document.getElementById('systemForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    saveSettings(['maintenance_mode', 'allow_demo_requests'], 'system');
});

document.getElementById('analyticsForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    saveSettings(['google_analytics_id', 'facebook_pixel_id'], 'analytics');
});

document.getElementById('smtpForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    saveSettings(['smtp_host', 'smtp_port', 'smtp_user', 'smtp_pass', 'smtp_from', 'smtp_from_name', 'smtp_encryption'], 'smtp');
});

async function saveSettings(keys, cardName) {
    const settings = {};
    keys.forEach(key => {
        const input = document.getElementById(`setting_${key}`);
        if (input) {
            settings[key] = input.value;
        }
    });
    
    try {
        const res = await fetch(`${API_BASE}/settings.php`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ settings }),
            credentials: 'include'
        });
        const data = await res.json();
        if (data.success) {
            Object.assign(siteSettings, settings);
            showToast('Settings saved successfully', 'success');
            if (cardName) {
                exitSettingsEdit(cardName);
            }
        } else {
            showToast(data.message || 'Failed to save settings', 'error');
        }
    } catch (e) {
        showToast('Failed to save settings', 'error');
    }
}

// Settings card edit mode functions
const settingsCardMap = {
    siteInfo: ['site_name', 'site_tagline', 'address_holding', 'site_address'],
    contactInfo: ['site_email', 'support_email', 'site_phone'],
    security: ['max_login_attempts', 'lockout_duration', 'session_lifetime'],
    system: ['maintenance_mode', 'allow_demo_requests'],
    analytics: ['google_analytics_id', 'facebook_pixel_id'],
    smtp: ['smtp_host', 'smtp_port', 'smtp_user', 'smtp_pass', 'smtp_from', 'smtp_from_name', 'smtp_encryption']
};

let originalSettingsValues = {};

function toggleSettingsEdit(cardName) {
    const card = document.querySelector(`.settings-card[data-card="${cardName}"]`);
    if (!card) return;
    
    const keys = settingsCardMap[cardName] || [];
    originalSettingsValues[cardName] = {};
    keys.forEach(key => {
        const input = document.getElementById(`setting_${key}`);
        if (input) {
            originalSettingsValues[cardName][key] = input.value;
            input.disabled = false;
        }
    });
    
    card.classList.add('editing');
}

function cancelSettingsEdit(cardName) {
    const card = document.querySelector(`.settings-card[data-card="${cardName}"]`);
    if (!card) return;
    
    const keys = settingsCardMap[cardName] || [];
    keys.forEach(key => {
        const input = document.getElementById(`setting_${key}`);
        if (input && originalSettingsValues[cardName]) {
            input.value = originalSettingsValues[cardName][key] || '';
            input.disabled = true;
        }
    });
    
    card.classList.remove('editing');
    delete originalSettingsValues[cardName];
}

function exitSettingsEdit(cardName) {
    const card = document.querySelector(`.settings-card[data-card="${cardName}"]`);
    if (!card) return;
    
    const keys = settingsCardMap[cardName] || [];
    keys.forEach(key => {
        const input = document.getElementById(`setting_${key}`);
        if (input) {
            input.disabled = true;
        }
    });
    
    card.classList.remove('editing');
    delete originalSettingsValues[cardName];
}

// Test SMTP Connection
async function testSmtpConnection() {
    const btn = document.getElementById('testSmtpBtn');
    const resultDiv = document.getElementById('smtpTestResult');
    
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Testing...';
    resultDiv.style.display = 'none';
    
    try {
        const res = await fetch(`${API_BASE}/test-smtp.php`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include'
        });
        const data = await res.json();
        
        resultDiv.style.display = 'block';
        if (data.success) {
            resultDiv.innerHTML = `
                <div style="background: rgba(16, 185, 129, 0.1); border: 1px solid var(--success); border-radius: 8px; padding: 12px; color: var(--success);">
                    <i class="fas fa-check-circle"></i> ${data.message}
                </div>
            `;
        } else {
            resultDiv.innerHTML = `
                <div style="background: rgba(239, 68, 68, 0.1); border: 1px solid var(--danger); border-radius: 8px; padding: 12px; color: var(--danger);">
                    <i class="fas fa-exclamation-circle"></i> ${data.message}
                </div>
            `;
        }
    } catch (error) {
        resultDiv.style.display = 'block';
        resultDiv.innerHTML = `
            <div style="background: rgba(239, 68, 68, 0.1); border: 1px solid var(--danger); border-radius: 8px; padding: 12px; color: var(--danger);">
                <i class="fas fa-exclamation-circle"></i> Failed to test connection
            </div>
        `;
    } finally {
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-plug"></i> Test Connection';
    }
}

// ===== Testing Tools - Clear Data Functions =====

// Clear single table data
async function clearTableData(tableName) {
    const tableNames = {
        'demo_requests': 'Demo Requests',
        'contact_messages': 'Messages',
        'message_replies': 'Replies'
    };
    
    const displayName = tableNames[tableName] || tableName;
    
    if (!confirm(`Are you sure you want to delete ALL ${displayName}?\n\nThis action cannot be undone!`)) {
        return;
    }
    
    // Double confirmation for safety
    if (!confirm(`FINAL WARNING: All ${displayName} will be permanently deleted.\n\nClick OK to proceed.`)) {
        return;
    }
    
    try {
        const res = await fetch(`${API_BASE}/clear-data.php`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ table: tableName }),
            credentials: 'include'
        });
        
        const data = await res.json();
        
        if (data.success) {
            showToast(`${displayName} cleared successfully (${data.deleted} records)`, 'success');
            
            // Refresh relevant caches
            if (tableName === 'demo_requests') {
                cache.demos = null;
                cache.stats = null;
            } else if (tableName === 'contact_messages') {
                cache.messages = null;
                cache.stats = null;
            }
            
            // Refresh dashboard if on it
            if (currentTab === 'dashboard') {
                loadDashboardData();
            }
        } else {
            showToast(data.message || 'Failed to clear data', 'error');
        }
    } catch (e) {
        showToast('Failed to clear data', 'error');
    }
}

// Clear all test data at once
async function clearAllTestData() {
    if (!confirm('Are you sure you want to delete ALL test data?\n\nThis will clear:\n• All Demo Requests\n• All Messages\n• All Replies\n\nThis action cannot be undone!')) {
        return;
    }
    
    if (!confirm('FINAL WARNING: ALL test data will be permanently deleted.\n\nClick OK to proceed.')) {
        return;
    }
    
    try {
        const res = await fetch(`${API_BASE}/clear-data.php`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ table: 'all' }),
            credentials: 'include'
        });
        
        const data = await res.json();
        
        if (data.success) {
            showToast('All test data cleared successfully', 'success');
            
            // Clear all caches
            cache.demos = null;
            cache.messages = null;
            cache.stats = null;
            
            // Refresh dashboard
            if (currentTab === 'dashboard') {
                loadDashboardData();
            }
        } else {
            showToast(data.message || 'Failed to clear data', 'error');
        }
    } catch (e) {
        showToast('Failed to clear data', 'error');
    }
}

// Forgot Password Functions
function showForgotPassword(e) {
    e.preventDefault();
    document.querySelector('.login-card:not(#forgotCard)').style.display = 'none';
    document.getElementById('forgotCard').style.display = 'block';
    document.getElementById('forgotError').classList.remove('show');
    document.getElementById('forgotSuccess').classList.remove('show');
}

function showLogin(e) {
    if (e) e.preventDefault();
    document.getElementById('forgotCard').style.display = 'none';
    document.querySelector('.login-card:not(#forgotCard)').style.display = 'block';
    loginError.classList.remove('show');
}

// Password Toggle Functions
function togglePassword(btn) {
    const input = btn.parentElement.querySelector('input');
    const icon = btn.querySelector('i');
    if (input.type === 'password') {
        input.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        input.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
}

function togglePasswordSettings(btn) {
    const input = btn.parentElement.querySelector('input');
    const icon = btn.querySelector('i');
    if (input.type === 'password') {
        input.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        input.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
}

async function handleForgotPassword(e) {
    e.preventDefault();
    const form = e.target;
    const btn = form.querySelector('button');
    const errorAlert = document.getElementById('forgotError');
    const successAlert = document.getElementById('forgotSuccess');
    
    errorAlert.classList.remove('show');
    successAlert.classList.remove('show');
    
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
    
    try {
        const formData = new FormData(form);
        const res = await fetch(`${API_BASE}/forgot-password.php`, {
            method: 'POST',
            body: formData
        });
        const data = await res.json();
        
        if (data.success) {
            successAlert.innerHTML = '<i class="fas fa-check-circle"></i> ' + data.message;
            successAlert.classList.add('show');
            form.reset();
        } else {
            errorAlert.innerHTML = '<i class="fas fa-exclamation-circle"></i> ' + data.message;
            errorAlert.classList.add('show');
        }
    } catch (err) {
        errorAlert.innerHTML = '<i class="fas fa-exclamation-circle"></i> Connection error. Please try again.';
        errorAlert.classList.add('show');
    }
    
    btn.disabled = false;
    btn.innerHTML = '<span>Send Reset Link</span><i class="fas fa-paper-plane"></i>';
}


// ===== Email Marketing =====
let emailTemplates = [];
let selectedEmailTemplate = null;

async function loadEmailMarketing() {
    await Promise.all([loadEmailTemplates(), loadEmailCampaigns()]);
}

async function loadEmailTemplates() {
    try {
        const res = await fetch('../api/admin/email-templates.php', { credentials: 'include' });
        const data = await res.json();
        if (data.success) {
            emailTemplates = data.data;
            renderEmailTemplates();
            populateEmailTemplateSelect();
        }
    } catch (e) {
        console.error('Failed to load email templates:', e);
        document.getElementById('emailTemplateList').innerHTML = '<div class="empty-state" style="padding:40px;"><i class="fas fa-exclamation-circle"></i><p>Failed to load templates</p></div>';
    }
}

function renderEmailTemplates() {
    const list = document.getElementById('emailTemplateList');
    if (!emailTemplates.length) {
        list.innerHTML = '<div class="empty-state" style="padding:40px;"><i class="fas fa-file-alt" style="font-size:32px;margin-bottom:10px;"></i><p>No templates found</p></div>';
        return;
    }
    
    list.innerHTML = emailTemplates.map(t => `
        <div class="email-template-item ${selectedEmailTemplate?.id === t.id ? 'selected' : ''}" onclick="selectEmailTemplate(${t.id})">
            <h4>
                ${escapeHtml(t.name)}
                ${t.is_default == 1 ? '<span class="template-badge">Default</span>' : ''}
            </h4>
            <p>${escapeHtml(t.description || t.subject)}</p>
        </div>
    `).join('');
}

function populateEmailTemplateSelect() {
    const select = document.getElementById('templateSelect');
    if (!select) return;
    select.innerHTML = '<option value="">Choose a template...</option>' + 
        emailTemplates.map(t => `<option value="${t.id}">${escapeHtml(t.name)}</option>`).join('');
}

function selectEmailTemplate(id) {
    selectedEmailTemplate = emailTemplates.find(t => t.id === id);
    const select = document.getElementById('templateSelect');
    if (select) select.value = id;
    renderEmailTemplates();
    loadEmailPreview(id);
}

// Template select change handler
document.getElementById('templateSelect')?.addEventListener('change', function() {
    if (this.value) {
        selectEmailTemplate(parseInt(this.value));
    }
});

async function loadEmailPreview(templateId) {
    try {
        const res = await fetch(`../api/admin/email-templates.php?id=${templateId}`, { credentials: 'include' });
        const data = await res.json();
        
        if (data.success) {
            const frame = document.getElementById('emailPreviewFrame');
            let html = data.data.html_content;
            
            // Replace placeholders with sample data
            const recipientName = document.getElementById('recipientName')?.value || 'Dr. John Smith';
            const institutionName = document.getElementById('institutionName')?.value || 'ABC College';
            
            html = html.replace(/\{\{RECIPIENT_NAME\}\}/g, recipientName);
            html = html.replace(/\{\{INSTITUTION_NAME\}\}/g, institutionName);
            
            frame.innerHTML = `<iframe srcdoc="${html.replace(/"/g, '&quot;')}"></iframe>`;
        }
    } catch (e) {
        console.error('Preview error:', e);
    }
}

function refreshEmailPreview() {
    if (selectedEmailTemplate) {
        loadEmailPreview(selectedEmailTemplate.id);
    }
}

// Update preview when form fields change
['recipientName', 'institutionName'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', () => {
        if (selectedEmailTemplate) {
            loadEmailPreview(selectedEmailTemplate.id);
        }
    });
});

async function loadEmailCampaigns() {
    try {
        const res = await fetch('../api/admin/email-campaigns.php?limit=20', { credentials: 'include' });
        const data = await res.json();
        
        if (data.success) {
            renderEmailCampaigns(data.data);
            updateEmailStats(data.stats);
        }
    } catch (e) {
        console.error('Failed to load campaigns:', e);
        document.getElementById('emailCampaignList').innerHTML = '<div class="empty-state" style="padding:40px;"><i class="fas fa-exclamation-circle"></i><p>Failed to load campaigns</p></div>';
    }
}

function renderEmailCampaigns(campaigns) {
    const list = document.getElementById('emailCampaignList');
    if (!campaigns || !campaigns.length) {
        list.innerHTML = '<div class="empty-state" style="padding:40px;"><i class="fas fa-inbox" style="font-size:32px;margin-bottom:10px;"></i><p>No campaigns yet</p></div>';
        return;
    }
    
    list.innerHTML = campaigns.map(c => `
        <div class="email-campaign-item">
            <div class="email-campaign-info">
                <h4>${escapeHtml(c.recipient_email)}</h4>
                <p>${escapeHtml(c.institution_name || 'N/A')} • ${formatDate(c.created_at)}</p>
            </div>
            <span class="email-campaign-status ${c.status}">${c.status}</span>
        </div>
    `).join('');
}

function updateEmailStats(stats) {
    if (!stats) return;
    const totalEl = document.getElementById('totalEmails');
    const sentEl = document.getElementById('sentEmails');
    const failedEl = document.getElementById('failedEmails');
    
    if (totalEl) totalEl.textContent = stats.total || 0;
    if (sentEl) sentEl.textContent = stats.sent || 0;
    if (failedEl) failedEl.textContent = stats.failed || 0;
}

// Send Email Form Handler
document.getElementById('sendEmailForm')?.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const btn = document.getElementById('sendEmailBtn');
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
    
    try {
        const res = await fetch('../api/admin/email-templates.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                action: 'send',
                template_id: document.getElementById('templateSelect').value,
                recipient_email: document.getElementById('recipientEmail').value,
                recipient_name: document.getElementById('recipientName').value,
                institution_name: document.getElementById('institutionName').value,
                custom_subject: document.getElementById('customSubject').value
            }),
            credentials: 'include'
        });
        
        const data = await res.json();
        
        if (data.success) {
            const email = document.getElementById('recipientEmail').value;
            showEmailResultModal('success', 'Email Sent Successfully!', 'Your marketing email has been delivered to:', email);
            document.getElementById('recipientEmail').value = '';
            document.getElementById('recipientName').value = '';
            document.getElementById('institutionName').value = '';
            document.getElementById('customSubject').value = '';
            loadEmailCampaigns();
        } else {
            showEmailResultModal('error', 'Failed to Send Email', data.message || 'An error occurred while sending the email.');
        }
    } catch (e) {
        showEmailResultModal('error', 'Failed to Send Email', 'An error occurred while sending the email. Please try again.');
    } finally {
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-paper-plane"></i> Send Email';
    }
});

function showEmailResultModal(type, title, message, email = '') {
    const modal = document.getElementById('emailResultModal');
    const icon = document.getElementById('emailModalIcon');
    const modalTitle = document.getElementById('emailModalTitle');
    const modalMessage = document.getElementById('emailModalMessage');
    const modalRecipient = document.getElementById('emailModalRecipient');
    
    icon.className = `email-modal-icon ${type}`;
    icon.innerHTML = type === 'success' ? '<i class="fas fa-check"></i>' : '<i class="fas fa-times"></i>';
    modalTitle.textContent = title;
    modalMessage.textContent = message;
    
    if (email) {
        modalRecipient.textContent = email;
        modalRecipient.classList.add('show');
    } else {
        modalRecipient.classList.remove('show');
    }
    
    modal.classList.add('show');
}
