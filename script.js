// ALWAHA 2.0 - النسخة المحسنة مع إصلاح الأخطاء
const ADMIN_PASSWORD = "admin123";
const WHATSAPP_NUMBER = "201102605344";

// تكوين Firebase
const firebaseConfig = {
    apiKey: "AIzaSyDfvJO25tvcC3S1nJICq40Xzsdbd4jaSCQ",
    authDomain: "elwa7a-foods.firebaseapp.com",
    projectId: "elwa7a-foods",
    storageBucket: "elwa7a-foods.firebasestorage.app",
    messagingSenderId: "639291676820",
    appId: "1:639291676820:web:cbbcb6f9820aca7cf2bc81",
    measurementId: "G-7KJZX97NTS"
};

// تهيئة Firebase
let db, storage;
try {
    firebase.initializeApp(firebaseConfig);
    db = firebase.firestore();
    storage = firebase.storage();
    console.log('✅ Firebase initialized successfully');
} catch (error) {
    console.error('❌ Firebase initialization error:', error);
}

let currentTheme = 'light';
let products = [];
let cart = [];
let categories = [];
let favorites = [];
let orders = [];
let isAdminLoggedIn = false;
let currentCategory = 'all';
let currentSearch = '';

// نظام التخزين مع Firebase
const StorageManager = {
    // حفظ المنتجات
    async saveProducts(productsArray) {
        try {
            await db.collection('storeData').doc('products').set({
                data: productsArray,
                lastUpdated: firebase.firestore.FieldValue.serverTimestamp(),
                count: productsArray.length
            });
            console.log('✅ تم حفظ المنتجات في Firebase');
            return true;
        } catch (error) {
            console.error('❌ خطأ في حفظ المنتجات:', error);
            this.showNotification('خطأ في حفظ المنتجات', 'error');
            localStorage.setItem('alwaha_products_backup', JSON.stringify(productsArray));
            return false;
        }
    },

    // جلب المنتجات
    async loadProducts() {
        try {
            const doc = await db.collection('storeData').doc('products').get();
            if (doc.exists) {
                const data = doc.data();
                console.log('✅ تم تحميل المنتجات من Firebase', data.data.length);
                return data.data || [];
            } else {
                console.log('⚠️ لا توجد منتجات في Firebase، جاري التحقق من النسخ الاحتياطية');
                const backup = localStorage.getItem('alwaha_products_backup');
                if (backup) {
                    const backupProducts = JSON.parse(backup);
                    await this.saveProducts(backupProducts);
                    return backupProducts;
                }
                return [];
            }
        } catch (error) {
            console.error('❌ خطأ في جلب المنتجات:', error);
            const backup = localStorage.getItem('alwaha_products_backup');
            return backup ? JSON.parse(backup) : [];
        }
    },

    // حفظ الأقسام
    async saveCategories(categoriesArray) {
        try {
            await db.collection('storeData').doc('categories').set({
                data: categoriesArray,
                lastUpdated: firebase.firestore.FieldValue.serverTimestamp(),
                count: categoriesArray.length
            });
            console.log('✅ تم حفظ الأقسام في Firebase');
            return true;
        } catch (error) {
            console.error('❌ خطأ في حفظ الأقسام:', error);
            localStorage.setItem('alwaha_categories_backup', JSON.stringify(categoriesArray));
            return false;
        }
    },

    // جلب الأقسام
    async loadCategories() {
        try {
            const doc = await db.collection('storeData').doc('categories').get();
            if (doc.exists) {
                const data = doc.data();
                console.log('✅ تم تحميل الأقسام من Firebase', data.data.length);
                return data.data || [];
            } else {
                const backup = localStorage.getItem('alwaha_categories_backup');
                if (backup) {
                    const backupCategories = JSON.parse(backup);
                    await this.saveCategories(backupCategories);
                    return backupCategories;
                }
                return [];
            }
        } catch (error) {
            console.error('❌ خطأ في جلب الأقسام:', error);
            const backup = localStorage.getItem('alwaha_categories_backup');
            return backup ? JSON.parse(backup) : [];
        }
    },

    // حفظ السلة
    saveCart(cartArray) {
        try {
            localStorage.setItem('alwaha_cart', JSON.stringify(cartArray));
            return true;
        } catch (error) {
            console.error('❌ خطأ في حفظ السلة:', error);
            return false;
        }
    },

    // جلب السلة
    loadCart() {
        try {
            const cart = localStorage.getItem('alwaha_cart');
            return cart ? JSON.parse(cart) : [];
        } catch (error) {
            console.error('❌ خطأ في جلب السلة:', error);
            return [];
        }
    },

    // حفظ المفضلة
    saveFavorites(favoritesArray) {
        try {
            localStorage.setItem('alwaha_favorites', JSON.stringify(favoritesArray));
            return true;
        } catch (error) {
            console.error('❌ خطأ في حفظ المفضلة:', error);
            return false;
        }
    },

    // جلب المفضلة
    loadFavorites() {
        try {
            const favorites = localStorage.getItem('alwaha_favorites');
            return favorites ? JSON.parse(favorites) : [];
        } catch (error) {
            console.error('❌ خطأ في جلب المفضلة:', error);
            return [];
        }
    },

    // حفظ الطلبات
    async saveOrders(ordersArray) {
        try {
            await db.collection('storeData').doc('orders').set({
                data: ordersArray,
                lastUpdated: firebase.firestore.FieldValue.serverTimestamp(),
                count: ordersArray.length
            });
            console.log('✅ تم حفظ الطلبات في Firebase');
            return true;
        } catch (error) {
            console.error('❌ خطأ في حفظ الطلبات:', error);
            localStorage.setItem('alwaha_orders_backup', JSON.stringify(ordersArray));
            return false;
        }
    },

    // جلب الطلبات
    async loadOrders() {
        try {
            const doc = await db.collection('storeData').doc('orders').get();
            if (doc.exists) {
                const data = doc.data();
                console.log('✅ تم تحميل الطلبات من Firebase', data.data.length);
                return data.data || [];
            } else {
                const backup = localStorage.getItem('alwaha_orders_backup');
                return backup ? JSON.parse(backup) : [];
            }
        } catch (error) {
            console.error('❌ خطأ في جلب الطلبات:', error);
            const backup = localStorage.getItem('alwaha_orders_backup');
            return backup ? JSON.parse(backup) : [];
        }
    },

    // حفظ جلسة المسؤول
    saveAdminSession() {
        try {
            localStorage.setItem('alwaha_adminSession', 'true');
            return true;
        } catch (error) {
            console.error('❌ خطأ في حفظ الجلسة:', error);
            return false;
        }
    },

    // جلب جلسة المسؤول
    loadAdminSession() {
        try {
            return localStorage.getItem('alwaha_adminSession') === 'true';
        } catch (error) {
            console.error('❌ خطأ في جلب الجلسة:', error);
            return false;
        }
    },

    // حذف جلسة المسؤول
    removeAdminSession() {
        try {
            localStorage.removeItem('alwaha_adminSession');
            return true;
        } catch (error) {
            console.error('❌ خطأ في حذف الجلسة:', error);
            return false;
        }
    },

    // حفظ السمة
    saveTheme(theme) {
        try {
            localStorage.setItem('alwaha_theme', theme);
            return true;
        } catch (error) {
            console.error('❌ خطأ في حفظ السمة:', error);
            return false;
        }
    },

    // جلب السمة
    loadTheme() {
        try {
            return localStorage.getItem('alwaha_theme') || 'light';
        } catch (error) {
            console.error('❌ خطأ في جلب السمة:', error);
            return 'light';
        }
    },

    // حفظ اللوجو
    async saveLogo(logoUrl) {
        try {
            await db.collection('storeData').doc('storeSettings').set({
                logo: logoUrl,
                lastUpdated: firebase.firestore.FieldValue.serverTimestamp()
            }, { merge: true });
            console.log('✅ تم حفظ اللوجو في Firebase');
            return true;
        } catch (error) {
            console.error('❌ خطأ في حفظ اللوجو:', error);
            localStorage.setItem('alwaha_logo', logoUrl);
            return false;
        }
    },

    // جلب اللوجو
    async loadLogo() {
        try {
            const doc = await db.collection('storeData').doc('storeSettings').get();
            if (doc.exists && doc.data().logo) {
                return doc.data().logo;
            } else {
                const backup = localStorage.getItem('alwaha_logo');
                return backup || '';
            }
        } catch (error) {
            console.error('❌ خطأ في جلب اللوجو:', error);
            return localStorage.getItem('alwaha_logo') || '';
        }
    },

    showNotification(message, type) {
        showNotification(message, type);
    }
};

