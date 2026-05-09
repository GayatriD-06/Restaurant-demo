// ========================================
// RESTAURANT WEBSITE - MAIN JAVASCRIPT
// Handles: Cart, Sliders, Menu, Gallery, Booking, Reservation UI
// Compatible with all pages (index, menu, about, gallery, booking, reservation-ui)
// ========================================

// ========== GLOBAL VARIABLES ==========
let cart = [];

// ========== DISHES DATABASE ==========
const dishesDB = [
    { id: 1, name: 'Truffle Mushroom Risotto', category: 'Main Course', price: 450, img: 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?w=300', desc: 'Creamy arborio rice with wild mushrooms' },
    { id: 2, name: 'Spicy Paneer Tikka', category: 'Appetizers', price: 320, img: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=300', desc: 'Charred cottage cheese with Indian spices' },
    { id: 3, name: 'Signature Biryani', category: 'Main Course', price: 490, img: 'https://images.unsplash.com/photo-1563379091339-03b21a4a7d5e?w=300', desc: 'Aromatic basmati rice with tender meat' },
    { id: 4, name: 'Gulab Jamun Cheesecake', category: 'Desserts', price: 250, img: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=300', desc: 'Fusion dessert - Indian classic meets cheesecake' },
    { id: 5, name: 'Mango Lassi', category: 'Beverages', price: 120, img: 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=300', desc: 'Refreshing yogurt drink with mango' },
    { id: 6, name: 'Crispy Calamari', category: 'Appetizers', price: 380, img: 'https://images.unsplash.com/photo-1587271321540-ee466745e824?w=300', desc: 'Golden fried squid with garlic aioli' },
    { id: 7, name: 'Butter Chicken', category: 'Main Course', price: 520, img: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=300', desc: 'Creamy tomato-based curry' },
    { id: 8, name: 'Chocolate Lava Cake', category: 'Desserts', price: 220, img: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=300', desc: 'Warm chocolate cake with molten center' },
    { id: 9, name: 'Fresh Lime Soda', category: 'Beverages', price: 90, img: 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=300', desc: 'Tangy and refreshing' }
];

// ========== CART FUNCTIONS ==========
function loadCartFromLocal() {
    const saved = localStorage.getItem('restaurant_cart');
    if (saved) {
        cart = JSON.parse(saved);
    } else {
        cart = [];
    }
    updateCartCount();
    updateCartUI();
}

function saveCart() {
    localStorage.setItem('restaurant_cart', JSON.stringify(cart));
    updateCartCount();
    updateCartUI();
}

function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.querySelectorAll('#cartCount').forEach(el => {
        if (el) el.innerText = totalItems;
    });
}

function addToCart(item) {
    const existing = cart.find(i => i.id === item.id);
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ ...item, quantity: 1 });
    }
    saveCart();
    showToast(`${item.name} added to cart 🍽️`);
}

function updateCartUI() {
    const container = document.getElementById('cartItemsList');
    if (!container) return;

    if (cart.length === 0) {
        container.innerHTML = '<p class="empty-cart">🛒 Your cart is empty</p>';
        const subtotalEl = document.getElementById('cartSubtotal');
        const taxEl = document.getElementById('cartTax');
        const totalEl = document.getElementById('cartTotal');
        if (subtotalEl) subtotalEl.innerText = '₹0';
        if (taxEl) taxEl.innerText = '₹0';
        if (totalEl) totalEl.innerText = '₹0';
        return;
    }

    let html = '';
    let subtotal = 0;

    cart.forEach((item, idx) => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;
        html += `
            <div class="cart-item">
                <img src="${item.img}" alt="${item.name}">
                <div style="flex: 1;">
                    <h4>${item.name}</h4>
                    <p>₹${item.price}</p>
                </div>
                <div>
                    <button class="qty-btn" data-idx="${idx}" data-delta="-1">-</button>
                    <span style="margin: 0 8px;">${item.quantity}</span>
                    <button class="qty-btn" data-idx="${idx}" data-delta="1">+</button>
                    <button class="remove-item" data-idx="${idx}"><i class="fas fa-trash"></i></button>
                </div>
            </div>
        `;
    });

    container.innerHTML = html;

    const tax = subtotal * 0.1;
    const total = subtotal + tax;

    const subtotalEl = document.getElementById('cartSubtotal');
    const taxEl = document.getElementById('cartTax');
    const totalEl = document.getElementById('cartTotal');
    
    if (subtotalEl) subtotalEl.innerText = `₹${subtotal}`;
    if (taxEl) taxEl.innerText = `₹${tax}`;
    if (totalEl) totalEl.innerText = `₹${total}`;

    // Attach event listeners to quantity buttons
    document.querySelectorAll('.qty-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const idx = parseInt(btn.dataset.idx);
            const delta = parseInt(btn.dataset.delta);
            if (cart[idx]) {
                cart[idx].quantity += delta;
                if (cart[idx].quantity <= 0) {
                    cart.splice(idx, 1);
                }
                saveCart();
                updateCartUI();
            }
        });
    });

    // Attach event listeners to remove buttons
    document.querySelectorAll('.remove-item').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const idx = parseInt(btn.dataset.idx);
            cart.splice(idx, 1);
            saveCart();
            updateCartUI();
        });
    });
}

