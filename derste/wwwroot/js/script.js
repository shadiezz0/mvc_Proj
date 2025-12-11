// script.js - Modest Glow için JavaScript İşlevleri

// Sepet, favori ve kullanıcı verileri
let cart = [];
let favorites = [];
let currentUser = null;

// Sayfa yüklendiğinde çalışacak fonksiyonlar
document.addEventListener('DOMContentLoaded', function () {
    // Verileri localStorage'dan yükle
    loadCartFromStorage();
    loadFavoritesFromStorage();
    loadUserFromStorage();

    // Arayüzü güncelle
    updateCartCount();
    updateFavoritesCount();
    updateUserInterface();
    updateFavoriteButtons(); // Yeni: Favori butonlarını güncelle

    // Event listener'ları kur
    setupEventListeners();
});

// Tüm event listener'ları kurma
function setupEventListeners() {
    // Ürün butonları
    setupProductButtons();

    // Arama işlevselliği
    setupSearchFunctionality();

    // Giriş butonu
    setupLoginButton();

    // Dropdown menüler
    setupDropdownMenus();

    // Navigasyon butonları
    setupNavigationButtons();

    // Favori butonları
    setupFavoriteButtons();
}

// Favori butonlarına event listener ekleme - YENİ FONKSİYON
function setupFavoriteButtons() {
    document.addEventListener('click', function (e) {
        // Favori butonuna tıklama
        if (e.target.classList.contains('favorite-btn') ||
            e.target.classList.contains('heart-icon') ||
            e.target.closest('.favorite-btn')) {

            const favoriteBtn = e.target.classList.contains('favorite-btn') ?
                e.target : e.target.closest('.favorite-btn');

            if (favoriteBtn) {
                const product = favoriteBtn.closest('.product');
                if (product) {
                    const productName = product.querySelector('h3').textContent;
                    const productPrice = parseFloat(product.querySelector('.price').textContent.replace('₺', '').replace(',', ''));
                    const productImage = product.querySelector('img').src;

                    toggleFavorite(productName, productPrice, productImage, favoriteBtn);
                }
            }
        }
    });
}

// Ürün butonlarına event listener ekleme
function setupProductButtons() {
    document.addEventListener('click', function (e) {
        if (e.target.classList.contains('add-to-cart') ||
            (e.target.tagName === 'BUTTON' && e.target.textContent === 'Sepete Ekle')) {

            const product = e.target.closest('.product');
            if (product) {
                const productName = product.querySelector('h3').textContent;
                const productPrice = parseFloat(product.querySelector('.price').textContent.replace('₺', '').replace(',', ''));
                const productImage = product.querySelector('img').src;

                addToCart(productName, productPrice, productImage);
            }
        }
    });
}

// Favori işlevleri - GÜNCELLENDİ
function toggleFavorite(productName, productPrice, productImage, buttonElement = null) {
    const existingIndex = favorites.findIndex(item => item.name === productName);

    if (existingIndex !== -1) {
        // Favorilerden kaldır
        favorites.splice(existingIndex, 1);
        showNotification(`"${productName}" favorilerden kaldırıldı.`);

        // Buton görünümünü güncelle
        if (buttonElement) {
            updateFavoriteButton(buttonElement, false);
        }
    } else {
        // Favorilere ekle
        favorites.push({
            name: productName,
            price: productPrice,
            image: productImage
        });
        showNotification(`"${productName}" favorilere eklendi!`);

        // Buton görünümünü güncelle
        if (buttonElement) {
            updateFavoriteButton(buttonElement, true);
        }
    }

    updateFavoritesCount();
    saveFavoritesToStorage();

    // Favoriler sayfası açıksa güncelle
    if (document.querySelector('.favorites-page')) {
        displayFavorites();
    }
}

// Favori buton görünümünü güncelle - YENİ FONKSİYON
function updateFavoriteButton(buttonElement, isFavorite) {
    const heartIcon = buttonElement.querySelector('.heart-icon');

    if (isFavorite) {
        buttonElement.classList.add('active');
        buttonElement.classList.add('animate');
        heartIcon.textContent = '♥';
        heartIcon.style.color = '#ff4757';

        // Animasyonu temizle
        setTimeout(() => {
            buttonElement.classList.remove('animate');
        }, 400);
    } else {
        buttonElement.classList.remove('active');
        heartIcon.textContent = '♡';
        heartIcon.style.color = '#666';
    }
}

// Tüm favori butonlarını güncelle - YENİ FONKSİYON
function updateFavoriteButtons() {
    const favoriteButtons = document.querySelectorAll('.favorite-btn');

    favoriteButtons.forEach(button => {
        const product = button.closest('.product');
        if (product) {
            const productName = product.querySelector('h3').textContent;
            const isFavorite = favorites.some(item => item.name === productName);

            updateFavoriteButton(button, isFavorite);
        }
    });
}

// Favori sayfasında favorileri göster - GÜNCELLENDİ
function displayFavorites() {
    const favoritesContainer = document.querySelector('.favorites-container');
    if (!favoritesContainer) return;

    if (favorites.length === 0) {
        favoritesContainer.innerHTML = `
            <div class="empty-favorites">
                <p>Favori ürününüz bulunmamaktadır.</p>
                <button onclick="showHomePage()" class="continue-shopping">Alışverişe Devam Et</button>
            </div>
        `;
        return;
    }

    let favoritesHTML = '<div class="favorites-grid">';

    favorites.forEach(item => {
        const isInFavorites = favorites.some(fav => fav.name === item.name);

        favoritesHTML += `
            <div class="product">
                <button class="favorite-btn ${isInFavorites ? 'active' : ''}" onclick="toggleFavorite('${item.name}', ${item.price}, '${item.image}', this)">
                    <span class="heart-icon">${isInFavorites ? '♥' : '♡'}</span>
                </button>
                <img src="${item.image}" alt="${item.name}">
                <h3>${item.name}</h3>
                <p class="price">₺${item.price.toFixed(2)}</p>
                <button class="add-to-cart" onclick="addToCart('${item.name}', ${item.price}, '${item.image}')">Sepete Ekle</button>
                <button class="remove-favorite" onclick="toggleFavorite('${item.name}', ${item.price}, '${item.image}')">Favorilerden Kaldır</button>
            </div>
        `;
    });

    favoritesHTML += '</div>';
    favoritesContainer.innerHTML = favoritesHTML;
}

// Favori sayısını güncelle
function updateFavoritesCount() {
    const favoritesCount = favorites.length;
    const favoritesElements = document.querySelectorAll('.icons span');

    favoritesElements.forEach(element => {
        if (element.textContent.includes('Favoriler') || element.textContent.includes('❤')) {
            element.textContent = `❤ Favoriler (${favoritesCount})`;
        }
    });
}

