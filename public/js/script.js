let lastScrollY = 0;

// Product images mapping (use public/images folder)
const productImages = {
    'Cheeseburger': 'images/cheeseburger.png',
    'French Fries': 'images/frenchfries.jpg',
    'Spaghetti': 'images/spaghetti.png',
    'Chicken Wings': 'images/ChickenWings.jpg',
    'Chicken Nuggets': 'images/chickennuggets.jpg',
    'Chicken Bucket': 'images/chickenbuckkett.png',
    'Coca-Cola': 'images/coke.png',
    'Sprite': 'images/sprite.png',
    'Royal': 'images/royal.png',
    'Mountain Dew': 'images/mountaindew.png',
    '7Up': 'images/7Up.png',
    'Blue Lemonade': 'images/bluelemonade.png',
    'Veggie Pizza': 'images/veggiepizza.png',
    'Onion Rings': 'images/onion_rings.png',
    'Mac N Cheese': 'images/macNcheese.png',
    'Apple Juice': 'images/apple juice.png',
    'Dr Pepper': 'images/dr pepper.png',
    'Nestea': 'images/nestea.png'
};

// Product prices mapping
const productPrices = {
    'Cheeseburger': 8.99,
    'French Fries': 3.99,
    'Spaghetti': 10.99,
    'Chicken Wings': 9.99,
    'Chicken Nuggets': 6.99,
    'Chicken Bucket': 19.99,
    'Coca-Cola': 2.49,
    'Sprite': 2.49,
    'Royal': 2.49,
    'Mountain Dew': 2.49,
    '7Up': 2.49,
    'Blue Lemonade': 3.49,
    'Veggie Pizza': 12.99,
    'Onion Rings': 5.99,
    'Mac N Cheese': 8.99,
    'Apple Juice': 3.99,
    'Dr Pepper': 2.99,
    'Nestea': 2.99
};

// Header and Footer show/hide on scroll
window.addEventListener('scroll', () => {
    const header = document.querySelector('header');
    const footer = document.querySelector('footer');
    const currentScrollY = window.scrollY;

    if (!header || !footer) return;

    // Header: hide on scroll down, show on scroll up
    if (currentScrollY > lastScrollY && currentScrollY > 100) {
        header.classList.add('hide');
    } else {
        header.classList.remove('hide');
    }

    // Footer: hide on scroll up, show on scroll down
    if (currentScrollY > lastScrollY) {
        footer.classList.remove('hide');
    } else {
        footer.classList.add('hide');
    }

    // At the top of the page: show both
    if (currentScrollY <= 0) {
        header.classList.remove('hide');
        footer.classList.remove('hide');
    }

    lastScrollY = currentScrollY;
}, { passive: true });


// Toast notification function
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) {
        const newContainer = document.createElement('div');
        newContainer.id = 'toast-container';
        newContainer.style.cssText = 'position:fixed;top:20px;right:20px;z-index:10000;';
        document.body.appendChild(newContainer);
    }
    
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.style.cssText = 'background:white;padding:16px 20px;border-radius:8px;box-shadow:0 4px 12px rgba(0,0,0,0.15);margin-bottom:10px;display:flex;align-items:center;gap:12px;min-width:250px;opacity:0;transform:translateX(100%);transition:all 0.3s ease;';
    const icon = type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle';
    const color = type === 'success' ? '#4caf50' : type === 'error' ? '#f44336' : '#2196f3';
    toast.innerHTML = `
        <i class="fas ${icon}" style="color:${color};font-size:1.2rem;"></i>
        <span style="color:#333;font-weight:500;">${message}</span>
    `;
    
    document.getElementById('toast-container').appendChild(toast);
    setTimeout(() => (toast.style.opacity = '1', toast.style.transform = 'translateX(0)'), 10);
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100%)';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Global Add to Cart function
function addToCart(name, price, image = null) {
    let cart = JSON.parse(localStorage.getItem('foodieCart')) || [];
    const existingItem = cart.find(item => item.name === name);
    
    if (existingItem) {
        existingItem.quantity++;
    } else {
        const cleanPrice = parseFloat(price.toString().replace('₱', '').replace(',', ''));
        cart.push({
            name: name,
            price: cleanPrice,
            image: image || productImages[name] || 'images/placeholder.png',
            quantity: 1
        });
    }
    
    localStorage.setItem('foodieCart', JSON.stringify(cart));
    showToast(`✅ ${name} added to cart!`, 'success');
}

// Check if user is logged in
function isUserLoggedIn() {
    const token = localStorage.getItem('token');
    return token !== null && token !== '';
}