function showToast(msg) {
    let toast = document.getElementById('toastMsg');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toastMsg';
        toast.style.position = 'fixed';
        toast.style.bottom = '30px';
        toast.style.left = '50%';
        toast.style.transform = 'translateX(-50%)';
        toast.style.background = '#4A2E1B';
        toast.style.color = '#FFF9F0';
        toast.style.padding = '12px 24px';
        toast.style.borderRadius = '40px';
        toast.style.zIndex = '9999';
        toast.style.fontWeight = '500';
        toast.style.boxShadow = '0 4px 15px rgba(0,0,0,0.2)';
        document.body.appendChild(toast);
    }
    toast.innerText = msg;
    toast.style.opacity = '1';
    setTimeout(() => {
        toast.style.opacity = '0';
    }, 2500);
}

// ========== CART EVENT LISTENERS ==========
function attachCartEvents() {
    const cartIcon = document.getElementById('cartIcon');
    const closeCartBtn = document.getElementById('closeCartBtn');
    const cartOverlay = document.getElementById('cartOverlay');
    const continueBtn = document.getElementById('continueShoppingBtn');
    const checkoutBtn = document.getElementById('checkoutBtn');

    if (cartIcon) {
        cartIcon.addEventListener('click', () => {
            document.getElementById('cartDrawer')?.classList.add('open');
            if (cartOverlay) cartOverlay.style.display = 'block';
        });
    }

    if (closeCartBtn) {
        closeCartBtn.addEventListener('click', () => {
            document.getElementById('cartDrawer')?.classList.remove('open');
            if (cartOverlay) cartOverlay.style.display = 'none';
        });
    }

    if (cartOverlay) {
        cartOverlay.addEventListener('click', () => {
            document.getElementById('cartDrawer')?.classList.remove('open');
            cartOverlay.style.display = 'none';
        });
    }

    if (continueBtn) {
        continueBtn.addEventListener('click', () => {
            document.getElementById('cartDrawer')?.classList.remove('open');
            if (cartOverlay) cartOverlay.style.display = 'none';
        });
    }

    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            window.location.href = 'reservation-ui.html';
        });
    }
}

// ========== NAVIGATION FUNCTIONS ==========
function initNavbarScroll() {
    window.addEventListener('scroll', () => {
        const nav = document.getElementById('navbar');
        if (nav) {
            if (window.scrollY > 50) {
                nav.classList.add('scrolled');
            } else {
                nav.classList.remove('scrolled');
            }
        }
    });
}

function initHamburger() {
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('navLinks');
    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });
    }
}

// ========== HOME PAGE SLIDERS ==========
function renderFeaturedSlider() {
    const wrapper = document.getElementById('featuredSliderWrapper');
    if (!wrapper) return;

    wrapper.innerHTML = dishesDB.map(dish => `
        <div class="swiper-slide">
            <div class="dish-card">
                <img src="${dish.img}" alt="${dish.name}">
                <h3>${dish.name}</h3>
                <p>${dish.desc || ''}</p>
                <span class="price">₹${dish.price}</span>
                <button class="btn-brown add-cart-slider" data-id='${JSON.stringify({ id: dish.id, name: dish.name, price: dish.price, img: dish.img })}'>Add to Cart</button>
            </div>
        </div>
    `).join('');

    document.querySelectorAll('.add-cart-slider').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const item = JSON.parse(btn.dataset.id);
            addToCart(item);
        });
    });
}