// Arama işlevselliği
function setupSearchFunctionality() {
    const searchInput = document.querySelector('.search-box input');
    const searchButton = document.createElement('button');
    searchButton.textContent = '🔍';
    searchButton.classList.add('search-btn');

    if (searchInput && !searchInput.nextElementSibling) {
        searchInput.parentNode.appendChild(searchButton);
    }

    searchButton.addEventListener('click', performSearch);
    searchInput.addEventListener('keypress', function (e) {
        if (e.key === 'Enter') {
            performSearch();
        }
    });
}

function performSearch() {
    const searchInput = document.querySelector('.search-box input');
    const searchTerm = searchInput.value.trim().toLowerCase();

    if (searchTerm === '') {
        showNotification('Lütfen bir arama terimi girin.');
        return;
    }

    const products = document.querySelectorAll('.product');
    let foundCount = 0;

    products.forEach(product => {
        const productName = product.querySelector('h3').textContent.toLowerCase();
        const productText = product.textContent.toLowerCase();

        if (productName.includes(searchTerm) || productText.includes(searchTerm)) {
            product.style.display = 'block';
            foundCount++;
        } else {
            product.style.display = 'none';
        }
    });

    if (foundCount === 0) {
        showNotification('Aramanızla eşleşen ürün bulunamadı.');
    } else {
        showNotification(`${foundCount} ürün bulundu.`);
    }
}

// Giriş butonu işlevselliği
function setupLoginButton() {
    const loginButton = document.querySelector('.login-btn');

    loginButton.addEventListener('click', function () {
        if (currentUser) {
            // Çıkış yap
            currentUser = null;
            localStorage.removeItem('modestGlowUser');
            updateUserInterface();
            showNotification('Başarıyla çıkış yapıldı.');
        } else {
            // Giriş yap/üye ol modalını göster
            showLoginModal();
        }
    });
}

// Navigasyon butonları
function setupNavigationButtons() {
    document.addEventListener('click', function (e) {
        if (e.target.textContent.includes('Sepetim') || e.target.textContent.includes('👜')) {
            showCartSidebar();
        }

        if (e.target.textContent.includes('Favoriler') || e.target.textContent.includes('❤')) {
            showFavoritesPage();
        }

        if (e.target.closest('.logo')) {
            showHomePage();
        }
    });
}

// Dropdown menü işlevleri
function setupDropdownMenus() {
    const dropdowns = document.querySelectorAll('.dropdown');

    dropdowns.forEach(dropdown => {
        dropdown.addEventListener('mouseenter', function () {
            this.querySelector('.dropdown-content').style.display = 'block';
        });

        dropdown.addEventListener('mouseleave', function () {
            this.querySelector('.dropdown-content').style.display = 'none';
        });
    });

    // Mobil için tıklama ile açma/kapama
    if (window.innerWidth <= 768) {
        dropdowns.forEach(dropdown => {
            dropdown.addEventListener('click', function (e) {
                if (e.target.tagName === 'A') {
                    const dropdownContent = this.querySelector('.dropdown-content');
                    const isVisible = dropdownContent.style.display === 'block';

                    // Tüm dropdown'ları kapat
                    document.querySelectorAll('.dropdown-content').forEach(content => {
                        content.style.display = 'none';
                    });

                    // Tıklananı aç
                    if (!isVisible) {
                        dropdownContent.style.display = 'block';
                    }
                }
            });
        });
    }
}

// Sepet işlevleri
function addToCart(productName, productPrice, productImage) {
    const existingItem = cart.find(item => item.name === productName);
    const isNewItem = !existingItem;

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            name: productName,
            price: productPrice,
            image: productImage,
            quantity: 1
        });
    }

    updateCartCount();
    saveCartToStorage();
    showNotification(`"${productName}" sepete eklendi!`);

    // Eğer ürün yeni ise, sepet kenar çubuğunu otomatik göster
    if (isNewItem) {
        setTimeout(() => {
            showCartSidebar();
        }, 500);
    }
}

function removeFromCart(productName) {
    cart = cart.filter(item => item.name !== productName);
    updateCartCount();
    saveCartToStorage();

    if (document.querySelector('.cart-page')) {
        displayCartItems();
    }
}

function updateCartCount() {
    const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
    const cartElements = document.querySelectorAll('.icons span');

    cartElements.forEach(element => {
        if (element.textContent.includes('Sepetim') || element.textContent.includes('👜')) {
            element.textContent = `👜 Sepetim (${cartCount})`;
        }
    });
}

function displayCartItems() {
    const cartContainer = document.querySelector('.cart-items');
    if (!cartContainer) return;

    if (cart.length === 0) {
        cartContainer.innerHTML = `
            <div class="empty-cart">
                <p>Sepetiniz boş</p>
                <button onclick="showHomePage()" class="continue-shopping">Alışverişe Devam Et</button>
            </div>
        `;
        return;
    }

    let cartHTML = '';
    let totalPrice = 0;

    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        totalPrice += itemTotal;

        cartHTML += `
            <div class="cart-item">
                <img src="${item.image}" alt="${item.name}">
                <div class="item-details">
                    <h3>${item.name}</h3>
                    <p class="price">₺${item.price.toFixed(2)}</p>
                    <div class="quantity-controls">
                        <button onclick="decreaseQuantity('${item.name}')">-</button>
                        <span>${item.quantity}</span>
                        <button onclick="increaseQuantity('${item.name}')">+</button>
                    </div>
                    <p class="item-total">Toplam: ₺${itemTotal.toFixed(2)}</p>
                </div>
                <button class="remove-btn" onclick="removeFromCart('${item.name}')">Kaldır</button>
            </div>
        `;
    });

    cartHTML += `
        <div class="cart-total">
            <h3>Toplam: ₺${totalPrice.toFixed(2)}</h3>
            <button class="checkout-btn" onclick="checkout()">Satın Al</button>
        </div>
    `;

    cartContainer.innerHTML = cartHTML;
}

function increaseQuantity(productName) {
    const item = cart.find(item => item.name === productName);
    if (item) {
        item.quantity += 1;
        updateCartCount();
        saveCartToStorage();
        displayCartItems();
    }
}

function decreaseQuantity(productName) {
    const item = cart.find(item => item.name === productName);
    if (item && item.quantity > 1) {
        item.quantity -= 1;
        updateCartCount();
        saveCartToStorage();
        displayCartItems();
    } else if (item && item.quantity === 1) {
        removeFromCart(productName);
    }
}

// Kullanıcı arayüzünü güncelleme
function updateUserInterface() {
    const loginButton = document.querySelector('.login-btn');

    if (currentUser) {
        loginButton.textContent = `Hoş geldiniz, ${currentUser.name}`;
        loginButton.style.background = 'linear-gradient(135deg, #d4af37, #b8860b)';
        loginButton.style.color = 'white';
    } else {
        loginButton.textContent = 'Giriş yap veya Üye ol';
        loginButton.style.background = 'linear-gradient(135deg, #f0e68c, #daa520)';
        loginButton.style.color = '#333';
    }
}