// نظام إدارة اللوجو
const LogoManager = {
    // اللوجو الافتراضي
    defaultLogo: "https://i.postimg.cc/sxWx4xPm/ff99e48a-6d68-4938-a4b9-5039cb1c5331.png",
    
    // رفع لوجو جديد
    async uploadNewLogo() {
        const logoFile = document.getElementById('logoUpload').files[0];
        if (!logoFile) {
            showNotification('الرجاء اختيار صورة للوجو أولاً', 'error');
            return;
        }

        // التحقق من نوع الملف
        if (!logoFile.type.startsWith('image/')) {
            showNotification('الرجاء اختيار ملف صورة فقط (JPG, PNG, GIF)', 'error');
            return;
        }

        // التحقق من حجم الملف
        if (logoFile.size > 2 * 1024 * 1024) {
            showNotification('حجم الصورة يجب أن يكون أقل من 2MB', 'error');
            return;
        }

        try {
            showLoading();
            
            let logoUrl;
            
            // إذا كان المستخدم مسؤول، احفظ في Firebase
            if (isAdminLoggedIn) {
                // رفع الصورة إلى Firebase Storage
                const storageRef = firebase.storage().ref();
                const logoRef = storageRef.child('store/logo/' + Date.now() + '_' + logoFile.name);
                
                const snapshot = await logoRef.put(logoFile);
                logoUrl = await snapshot.ref.getDownloadURL();
            } else {
                // للمستخدم العادي، استخدم Base64
                logoUrl = await this.fileToBase64(logoFile);
            }
            
            // حفظ رابط اللوجو
            await StorageManager.saveLogo(logoUrl);
            this.updateLogoDisplay(logoUrl);
            
            showNotification('✅ تم تغيير لوجو المتجر بنجاح!', 'success');
            document.getElementById('logoUpload').value = ''; // مسح حقل الرفع
            
        } catch (error) {
            console.error('❌ خطأ في رفع اللوجو:', error);
            showNotification('حدث خطأ في تغيير اللوجو', 'error');
        } finally {
            hideLoading();
        }
    },

    // تحويل الملف إلى Base64
    fileToBase64(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    },

    // الرجوع لللوجو الافتراضي
    async resetToDefaultLogo() {
        if (confirm('هل تريد الرجوع إلى اللوجو الافتراضي؟')) {
            try {
                showLoading();
                
                await StorageManager.saveLogo(this.defaultLogo);
                this.updateLogoDisplay(this.defaultLogo);
                showNotification('✅ تم الرجوع إلى اللوجو الافتراضي بنجاح!', 'success');
                
            } catch (error) {
                console.error('❌ خطأ في إعادة تعيين اللوجو:', error);
                showNotification('حدث خطأ في إعادة تعيين اللوجو', 'error');
            } finally {
                hideLoading();
            }
        }
    },

    // تحديث عرض اللوجو في الواجهة
    updateLogoDisplay(logoUrl) {
        const logoElements = document.querySelectorAll('#storeLogo, #currentLogoPreview, .logo');
        logoElements.forEach(logo => {
            if (logo) {
                logo.src = logoUrl;
                logo.style.display = 'block';
                logo.onerror = () => {
                    // إذا فشل تحميل الصورة، استخدم اللوجو الافتراضي
                    logo.src = this.defaultLogo;
                };
            }
        });
        
        // تحديث معاينة اللوجو في الإعدادات
        const logoPreview = document.getElementById('currentLogoPreview');
        if (logoPreview) {
            logoPreview.src = logoUrl;
        }
    },

    // تحميل اللوجو المحفوظ
    async loadSavedLogo() {
        try {
            let logoUrl = await StorageManager.loadLogo();
            
            // إذا لم يكن هناك لوجو محفوظ، استخدم الافتراضي
            if (!logoUrl) {
                logoUrl = this.defaultLogo;
                await StorageManager.saveLogo(logoUrl);
            }
            
            this.updateLogoDisplay(logoUrl);
        } catch (error) {
            console.error('❌ خطأ في تحميل اللوجو:', error);
            this.updateLogoDisplay(this.defaultLogo);
        }
    },

    // معاينة اللوجو قبل الرفع
    previewLogoBeforeUpload() {
        const logoFile = document.getElementById('logoUpload').files[0];
        if (!logoFile) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            const logoPreview = document.getElementById('currentLogoPreview');
            if (logoPreview) {
                logoPreview.src = e.target.result;
            }
        };
        reader.readAsDataURL(logoFile);
    }
};

// نظام المفضلة
const FavoritesManager = {
    // إضافة/إزالة من المفضلة
    toggleFavorite(productId) {
        const product = products.find(p => p.id === productId);
        if (!product) return;

        const existingIndex = favorites.findIndex(fav => fav.id === productId);
        
        if (existingIndex > -1) {
            // إزالة من المفضلة
            favorites.splice(existingIndex, 1);
            this.saveFavorites();
            this.updateFavoritesCount();
            showNotification('تمت الإزالة من المفضلة 💔', 'info');
        } else {
            // إضافة إلى المفضلة
            favorites.push({
                id: product.id,
                name: product.name,
                price: product.price,
                image: product.image,
                category: product.category
            });
            this.saveFavorites();
            this.updateFavoritesCount();
            showNotification('تمت الإضافة إلى المفضلة ❤️', 'success');
        }
        
        // تحديث عرض المنتجات لإظهار حالة زر المفضلة
        displayProducts();
    },

    // التحقق إذا كان المنتج في المفضلة
    isFavorite(productId) {
        return favorites.some(fav => fav.id === productId);
    },

    // حفظ المفضلة
    saveFavorites() {
        return StorageManager.saveFavorites(favorites);
    },

    // تحديث عداد المفضلة
    updateFavoritesCount() {
        const favoritesCount = document.querySelector('.favorites-count');
        if (favoritesCount) {
            favoritesCount.textContent = favorites.length;
        }
    },

    // عرض المفضلة
    displayFavorites() {
        const favoritesItems = document.getElementById('favoritesItems');
        if (!favoritesItems) return;

        if (favorites.length === 0) {
            favoritesItems.innerHTML = `
                <div class="empty-state" style="padding: 40px 20px;">
                    <i class="fas fa-heart"></i>
                    <h3>قائمة المفضلة فارغة</h3>
                    <p>أضف بعض المنتجات إلى المفضلة</p>
                </div>
            `;
            return;
        }

        favoritesItems.innerHTML = favorites.map(item => {
            const product = products.find(p => p.id === item.id);
            const stockCheck = checkStock(item.id);
            
            return `
            <div class="favorite-item">
                <div class="favorite-item-content">
                    <img src="${item.image || product?.image || 'https://via.placeholder.com/80/2c5aa0/ffffff?text=📦'}" 
                         alt="${item.name}" class="favorite-item-image">
                    <div class="favorite-item-info">
                        <div class="favorite-item-name">
                            <i class="fas fa-cube"></i>
                            ${item.name}
                            ${!stockCheck.available ? '<span style="color: #e53e3e; font-size: 0.8rem;">(غير متوفر)</span>' : ''}
                        </div>
                        <div class="favorite-item-price">
                            <i class="fas fa-tag"></i>
                            ${item.price.toFixed(2)} ج.م
                        </div>
                        <div class="favorite-item-category">
                            <i class="fas fa-tag"></i>
                            ${getCategoryName(item.category)}
                        </div>
                    </div>
                </div>
                <div class="favorite-item-actions">
                    <button class="btn btn-primary btn-icon" onclick="addToCart(${item.id})" ${!stockCheck.available ? 'disabled' : ''}>
                        <i class="fas fa-cart-plus"></i>
                        إضافة للسلة
                    </button>
                    <button class="remove-favorite" onclick="FavoritesManager.toggleFavorite(${item.id})">
                        <i class="fas fa-trash"></i>
                        حذف
                    </button>
                </div>
            </div>
        `}).join('');
    },

    // تفريغ المفضلة
    clearFavorites() {
        if (favorites.length === 0) {
            showNotification('المفضلة فارغة بالفعل!', 'info');
            return;
        }

        if (confirm('هل أنت متأكد من تفريغ قائمة المفضلة؟')) {
            favorites = [];
            this.saveFavorites();
            this.updateFavoritesCount();
            this.displayFavorites();
            displayProducts(); // تحديث عرض المنتجات
            showNotification('تم تفريغ المفضلة بنجاح!', 'success');
        }
    }
};