function renderReviewsSlider() {
    const wrapper = document.getElementById('reviewsSliderWrapper');
    if (!wrapper) return;

    wrapper.innerHTML = `
        <div class="swiper-slide">
            <div class="review-card">
                <i class="fas fa-star" style="color: #C49A6C;"></i>
                <i class="fas fa-star" style="color: #C49A6C;"></i>
                <i class="fas fa-star" style="color: #C49A6C;"></i>
                <i class="fas fa-star" style="color: #C49A6C;"></i>
                <i class="fas fa-star" style="color: #C49A6C;"></i>
                <p>"Incredible food and warm ambiance! The butter chicken is a must-try."</p>
                <h4>- Priya Sharma</h4>
            </div>
        </div>
        <div class="swiper-slide">
            <div class="review-card">
                <i class="fas fa-star" style="color: #C49A6C;"></i>
                <i class="fas fa-star" style="color: #C49A6C;"></i>
                <i class="fas fa-star" style="color: #C49A6C;"></i>
                <i class="fas fa-star" style="color: #C49A6C;"></i>
                <i class="fas fa-star" style="color: #C49A6C;"></i>
                <p>"Loved the service and the authentic flavors. Will definitely come back!"</p>
                <h4>- Raj Mehta</h4>
            </div>
        </div>
        <div class="swiper-slide">
            <div class="review-card">
                <i class="fas fa-star" style="color: #C49A6C;"></i>
                <i class="fas fa-star" style="color: #C49A6C;"></i>
                <i class="fas fa-star" style="color: #C49A6C;"></i>
                <i class="fas fa-star" style="color: #C49A6C;"></i>
                <i class="fas fa-star" style="color: #C49A6C;"></i>
                <p>"Best restaurant in town! The ambiance is perfect for date nights."</p>
                <h4>- Anjali Verma</h4>
            </div>
        </div>
    `;
}

function initHomeSliders() {
    if (typeof Swiper !== 'undefined') {
        new Swiper('.featuredSwiper', {
            loop: true,
            autoplay: { delay: 4000, disableOnInteraction: false },
            navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
            pagination: { el: '.swiper-pagination', clickable: true },
            slidesPerView: 1,
            breakpoints: {
                768: { slidesPerView: 2 },
                1024: { slidesPerView: 3 }
            }
        });

        new Swiper('.reviewsSwiper', {
            pagination: { el: '.swiper-pagination', clickable: true },
            slidesPerView: 1,
            breakpoints: {
                768: { slidesPerView: 2 }
            }
        });
    }
}

// ========== MENU PAGE ==========
function renderMenuPage() {
    const container = document.getElementById('menuGridContainer');
    if (!container) return;

    let currentFilter = 'all';
    let currentSearch = '';

    const render = () => {
        let filtered = dishesDB.filter(d => currentFilter === 'all' || d.category === currentFilter);
        if (currentSearch) {
            filtered = filtered.filter(d => d.name.toLowerCase().includes(currentSearch));
        }

        container.innerHTML = filtered.map(dish => `
            <div class="menu-item-card">
                <img src="${dish.img}" alt="${dish.name}">
                <div class="dish-card">
                    <h3>${dish.name}</h3>
                    <p>${dish.desc || ''}</p>
                    <span class="price">₹${dish.price}</span>
                    <button class="btn-brown menu-add" data-id='${JSON.stringify({ id: dish.id, name: dish.name, price: dish.price, img: dish.img })}'>Add to Cart</button>
                </div>
            </div>
        `).join('');

        document.querySelectorAll('.menu-add').forEach(btn => {
            btn.addEventListener('click', () => {
                const item = JSON.parse(btn.dataset.id);
                addToCart(item);
            });
        });
    };

    // Category filter buttons
    document.querySelectorAll('.cat-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            currentFilter = btn.dataset.cat;
            document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            render();
        });
    });

    // Search input
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            currentSearch = e.target.value.toLowerCase();
            render();
        });
    }

    render();
}