// Modal işlevleri
function showLoginModal() {
    const modalHTML = `
        <div class="modal-overlay">
            <div class="modal-content">
                <span class="close-modal">&times;</span>
                <h2>Giriş Yap veya Üye Ol</h2>
                <div class="auth-tabs">
                    <button class="tab-button active" data-tab="login">Giriş Yap</button>
                    <button class="tab-button" data-tab="register">Üye Ol</button>
                </div>
                
                <form id="login-form" class="auth-form active">
                    <input type="email" placeholder="E-posta" required>
                    <input type="password" placeholder="Şifre" required>
                    <button type="submit">Giriş Yap</button>
                </form>
                
                <form id="register-form" class="auth-form">
                    <input type="text" placeholder="Ad Soyad" required>
                    <input type="email" placeholder="E-posta" required>
                    <input type="password" placeholder="Şifre" required>
                    <input type="tel" placeholder="Telefon">
                    <button type="submit">Üye Ol</button>
                </form>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);

    // Modal kapatma
    document.querySelector('.close-modal').addEventListener('click', closeModal);
    document.querySelector('.modal-overlay').addEventListener('click', function (e) {
        if (e.target === this) closeModal();
    });

    // Tab değiştirme
    document.querySelectorAll('.tab-button').forEach(button => {
        button.addEventListener('click', function () {
            const tab = this.getAttribute('data-tab');

            // Aktif tab'ı güncelle
            document.querySelectorAll('.tab-button').forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');

            // Formları güncelle
            document.querySelectorAll('.auth-form').forEach(form => form.classList.remove('active'));
            document.getElementById(`${tab}-form`).classList.add('active');
        });
    });

    // Form işlemleri
    document.getElementById('login-form').addEventListener('submit', function (e) {
        e.preventDefault();
        const email = this.querySelector('input[type="email"]').value;
        const password = this.querySelector('input[type="password"]').value;

        if (email && password) {
            currentUser = {
                name: email.split('@')[0],
                email: email
            };

            saveUserToStorage();
            closeModal();
            updateUserInterface();
            showNotification('Başarıyla giriş yapıldı!');
        }
    });

    document.getElementById('register-form').addEventListener('submit', function (e) {
        e.preventDefault();
        const name = this.querySelector('input[type="text"]').value;
        const email = this.querySelector('input[type="email"]').value;
        const password = this.querySelector('input[type="password"]').value;
        const phone = this.querySelector('input[type="tel"]').value;

        if (name && email && password) {
            currentUser = {
                name: name,
                email: email,
                phone: phone
            };

            saveUserToStorage();
            closeModal();
            updateUserInterface();
            showNotification('Başarıyla kayıt oldunuz!');
        }
    });
}

function closeModal() {
    const modal = document.querySelector('.modal-overlay');
    if (modal) modal.remove();
}

// Satın alma işlemi
function checkout() {
    if (cart.length === 0) {
        showNotification('Sepetiniz boş.');
        return;
    }

    if (!currentUser) {
        showNotification('Satın alma işlemi için lütfen giriş yapın.');
        showLoginModal();
        return;
    }

    showCheckoutModal();
}

function showCheckoutModal() {
    let totalPrice = cart.reduce((total, item) => total + (item.price * item.quantity), 0);

    const modalHTML = `
        <div class="modal-overlay">
            <div class="modal-content checkout-modal">
                <span class="close-modal">&times;</span>
                <h2>Satın Alma</h2>
                <div class="order-summary">
                    <h3>Sipariş Özeti</h3>
                    ${cart.map(item => `
                        <div class="order-item">
                            <span>${item.name} x ${item.quantity}</span>
                            <span>₺${(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                    `).join('')}
                    <div class="order-total">
                        <strong>Toplam: ₺${totalPrice.toFixed(2)}</strong>
                    </div>
                </div>
                <form id="checkout-form">
                    <h3>Teslimat Bilgileri</h3>
                    <input type="text" placeholder="Ad Soyad" value="${currentUser.name || ''}" required>
                    <input type="text" placeholder="Adres" required>
                    <input type="text" placeholder="Şehir" required>
                    <input type="text" placeholder="Posta Kodu" required>
                    <input type="tel" placeholder="Telefon" value="${currentUser.phone || ''}" required>
                    
                    <h3>Ödeme Yöntemi</h3>
                    <div class="payment-options">
                        <label><input type="radio" name="payment" value="credit-card" checked> Kredi Kartı</label>
                        <label><input type="radio" name="payment" value="bank-transfer"> Havale/EFT</label>
                        <label><input type="radio" name="payment" value="cash-on-delivery"> Kapıda Ödeme</label>
                    </div>
                    
                    <button type="submit">Siparişi Tamamla</button>
                </form>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);

    // Modal kapatma
    document.querySelector('.close-modal').addEventListener('click', closeModal);
    document.querySelector('.modal-overlay').addEventListener('click', function (e) {
        if (e.target === this) closeModal();
    });

    // Satın alma formu
    document.getElementById('checkout-form').addEventListener('submit', function (e) {
        e.preventDefault();

        // Siparişi tamamla
        cart = [];
        updateCartCount();
        saveCartToStorage();

        closeModal();
        showNotification('Siparişiniz başarıyla alındı! Teşekkür ederiz.');

        if (document.querySelector('.cart-page')) {
            displayCartItems();
        }
    });
}

// Sayfa navigasyonu
function showCartPage() {
    const mainContent = document.querySelector('main') || document.createElement('main');
    const existingMain = document.querySelector('main');

    if (!existingMain) {
        document.querySelector('.full-hero').insertAdjacentElement('afterend', mainContent);
    }

    mainContent.className = 'cart-page';
    mainContent.innerHTML = `
        <div class="page-hero">
            <div class="page-hero-content">
                <h1>Sepetim</h1>
                <p>Alışveriş sepetinizdeki ürünler</p>
            </div>
        </div>
        <div class="page-content">
            <div class="cart-items"></div>
        </div>
    `;

    displayCartItems();
}

function showFavoritesPage() {
    const mainContent = document.querySelector('main') || document.createElement('main');
    const existingMain = document.querySelector('main');

    if (!existingMain) {
        document.querySelector('.full-hero').insertAdjacentElement('afterend', mainContent);
    }

    mainContent.className = 'favorites-page';
    mainContent.innerHTML = `
        <div class="page-hero">
            <div class="page-hero-content">
                <h1>Favorilerim</h1>
                <p>Beğendiğiniz ürünlerin listesi</p>
            </div>
        </div>
        <div class="page-content">
            <div class="favorites-container"></div>
        </div>
    `;

    displayFavorites();
}