// نظام الطلبات والإحصائيات
const AnalyticsManager = {
    // إضافة طلب جديد
    async addOrder(orderData) {
        const newOrder = {
            id: Date.now(),
            ...orderData,
            date: new Date().toISOString(),
            status: 'معلق'
        };
        
        orders.push(newOrder);
        await StorageManager.saveOrders(orders);
        
        // تحديث الإحصائيات
        this.updateAnalytics();
        
        return newOrder;
    },

    // تحديث لوحة الإحصائيات
    updateAnalytics() {
        this.updateStatsCards();
        this.updateBestSellers();
        this.updateLowStockAlerts();
    },

    // تحديث بطاقات الإحصائيات
    updateStatsCards() {
        // إجمالي المنتجات
        const totalProducts = document.getElementById('totalProducts');
        if (totalProducts) totalProducts.textContent = products.length;

        // المنتجات منخفضة المخزون
        const lowStockProducts = document.getElementById('lowStockProducts');
        if (lowStockProducts) {
            const lowStockCount = products.filter(p => p.stock <= (p.lowStockAlert || 5)).length;
            lowStockProducts.textContent = lowStockCount;
        }

        // إجمالي الطلبات
        const totalOrders = document.getElementById('totalOrders');
        if (totalOrders) totalOrders.textContent = orders.length;

        // إجمالي المبيعات
        const totalRevenue = document.getElementById('totalRevenue');
        if (totalRevenue) {
            const revenue = orders.reduce((total, order) => total + order.total, 0);
            totalRevenue.textContent = revenue.toFixed(2);
        }
    },

    // تحديث المنتجات الأكثر مبيعاً
    updateBestSellers() {
        const bestSellersList = document.getElementById('bestSellersList');
        if (!bestSellersList) return;

        // حساب المبيعات لكل منتج
        const productSales = {};
        orders.forEach(order => {
            order.items.forEach(item => {
                if (!productSales[item.id]) {
                    productSales[item.id] = {
                        product: products.find(p => p.id === item.id),
                        quantity: 0,
                        revenue: 0
                    };
                }
                productSales[item.id].quantity += item.quantity;
                productSales[item.id].revenue += item.price * item.quantity;
            });
        });

        // تحويل إلى مصفوفة وترتيب تنازلياً
        const bestSellers = Object.values(productSales)
            .filter(item => item.product)
            .sort((a, b) => b.quantity - a.quantity)
            .slice(0, 5); // أفضل 5 منتجات

        if (bestSellers.length === 0) {
            bestSellersList.innerHTML = '<p style="text-align: center; padding: 20px; opacity: 0.7;">لا توجد مبيعات حتى الآن</p>';
            return;
        }

        bestSellersList.innerHTML = bestSellers.map((item, index) => `
            <div class="best-seller-item">
                <div class="best-seller-rank">${index + 1}</div>
                <img src="${item.product.image || 'https://via.placeholder.com/50/2c5aa0/ffffff?text=📦'}" 
                     alt="${item.product.name}" class="admin-item-image">
                <div class="best-seller-info">
                    <div class="best-seller-name">${item.product.name}</div>
                    <div class="best-seller-meta">
                        <span><i class="fas fa-shopping-cart"></i> ${item.quantity} قطعة</span>
                        <span><i class="fas fa-chart-line"></i> ${item.revenue.toFixed(2)} ج.م</span>
                    </div>
                </div>
            </div>
        `).join('');
    },

    // تحديث تنبيهات المخزون المنخفض
    updateLowStockAlerts() {
        const lowStockAlerts = document.getElementById('lowStockAlerts');
        if (!lowStockAlerts) return;

        const lowStockProducts = products
            .filter(p => p.stock <= (p.lowStockAlert || 5))
            .slice(0, 10); // أقصى 10 تنبيهات

        if (lowStockProducts.length === 0) {
            lowStockAlerts.innerHTML = '<p style="text-align: center; padding: 20px; opacity: 0.7;">لا توجد تنبيهات للمخزون المنخفض</p>';
            return;
        }

        lowStockAlerts.innerHTML = lowStockProducts.map(product => `
            <div class="low-stock-item">
                <div class="low-stock-alert-icon">
                    <i class="fas fa-exclamation-triangle"></i>
                </div>
                <img src="${product.image || 'https://via.placeholder.com/50/e53e3e/ffffff?text=⚠️'}" 
                     alt="${product.name}" class="admin-item-image">
                <div class="low-stock-info">
                    <div class="low-stock-name">${product.name}</div>
                    <div class="low-stock-meta">
                        <span><i class="fas fa-box"></i> ${product.stock} قطعة متبقية</span>
                        <span><i class="fas fa-bell"></i> الحد الأدنى: ${product.lowStockAlert || 5}</span>
                    </div>
                </div>
            </div>
        `).join('');
    }
};

// تهيئة التطبيق
document.addEventListener('DOMContentLoaded', function() {
    initApp();
});

async function initApp() {
    showLoading();
    try {
        await loadAllData();
        loadTheme();
        await LogoManager.loadSavedLogo();
        checkAdminSession();
        setupEventListeners();
        initSearch();
        hideLoading();
        showNotification('🚀 متجر الواحة 2.0 جاهز للعمل!', 'success');
    } catch (error) {
        console.error('❌ خطأ في تهيئة التطبيق:', error);
        hideLoading();
        showNotification('حدث خطأ في تحميل التطبيق', 'error');
    }
}

// إظهار/إخفاء شاشة التحميل
function showLoading() {
    const loadingSpinner = document.getElementById('loadingSpinner');
    if (loadingSpinner) loadingSpinner.classList.remove('hidden');
}

function hideLoading() {
    const loadingSpinner = document.getElementById('loadingSpinner');
    if (loadingSpinner) loadingSpinner.classList.add('hidden');
}