window.displayOrderHistory = async function() {
    const orderHistoryDiv = document.getElementById('order-history');
    if (!orderHistoryDiv) {
        console.warn('[displayOrderHistory] order-history element not found');
        return;
    }

    // Check if user is logged in
    if (!isUserLoggedIn()) {
        console.log('[displayOrderHistory] user not logged in');
        orderHistoryDiv.innerHTML = '<div class="no-orders">Please <a onclick="showLoginModal()" style="cursor:pointer;">login</a> to view your order history.</div>';
        return;
    }

    let orders = [];
    let userEmail = '';
    
    try {
        const user = JSON.parse(localStorage.getItem('user'));
        if (!user || !user.email) {
            console.error('[displayOrderHistory] invalid user data:', user);
            orderHistoryDiv.innerHTML = '<div class="no-orders">Invalid user data. Please login again.</div>';
            return;
        }
        userEmail = user.email;
        console.log('[displayOrderHistory] user email:', userEmail);
        
        // Try to fetch orders from MongoDB API
        const token = localStorage.getItem('token');
        if (token) {
            try {
                const response = await fetch('http://localhost:5000/api/orders', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                
                if (response.ok) {
                    const apiOrders = await response.json();
                    console.log('[displayOrderHistory] orders from MongoDB:', apiOrders);
                    orders = apiOrders;
                } else {
                    console.warn('[displayOrderHistory] Failed to fetch from MongoDB, falling back to localStorage');
                    throw new Error('API request failed');
                }
            } catch (apiError) {
                console.warn('[displayOrderHistory] MongoDB fetch failed:', apiError);
                // Fall back to localStorage
                const userOrders = JSON.parse(localStorage.getItem('userOrders')) || {};
                orders = userOrders[userEmail] || [];
                console.log('[displayOrderHistory] orders from localStorage:', orders);
            }
        } else {
            console.warn('[displayOrderHistory] No token found, using localStorage only');
            const userOrders = JSON.parse(localStorage.getItem('userOrders')) || {};
            orders = userOrders[userEmail] || [];
        }
    } catch (e) {
        console.error('[displayOrderHistory] failed to parse orders', e);
        orders = [];
    }

    if (orders.length === 0) {
        console.log('[displayOrderHistory] no orders found for user');
        orderHistoryDiv.innerHTML = '<div class="no-orders">No orders placed yet. <a href="index.html">Start shopping!</a></div>';
        return;
    }

    orderHistoryDiv.innerHTML = '';

    // Display in reverse order (newest first)
    orders.slice().reverse().forEach((order, index) => {
        const orderDiv = document.createElement('div');
        orderDiv.className = 'order-item';

        let itemsHTML = '<div class="order-items">';
        order.items.forEach(item => {
            const itemTotal = item.price * item.quantity;
            const imageUrl = productImages[item.name] || 'images/placeholder.png';
            itemsHTML += `
        <div class="item-row">
          <img src="${imageUrl}" alt="${item.name}" class="order-item-image">
          <div class="item-details">
            <span class="item-name">${item.name}</span>
            <span class="item-quantity">Qty: ${item.quantity}</span>
          </div>
          <span class="item-price">₱${itemTotal.toFixed(2)}</span>
        </div>
      `;
        });
        itemsHTML += '</div>';

        const orderStatus = order.status || 'Completed';
        const statusBadge = `<span style="display:inline-block;background:#28a745;color:white;padding:4px 8px;border-radius:4px;font-size:0.85rem;margin-left:10px;">${orderStatus}</span>`;

        const displayDate = order.formattedDate || order.date || 'N/A';

        orderDiv.innerHTML = `
      <div class="order-header">
        <div style="display:flex;align-items:center;">
          <span class="order-date">${displayDate}</span>
          ${statusBadge}
        </div>
        <span class="order-total">Total: ₱${order.total.toFixed(2)}</span>
      </div>
      <div style="padding:10px 0;border-bottom:1px solid #f0f0f0;color:#666;font-size:0.9rem;">
        <strong>Order ID:</strong> ${order.orderId || 'N/A'}
      </div>
      ${itemsHTML}
      <button class="remove-order-btn" onclick="removeOrder('${order.orderId}')">Remove Order</button>
    `;

        orderHistoryDiv.appendChild(orderDiv);
    });
    console.log('[displayOrderHistory] finished rendering', orders.length, 'orders');
};

// Remove order from history
window.removeOrder = async function(orderId) {
    if (confirm('Are you sure you want to delete this order?')) {
        try {
            const token = localStorage.getItem('token');
            const user = JSON.parse(localStorage.getItem('user'));
            
            if (!user || !user.email || !token) {
                return;
            }

            // Try to delete from MongoDB API first
            try {
                const response = await fetch(`http://localhost:5000/api/orders/${orderId}`, {
                    method: 'DELETE',
                    headers: { 'Authorization': `Bearer ${token}` }
                });

                if (response.ok) {
                    console.log('[removeOrder] Order deleted from MongoDB:', orderId);
                } else {
                    console.warn('[removeOrder] Failed to delete from MongoDB API');
                    throw new Error('API delete failed');
                }
            } catch (apiError) {
                console.warn('[removeOrder] MongoDB delete failed:', apiError);
                // Continue with localStorage fallback
            }

            // Also remove from localStorage
            const userEmail = user.email;
            const userOrders = JSON.parse(localStorage.getItem('userOrders')) || {};
            
            if (userOrders[userEmail]) {
                userOrders[userEmail] = userOrders[userEmail].filter(order => order.orderId !== orderId);
                localStorage.setItem('userOrders', JSON.stringify(userOrders));
                console.log('[removeOrder] Order deleted from localStorage:', orderId);
            }
            
            displayOrderHistory();
        } catch (e) {
            console.error('Failed to remove order:', e);
        }
    }
};

// Clear all order history
window.clearOrderHistory = function() {
    if (confirm('Are you sure you want to clear all order history? This action cannot be undone.')) {
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            if (!user || !user.email) {
                return;
            }
            const userEmail = user.email;
            const userOrders = JSON.parse(localStorage.getItem('userOrders')) || {};
            
            userOrders[userEmail] = [];
            localStorage.setItem('userOrders', JSON.stringify(userOrders));
            
            displayOrderHistory();
        } catch (e) {
            console.error('Failed to clear history:', e);
        }
    }
};