function showHomePage() {
    const mainContent = document.querySelector('main');
    if (mainContent) {
        mainContent.remove();
    }

    // Tüm ürünleri göster (arama sonrası gizlenmiş olabilir)
    document.querySelectorAll('.product').forEach(product => {
        product.style.display = 'block';
    });
}

// Bildirim sistemi
function showNotification(message) {
    // Mevcut bildirimi kaldır
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }

    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.innerHTML = `
        <span>${message}</span>
        <button class="close-notification">&times;</button>
    `;

    document.body.appendChild(notification);

    // Kapatma butonu
    notification.querySelector('.close-notification').addEventListener('click', function () {
        notification.remove();
    });

    // Bildirimi göster
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);

    // Otomatik kapanma
    setTimeout(() => {
        if (notification.parentNode) {
            notification.classList.remove('show');
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.remove();
                }
            }, 300);
        }
    }, 5000);
}

// LocalStorage işlevleri
function saveCartToStorage() {
    localStorage.setItem('modestGlowCart', JSON.stringify(cart));
}

function loadCartFromStorage() {
    const savedCart = localStorage.getItem('modestGlowCart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
    }
}

function saveFavoritesToStorage() {
    localStorage.setItem('modestGlowFavorites', JSON.stringify(favorites));
}

function loadFavoritesFromStorage() {
    const savedFavorites = localStorage.getItem('modestGlowFavorites');
    if (savedFavorites) {
        favorites = JSON.parse(savedFavorites);
    }
}

function saveUserToStorage() {
    localStorage.setItem('modestGlowUser', JSON.stringify(currentUser));
}

function loadUserFromStorage() {
    const savedUser = localStorage.getItem('modestGlowUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
    }
}

// Sepet kenar çubuğu işlevleri
function showCartSidebar() {
    // Eğer sepette kenar çubuğu zaten varsa, kaldır
    const existingSidebar = document.querySelector('.cart-sidebar');
    if (existingSidebar) {
        existingSidebar.remove();
        return;
    }

    // Sepet kenar çubuğu oluştur
    const cartSidebar = document.createElement('div');
    cartSidebar.className = 'cart-sidebar';

    let cartHTML = `
        <div class="cart-sidebar-header">
            <h3>👜 Sepetim</h3>
            <button class="close-cart-sidebar">&times;</button>
        </div>
        <div class="cart-sidebar-content">
    `;

    if (cart.length === 0) {
        cartHTML += `
            <div class="empty-cart-sidebar">
                <p>Sepetiniz boş</p>
                <p>Alışverişe devam edin!</p>
            </div>
        `;
    } else {
        let totalPrice = 0;

        cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            totalPrice += itemTotal;

            cartHTML += `
                <div class="cart-sidebar-item">
                    <img src="${item.image}" alt="${item.name}">
                    <div class="cart-sidebar-item-details">
                        <h4>${item.name}</h4>
                        <p class="cart-sidebar-price">₺${item.price.toFixed(2)}</p>
                        <div class="cart-sidebar-quantity">
                            <button onclick="decreaseQuantitySidebar('${item.name}')">-</button>
                            <span>${item.quantity}</span>
                            <button onclick="increaseQuantitySidebar('${item.name}')">+</button>
                        </div>
                        <p class="cart-sidebar-item-total">Toplam: ₺${itemTotal.toFixed(2)}</p>
                    </div>
                    <button class="remove-from-cart-sidebar" onclick="removeFromCartSidebar('${item.name}')">×</button>
                </div>
            `;
        });

        cartHTML += `
            <div class="cart-sidebar-total">
                <strong>Toplam: ₺${totalPrice.toFixed(2)}</strong>
            </div>
            <div class="cart-sidebar-actions">
                <button class="view-full-cart" onclick="showCartPage()">Sepeti Görüntüle</button>
                <button class="checkout-sidebar" onclick="checkout()">Satın Al</button>
            </div>
        `;
    }

    cartHTML += `</div>`;
    cartSidebar.innerHTML = cartHTML;

    // Sepeti sayfaya ekle
    document.body.appendChild(cartSidebar);

    // Event listener'ları ekle
    setTimeout(() => {
        cartSidebar.classList.add('show');
    }, 10);

    // Sepeti kapat
    cartSidebar.querySelector('.close-cart-sidebar').addEventListener('click', function () {
        cartSidebar.classList.remove('show');
        setTimeout(() => {
            cartSidebar.remove();
        }, 300);
    });

    // Dışarı tıklayarak kapatma
    document.addEventListener('click', function closeSidebar(e) {
        if (!cartSidebar.contains(e.target) && !e.target.closest('.icons span')) {
            cartSidebar.classList.remove('show');
            setTimeout(() => {
                if (cartSidebar.parentNode) {
                    cartSidebar.remove();
                }
            }, 300);
            document.removeEventListener('click', closeSidebar);
        }
    });
}

// Sepet kenar çubuğu için miktar kontrol fonksiyonları
function increaseQuantitySidebar(productName) {
    const item = cart.find(item => item.name === productName);
    if (item) {
        item.quantity += 1;
        updateCartCount();
        saveCartToStorage();
        showCartSidebar(); // Sepeti yeniden yükle
    }
}

function decreaseQuantitySidebar(productName) {
    const item = cart.find(item => item.name === productName);
    if (item && item.quantity > 1) {
        item.quantity -= 1;
        updateCartCount();
        saveCartToStorage();
        showCartSidebar(); // Sepeti yeniden yükle
    } else if (item && item.quantity === 1) {
        removeFromCartSidebar(productName);
    }
}

function removeFromCartSidebar(productName) {
    cart = cart.filter(item => item.name !== productName);
    updateCartCount();
    saveCartToStorage();
    showCartSidebar(); // Sepeti yeniden yükle
}

// Chat işlevselliği
let chatOpen = false;

function toggleChat() {
    const chatContainer = document.getElementById('chatContainer');
    const chatButton = document.querySelector('.chat-button');

    if (chatOpen) {
        chatContainer.style.display = 'none';
        chatButton.style.display = 'flex';
    } else {
        chatContainer.style.display = 'flex';
        chatButton.style.display = 'none';
    }
    chatOpen = !chatOpen;
}

function sendMessage() {
    const input = document.getElementById('messageInput');
    const message = input.value.trim();

    if (message === '') return;

    addMessage(message, 'user');
    input.value = '';

    // Bot yanıtı simülasyonu
    showTypingIndicator();
    setTimeout(() => {
        hideTypingIndicator();
        handleBotResponse(message);
    }, 1000);
}

function sendQuickReply(reply) {
    addMessage(reply, 'user');

    showTypingIndicator();
    setTimeout(() => {
        hideTypingIndicator();
        handleBotResponse(reply);
    }, 1000);
}