// تحميل جميع البيانات
async function loadAllData() {
    try {
        const [loadedProducts, loadedCategories, loadedOrders] = await Promise.all([
            StorageManager.loadProducts(),
            StorageManager.loadCategories(),
            StorageManager.loadOrders()
        ]);

        products = loadedProducts.length > 0 ? loadedProducts : getDefaultProducts();
        categories = loadedCategories.length > 0 ? loadedCategories : getDefaultCategories();
        orders = loadedOrders;
        cart = StorageManager.loadCart();
        favorites = StorageManager.loadFavorites();

        if (loadedProducts.length === 0) {
            await StorageManager.saveProducts(products);
        }
        if (loadedCategories.length === 0) {
            await StorageManager.saveCategories(categories);
        }

        console.log('✅ تم تحميل جميع البيانات');
    } catch (error) {
        console.error('❌ خطأ في تحميل البيانات:', error);
        products = getDefaultProducts();
        categories = getDefaultCategories();
        cart = [];
        favorites = [];
        orders = [];
    }
}

// البيانات الافتراضية
function getDefaultProducts() {
    return [
        {
            id: 1,
            name: "أرز بسمتي ممتاز",
            price: 25.99,
            description: "أرز بسمتي عالي الجودة من أفضل المحاصيل، مناسب لجميع الأطباق",
            category: "ارز",
            image: null,
            stock: 50,
            lowStockAlert: 10
        },
        {
            id: 2,
            name: "شوفان طبيعي",
            price: 15.50,
            description: "شوفان طبيعي صحي للرجيم والطعام الصحي، غني بالألياف",
            category: "شوفان",
            image: null,
            stock: 30,
            lowStockAlert: 5
        },
        {
            id: 3,
            name: "شوكولاتة داكنة",
            price: 35.75,
            description: "شوكولاتة داكنة بنسبة 70% كاكاو، مثالية لعشاق الشوكولاتة",
            category: "شيكولاته",
            image: null,
            stock: 20,
            lowStockAlert: 3
        }
    ];
}

function getDefaultCategories() {
    return [
        { 
            id: 'ارز', 
            name: 'الأرز', 
            image: 'https://via.placeholder.com/64/2c5aa0/ffffff?text=🌾' 
        },
        { 
            id: 'شوفان', 
            name: 'الشوفان', 
            image: 'https://via.placeholder.com/64/27ae60/ffffff?text=🥣' 
        },
        { 
            id: 'شيكولاته', 
            name: 'الشيكولاته', 
            image: 'https://via.placeholder.com/64/8e44ad/ffffff?text=🍫' 
        }
    ];
}

// حفظ جميع البيانات
async function saveAllData() {
    try {
        await Promise.all([
            StorageManager.saveProducts(products),
            StorageManager.saveCategories(categories),
            StorageManager.saveOrders(orders)
        ]);
        StorageManager.saveCart(cart);
        FavoritesManager.saveFavorites();
        console.log('✅ تم حفظ جميع البيانات');
    } catch (error) {
        console.error('❌ خطأ في حفظ البيانات:', error);
        showNotification('حدث خطأ في حفظ البيانات', 'error');
    }
}

// التحقق من جلسة المسؤول
function checkAdminSession() {
    isAdminLoggedIn = StorageManager.loadAdminSession();
    if (isAdminLoggedIn) {
        updateAdminUI();
    }
}

// تحديث واجهة المسؤول
function updateAdminUI() {
    displayProducts();
    updateCategorySelect();
    updateAdminCategoriesList();
    updateAdminProductsList();
    AnalyticsManager.updateAnalytics();
}

// تهيئة البحث
function initSearch() {
    displayCategories();
    displayProducts();
    updateCartCount();
    FavoritesManager.updateFavoritesCount();
}

// إعداد المستمعين للأحداث
function setupEventListeners() {
    // أحداث الثيمات
    document.querySelectorAll('.theme-btn, .theme-btn-sidebar').forEach(btn => {
        btn.addEventListener('click', function() {
            const theme = this.dataset.theme;
            setTheme(theme);
        });
    });

    // أحداث الأزرار الرئيسية
    const settingsBtn = document.getElementById('settingsBtn');
    const cartBtn = document.getElementById('cartBtn');
    const favoritesBtn = document.getElementById('favoritesBtn');
    
    if (settingsBtn) settingsBtn.addEventListener('click', openSettings);
    if (cartBtn) cartBtn.addEventListener('click', openCart);
    if (favoritesBtn) favoritesBtn.addEventListener('click', openFavorites);
    
    // أحداث القائمة الجانبية للجوال
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const closeSidebar = document.getElementById('closeSidebar');
    if (mobileMenuBtn) mobileMenuBtn.addEventListener('click', toggleMobileSidebar);
    if (closeSidebar) closeSidebar.addEventListener('click', toggleMobileSidebar);
    
    // أحداث إغلاق المودالات
    const closeLoginModal = document.getElementById('closeLoginModal');
    const closeSettingsModal = document.getElementById('closeSettingsModal');
    const closeCartModal = document.getElementById('closeCartModal');
    const closeFavoritesModal = document.getElementById('closeFavoritesModal');
    
    if (closeLoginModal) closeLoginModal.addEventListener('click', () => closeModal('loginModal'));
    if (closeSettingsModal) closeSettingsModal.addEventListener('click', closeSettings);
    if (closeCartModal) closeCartModal.addEventListener('click', () => closeModal('cartModal'));
    if (closeFavoritesModal) closeFavoritesModal.addEventListener('click', () => closeModal('favoritesModal'));
    
    // أحداث النقر خارج المودالات
    window.addEventListener('click', (e) => {
        if (e.target === document.getElementById('loginModal')) closeModal('loginModal');
        if (e.target === document.getElementById('settingsModal')) closeSettings();
        if (e.target === document.getElementById('cartModal')) closeModal('cartModal');
        if (e.target === document.getElementById('favoritesModal')) closeModal('favoritesModal');
        if (e.target === document.getElementById('mobileSidebar')) toggleMobileSidebar();
    });
    
    // أحداث النماذج
    const loginForm = document.getElementById('loginForm');
    const productForm = document.getElementById('productForm');
    const categoryForm = document.getElementById('categoryForm');
    if (loginForm) loginForm.addEventListener('submit', handleLogin);
    if (productForm) productForm.addEventListener('submit', handleAddProduct);
    if (categoryForm) categoryForm.addEventListener('submit', handleAddCategory);
    
    // أحداث التبويبات
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            switchTab(this.dataset.tab);
        });
    });

    // أحداث البحث
    const searchInput = document.getElementById('searchInput');
    const searchClear = document.getElementById('searchClear');
    if (searchInput) searchInput.addEventListener('input', handleSearch);
    if (searchClear) searchClear.addEventListener('click', clearSearch);
    
    // أحداث جديدة لنظام التعديل
    const cancelEditProduct = document.getElementById('cancelEditProduct');
    const cancelEditCategory = document.getElementById('cancelEditCategory');
    if (cancelEditProduct) cancelEditProduct.addEventListener('click', cancelProductEdit);
    if (cancelEditCategory) cancelEditCategory.addEventListener('click', cancelCategoryEdit);

    // معاينة الصور
    const productImage = document.getElementById('productImage');
    const categoryImage = document.getElementById('categoryImage');
    const logoUpload = document.getElementById('logoUpload');
    
    if (productImage) productImage.addEventListener('change', function(e) {
        previewImage(e.target.files[0], document.getElementById('productImagePreview'));
    });
    if (categoryImage) categoryImage.addEventListener('change', function(e) {
        previewImage(e.target.files[0], document.getElementById('categoryImagePreview'));
    });
    if (logoUpload) logoUpload.addEventListener('change', function() {
        LogoManager.previewLogoBeforeUpload();
    });

    // إضافة حدث قبل إغلاق الصفحة
    window.addEventListener('beforeunload', function() {
        saveAllData();
    });

    // تحسينات اللمس
    preventDoubleTapZoom();
}