// Function to shuffle and organize food and drink menus separately
function shuffleAndOrganizeMenus() {
    console.log('shuffleAndOrganizeMenus called');
    const foodMenu = document.querySelector('#menu .menu');
    const drinkMenu = document.querySelector('#drinks .menu');
    
    console.log('foodMenu element:', foodMenu);
    console.log('drinkMenu element:', drinkMenu);

    const foodData = [
        { name: 'Cheeseburger', price: 99.00, image: 'images/cheeseburger.png' },
        { name: 'French Fries', price: 69.00, image: 'images/frenchfries.jpg' },
        { name: 'Spaghetti', price: 99.00, image: 'images/spaghetti.png' },
        { name: 'Chicken Wings', price: 199.00, image: 'images/ChickenWings.jpg' },
        { name: 'Chicken Nuggets', price: 89.00, image: 'images/chickennuggets.jpg' },
        { name: 'Chicken Bucket', price: 599.00, image: 'images/chickenbuckkett.png' },
        { name: 'Veggie Pizza', price: 12.99, image: 'images/veggiepizza.png' },
        { name: 'Onion Rings', price: 5.99, image: 'images/onion_rings.png' },
        { name: 'Mac N Cheese', price: 8.99, image: 'images/macNcheese.png' }
    ];

    const drinkData = [
        { name: 'Coca-Cola', price: 59.00, image: 'images/coke.png' },
        { name: 'Sprite', price: 59.00, image: 'images/sprite.png' },
        { name: 'Royal', price: 59.00, image: 'images/royal.png' },
        { name: 'Mountain Dew', price: 59.00, image: 'images/mountaindew.png' },
        { name: '7Up', price: 59.00, image: 'images/7Up.png' },
        { name: 'Blue Lemonade', price: 59.00, image: 'images/bluelemonade.png' },
        { name: 'Apple Juice', price: 3.99, image: 'images/apple juice.png' },
        { name: 'Dr Pepper', price: 2.99, image: 'images/dr pepper.png' },
        { name: 'Nestea', price: 2.99, image: 'images/nestea.png' }
    ];

    function populateMenu(menuElement, data) {
        console.log('populateMenu called with:', menuElement, 'data length:', data.length);
        if (!menuElement) {
            console.warn('menuElement is null or undefined');
            return;
        }

        // Clear existing items
        menuElement.innerHTML = '';

        // Shuffle data
        const shuffledData = [...data].sort(() => Math.random() - 0.5);

        // Populate menu with shuffled data
        shuffledData.forEach(item => {
            const itemDiv = document.createElement('div');
            itemDiv.className = 'item';

            itemDiv.innerHTML = `
                <img src="${item.image}" alt="${item.name}">
                <h3>${item.name}</h3>
                <p>₱${item.price.toFixed(2)}</p>
                <button onclick="addToCart('${item.name}', ${item.price})">Add to Cart</button>
            `;

            menuElement.appendChild(itemDiv);
        });
    }

    populateMenu(foodMenu, foodData);
    console.log('populateMenu for foodMenu completed');
    populateMenu(drinkMenu, drinkData);
    console.log('populateMenu for drinkMenu completed');
}

// Call shuffleAndOrganizeMenus on page load
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOMContentLoaded event fired');
    shuffleAndOrganizeMenus();
});

// Initialize: shuffling and auth UI
document.addEventListener('DOMContentLoaded', () => {
    // Display order history if on orders page
    if (document.getElementById('order-history')) {
        displayOrderHistory();
        const clearHistoryBtn = document.getElementById('clear-history-btn');
        if (clearHistoryBtn) {
            clearHistoryBtn.addEventListener('click', clearOrderHistory);
        }
    }
    
    // Listen for storage changes to update order history in real-time
    window.addEventListener('storage', (e) => {
        if (e.key === 'userOrders' && document.getElementById('order-history')) {
            console.log('[storage event] userOrders changed, refreshing order history');
            displayOrderHistory();
        }
    });
    
    // Initialize auth UI
    updateAuthUI();
});