function addMessage(text, sender) {
    const chatMessages = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}-message`;
    messageDiv.textContent = text;
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function showTypingIndicator() {
    document.getElementById('typingIndicator').style.display = 'block';
    document.getElementById('chatMessages').scrollTop = document.getElementById('chatMessages').scrollHeight;
}

function hideTypingIndicator() {
    document.getElementById('typingIndicator').style.display = 'none';
}

function handleBotResponse(userMessage) {
    const responses = {
        'Ürün bilgisi': 'Hangi ürün hakkında bilgi almak istiyorsunuz? Ürün kodunu veya adını yazabilirsiniz.',
        'Beden rehberi': 'Beden tablomuz şu şekildedir:\n\nXS: 32-34\nS: 36-38\nM: 40-42\nL: 44-46\nXL: 48-50\n\nÖlçülerinizi paylaşırsanız size uygun bedeni önerebilirim.',
        'Sipariş durumu': 'Sipariş numaranızı yazarsanız, güncel durumu size bildirebilirim.',
        'İade işlemi': 'İade işlemleri için:\n1. Ürün orijinal durumunda olmalı\n2. 30 gün içinde iade edebilirsiniz\n3. İade formunu doldurmanız gerekiyor\n\nSize yardımcı olmam için sipariş numaranızı yazın.',
        'default': 'Anladım. Size nasıl yardımcı olabilirim? Ürün bilgisi, beden rehberi, sipariş durumu veya iade işlemleri hakkında bilgi verebilirim.'
    };

    const lowerMessage = userMessage.toLowerCase();
    let response = responses.default;

    if (lowerMessage.includes('ürün') || lowerMessage.includes('product')) {
        response = responses['Ürün bilgisi'];
    } else if (lowerMessage.includes('beden') || lowerMessage.includes('size')) {
        response = responses['Beden rehberi'];
    } else if (lowerMessage.includes('sipariş') || lowerMessage.includes('order')) {
        response = responses['Sipariş durumu'];
    } else if (lowerMessage.includes('iade') || lowerMessage.includes('return')) {
        response = responses['İade işlemi'];
    } else if (responses[userMessage]) {
        response = responses[userMessage];
    }

    addMessage(response, 'bot');
}

function handleKeyPress(event) {
    if (event.key === 'Enter') {
        sendMessage();
    }
}


// YARDIM & DESTEK ve TOPLAN SATIŞ İŞLEVLERİ - YENİ EKLENEN KODLAR

// Yardım & Destek sayfasını göster
function showHelpSupportPage() {
    // Mevcut içeriği temizle
    clearMainContent();

    const mainContent = createMainContent('help-support-page');

    mainContent.innerHTML = `
        <div class="page-hero">
            <div class="page-hero-content">
                <h1>Yardım & Destek</h1>
                <p>Size nasıl yardımcı olabiliriz?</p>
            </div>
        </div>
        <div class="page-content">
            <div class="help-categories">
                <!-- Sipariş & Teslimat -->
                <div class="help-category">
                    <h3>📦 Sipariş & Teslimat</h3>
                    <div class="help-questions">
                        <div class="help-question">
                            <h4>Siparişim ne zaman kargoya verilir?</h4>
                            <p>Siparişleriniz 24-48 saat içinde kargoya verilir. Hafta sonu verilen siparişler pazartesi günü kargolanır.</p>
                        </div>
                        <div class="help-question">
                            <h4>Kargo takibi nasıl yapılır?</h4>
                            <p>Siparişiniz kargoya verildikten sonra size SMS ile kargo takip numarası gönderilir.</p>
                        </div>
                        <div class="help-question">
                            <h4>Ücretsiz kargo şartı nedir?</h4>
                            <p>150 TL ve üzeri alışverişlerde ücretsiz kargo imkanı sunuyoruz.</p>
                        </div>
                        <div class="help-question">
                            <h4>Teslimat süresi ne kadar?</h4>
                            <p>Standart teslimat 3-7 iş günü içinde yapılmaktadır.</p>
                        </div>
                    </div>
                </div>
                
                <!-- İade & Değişim -->
                <div class="help-category">
                    <h3>🔄 İade & Değişim</h3>
                    <div class="help-questions">
                        <div class="help-question">
                            <h4>İade süresi ne kadar?</h4>
                            <p>14 gün içinde ürünleri iade edebilirsiniz. Ürünlerin orijinal etiketli ve kullanılmamış olması gerekmektedir.</p>
                        </div>
                        <div class="help-question">
                            <h4>İade işlemi nasıl yapılır?</h4>
                            <p>Müşteri hizmetlerimizi arayarak veya online iade formunu doldurarak iade işlemini başlatabilirsiniz.</p>
                        </div>
                        <div class="help-question">
                            <h4>İade ücreti var mı?</h4>
                            <p>Ürün hatası durumunda iade ücreti bizden, müşteri kaynaklı iadelerde kargo ücreti müşteriden alınır.</p>
                        </div>
                    </div>
                </div>
                
                <!-- Ödeme Yöntemleri -->
                <div class="help-category">
                    <h3>💳 Ödeme Yöntemleri</h3>
                    <div class="help-questions">
                        <div class="help-question">
                            <h4>Hangi ödeme yöntemlerini kabul ediyorsunuz?</h4>
                            <p>Kredi kartı, banka kartı, havale/EFT ve kapıda ödeme seçenekleri mevcuttur.</p>
                        </div>
                        <div class="help-question">
                            <h4>Taksit imkanı var mı?</h4>
                            <p>Evet, 2-12 ay arası taksit seçenekleri sunuyoruz.</p>
                        </div>
                        <div class="help-question">
                            <h4>Kapıda ödeme seçeneği var mı?</h4>
                            <p>Evet, kapıda nakit veya kredi kartı ile ödeme yapabilirsiniz.</p>
                        </div>
                    </div>
                </div>
                
                <!-- Ürün & Beden -->
                <div class="help-category">
                    <h3>👗 Ürün & Beden Bilgileri</h3>
                    <div class="help-questions">
                        <div class="help-question">
                            <h4>Beden tablosu nasıl kullanılır?</h4>
                            <p>Her ürün sayfasında detaylı beden tablosu bulunmaktadır. Ölçülerinize göre en uygun bedeni seçebilirsiniz.</p>
                        </div>
                        <div class="help-question">
                            <h4>Ürünlerin kumaş bilgileri nerede?</h4>
                            <p>Ürün açıklamalarında kumaş içeriği ve bakım talimatları detaylı şekilde belirtilmiştir.</p>
                        </div>
                        <div class="help-question">
                            <h4>Stok bilgisi nasıl öğrenilir?</h4>
                            <p>Ürün sayfalarında anlık stok bilgisi görüntülenmektedir.</p>
                        </div>
                    </div>
                </div>
                
                <!-- İletişim -->
                <div class="help-category">
                    <h3>📞 İletişim</h3>
                    <div class="contact-info">
                        <div class="contact-item">
                            <strong>Telefon:</strong>
                            <a href="tel:+905510030971">(551) 0030971</a>
                        </div>
                        <div class="contact-item">
                            <strong>E-posta:</strong>
                            <a href="mailto:destek@modestglow.com">destek@modestglow.com</a>
                        </div>
                        <div class="contact-item">
                            <strong>Çalışma Saatleri:</strong>
                            <span>Pazartesi - Cumartesi: 09:00 - 18:00</span>
                        </div>
                        <div class="contact-item">
                            <strong>WhatsApp Destek:</strong>
                            <a href="https://wa.me/905510030971">+90 (551) 0030971</a>
                        </div>
                        <div class="contact-item">
                            <strong>Adres:</strong>
                            <span>Bingöl, Türkiye</span>
                        </div>
                    </div>
                </div>
                
                <!-- Sık Sorulan Sorular -->
                <div class="help-category">
                    <h3>❓ Sık Sorulan Sorular</h3>
                    <div class="help-questions">
                        <div class="help-question">
                            <h4>Ürünüm hasarlı geldi, ne yapmalıyım?</h4>
                            <p>Hasarlı ürünleri teslimat anında kargo firmasına tutanak tutturmalı ve hemen müşteri hizmetlerimizi aramalısınız.</p>
                        </div>
                        <div class="help-question">
                            <h4>Yanlış beden sipariş ettim, nasıl değiştirebilirim?</h4>
                            <p>Ürün kargoya verilmeden önce müşteri hizmetlerimizi arayarak beden değişikliği yapabilirsiniz.</p>
                        </div>
                        <div class="help-question">
                            <h4>Hediye paketi yapıyor musunuz?</h4>
                            <p>Evet, sipariş notu kısmında "hediye paketi" yazarsanız ürünlerinizi özel hediye paketinde gönderiyoruz.</p>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="back-to-home">
                <button onclick="showHomePage()" class="back-btn">Ana Sayfaya Dön</button>
            </div>
        </div>
    `;
}

// Toptan Satış sayfasını göster
function showWholesalePage() {
    // Mevcut içeriği temizle
    clearMainContent();

    const mainContent = createMainContent('wholesale-page');

    mainContent.innerHTML = `
        <div class="page-hero">
            <div class="page-hero-content">
                <h1>Toptan Satış</h1>
                <p>Mağazanız için özel fiyatlar ve avantajlar</p>
            </div>
        </div>
        <div class="page-content">
            <div class="wholesale-info">
                <!-- Avantajlar -->
                <div class="wholesale-benefits">
                    <h2>Toptan Alışveriş Avantajları</h2>
                    <div class="benefits-grid">
                        <div class="benefit-card">
                            <h3>🏷️ Özel Fiyatlar</h3>
                            <p>Mağazalar için özel toptan fiyatlar ve indirimler</p>
                        </div>
                        <div class="benefit-card">
                            <h3>🚚 Ücretsiz Kargo</h3>
                            <p>1.500 TL ve üzeri tüm siparişlerde ücretsiz kargo</p>
                        </div>
                        <div class="benefit-card">
                            <h3>📦 Hızlı Teslimat</h3>
                            <p>Stoktan hızlı teslimat ile mağazanıza kısa sürede ürün</p>
                        </div>
                        <div class="benefit-card">
                            <h3>🔄 Esnek İade</h3>
                            <p>Satılmayan ürünler için kolay iade imkanı</p>
                        </div>
                        <div class="benefit-card">
                            <h3>🎯 Özel Koleksiyonlar</h3>
                            <p>Sadece toptan müşterilerimize özel koleksiyonlar</p>
                        </div>
                        <div class="benefit-card">
                            <h3>💼 Kişisel Danışman</h3>
                            <p>Size özel atanan toptan satış danışmanı</p>
                        </div>
                    </div>
                </div>
                
                <!-- Şartlar -->
                <div class="wholesale-requirements">
                    <h2>Toptan Satış Şartları</h2>
                    <div class="requirements-list">
                        <div class="requirement-item">
                            <h4>Minimum Sipariş Tutarı</h4>
                            <p>İlk sipariş için minimum 1.500 TL, sonraki siparişlerde 1.000 TL</p>
                        </div>
                        <div class="requirement-item">
                            <h4>Vergi Levhası</h4>
                            <p>Geçerli vergi levhası ve mağaza bilgileri gerekmektedir</p>
                        </div>
                        <div class="requirement-item">
                            <h4>Ödeme Seçenekleri</h4>
                            <p>Havale/EFT veya kredi kartı ile ödeme yapabilirsiniz</p>
                        </div>
                        <div class="requirement-item">
                            <h4>Teslimat Süresi</h4>
                            <p>Sipariş onayından sonra 2-4 iş günü içinde teslimat</p>
                        </div>
                        <div class="requirement-item">
                            <h4>İade Koşulları</h4>
                            <p>30 gün içinde orijinal paketinde ürünleri iade edebilirsiniz</p>
                        </div>
                    </div>
                </div>
                
                <!-- Süreç -->
                <div class="wholesale-process">
                    <h2>Toptan Sipariş Süreci</h2>
                    <div class="process-steps">
                        <div class="process-step">
                            <span class="step-number">1</span>
                            <div class="step-content">
                                <h4>Başvuru Formu</h4>
                                <p>Toptan satış başvuru formunu doldurun</p>
                            </div>
                        </div>
                        <div class="process-step">
                            <span class="step-number">2</span>
                            <div class="step-content">
                                <h4>Onay Süreci</h4>
                                <p>Başvurunuz 24 saat içinde değerlendirilir</p>
                            </div>
                        </div>
                        <div class="process-step">
                            <span class="step-number">3</span>
                            <div class="step-content">
                                <h4>Toptan Giriş</h4>
                                <p>Onay sonrası toptan mağazaya erişim sağlanır</p>
                            </div>
                        </div>
                        <div class="process-step">
                            <span class="step-number">4</span>
                            <div class="step-content">
                                <h4>Sipariş ve Teslimat</h4>
                                <p>Siparişinizi verin, hızlı teslimat ile ürünlerinizi alın</p>
                            </div>
                        </div>
                    </div>
                </div>
                
                <!-- Markalarımız -->
                <div class="wholesale-brands">
                    <h2>İş Ortaklarımız</h2>
                    <div class="brands-grid">
                        <div class="brand-item">Modest Glow</div>
                        <div class="brand-item">Tesettür Elegance</div>
                        <div class="brand-item">Hijab Style</div>
                        <div class="brand-item">Modest Collection</div>
                        <div class="brand-item">Islamic Fashion</div>
                        <div class="brand-item">Modern Tesettür</div>
                    </div>
                </div>
                
                <!-- İletişim -->
                <div class="wholesale-contact">
                    <h2>Toptan Satış İletişim</h2>
                    <div class="wholesale-contact-info">
                        <div class="contact-detail">
                            <strong>Toptan Satış Müdürü:</strong>
                            <span>Ayşe Yılmaz</span>
                        </div>
                        <div class="contact-detail">
                            <strong>Telefon:</strong>
                            <a href="tel:+905510030972">(551) 0030972</a>
                        </div>
                        <div class="contact-detail">
                            <strong>E-posta:</strong>
                            <a href="mailto:toptan@modestglow.com">toptan@modestglow.com</a>
                        </div>
                        <div class="contact-detail">
                            <strong>WhatsApp:</strong>
                            <a href="https://wa.me/905510030972">+90 (551) 0030972</a>
                        </div>
                        <div class="contact-detail">
                            <strong>Çalışma Saatleri:</strong>
                            <span>Pazartesi - Cuma: 08:30 - 17:30</span>
                        </div>
                    </div>
                    
                    <!-- Başvuru Formu -->
                    <div class="wholesale-form">
                        <h3>Toptan Satış Başvuru Formu</h3>
                        <form id="wholesale-application">
                            <div class="form-group">
                                <input type="text" placeholder="Mağaza Adı *" required>
                            </div>
                            <div class="form-group">
                                <input type="text" placeholder="Vergi Numarası *" required>
                            </div>
                            <div class="form-group">
                                <input type="text" placeholder="Yetkili Kişi Adı Soyadı *" required>
                            </div>
                            <div class="form-group">
                                <input type="tel" placeholder="Telefon Numarası *" required>
                            </div>
                            <div class="form-group">
                                <input type="email" placeholder="E-posta Adresi *" required>
                            </div>
                            <div class="form-group">
                                <input type="text" placeholder="Mağaza Adresi" required>
                            </div>
                            <div class="form-group">
                                <select required>
                                    <option value="">Mağaza Türü Seçiniz *</option>
                                    <option value="boutique">Butik</option>
                                    <option value="store">Mağaza</option>
                                    <option value="online">Online Mağaza</option>
                                    <option value="wholesaler">Toptancı</option>
                                    <option value="other">Diğer</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <textarea placeholder="Ek bilgiler veya sorularınız" rows="4"></textarea>
                            </div>
                            <div class="form-group checkbox-group">
                                <input type="checkbox" id="kvkk" required>
                                <label for="kvkk">KVKK metnini okudum ve kabul ediyorum *</label>
                            </div>
                            <button type="submit">Başvuruyu Gönder</button>
                        </form>
                    </div>
                </div>
            </div>
            
            <div class="back-to-home">
                <button onclick="showHomePage()" class="back-btn">Ana Sayfaya Dön</button>
            </div>
        </div>
    `;

    // Form gönderme işlemi
    setupWholesaleForm();
}

// Toptan satış formunu kur
function setupWholesaleForm() {
    const form = document.getElementById('wholesale-application');
    if (form) {
        form.addEventListener('submit', function (e) {
            e.preventDefault();

            // Form verilerini topla
            const formData = {
                storeName: this.querySelector('input[placeholder="Mağaza Adı *"]').value,
                taxNumber: this.querySelector('input[placeholder="Vergi Numarası *"]').value,
                contactPerson: this.querySelector('input[placeholder="Yetkili Kişi Adı Soyadı *"]').value,
                phone: this.querySelector('input[placeholder="Telefon Numarası *"]').value,
                email: this.querySelector('input[placeholder="E-posta Adresi *"]').value,
                address: this.querySelector('input[placeholder="Mağaza Adresi"]').value,
                storeType: this.querySelector('select').value,
                message: this.querySelector('textarea').value
            };

            // Burada form verilerini sunucuya gönderebilirsiniz
            console.log('Toptan satış başvurusu:', formData);

            // Başarı mesajı göster
            showNotification('Toptan satış başvurunuz başarıyla alındı! En kısa sürede sizinle iletişime geçeceğiz.');

            // Formu temizle
            this.reset();
        });
    }
}

// Yardım butonlarına event listener ekle
function setupHelpButtons() {
    document.addEventListener('click', function (e) {
        if (e.target.textContent.includes('Yardım & Destek')) {
            showHelpSupportPage();
        }

        if (e.target.textContent.includes('Toptan Satış')) {
            showWholesalePage();
        }
    });
}

// Ana içeriği temizle
function clearMainContent() {
    const mainContent = document.querySelector('main');
    if (mainContent) {
        mainContent.remove();
    }

    // Ana sayfa içeriğini gizle
    document.querySelector('.full-hero').style.display = 'none';
    document.querySelector('.products').style.display = 'none';
    document.querySelector('.about').style.display = 'none';
    document.querySelector('.contact').style.display = 'none';
    document.querySelector('footer').style.display = 'none';
}

// Ana içerik oluştur
function createMainContent(className) {
    const mainContent = document.createElement('main');
    mainContent.className = className;
    document.querySelector('.full-hero').insertAdjacentElement('afterend', mainContent);
    return mainContent;
}

// Event listener kurulumunu güncelle
function setupEventListeners() {
    // Ürün butonları
    setupProductButtons();

    // Arama işlevselliği
    setupSearchFunctionality();

    // Giriş butonu
    setupLoginButton();

    // Dropdown menüler
    setupDropdownMenus();

    // Navigasyon butonları
    setupNavigationButtons();

    // Favori butonları
    setupFavoriteButtons();

    // YENİ: Yardım butonları
    setupHelpButtons();
}

// Yardım kategorileri için CSS stilleri (style.css'ye ekleyin)
const helpStyles = `
/* Yardım & Destek Sayfası Stilleri */
.help-support-page .page-hero {
    background: linear-gradient(135deg, #e6f7ff, #b3d9ff);
}

.help-categories {
    max-width: 1000px;
    margin: 0 auto;
}

.help-category {
    background: white;
    border-radius: 15px;
    padding: 2rem;
    margin-bottom: 2rem;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
    border-left: 5px solid #d4af37;
}

.help-category h3 {
    color: #d4af37;
    margin-bottom: 1.5rem;
    font-size: 1.4rem;
    border-bottom: 2px solid #f0f0f0;
    padding-bottom: 0.5rem;
}

.help-questions {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.help-question {
    padding: 1.2rem;
    background: #f9f9f9;
    border-radius: 10px;
    border-left: 4px solid #d4af37;
    transition: all 0.3s ease;
}

.help-question:hover {
    background: #f0f8ff;
    transform: translateX(5px);
}

.help-question h4 {
    color: #333;
    margin-bottom: 0.5rem;
    font-size: 1.1rem;
    font-weight: 600;
}

.help-question p {
    color: #666;
    line-height: 1.6;
    margin: 0;
    font-size: 0.95rem;
}

.contact-info {
    display: grid;
    gap: 1rem;
}

.contact-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem 1.5rem;
    background: #f8f9fa;
    border-radius: 8px;
    transition: all 0.3s ease;
}

.contact-item:hover {
    background: #e9ecef;
    transform: translateY(-2px);
}

.contact-item strong {
    color: #333;
    font-weight: 600;
}

.contact-item a {
    color: #d4af37;
    text-decoration: none;
    font-weight: 500;
}

.contact-item a:hover {
    text-decoration: underline;
}

/* Toptan Satış Sayfası Stilleri */
.wholesale-page .page-hero {
    background: linear-gradient(135deg, #fff3cd, #ffeaa7);
}

.wholesale-info {
    max-width: 1200px;
    margin: 0 auto;
}

.wholesale-benefits {
    margin-bottom: 3rem;
}

.wholesale-benefits h2 {
    text-align: center;
    color: #d4af37;
    margin-bottom: 2rem;
    font-size: 2.2rem;
    font-weight: 300;
}

.benefits-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 1.5rem;
    margin-bottom: 2rem;
}

.benefit-card {
    background: white;
    padding: 2rem;
    border-radius: 12px;
    text-align: center;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
    transition: all 0.3s ease;
    border-top: 4px solid #d4af37;
}

.benefit-card:hover {
    transform: translateY(-5px);
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
}

.benefit-card h3 {
    color: #d4af37;
    margin-bottom: 1rem;
    font-size: 1.3rem;
}

.benefit-card p {
    color: #666;
    line-height: 1.5;
    margin: 0;
}

.wholesale-requirements {
    margin-bottom: 3rem;
}

.wholesale-requirements h2 {
    color: #d4af37;
    margin-bottom: 2rem;
    text-align: center;
    font-size: 2.2rem;
    font-weight: 300;
}

.requirements-list {
    display: grid;
    gap: 1.5rem;
}

.requirement-item {
    background: white;
    padding: 1.5rem 2rem;
    border-radius: 10px;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
    border-left: 4px solid #d4af37;
}

.requirement-item h4 {
    color: #333;
    margin-bottom: 0.5rem;
    font-size: 1.1rem;
}

.requirement-item p {
    color: #666;
    margin: 0;
    line-height: 1.5;
}

.wholesale-process {
    margin-bottom: 3rem;
}

.wholesale-process h2 {
    color: #d4af37;
    margin-bottom: 2rem;
    text-align: center;
    font-size: 2.2rem;
    font-weight: 300;
}

.process-steps {
    display: grid;
    gap: 1.5rem;
}

.process-step {
    display: flex;
    align-items: center;
    background: white;
    padding: 2rem;
    border-radius: 12px;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
    transition: all 0.3s ease;
}

.process-step:hover {
    transform: translateX(10px);
}

.step-number {
    background: #d4af37;
    color: white;
    width: 50px;
    height: 50px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: bold;
    font-size: 1.4rem;
    margin-right: 2rem;
    flex-shrink: 0;
}

.step-content h4 {
    color: #333;
    margin-bottom: 0.5rem;
    font-size: 1.2rem;
}

.step-content p {
    color: #666;
    margin: 0;
    line-height: 1.5;
}

.wholesale-brands {
    margin-bottom: 3rem;
}

.wholesale-brands h2 {
    color: #d4af37;
    margin-bottom: 2rem;
    text-align: center;
    font-size: 2.2rem;
    font-weight: 300;
}

.brands-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 1rem;
}