// دوال مساعدة
function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.style.display = 'none';
}

function setTheme(theme) {
    currentTheme = theme;
    document.documentElement.setAttribute('data-theme', currentTheme);
    StorageManager.saveTheme(currentTheme);
    
    // تحديث الأزرار النشطة
    document.querySelectorAll('.theme-btn, .theme-btn-sidebar').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.theme === theme);
    });
    
    showNotification(`تم التبديل إلى السمة ${getThemeName(theme)}`, 'success');
}

function getThemeName(theme) {
    const themes = {
        'light': 'الفاتحة',
        'dark': 'الغامقة', 
        'blue': 'الزرقاء'
    };
    return themes[theme] || theme;
}

function loadTheme() {
    currentTheme = StorageManager.loadTheme();
    document.documentElement.setAttribute('data-theme', currentTheme);
    
    // تحديث الأزرار النشطة
    document.querySelectorAll('.theme-btn, .theme-btn-sidebar').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.theme === currentTheme);
    });
}

// دوال إدارة اللوجو
async function uploadLogo() {
    await LogoManager.uploadNewLogo();
}

function resetToDefaultLogo() {
    LogoManager.resetToDefaultLogo();
}

// باقي الدوال الأساسية
function displayCategories() {
    const categoriesScroll = document.getElementById('categoriesScroll');
    if (!categoriesScroll) return;
    
    categoriesScroll.innerHTML = `
        <button class="category-btn-with-image active" data-category="all">
            <i class="fas fa-home category-btn-image"></i>
            <div class="category-btn-text">الرئيسية</div>
        </button>
        ${categories.map(category => `
            <button class="category-btn-with-image" data-category="${category.id}">
                ${category.image ? `<img src="${category.image}" alt="${category.name}" class="category-btn-image">` : '<i class="fas fa-folder category-btn-image"></i>'}
                <div class="category-btn-text">${category.name}</div>
            </button>
        `).join('')}
    `;

    // إضافة event listeners للتصنيفات الجديدة
    categoriesScroll.querySelectorAll('.category-btn-with-image').forEach(btn => {
        btn.addEventListener('click', function() {
            categoriesScroll.querySelectorAll('.category-btn-with-image').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            currentCategory = this.dataset.category;
            displayProducts();
        });
    });
}

function handleSearch(e) {
    currentSearch = e.target.value.toLowerCase().trim();
    
    const searchClear = document.getElementById('searchClear');
    if (searchClear) {
        if (currentSearch) {
            searchClear.classList.add('active');
        } else {
            searchClear.classList.remove('active');
        }
    }
    
    displayProducts();
}

function clearSearch() {
    const searchInput = document.getElementById('searchInput');
    const searchClear = document.getElementById('searchClear');
    
    if (searchInput) searchInput.value = '';
    currentSearch = '';
    if (searchClear) searchClear.classList.remove('active');
    displayProducts();
}