// ========== GALLERY PAGE ==========
const galleryImgs = [
    'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400',
    'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400',
    'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400',
    'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400',
    'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400',
    'https://images.unsplash.com/photo-1565299624996-025bd173da35?w=400',
    'https://images.unsplash.com/photo-1600891964092-4316c288032e?w=400',
    'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=400'
];

let currentGalleryIdx = 0;

function initGallery() {
    const grid = document.getElementById('galleryGrid');
    if (!grid) return;

    grid.innerHTML = galleryImgs.map((src, i) => `
        <img src="${src}" class="gallery-img" data-index="${i}" alt="Gallery Image">
    `).join('');

    document.querySelectorAll('.gallery-img').forEach(img => {
        img.addEventListener('click', (e) => {
            currentGalleryIdx = parseInt(e.target.dataset.index);
            openLightbox(currentGalleryIdx);
        });
    });

    // Lightbox close
    const closeBtn = document.querySelector('.close-lightbox');
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            document.getElementById('lightbox').style.display = 'none';
        });
    }

    // Previous button
    const prevBtn = document.getElementById('prevImg');
    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            currentGalleryIdx = (currentGalleryIdx - 1 + galleryImgs.length) % galleryImgs.length;
            document.getElementById('lightboxImg').src = galleryImgs[currentGalleryIdx];
        });
    }

    // Next button
    const nextBtn = document.getElementById('nextImg');
    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            currentGalleryIdx = (currentGalleryIdx + 1) % galleryImgs.length;
            document.getElementById('lightboxImg').src = galleryImgs[currentGalleryIdx];
        });
    }
}

function openLightbox(idx) {
    const lightbox = document.getElementById('lightbox');
    if (lightbox) {
        lightbox.style.display = 'flex';
        document.getElementById('lightboxImg').src = galleryImgs[idx];
    }
}

// ========== BOOKING FORM PAGE ==========
function initBookingForm() {
    const form = document.getElementById('bookingForm');
    if (!form) return;

    // Set minimum date to today
    const dateInput = document.getElementById('date');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.min = today;
        
        // Set max date to 3 months from now
        const maxDate = new Date();
        maxDate.setMonth(maxDate.getMonth() + 3);
        dateInput.max = maxDate.toISOString().split('T')[0];
    }

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const booking = {
            name: document.getElementById('fullname').value,
            email: document.getElementById('email').value,
            phone: document.getElementById('phone').value,
            date: document.getElementById('date').value,
            time: document.getElementById('time').value,
            guests: document.getElementById('guests').value,
            preference: document.querySelector('input[name="pref"]:checked')?.value || 'Any',
            requests: document.getElementById('requests').value
        };
        
        localStorage.setItem('last_booking', JSON.stringify(booking));
        
        const statusDiv = document.getElementById('bookingStatus');
        if (statusDiv) {
            statusDiv.innerHTML = '<div class="success-toast">✅ Booking request sent! We\'ll confirm within 1 hour. A confirmation has been sent to your email.</div>';
        }
        
        form.reset();
        
        // Reset date min after reset
        if (dateInput) {
            dateInput.min = new Date().toISOString().split('T')[0];
        }
        
        // Clear success message after 5 seconds
        setTimeout(() => {
            if (statusDiv) statusDiv.innerHTML = '';
        }, 5000);
    });
}

// ========== ADVANCED RESERVATION UI ==========
let selectedTable = null;
let bookedTables = [];