.brand-item {
    background: white;
    padding: 1.5rem;
    border-radius: 8px;
    text-align: center;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
    font-weight: 600;
    color: #333;
    transition: all 0.3s ease;
}

.brand-item:hover {
    background: #d4af37;
    color: white;
    transform: translateY(-2px);
}

.wholesale-contact {
    background: white;
    padding: 3rem;
    border-radius: 15px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
}

.wholesale-contact h2 {
    color: #d4af37;
    margin-bottom: 1.5rem;
    text-align: center;
    font-size: 2rem;
}

.wholesale-contact-info {
    display: grid;
    gap: 1rem;
    margin-bottom: 2rem;
}

.contact-detail {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem 1.5rem;
    background: #f8f9fa;
    border-radius: 8px;
    transition: all 0.3s ease;
}

.contact-detail:hover {
    background: #e9ecef;
}

.contact-detail strong {
    color: #333;
    font-weight: 600;
}

.contact-detail a {
    color: #d4af37;
    text-decoration: none;
    font-weight: 500;
}

.contact-detail a:hover {
    text-decoration: underline;
}

.wholesale-form {
    border-top: 2px solid #f0f0f0;
    padding-top: 2rem;
}

.wholesale-form h3 {
    color: #333;
    margin-bottom: 1.5rem;
    text-align: center;
    font-size: 1.5rem;
}