function displayProducts() {
    const productsContainer = document.getElementById('productsContainer');
    if (!productsContainer) return;
    
    let filteredProducts = products;
    
    // التصفية حسب القسم
    if (currentCategory !== 'all') {
        filteredProducts = filteredProducts.filter(product => product.category === currentCategory);
    }
    
    // التصفية حسب البحث
    if (currentSearch) {
        filteredProducts = filteredProducts.filter(product => 
            product.name.toLowerCase().includes(currentSearch) ||
            product.description.toLowerCase().includes(currentSearch) ||
            getCategoryName(product.category).toLowerCase().includes(currentSearch)
        );
    }
    
    if (filteredProducts.length === 0) {
        productsContainer.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-search"></i>
                <h3>لا توجد منتجات</h3>
                <p>${currentSearch || currentCategory !== 'all' ? 'جرب تغيير عوامل التصفية' : isAdminLoggedIn ? 'قم بإضافة منتجات جديدة من خلال الإعدادات' : 'سيتم إضافة المنتجات قريباً'}</p>
            </div>
        `;
        return;
    }
    
    productsContainer.innerHTML = filteredProducts.map(product => {
        const isFavorite = FavoritesManager.isFavorite(product.id);
        
        return `
        <div class="product-card">
            <button class="favorite-btn ${isFavorite ? 'active' : ''}" onclick="FavoritesManager.toggleFavorite(${product.id})">
                <i class="fas fa-heart"></i>
            </button>
            <img src="${product.image || 'https://via.placeholder.com/400x300/2c5aa0/ffffff?text=الواحة'}" 
                 alt="${product.name}" class="product-image">
            <div class="product-info">
                <div class="product-category">
                    <i class="fas fa-tag"></i>
                    ${getCategoryName(product.category)}
                </div>
                <h3 class="product-title">${product.name}</h3>
                <p class="product-description">${product.description}</p>
                <div class="product-price">
                    <i class="fas fa-tag"></i>
                    ${product.price.toFixed(2)} ج.م
                </div>
                <div class="product-stock ${product.stock <= (product.lowStockAlert || 5) ? 'stock-low' : 'stock-available'}">
                    <i class="fas ${product.stock <= (product.lowStockAlert || 5) ? 'fa-exclamation-triangle' : 'fa-check-circle'}"></i>
                    ${product.stock <= (product.lowStockAlert || 5) ? `منخفض (${product.stock} متبقي)` : `متوفر (${product.stock} قطعة)`}
                </div>
                <button class="add-to-cart" onclick="addToCart(${product.id})" ${product.stock === 0 ? 'disabled' : ''}>
                    <i class="fas fa-cart-plus"></i>
                    ${product.stock === 0 ? 'غير متوفر' : 'إضافة إلى السلة'}
                </button>
                ${isAdminLoggedIn ? `
                <div class="product-actions">
                    <button class="edit-btn" onclick="loadProductForEdit(${product.id})">
                        <i class="fas fa-edit"></i>
                        تعديل
                    </button>
                    <button class="delete-btn" onclick="deleteProduct(${product.id})">
                        <i class="fas fa-trash"></i>
                        حذف
                    </button>
                </div>
                ` : ''}
            </div>
        </div>
    `}).join('');
}

function getCategoryName(categoryId) {
    const category = categories.find(cat => cat.id === categoryId);
    return category ? category.name : categoryId;
}

function handleLogin(e) {
    e.preventDefault();
    const adminPassword = document.getElementById('adminPassword');
    
    if (!adminPassword) return;
    
    const password = adminPassword.value;
    
    if (password === ADMIN_PASSWORD) {
        isAdminLoggedIn = true;
        StorageManager.saveAdminSession();
        closeModal('loginModal');
        openSettings();
        adminPassword.value = '';
        showNotification('تم تسجيل الدخول بنجاح! 🎉', 'success');
    } else {
        showNotification('كلمة المرور غير صحيحة! ❌', 'error');
    }
}

async function handleAddProduct(e) {
    e.preventDefault();
    if (!isAdminLoggedIn) {
        showNotification('يجب تسجيل الدخول أولاً!', 'error');
        return;
    }
    
    const name = document.getElementById('productName').value;
    const price = parseFloat(document.getElementById('productPrice').value);
    const stock = parseInt(document.getElementById('productStock').value);
    const description = document.getElementById('productDescription').value;
    const category = document.getElementById('productCategory').value;
    const imageFile = document.getElementById('productImage').files[0];
    
    // التحقق من البيانات
    if (!name || !price || !category || isNaN(stock)) {
        showNotification('الرجاء ملء جميع الحقول المطلوبة بشكل صحيح!', 'error');
        return;
    }
    
    if (price <= 0 || stock < 0) {
        showNotification('السعر والكمية يجب أن يكونا أرقاماً صحيحة!', 'error');
        return;
    }

    const editingProductId = document.getElementById('editingProductId');
    const isEditing = editingProductId && editingProductId.value !== '';
    
    try {
        if (isEditing) {
            await updateExistingProduct({
                id: parseInt(editingProductId.value),
                name: name.trim(),
                price: price,
                stock: stock,
                description: description.trim(),
                category: category,
                imageFile: imageFile
            });
        } else {
            await addNewProduct({
                name: name.trim(),
                price: price,
                stock: stock,
                description: description.trim(),
                category: category,
                imageFile: imageFile
            });
        }
    } catch (error) {
        console.error('❌ خطأ في حفظ المنتج:', error);
        showNotification('حدث خطأ في حفظ المنتج', 'error');
    }
}

async function addNewProduct(productData) {
    const newProduct = {
        id: Date.now(),
        name: productData.name,
        price: productData.price,
        stock: productData.stock,
        lowStockAlert: 5,
        description: productData.description,
        category: productData.category,
        image: null
    };
    
    if (productData.imageFile) {
        newProduct.image = await LogoManager.fileToBase64(productData.imageFile);
    }
    
    await saveProduct(newProduct);
}

async function updateExistingProduct(productData) {
    const productIndex = products.findIndex(p => p.id === productData.id);
    if (productIndex === -1) return;
    
    const updatedProduct = {
        ...products[productIndex],
        name: productData.name,
        price: productData.price,
        stock: productData.stock,
        description: productData.description,
        category: productData.category
    };
    
    if (productData.imageFile) {
        updatedProduct.image = await LogoManager.fileToBase64(productData.imageFile);
    }
    
    await completeProductUpdate(updatedProduct, productIndex);
}

async function completeProductUpdate(updatedProduct, productIndex) {
    products[productIndex] = updatedProduct;
    await StorageManager.saveProducts(products);
    resetProductForm();
    displayProducts();
    updateAdminProductsList();
    AnalyticsManager.updateAnalytics();
    showNotification('تم تحديث المنتج بنجاح! ✏️', 'success');
}

async function saveProduct(product) {
    products.push(product);
    await StorageManager.saveProducts(products);
    resetProductForm();
    const productImagePreview = document.getElementById('productImagePreview');
    if (productImagePreview) productImagePreview.innerHTML = '';
    displayProducts();
    updateAdminProductsList();
    AnalyticsManager.updateAnalytics();
    showNotification('تم إضافة المنتج بنجاح! ✅', 'success');
}

function handleAddCategory(e) {
    e.preventDefault();
    if (!isAdminLoggedIn) {
        showNotification('يجب تسجيل الدخول أولاً!', 'error');
        return;
    }
    
    const name = document.getElementById('categoryName').value;
    const imageFile = document.getElementById('categoryImage').files[0];
    
    if (!name) {
        showNotification('الرجاء إدخال اسم القسم!', 'error');
        return;
    }
    
    const editingCategoryId = document.getElementById('editingCategoryId');
    const isEditing = editingCategoryId && editingCategoryId.value !== '';
    
    if (isEditing) {
        updateExistingCategory({
            id: editingCategoryId.value,
            name: name.trim(),
            imageFile: imageFile
        });
    } else {
        addNewCategory({
            name: name.trim(),
            imageFile: imageFile
        });
    }
}

async function addNewCategory(categoryData) {
    const newCategory = {
        id: categoryData.name.toLowerCase().replace(/\s+/g, '-'),
        name: categoryData.name,
        image: null
    };
    
    const existingCategory = categories.find(cat => cat.id === newCategory.id);
    if (existingCategory) {
        showNotification('هذا القسم موجود بالفعل!', 'error');
        return;
    }
    
    if (categoryData.imageFile) {
        newCategory.image = await LogoManager.fileToBase64(categoryData.imageFile);
    }
    
    await saveCategory(newCategory);
}

async function updateExistingCategory(categoryData) {
    const categoryIndex = categories.findIndex(c => c.id === categoryData.id);
    if (categoryIndex === -1) return;
    
    const updatedCategory = {
        ...categories[categoryIndex],
        name: categoryData.name
    };
    
    if (categoryData.imageFile) {
        updatedCategory.image = await LogoManager.fileToBase64(categoryData.imageFile);
    }
    
    await completeCategoryUpdate(updatedCategory, categoryIndex);
}

async function completeCategoryUpdate(updatedCategory, categoryIndex) {
    categories[categoryIndex] = updatedCategory;
    await StorageManager.saveCategories(categories);
    resetCategoryForm();
    updateCategorySelect();
    displayCategories();
    updateAdminCategoriesList();
    showNotification('تم تحديث القسم بنجاح! ✏️', 'success');
}

async function saveCategory(category) {
    categories.push(category);
    await StorageManager.saveCategories(categories);
    resetCategoryForm();
    const categoryImagePreview = document.getElementById('categoryImagePreview');
    if (categoryImagePreview) categoryImagePreview.innerHTML = '';
    updateCategorySelect();
    displayCategories();
    updateAdminCategoriesList();
    showNotification('تم إضافة القسم بنجاح! 📁', 'success');
}

function updateCategorySelect() {
    const select = document.getElementById('productCategory');
    if (select) {
        select.innerHTML = '<option value="">اختر القسم</option>' +
            categories.map(cat => `<option value="${cat.id}">${cat.name}</option>`).join('');
    }
}

function updateAdminProductsList() {
    const adminProductsList = document.getElementById('adminProductsList');
    if (!adminProductsList) return;
    
    if (products.length === 0) {
        adminProductsList.innerHTML = '<p style="text-align: center; padding: 20px; opacity: 0.7;">لا توجد منتجات</p>';
        return;
    }
    
    adminProductsList.innerHTML = products.map(product => `
        <div class="admin-item">
            <div class="admin-item-content">
                <img src="${product.image || 'https://via.placeholder.com/60/2c5aa0/ffffff?text=📦'}" 
                     alt="${product.name}" class="admin-item-image">
                <div class="admin-item-info">
                    <div class="admin-item-name">${product.name}</div>
                    <div class="admin-item-meta">
                        <i class="fas fa-tag"></i>
                        ${product.price.toFixed(2)} ج.م - 
                        <i class="fas fa-box"></i>
                        ${product.stock} قطعة - 
                        ${getCategoryName(product.category)}
                    </div>
                </div>
            </div>
            <div class="admin-item-actions">
                <button class="admin-item-btn btn-edit" onclick="loadProductForEdit(${product.id})">
                    <i class="fas fa-edit"></i>
                    تعديل
                </button>
                <button class="admin-item-btn btn-delete" onclick="deleteProduct(${product.id})">
                    <i class="fas fa-trash"></i>
                    حذف
                </button>
            </div>
        </div>
    `).join('');
}

function updateAdminCategoriesList() {
    const adminCategoriesList = document.getElementById('adminCategoriesList');
    if (!adminCategoriesList) return;
    
    adminCategoriesList.innerHTML = categories.map(category => `
        <div class="admin-item">
            <div class="admin-item-content">
                <img src="${category.image || 'https://via.placeholder.com/60/34495e/ffffff?text=📂'}" 
                     alt="${category.name}" class="admin-item-image">
                <div class="admin-item-info">
                    <div class="admin-item-name">${category.name}</div>
                    <div class="admin-item-meta">
                        <i class="fas fa-hashtag"></i>
                        ${category.id}
                    </div>
                </div>
            </div>
            <div class="admin-item-actions">
                <button class="admin-item-btn btn-edit" onclick="loadCategoryForEdit('${category.id}')">
                    <i class="fas fa-edit"></i>
                    تعديل
                </button>
                <button class="admin-item-btn btn-delete" onclick="deleteCategory('${category.id}')">
                    <i class="fas fa-trash"></i>
                    حذف
                </button>
            </div>
        </div>
    `).join('');
}

function loadProductForEdit(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    document.getElementById('productName').value = product.name;
    document.getElementById('productPrice').value = product.price;
    document.getElementById('productStock').value = product.stock;
    document.getElementById('productDescription').value = product.description;
    document.getElementById('productCategory').value = product.category;
    
    const productImagePreview = document.getElementById('productImagePreview');
    if (product.image && productImagePreview) {
        productImagePreview.innerHTML = `<img src="${product.image}" alt="صورة المنتج الحالية">`;
    } else if (productImagePreview) {
        productImagePreview.innerHTML = '';
    }
    
    const editingProductId = document.getElementById('editingProductId');
    const productFormTitle = document.getElementById('productFormTitle');
    const productSubmitBtn = document.getElementById('productSubmitBtn');
    const cancelEditProduct = document.getElementById('cancelEditProduct');
    const productForm = document.getElementById('productForm');
    
    if (editingProductId) editingProductId.value = productId;
    if (productFormTitle) productFormTitle.innerHTML = '<i class="fas fa-edit"></i> تعديل المنتج';
    if (productSubmitBtn) productSubmitBtn.innerHTML = '<i class="fas fa-save"></i> حفظ التعديلات';
    if (cancelEditProduct) cancelEditProduct.style.display = 'flex';
    if (productForm) productForm.classList.add('editing-mode');
    
    if (productForm) productForm.scrollIntoView({ behavior: 'smooth' });
}

function loadCategoryForEdit(categoryId) {
    const category = categories.find(c => c.id === categoryId);
    if (!category) return;
    
    document.getElementById('categoryName').value = category.name;
    
    const categoryImagePreview = document.getElementById('categoryImagePreview');
    if (category.image && categoryImagePreview) {
        categoryImagePreview.innerHTML = `<img src="${category.image}" alt="صورة القسم الحالية">`;
    } else if (categoryImagePreview) {
        categoryImagePreview.innerHTML = '';
    }
    
    const editingCategoryId = document.getElementById('editingCategoryId');
    const categoryFormTitle = document.getElementById('categoryFormTitle');
    const categorySubmitBtn = document.getElementById('categorySubmitBtn');
    const cancelEditCategory = document.getElementById('cancelEditCategory');
    const categoryForm = document.getElementById('categoryForm');
    
    if (editingCategoryId) editingCategoryId.value = categoryId;
    if (categoryFormTitle) categoryFormTitle.innerHTML = '<i class="fas fa-edit"></i> تعديل القسم';
    if (categorySubmitBtn) categorySubmitBtn.innerHTML = '<i class="fas fa-save"></i> حفظ التعديلات';
    if (cancelEditCategory) cancelEditCategory.style.display = 'flex';
    if (categoryForm) categoryForm.classList.add('editing-mode');
    
    if (categoryForm) categoryForm.scrollIntoView({ behavior: 'smooth' });
}

function cancelProductEdit() {
    resetProductForm();
    showNotification('تم إلغاء التعديل', 'info');
}

function cancelCategoryEdit() {
    resetCategoryForm();
    showNotification('تم إلغاء التعديل', 'info');
}

function resetProductForm() {
    const productForm = document.getElementById('productForm');
    const editingProductId = document.getElementById('editingProductId');
    const productImagePreview = document.getElementById('productImagePreview');
    const productFormTitle = document.getElementById('productFormTitle');
    const productSubmitBtn = document.getElementById('productSubmitBtn');
    const cancelEditProduct = document.getElementById('cancelEditProduct');
    
    if (productForm) productForm.reset();
    if (editingProductId) editingProductId.value = '';
    if (productImagePreview) productImagePreview.innerHTML = '';
    if (productFormTitle) productFormTitle.innerHTML = '<i class="fas fa-plus"></i> إضافة منتج جديد';
    if (productSubmitBtn) productSubmitBtn.innerHTML = '<i class="fas fa-plus"></i> إضافة منتج';
    if (cancelEditProduct) cancelEditProduct.style.display = 'none';
    if (productForm) productForm.classList.remove('editing-mode');
}

function resetCategoryForm() {
    const categoryForm = document.getElementById('categoryForm');
    const editingCategoryId = document.getElementById('editingCategoryId');
    const categoryImagePreview = document.getElementById('categoryImagePreview');
    const categoryFormTitle = document.getElementById('categoryFormTitle');
    const categorySubmitBtn = document.getElementById('categorySubmitBtn');
    const cancelEditCategory = document.getElementById('cancelEditCategory');
    
    if (categoryForm) categoryForm.reset();
    if (editingCategoryId) editingCategoryId.value = '';
    if (categoryImagePreview) categoryImagePreview.innerHTML = '';
    if (categoryFormTitle) categoryFormTitle.innerHTML = '<i class="fas fa-plus"></i> إضافة قسم جديد';
    if (categorySubmitBtn) categorySubmitBtn.innerHTML = '<i class="fas fa-plus"></i> إضافة قسم';
    if (cancelEditCategory) cancelEditCategory.style.display = 'none';
    if (categoryForm) categoryForm.classList.remove('editing-mode');
}

async function deleteProduct(productId) {
    if (!isAdminLoggedIn) {
        showNotification('يجب تسجيل الدخول أولاً!', 'error');
        return;
    }
    
    if (confirm('هل أنت متأكد من حذف هذا المنتج؟')) {
        products = products.filter(product => product.id !== productId);
        await StorageManager.saveProducts(products);
        displayProducts();
        updateAdminProductsList();
        AnalyticsManager.updateAnalytics();
        showNotification('تم حذف المنتج بنجاح! 🗑️', 'success');
    }
}

async function deleteCategory(categoryId) {
    if (!isAdminLoggedIn) {
        showNotification('يجب تسجيل الدخول أولاً!', 'error');
        return;
    }
    
    const productsInCategory = products.filter(product => product.category === categoryId);
    if (productsInCategory.length > 0) {
        showNotification(`لا يمكن حذف هذا القسم لأنه يحتوي على ${productsInCategory.length} منتج!`, 'error');
        return;
    }
    
    if (confirm('هل أنت متأكد من حذف هذا القسم؟')) {
        categories = categories.filter(cat => cat.id !== categoryId);
        await StorageManager.saveCategories(categories);
        displayCategories();
        updateCategorySelect();
        updateAdminCategoriesList();
        showNotification('تم حذف القسم بنجاح! 🗑️', 'success');
    }
}

function switchTab(tabName) {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    
    event.target.classList.add('active');
    const tabElement = document.getElementById(tabName + 'Tab');
    if (tabElement) tabElement.classList.add('active');
    
    // إذا كان تبويب الإحصائيات، قم بتحديث البيانات
    if (tabName === 'analytics' && isAdminLoggedIn) {
        AnalyticsManager.updateAnalytics();
    }
}

function logout() {
    if (confirm('هل تريد تسجيل الخروج؟')) {
        isAdminLoggedIn = false;
        StorageManager.removeAdminSession();
        closeSettings();
        showNotification('تم تسجيل الخروج بنجاح! 👋', 'success');
    }
}

function checkStock(productId, quantity = 1) {
    const product = products.find(p => p.id === productId);
    if (!product) return { available: false, message: "المنتج غير موجود" };
    
    if (product.stock <= 0) {
        return { available: false, message: "⛔ المنتج غير متوفر" };
    }
    
    if (product.stock < quantity) {
        return { 
            available: false, 
            message: `⚠️ المتاح فقط ${product.stock} قطعة` 
        };
    }
    
    return { available: true, stock: product.stock };
}

function addToCart(productId) {
    const stockCheck = checkStock(productId);
    if (!stockCheck.available) {
        showNotification(stockCheck.message, 'error');
        return;
    }
    
    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        if (existingItem.quantity + 1 > product.stock) {
            showNotification(`⚠️ لا يمكن إضافة أكثر من ${product.stock} قطعة`, 'error');
            return;
        }
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: 1,
            image: product.image
        });
    }
    
    StorageManager.saveCart(cart);
    updateCartCount();
    showNotification(`تم إضافة ${product.name} إلى السلة! 🛒`, 'success');
}

function updateCartCount() {
    const cartCount = document.querySelector('.cart-count');
    if (cartCount) {
        const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
        cartCount.textContent = totalItems;
    }
}

function updateCartDisplay() {
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    
    if (!cartItems || !cartTotal) return;
    
    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-state" style="padding: 40px 20px;">
                <i class="fas fa-shopping-basket"></i>
                <h3>السلة فارغة</h3>
                <p>أضف بعض المنتجات إلى السلة</p>
            </div>
        `;
        cartTotal.textContent = '0';
        return;
    }
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    cartItems.innerHTML = cart.map(item => {
        const product = products.find(p => p.id === item.id);
        const stockCheck = checkStock(item.id, item.quantity);
        
        return `
        <div class="cart-item">
            <div class="cart-item-content">
                <img src="${item.image || product?.image || 'https://via.placeholder.com/80/2c5aa0/ffffff?text=📦'}" 
                     alt="${item.name}" class="cart-item-image">
                <div class="cart-item-info">
                    <div class="cart-item-name">
                        <i class="fas fa-cube"></i>
                        ${item.name}
                        ${!stockCheck.available ? '<span style="color: #e53e3e; font-size: 0.8rem;">(غير متوفر)</span>' : ''}
                    </div>
                    <div class="cart-item-price">
                        <i class="fas fa-tag"></i>
                        ${item.price.toFixed(2)} ج.م للواحد
                    </div>
                    <div class="cart-item-quantity">
                        <button class="quantity-btn" onclick="updateQuantity(${item.id}, -1)" ${item.quantity <= 1 ? 'disabled' : ''}>
                            <i class="fas fa-minus"></i>
                        </button>
                        <span>${item.quantity}</span>
                        <button class="quantity-btn" onclick="updateQuantity(${item.id}, 1)" ${!stockCheck.available || item.quantity >= (product?.stock || 0) ? 'disabled' : ''}>
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                    <div class="cart-item-total">
                        <i class="fas fa-calculator"></i>
                        ${(item.price * item.quantity).toFixed(2)} ج.م
                    </div>
                </div>
            </div>
            <button class="remove-item" onclick="removeFromCart(${item.id})">
                <i class="fas fa-trash"></i>
                حذف
            </button>
        </div>
    `}).join('');
    
    cartTotal.textContent = total.toFixed(2);
}

function updateQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (!item) return;
    
    const newQuantity = item.quantity + change;
    const stockCheck = checkStock(productId, newQuantity);
    
    if (newQuantity <= 0) {
        cart = cart.filter(item => item.id !== productId);
        showNotification('تم إزالة المنتج من السلة', 'info');
    } else if (!stockCheck.available && change > 0) {
        showNotification(stockCheck.message, 'error');
        return;
    } else {
        item.quantity = newQuantity;
    }
    
    StorageManager.saveCart(cart);
    updateCartCount();
    updateCartDisplay();
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    StorageManager.saveCart(cart);
    updateCartCount();
    updateCartDisplay();
    showNotification('تم إزالة المنتج من السلة', 'info');
}

function clearCart() {
    if (confirm('هل أنت متأكد من تفريغ السلة؟')) {
        cart = [];
        StorageManager.saveCart(cart);
        updateCartCount();
        updateCartDisplay();
        showNotification('تم تفريغ السلة بنجاح!', 'success');
    }
}

async function sendWhatsAppOrder() {
    if (cart.length === 0) {
        showNotification('السلة فارغة!', 'error');
        return;
    }
    
    let message = "مرحباً، أريد طلب المنتجات التالية من متجر الواحة:\n\n";
    
    cart.forEach((item, index) => {
        message += `${index + 1}. ${item.name} - ${item.quantity} × ${item.price.toFixed(2)} ج.م = ${(item.quantity * item.price).toFixed(2)} ج.م\n`;
    });
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    message += `\n💰 الإجمالي: ${total.toFixed(2)} ج.م`;
    message += `\n\nشكراً لكم! 🛍️`;
    
    // حفظ الطلب في النظام
    const orderData = {
        items: cart,
        total: total,
        date: new Date().toISOString()
    };
    
    await AnalyticsManager.addOrder(orderData);
    
    const encodedMessage = encodeURIComponent(message);
    const whatsappURL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`;
    
    window.open(whatsappURL, '_blank');
    
    // تفريغ السلة بعد إرسال الطلب
    setTimeout(() => {
        cart = [];
        StorageManager.saveCart(cart);
        updateCartCount();
        showNotification('تم إرسال طلبك بنجاح! 📦', 'success');
    }, 1000);
}

function preventDoubleTapZoom() {
    const interactiveElements = document.querySelectorAll('button, .btn, .product-card, .icon-btn');
    interactiveElements.forEach(el => {
        el.addEventListener('touchstart', function(e) {
            if (e.touches.length > 1) {
                e.preventDefault();
            }
        }, { passive: false });
    });
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => notification.classList.add('show'), 100);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 300);
    }, 3000);
}

// دوال مساعدة إضافية
function toggleMobileSidebar() {
    const mobileSidebar = document.getElementById('mobileSidebar');
    if (mobileSidebar) {
        mobileSidebar.classList.toggle('active');
        document.body.style.overflow = mobileSidebar.classList.contains('active') ? 'hidden' : '';
    }
}

function previewImage(file, previewElement) {
    if (file && previewElement) {
        const reader = new FileReader();
        reader.onload = function(e) {
            previewElement.innerHTML = `<img src="${e.target.result}" alt="معاينة الصورة">`;
        };
        reader.readAsDataURL(file);
    } else if (previewElement) {
        previewElement.innerHTML = '';
    }
}

function closeSettings() {
    const settingsModal = document.getElementById('settingsModal');
    if (settingsModal) settingsModal.style.display = 'none';
}

function openSettings() {
    const loginModal = document.getElementById('loginModal');
    const settingsModal = document.getElementById('settingsModal');
    
    if (isAdminLoggedIn) {
        if (settingsModal) {
            settingsModal.style.display = 'block';
            updateCategorySelect();
            updateAdminCategoriesList();
            updateAdminProductsList();
            AnalyticsManager.updateAnalytics();
        }
    } else {
        if (loginModal) loginModal.style.display = 'block';
    }
}

function openCart() {
    updateCartDisplay();
    const cartModal = document.getElementById('cartModal');
    if (cartModal) cartModal.style.display = 'block';
    toggleMobileSidebar();
}

function openFavorites() {
    FavoritesManager.displayFavorites();
    const favoritesModal = document.getElementById('favoritesModal');
    if (favoritesModal) favoritesModal.style.display = 'block';
    toggleMobileSidebar();
}

function clearFavorites() {
    FavoritesManager.clearFavorites();
}

console.log('🚀 متجر الواحة 2.0 جاهز للعمل مع نظام إدارة اللوجو!');