function initAdvancedReservation() {
    // Load booked tables from localStorage
    const saved = localStorage.getItem('booked_tables');
    bookedTables = saved ? JSON.parse(saved) : [];
    
    const tables = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8'];
    
    function renderTableMap() {
        const mapDiv = document.getElementById('tableMap');
        if (!mapDiv) return;
        
        mapDiv.innerHTML = tables.map(t => `
            <div class="table-card ${bookedTables.includes(t) ? 'booked' : ''}" data-table="${t}">
                🍽️ Table ${t}
                ${bookedTables.includes(t) ? '<br><small>Booked</small>' : ''}
            </div>
        `).join('');
        
        document.querySelectorAll('.table-card').forEach(card => {
            if (!bookedTables.includes(card.dataset.table)) {
                card.addEventListener('click', () => {
                    document.querySelectorAll('.table-card').forEach(c => c.classList.remove('selected'));
                    card.classList.add('selected');
                    selectedTable = card.dataset.table;
                    const toStep3Btn = document.getElementById('toStep3');
                    if (toStep3Btn) toStep3Btn.disabled = false;
                });
            }
        });
    }
    
    // Step 1 to Step 2
    const toStep2Btn = document.getElementById('toStep2');
    if (toStep2Btn) {
        toStep2Btn.addEventListener('click', () => {
            const date = document.getElementById('resDate').value;
            if (!date) {
                showToast('Please select a date');
                return;
            }
            document.querySelectorAll('.res-step').forEach(s => s.classList.remove('active-step'));
            document.getElementById('step2').classList.add('active-step');
            renderTableMap();
        });
    }
    
    // Step 2 to Step 3
    const toStep3Btn = document.getElementById('toStep3');
    if (toStep3Btn) {
        toStep3Btn.addEventListener('click', () => {
            if (selectedTable) {
                document.querySelectorAll('.res-step').forEach(s => s.classList.remove('active-step'));
                document.getElementById('step3').classList.add('active-step');
            } else {
                showToast('Please select a table');
            }
        });
    }
    
    // Confirm Reservation
    const confirmBtn = document.getElementById('confirmResBtn');
    if (confirmBtn) {
        confirmBtn.addEventListener('click', () => {
            const name = document.getElementById('resName').value;
            const email = document.getElementById('resEmail').value;
            const phone = document.getElementById('resPhone').value;
            const date = document.getElementById('resDate').value;
            const time = document.getElementById('resTime').value;
            const guests = document.getElementById('resGuests').value;
            
            if (!name || !email || !phone) {
                showToast('Please fill in all details');
                return;
            }
            
            // Save to booked tables
            bookedTables.push(selectedTable);
            localStorage.setItem('booked_tables', JSON.stringify(bookedTables));
            
            // Save reservation
            const reservation = { name, email, phone, date, time, guests, table: selectedTable };
            localStorage.setItem('last_reservation', JSON.stringify(reservation));
            
            const summary = document.getElementById('confirmSummary');
            if (summary) {
                summary.innerHTML = `
                    <p>✅ Reservation confirmed!</p>
                    <p><strong>Table:</strong> ${selectedTable}</p>
                    <p><strong>Name:</strong> ${name}</p>
                    <p><strong>Date:</strong> ${date} at ${time}</p>
                    <p><strong>Guests:</strong> ${guests}</p>
                    <p>A confirmation has been sent to ${email}</p>
                `;
            }
            
            document.querySelectorAll('.res-step').forEach(s => s.classList.remove('active-step'));
            document.getElementById('step4').classList.add('active-step');
        });
    }
    
    // Reset / Done button
    const resetBtn = document.getElementById('resetResBtn');
    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            location.reload();
        });
    }
}

// ========== INITIALIZE ALL ==========
document.addEventListener('DOMContentLoaded', () => {
    // Load cart from localStorage
    loadCartFromLocal();
    
    // Initialize UI components
    attachCartEvents();
    initNavbarScroll();
    initHamburger();
    
    // Page-specific initializations
    const currentPage = window.location.pathname;
    
    if (currentPage.includes('index.html') || currentPage === '/' || currentPage.endsWith('index')) {
        renderFeaturedSlider();
        renderReviewsSlider();
        initHomeSliders();
    }
    
    if (document.getElementById('menuGridContainer')) {
        renderMenuPage();
    }
    
    if (document.getElementById('galleryGrid')) {
        initGallery();
    }
    
    if (document.getElementById('bookingForm')) {
        initBookingForm();
    }
    
    if (document.getElementById('step1')) {
        initAdvancedReservation();
    }
});

// Export for debugging (optional)
if (typeof module !== 'undefined') {
    module.exports = { addToCart, cart };
}