.form-group {
    margin-bottom: 1.5rem;
}

.form-group input,
.form-group select,
.form-group textarea {
    width: 100%;
    padding: 12px 15px;
    border: 2px solid #e9ecef;
    border-radius: 8px;
    font-size: 1rem;
    transition: all 0.3s ease;
    background: white;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
    outline: none;
    border-color: #d4af37;
    box-shadow: 0 0 0 3px rgba(212, 175, 55, 0.1);
}

.checkbox-group {
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.checkbox-group input {
    width: auto;
}

.checkbox-group label {
    color: #666;
    font-size: 0.9rem;
}

.wholesale-form button {
    background: linear-gradient(135deg, #d4af37, #b8860b);
    color: white;
    border: none;
    padding: 15px 30px;
    border-radius: 8px;
    font-size: 1.1rem;
    font-weight: bold;
    cursor: pointer;
    width: 100%;
    transition: all 0.3s ease;
}

.wholesale-form button:hover {
    background: linear-gradient(135deg, #b8860b, #996515);
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(212, 175, 55, 0.3);
}

/* Responsive Tasarım */
@media (max-width: 768px) {
    .help-category {
        padding: 1.5rem;
    }
    
    .contact-item {
        flex-direction: column;
        align-items: flex-start;
        gap: 0.5rem;
    }
    
    .process-step {
        flex-direction: column;
        text-align: center;
        padding: 1.5rem;
    }
    
    .step-number {
        margin-right: 0;
        margin-bottom: 1rem;
    }
    
    .benefits-grid {
        grid-template-columns: 1fr;
    }
    
    .brands-grid {
        grid-template-columns: repeat(2, 1fr);
    }
    
    .wholesale-contact {
        padding: 2rem 1.5rem;
    }
    
    .contact-detail {
        flex-direction: column;
        align-items: flex-start;
        gap: 0.5rem;
    }
}
`;

// CSS stillerini sayfaya ekle
function addHelpStyles() {
    if (!document.querySelector('#help-styles')) {
        const styleElement = document.createElement('style');
        styleElement.id = 'help-styles';
        styleElement.textContent = helpStyles;
        document.head.appendChild(styleElement);
    }
}

// Sayfa yüklendiğinde yardım stillerini ekle
document.addEventListener('DOMContentLoaded', function () {
    addHelpStyles();
});