// API endpoints
const API_BASE = '';
const API = {
    items: `${API_BASE}/api/items`,
    bids: `${API_BASE}/api/bids`,
    users: `${API_BASE}/api/users`,
};

// State management
let currentUser = JSON.parse(localStorage.getItem('user'));
let currentItem = null;

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    updateAuthUI();
    loadItems();
});

// Authentication functions
async function login(event) {
    event.preventDefault();
    try {
        const response = await fetch(`${API.users}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: document.getElementById('loginEmail').value,
                password: document.getElementById('loginPassword').value
            })
        });
        
        if (!response.ok) throw new Error('Invalid credentials');
        
        const data = await response.json();
        currentUser = data;
        localStorage.setItem('user', JSON.stringify(data));
        
        hideModal('loginModal');
        updateAuthUI();
        showToast('Logged in successfully', 'success');
    } catch (error) {
        showToast(error.message, 'error');
    }
}

async function register(event) {
    event.preventDefault();
    try {
        const response = await fetch(`${API.users}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: document.getElementById('regUsername').value,
                email: document.getElementById('regEmail').value,
                password: document.getElementById('regPassword').value
            })
        });
        
        if (!response.ok) throw new Error('Registration failed');
        
        hideModal('registerModal');
        showToast('Registered successfully. Please login.', 'success');
    } catch (error) {
        showToast(error.message, 'error');
    }
}

function logout() {
    currentUser = null;
    localStorage.removeItem('user');
    updateAuthUI();
    showToast('Logged out successfully', 'success');
}

// Items functions
async function loadItems() {
    try {
        const response = await fetch(API.items);
        const items = await response.json();
        
        document.getElementById('itemsList').innerHTML = items.map(item => `
            <div class="item-card">
                <img src="${item.image || 'https://via.placeholder.com/300'}" alt="${item.name}" class="item-image">
                <div class="item-info">
                    <h3 class="item-title">${item.name}</h3>
                    <p class="item-price">Current Bid: ₹${item.currentPrice || item.startingPrice}</p>
                    <p class="item-description">${item.description}</p>
                </div>
                <div class="item-footer">
                    <span>Time Left: ${getTimeLeft(item.endTime)}</span>
                    <button onclick="showBidModal('${item._id}')" class="btn-primary">Place Bid</button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        showToast('Error loading items', 'error');
    }
}

async function addItem() {
    if (!currentUser) {
        showToast('Please login first', 'error');
        return;
    }

    try {
        const endTime = new Date();
        endTime.setHours(endTime.getHours() + parseInt(document.getElementById('itemDuration').value));

        const response = await fetch(API.items, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: document.getElementById('itemName').value,
                description: document.getElementById('itemDesc').value,
                startingPrice: parseFloat(document.getElementById('itemPrice').value),
                currentPrice: parseFloat(document.getElementById('itemPrice').value),
                image: document.getElementById('itemImage').value,
                endTime: endTime,
                seller: currentUser._id
            })
        });

        if (!response.ok) throw new Error('Failed to add item');

        showToast('Item listed successfully', 'success');
        showSection('items-section');
        loadItems();
    } catch (error) {
        showToast(error.message, 'error');
    }
}

async function showBidModal(itemId) {
    if (!currentUser) {
        showToast('Please login first', 'error');
        return;
    }

    try {
        const response = await fetch(`${API.items}/${itemId}`);
        const item = await response.json();
        currentItem = item;

        document.getElementById('bidItemDetails').innerHTML = `
            <p><strong>${item.name}</strong></p>
            <p>Current Bid: ₹${item.currentPrice}</p>
            <p>Minimum Bid: ₹${item.currentPrice + 1}</p>
        `;

        document.getElementById('bidAmount').min = item.currentPrice + 1;
        showModal('bidModal');
    } catch (error) {
        showToast('Error loading item details', 'error');
    }
}

async function placeBid(event) {
    event.preventDefault();
    
    try {
        const amount = parseFloat(document.getElementById('bidAmount').value);
        const response = await fetch(API.bids, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                itemId: currentItem._id,
                userId: currentUser._id,
                amount: amount
            })
        });

        if (!response.ok) throw new Error('Failed to place bid');

        hideModal('bidModal');
        showToast('Bid placed successfully', 'success');
        loadItems();
    } catch (error) {
        showToast(error.message, 'error');
    }
}

// UI Helper functions
function showSection(sectionId) {
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(sectionId).classList.add('active');
    
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.classList.remove('active');
    });
    document.querySelector(`[onclick="showSection('${sectionId}')"]`).classList.add('active');
}

function showModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

function hideModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast active ${type}`;
    
    setTimeout(() => {
        toast.classList.remove('active');
    }, 3000);
}

function updateAuthUI() {
    const authButtons = document.getElementById('authButtons');
    const userInfo = document.getElementById('userInfo');
    
    if (currentUser) {
        authButtons.classList.add('hidden');
        userInfo.classList.remove('hidden');
        document.getElementById('username').textContent = currentUser.username;
    } else {
        authButtons.classList.remove('hidden');
        userInfo.classList.add('hidden');
    }
}

function getTimeLeft(endTime) {
    const end = new Date(endTime);
    const now = new Date();
    const diff = end - now;

    if (diff <= 0) return 'Auction ended';

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    return `${hours}h ${minutes}m`;
}