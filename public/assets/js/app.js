/**
 * NGUYEN TU FASHION - APPLICATION SCRIPT
 * Tailored for Gen Z / Ninh Binh Youth Fashion Store
 * Features: Product Database, Cart Drawer, VietQR & COD Checkout,
 * Smart Size Fit Calculator, Wishlist, Instant Filter & Search
 */

document.addEventListener('DOMContentLoaded', () => {
  // ==========================================
  // 1. DATA: PRODUCTS CATALOG (reuses window.DEFAULT_PRODUCTS from common.js)
  // ==========================================
  let PRODUCTS = (window.ALL_PRODUCTS && window.ALL_PRODUCTS.length > 0)
    ? window.ALL_PRODUCTS.slice()
    : (window.getStoredProducts
        ? window.getStoredProducts()
        : (window.DEFAULT_PRODUCTS ? window.DEFAULT_PRODUCTS.slice() : []));

  // ==========================================
  // 2. STATE MANAGEMENT
  // ==========================================
  const normalizeCart = (rawCart) => {
    if (!Array.isArray(rawCart)) return [];
    return rawCart.map(item => {
      const q = Math.max(1, Number(item.qty || item.quantity || 1));
      let p = Number(item.price);
      if (isNaN(p) || p <= 0) p = 450000;
      return {
        ...item,
        id: item.id || item.productId || 'item-' + Date.now(),
        productId: item.productId || item.id || 'item-' + Date.now(),
        qty: q,
        quantity: q,
        price: p
      };
    });
  };

  let cart = (typeof window.getCart === 'function') ? window.getCart() : normalizeCart(JSON.parse(localStorage.getItem('nguyentu_cart') || '[]'));
  let wishlist = JSON.parse(localStorage.getItem('nguyentu_wishlist') || '[]');
  let currentFilter = 'all';
  let currentSort = 'default';
  let appliedDiscount = 0; // % or fixed
  let discountType = null;
  const FREE_SHIP_THRESHOLD = 299000;

  // Format Currency VND
  const formatVND = (num) => {
    const val = Number(num);
    if (isNaN(val) || !isFinite(val)) return '0₫';
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);
  };

  // Toast System
  const showToast = (message, icon = '🛍️') => {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(-10px)';
      setTimeout(() => toast.remove(), 300);
    }, 3200);
  };

  // Save to LocalStorage
  const saveState = () => {
    cart = normalizeCart(cart);
    localStorage.setItem('nguyentu_cart', JSON.stringify(cart));
    localStorage.setItem('nguyentu_wishlist', JSON.stringify(wishlist));
    if (window.updateCartCounters) window.updateCartCounters();
    updateCartUI();
    window.dispatchEvent(new CustomEvent('cartUpdated', { detail: { cart } }));
  };

  // ==========================================
  // 3. RENDER PRODUCTS
  // ==========================================
  const syncDynamicProducts = () => {
    // 1. Lấy danh sách sản phẩm thực tế từ window.ALL_PRODUCTS hoặc getStoredProducts
    let currentList = (window.ALL_PRODUCTS && window.ALL_PRODUCTS.length > 0)
      ? window.ALL_PRODUCTS.slice()
      : (window.getStoredProducts ? window.getStoredProducts() : (window.DEFAULT_PRODUCTS || []).slice());

        try {
      localStorage.removeItem('nguyentu_deleted_product_ids');
    } catch (e) {}
    if (!currentList || currentList.length === 0) {
      currentList = (window.DEFAULT_PRODUCTS || []).slice();
    }

    // 3. Áp dụng các thay đổi giá ghi đè mới nhất
    try {
      const overrides = JSON.parse(localStorage.getItem('nguyentu_price_overrides') || '{}');
      if (overrides && Object.keys(overrides).length > 0) {
        currentList.forEach(p => {
          if (overrides[p.id]) {
            Object.assign(p, overrides[p.id]);
          }
        });
      }
    } catch (e) {}

    PRODUCTS = currentList;
    window.ALL_PRODUCTS = currentList;

    // 4. Cập nhật giá trên các thẻ Lookbook trang chủ
    try {
      document.querySelectorAll('.lookbook-card-item').forEach(card => {
        const onClickAttr = card.getAttribute('onclick') || '';
        const match = onClickAttr.match(/['"](nt-\d+)['"]/);
        if (match) {
          const id = match[1];
          const p = PRODUCTS.find(x => x.id === id);
          if (p) {
            card.style.display = '';
            const priceEl = card.querySelector('.lookbook-card-price');
            if (priceEl) {
              priceEl.innerHTML = `${formatVND(p.price)} ${p.oldPrice ? `<span style="font-size:0.75rem; color:var(--text-muted); text-decoration:line-through;">${formatVND(p.oldPrice)}</span>` : ''}`;
            }
          } else {
            // Ẩn lookbook nếu sản phẩm đó đã bị xóa
            card.style.display = 'none';
          }
        }
      });
    } catch (e) {}
  };

  let visibleProductCount = 16;
  let lastGridFilterKey = '';

  window.loadMoreHomeProducts = () => {
    visibleProductCount += 16;
    renderProductGrid();
  };

  const renderProductGrid = () => {
    const grid = document.getElementById('product-grid');
    if (!grid) return;

    syncDynamicProducts();

    const filterKey = `${currentFilter}|${currentSort}`;
    if (filterKey !== lastGridFilterKey) {
      visibleProductCount = 16;
      lastGridFilterKey = filterKey;
    }

    let filtered = PRODUCTS.filter(p => {
      if (currentFilter === 'all') return true;
      if (currentFilter === 'local') return p.isLocal;
      if (currentFilter === 'jacket' || currentFilter === 'hoodie') return p.category === 'jacket' || p.category === 'tracksuit';
      if (currentFilter === 'shirt') return p.category === 'shirt';
      if (currentFilter === 'tee') return p.category === 'tee';
      if (currentFilter === 'pants' || currentFilter === 'jeans') return p.category === 'pants';
      if (currentFilter === 'short') return p.category === 'short';
      if (currentFilter === 'shoes' || currentFilter === 'sneaker') return p.category === 'shoes';
      if (currentFilter === 'hat' || currentFilter === 'accessories') return p.category === 'hat';
      if (currentFilter === 'bag' || currentFilter === 'backpack') return p.category === 'bag';
      if (currentFilter === 'tracksuit') return p.category === 'tracksuit';
      return p.category === currentFilter;
    });

    if (currentSort === 'price-asc') {
      filtered.sort((a, b) => a.price - b.price);
    } else if (currentSort === 'price-desc') {
      filtered.sort((a, b) => b.price - a.price);
    } else if (currentSort === 'rating') {
      filtered.sort((a, b) => b.rating - a.rating);
    }

    const visibleList = filtered.slice(0, visibleProductCount);
    const toThumb = (u) => (typeof window.getProductThumbUrl === 'function' ? window.getProductThumbUrl(u) : u);

    grid.innerHTML = visibleList.map(p => {
      const isWishlisted = wishlist.includes(p.id);
      const pUrl = window.getProductUrl ? window.getProductUrl(p) : '/san-pham/' + (p.slug || p.id);
      const mainThumb = toThumb(p.image);
      const hoverThumb = p.imageHover && p.imageHover !== p.image ? toThumb(p.imageHover) : '';

      return `
        <article class="product-card" data-id="${p.id}">
          <div class="product-thumb-wrap">
            
            <button class="btn-wishlist ${isWishlisted ? 'active' : ''}" 
                    aria-label="Thêm vào yêu thích" 
                    onclick="window.toggleWishlist('${p.id}')">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="${isWishlisted ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
              </svg>
            </button>

            <a href="${pUrl}" class="product-thumb-link">
              <img class="product-img" src="${mainThumb}" alt="${(p.imageAlt || p.title).replace(/"/g, '&quot;')}" width="400" height="400" loading="lazy" decoding="async"${mainThumb !== p.image ? ` onerror="this.onerror=null;this.src='${p.image}'"` : ''}>
              ${hoverThumb ? `<img class="product-img-hover" src="${hoverThumb}" alt="${(p.imageAlt || p.title).replace(/"/g, '&quot;')} - góc chụp phụ" width="400" height="400" loading="lazy" decoding="async"${hoverThumb !== p.imageHover ? ` onerror="this.onerror=null;this.src='${p.imageHover}'"` : ''}>` : ''}
            </a>

            <div class="product-quick-actions">
              <button class="btn-quick-view" onclick="window.openQuickView('${p.id}')">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                Xem Nhanh
              </button>
              <button class="btn-add-cart-fast" onclick="window.fastAddToCart('${p.id}')">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>
                + Thêm
              </button>
            </div>
          </div>

          <div class="product-info">
            <span class="product-category">${p.categoryName || 'Streetwear'}</span>
            <h3 class="product-title" title="${p.title}">
              <a href="${pUrl}" style="color:inherit; text-decoration:none;">${p.title}</a>
            </h3>
            
            <div class="product-meta">
              <div class="product-prices">
                <span class="price-current">${formatVND(p.price)}</span>
                ${p.oldPrice ? `<span class="price-old">${formatVND(p.oldPrice)}</span>` : ''}
              </div>
              <div class="product-rating">
                <span>★</span> ${p.rating} <span style="color:#d1d5db; font-size:0.6875rem">(${p.reviews})</span>
              </div>
            </div>

            <div class="product-swatches">
              ${(p.colors || ['#111111']).map(c => `<span class="swatch" style="background-color: ${c}"></span>`).join('')}
            </div>
          </div>
        </article>
      `;
    }).join('');

    // Render / update Load More button to keep initial DOM lightweight
    const remaining = filtered.length - visibleList.length;
    let loadMoreWrap = document.getElementById('home-load-more-wrap');
    if (remaining > 0) {
      if (!loadMoreWrap) {
        loadMoreWrap = document.createElement('div');
        loadMoreWrap.id = 'home-load-more-wrap';
        loadMoreWrap.className = 'catalog-load-more-wrap';
        const container = grid.closest('.catalog-scroll-container') || grid.parentNode;
        container.insertAdjacentElement('afterend', loadMoreWrap);
      }
      loadMoreWrap.style.display = 'flex';
      loadMoreWrap.innerHTML = `<button type="button" class="btn-load-more-catalog" onclick="window.loadMoreHomeProducts()">Xem Thêm Sản Phẩm (còn ${remaining} mẫu) ↓</button>`;
    } else if (loadMoreWrap) {
      loadMoreWrap.style.display = 'none';
    }

    if (window.updateCatalogArrows) {
      setTimeout(window.updateCatalogArrows, 100);
    }
  };

  // Lắng nghe cập nhật giá mới từ API hoặc localStorage để lập tức làm mới trang chủ
  window.addEventListener('productsUpdated', () => {
    syncDynamicProducts();
    renderProductGrid();
  });

  if (window.loadAllProducts) {
    window.loadAllProducts().then(() => {
      syncDynamicProducts();
      renderProductGrid();
    });
  }

  // ==========================================
  // 4. CART LOGIC & DRAWER
  // ==========================================
  window.fastAddToCart = (productId) => {
    syncDynamicProducts();
    const product = PRODUCTS.find(p => p.id === productId);
    if (!product) return;

    const defaultSize = product.sizes[0];
    const defaultColor = product.colors[0];

    addToCart(product, defaultSize, defaultColor, 1);
  };

  const addToCart = (product, size, color, qty = 1) => {
    const existingIndex = cart.findIndex(item => item.id === product.id && item.size === size && item.color === color);
    if (existingIndex > -1) {
      cart[existingIndex].qty += qty;
    } else {
      cart.push({
        id: product.id,
        title: product.title,
        price: product.price,
        image: product.image,
        size: size,
        color: color,
        qty: qty
      });
    }

    saveState();
    openCartDrawer();
    showToast(`Đã thêm "${product.title}" vào giỏ hàng!`, '🔥');

    if (typeof window.ntTrackEvent === 'function') {
      const trackedPrice = Number(product.price) || 0;
      window.ntTrackEvent('add_to_cart', {
        currency: 'VND',
        value: trackedPrice * qty,
        items: [{
          item_id: product.id,
          item_name: product.title,
          item_category: product.categoryName || product.category || 'Streetwear',
          item_variant: size,
          price: trackedPrice,
          quantity: qty
        }]
      });
    }
  };

  window.updateCartQty = (index, delta) => {
    if (!cart[index]) return;
    const curQty = Math.max(1, Number(cart[index].qty || cart[index].quantity || 1));
    const newQty = curQty + delta;
    if (newQty <= 0) {
      const removed = cart.splice(index, 1)[0];
      showToast('Đã xóa sản phẩm khỏi giỏ hàng', '🗑️');
      if (removed && typeof window.ntTrackEvent === 'function') {
        const p = Number(removed.price) || 0;
        window.ntTrackEvent('remove_from_cart', {
          currency: 'VND',
          value: p * curQty,
          items: [{
            item_id: removed.productId || removed.id,
            item_name: removed.title,
            item_category: removed.category || 'Streetwear',
            item_variant: removed.size || 'M',
            price: p,
            quantity: curQty
          }]
        });
      }
    } else {
      cart[index].qty = newQty;
      cart[index].quantity = newQty;
    }
    saveState();
  };

  window.removeCartItem = (index) => {
    cart.splice(index, 1);
    saveState();
    showToast('Đã xóa sản phẩm khỏi giỏ hàng', '🗑️');
  };

  const updateCartUI = () => {
    if (typeof window.getCart === 'function') {
      cart = normalizeCart(window.getCart());
    } else {
      cart = normalizeCart(JSON.parse(localStorage.getItem('nguyentu_cart') || '[]'));
    }
    const badgeElements = document.querySelectorAll('.cart-count-badge');
    const totalItems = cart.reduce((sum, item) => sum + Math.max(1, Number(item.qty || item.quantity || 1)), 0);
    badgeElements.forEach(el => {
      el.textContent = totalItems;
      el.style.display = totalItems > 0 ? 'inline-flex' : 'none';
    });

    const drawerBody = document.getElementById('drawer-cart-items');
    const subtotalEl = document.getElementById('cart-subtotal-val');
    const discountEl = document.getElementById('cart-discount-val');
    const finalTotalEl = document.getElementById('cart-final-total');
    const freeShipText = document.getElementById('free-ship-message');
    const freeShipProgress = document.getElementById('free-ship-progress-bar');

    if (!drawerBody) return;

    if (cart.length === 0) {
      drawerBody.innerHTML = `
        <div class="empty-cart-state">
          <svg viewBox="0 0 24 24" fill="none" stroke-width="1.5"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>
          <p>Giỏ hàng của bạn đang trống trơn!</p>
          <button class="btn btn-dark" style="font-size:0.8125rem; padding:8px 20px;" onclick="window.closeCartDrawer()">Lướt Đồ Ngay</button>
        </div>
      `;
      if (subtotalEl) subtotalEl.textContent = formatVND(0);
      if (finalTotalEl) finalTotalEl.textContent = formatVND(0);
      if (freeShipProgress) freeShipProgress.style.width = '0%';
      if (freeShipText) freeShipText.innerHTML = `Freeship đơn từ <strong>299.000đ</strong> tại Ninh Bình`;
      return;
    }

    const subtotal = cart.reduce((sum, item) => {
      const q = Math.max(1, Number(item.qty || item.quantity || 1));
      const p = Number(item.price) || 0;
      return sum + (p * q);
    }, 0);
    let discountAmount = 0;
    if (discountType === 'percent') {
      discountAmount = Math.round(subtotal * (appliedDiscount / 100));
    } else if (discountType === 'fixed') {
      discountAmount = appliedDiscount;
    }
    const finalTotal = Math.max(0, subtotal - discountAmount);

    // Free shipping calculation
    const remainingForFreeShip = Math.max(0, FREE_SHIP_THRESHOLD - subtotal);
    const shipPercent = Math.min(100, Math.round((subtotal / FREE_SHIP_THRESHOLD) * 100));

    if (freeShipProgress) freeShipProgress.style.width = `${shipPercent}%`;
    if (freeShipText) {
      if (remainingForFreeShip === 0) {
        freeShipText.innerHTML = `🎉 <strong>CHÚC MỪNG:</strong> Bạn đã được <strong>FREESHIP NỘI THÀNH NINH BÌNH</strong>!`;
      } else {
        freeShipText.innerHTML = `Mua thêm <strong>${formatVND(remainingForFreeShip)}</strong> để được <strong>FREESHIP NINH BÌNH</strong>!`;
      }
    }

    if (subtotalEl) subtotalEl.textContent = formatVND(subtotal);
    if (discountEl) discountEl.textContent = `-${formatVND(discountAmount)}`;
    if (finalTotalEl) finalTotalEl.textContent = formatVND(finalTotal);

    drawerBody.innerHTML = cart.map((item, idx) => {
      const itemQty = Math.max(1, Number(item.qty || item.quantity || 1));
      const itemPrice = Number(item.price) || 0;
      return `
      <div class="cart-item">
        <img class="cart-item-img" src="${item.image || 'assets/images/products/ao-khoac-argentina-trang.webp'}" alt="${item.title}">
        <div class="cart-item-details">
          <div>
            <h4 class="cart-item-title">${item.title}</h4>
            <div class="cart-item-attr">Size: <strong>${item.size || 'M'}</strong> | Màu: <span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${item.color || '#111'};vertical-align:middle;border:1px solid #ccc;"></span></div>
          </div>
          <div class="cart-item-bottom">
            <div class="qty-control">
              <button class="qty-btn" onclick="window.updateCartQty(${idx}, -1)">-</button>
              <span class="qty-num">${itemQty}</span>
              <button class="qty-btn" onclick="window.updateCartQty(${idx}, 1)">+</button>
            </div>
            <div class="cart-item-price">${formatVND(itemPrice * itemQty)}</div>
          </div>
          <span class="cart-item-remove" onclick="window.removeCartItem(${idx})">Xóa</span>
        </div>
      </div>
    `;}).join('');
  };

  // Open & Close Drawer
  const openCartDrawer = () => {
    if (typeof window.getCart === 'function') {
      cart = normalizeCart(window.getCart());
    } else {
      cart = normalizeCart(JSON.parse(localStorage.getItem('nguyentu_cart') || '[]'));
    }
    updateCartUI();
    const drawer = document.getElementById('cart-drawer');
    const backdrop = document.getElementById('drawer-backdrop');
    if (drawer) drawer.classList.add('active');
    if (backdrop) backdrop.classList.add('active');
    document.body.style.overflow = 'hidden';
  };

  const closeCartDrawer = () => {
    document.getElementById('cart-drawer').classList.remove('active');
    document.getElementById('drawer-backdrop').classList.remove('active');
    document.body.style.overflow = '';
  };

  window.openCartDrawer = openCartDrawer;
  window.closeCartDrawer = closeCartDrawer;

  // Coupon Voucher Code
  window.applyVoucher = () => {
    const input = document.getElementById('voucher-code-input');
    if (!input) return;
    const code = input.value.trim().toUpperCase();

    if (code === 'NINHBINH' || code === 'NINHBINH2026') {
      appliedDiscount = 15;
      discountType = 'percent';
      showToast('Áp dụng mã NINHBINH: Giảm 15% tổng đơn!', '🔥');
    } else if (code === 'GENZNT') {
      appliedDiscount = 50000;
      discountType = 'fixed';
      showToast('Áp dụng mã GENZNT: Giảm ngay 50.000đ!', '🎁');
    } else if (code === 'LUONGVANTUY') {
      appliedDiscount = 10;
      discountType = 'percent';
      showToast('Đặc quyền học sinh Lương Văn Tụy: Giảm 10%!', '🎓');
    } else {
      showToast('Mã khuyến mãi không hợp lệ hoặc đã hết hạn!', '⚠️');
      return;
    }
    updateCartUI();
  };

  // ==========================================
  // 5. WISHLIST
  // ==========================================
  window.toggleWishlist = (productId) => {
    const idx = wishlist.indexOf(productId);
    if (idx > -1) {
      wishlist.splice(idx, 1);
      showToast('Đã xóa khỏi danh sách yêu thích', '🤍');
    } else {
      wishlist.push(productId);
      showToast('Đã lưu vào danh sách yêu thích!', '❤️');
    }
    saveState();
    renderProductGrid();
  };

  const updateWishlistUI = () => {
    const countBadges = document.querySelectorAll('.wishlist-count-badge');
    countBadges.forEach(el => el.textContent = wishlist.length);
  };

  // ==========================================
  // 6. QUICK VIEW MODAL
  // ==========================================
  let selectedModalSize = null;
  let selectedModalColor = null;

  window.openQuickView = (productId) => {
    syncDynamicProducts();
    const product = PRODUCTS.find(p => p.id === productId);
    if (!product) return;

    selectedModalSize = product.sizes[0];
    selectedModalColor = product.colors[0];

    const modalContent = document.getElementById('quick-view-content');
    if (!modalContent) return;

    modalContent.innerHTML = `
      <div class="quick-view-grid">
        <div style="position:relative;">
          <img class="quick-view-img" id="quick-main-img" src="${product.image}" alt="${product.title}">
          ${product.imageHover && product.imageHover !== product.image ? `
          <div style="display:flex; gap:10px; margin-top:12px;">
            <img src="${product.image}" style="width:60px; height:60px; object-fit:cover; border-radius:6px; cursor:pointer; border:2px solid #ffffff;" onclick="document.getElementById('quick-main-img').src='${product.image}'">
            <img src="${product.imageHover}" style="width:60px; height:60px; object-fit:cover; border-radius:6px; cursor:pointer; border:1px solid rgba(255,255,255,0.3);" onclick="document.getElementById('quick-main-img').src='${product.imageHover}'">
          </div>
          ` : ''}
        </div>

        <div>
          <span style="font-size:0.75rem; font-weight:800; text-transform:uppercase; color:var(--text-muted); letter-spacing:0.08em;">${product.categoryName}</span>
          <h2 style="font-family:var(--font-heading); font-size:1.4rem; font-weight:800; margin:6px 0 12px; text-transform:uppercase; color:#ffffff;">${product.title}</h2>
          
          <div style="display:flex; align-items:baseline; gap:12px; margin-bottom:16px;">
            <span style="font-size:1.5rem; font-weight:900; color:#ffffff;">${formatVND(product.price)}</span>
            ${product.oldPrice ? `<span style="font-size:1rem; color:var(--text-muted); text-decoration:line-through;">${formatVND(product.oldPrice)}</span>` : ''}
          </div>

          <p style="font-size:0.875rem; color:var(--text-secondary); margin-bottom:20px; line-height:1.6;">${product.description}</p>
          
          <div style="margin-bottom:16px;">
            <div style="font-size:0.8125rem; font-weight:700; text-transform:uppercase; margin-bottom:8px; color:#ffffff;">Chọn Size:</div>
            <div class="size-selector">
              ${product.sizes.map((s, idx) => `
                <button class="size-option-btn ${idx === 0 ? 'active' : ''}" onclick="window.selectQuickSize(this, '${s}')">${s}</button>
              `).join('')}
            </div>
          </div>

          <div style="margin-bottom:24px;">
            <div style="font-size:0.8125rem; font-weight:700; text-transform:uppercase; margin-bottom:8px; color:#ffffff;">Màu sắc:</div>
            <div style="display:flex; gap:10px;">
              ${product.colors.map((c, idx) => `
                <button style="width:30px; height:30px; border-radius:50%; background:${c}; border:${idx === 0 ? '3px solid #ffffff' : '1px solid rgba(255,255,255,0.3)'}; cursor:pointer;" onclick="window.selectQuickColor(this, '${c}')"></button>
              `).join('')}
            </div>
          </div>

          <div style="display:flex; gap:12px;">
            <button class="btn btn-primary" style="flex:1;" onclick="window.submitQuickAddToCart('${product.id}')">
              🛍️ Thêm Vào Giỏ Hàng
            </button>
            <button class="btn btn-outline-white" onclick="window.toggleWishlist('${product.id}')">
              ❤️ Yêu Thích
            </button>
          </div>

          <a href="${window.getProductUrl ? window.getProductUrl(product) : '/san-pham/' + (product.slug || product.id)}" class="btn btn-outline-white" style="display:block; text-align:center; margin-top:10px; font-size:0.8125rem;">
            Xem Chi Tiết Đầy Đủ &amp; Đánh Giá →
          </a>

          <div style="margin-top:20px; padding:12px; background:rgba(0,0,0,0.25); border:1px solid rgba(255,255,255,0.12); border-radius:8px; font-size:0.75rem; color:var(--text-secondary);">
            🚀 <strong>Ninh Bình Express:</strong> Nhận hàng trong 2 giờ tại TP. Ninh Bình & Hoa Lư. Thử đồ tại chỗ trước khi thanh toán.
          </div>
        </div>
      </div>
    `;

    document.getElementById('quick-view-modal').classList.add('active');
    document.body.style.overflow = 'hidden';
  };

  window.closeQuickView = () => {
    document.getElementById('quick-view-modal').classList.remove('active');
    document.body.style.overflow = '';
  };

  window.selectQuickSize = (btn, size) => {
    document.querySelectorAll('.size-option-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    selectedModalSize = size;
  };

  window.selectQuickColor = (btn, color) => {
    btn.parentElement.querySelectorAll('button').forEach(b => b.style.border = '1px solid rgba(255,255,255,0.3)');
    btn.style.border = '3px solid #ffffff';
    selectedModalColor = color;
  };

  window.submitQuickAddToCart = (productId) => {
    const product = PRODUCTS.find(p => p.id === productId);
    if (!product) return;
    addToCart(product, selectedModalSize || product.sizes[0], selectedModalColor || product.colors[0], 1);
    window.closeQuickView();
  };

  // ==========================================
  // 7. CHECKOUT & PAYMENT MODAL (VIETQR / COD)
  // ==========================================
  window.openCheckoutModal = () => {
    if (cart.length === 0) {
      showToast('Giỏ hàng chưa có sản phẩm nào để thanh toán!', '⚠️');
      return;
    }
    closeCartDrawer();

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    let discountAmount = 0;
    if (discountType === 'percent') discountAmount = Math.round(subtotal * (appliedDiscount / 100));
    else if (discountType === 'fixed') discountAmount = appliedDiscount;
    const finalTotal = Math.max(0, subtotal - discountAmount);

    document.getElementById('checkout-order-total').textContent = formatVND(finalTotal);
    document.getElementById('checkout-modal').classList.add('active');
    document.body.style.overflow = 'hidden';
    updateCheckoutQR(finalTotal);

    if (typeof window.ntTrackEvent === 'function') {
      window.ntTrackEvent('begin_checkout', {
        currency: 'VND',
        value: finalTotal,
        items: cart.map(it => ({
          item_id: it.productId || it.id,
          item_name: it.title,
          item_category: it.category || 'Streetwear',
          item_variant: it.size || 'M',
          price: Number(it.price) || 0,
          quantity: Math.max(1, Number(it.qty || it.quantity || 1))
        }))
      });
    }
  };

  window.closeCheckoutModal = () => {
    document.getElementById('checkout-modal').classList.remove('active');
    document.body.style.overflow = '';
  };

  // VietQR Dynamic Generator
  const updateCheckoutQR = (totalAmount) => {
    const qrContainer = document.getElementById('vietqr-display-box');
    if (!qrContainer) return;

    const bankId = 'MB'; // MB Bank
    const accountNo = '0388999888';
    const template = 'compact2';
    const accountName = 'NGUYEN TU FASHION';
    const orderCode = 'NT' + Math.floor(100000 + Math.random() * 900000);
    const memo = encodeURIComponent(`${orderCode} MUA HANG`);

    // VietQR Public API
    const qrUrl = `https://img.vietqr.io/image/${bankId}-${accountNo}-${template}.png?amount=${totalAmount}&addInfo=${memo}&accountName=${encodeURIComponent(accountName)}`;

    qrContainer.innerHTML = `
      <div style="text-align:center; padding:16px; background:#f9f9f9; border-radius:12px; border:1px solid #e0e0e0;">
        <p style="font-size:0.8125rem; font-weight:700; color:#111; margin-bottom:8px;">Quét mã VietQR bằng app ngân hàng / MoMo để chuyển khoản tức thì:</p>
        <img src="${qrUrl}" alt="VietQR Nguyen Tu Fashion" style="width:220px; height:auto; margin:0 auto; border-radius:8px; box-shadow:0 4px 12px rgba(0,0,0,0.1);">
        <div style="font-size:0.75rem; color:#555; margin-top:10px;">
          Số tài khoản: <strong>${accountNo}</strong> (MB Bank)<br>
          Chủ tài khoản: <strong>${accountName}</strong><br>
          Nội dung CK: <strong style="color:var(--accent-red);">${orderCode} MUA HANG</strong>
        </div>
      </div>
    `;
  };

  window.handlePaymentMethodChange = (method) => {
    const qrSection = document.getElementById('vietqr-section');
    if (!qrSection) return;
    if (method === 'vietqr') {
      qrSection.style.display = 'block';
    } else {
      qrSection.style.display = 'none';
    }
  };

  window.submitOrder = (e) => {
    e.preventDefault();
    const name = document.getElementById('checkout-name').value.trim();
    const phone = document.getElementById('checkout-phone').value.trim();
    const address = document.getElementById('checkout-address').value.trim();
    const district = document.getElementById('checkout-district').value;
    const paymentMethod = document.querySelector('input[name="payment_method"]:checked')?.value || 'cod';

    if (!name || !phone || !address) {
      showToast('Vui lòng điền đầy đủ Tên, Số điện thoại và Địa chỉ!', '⚠️');
      return;
    }

    const orderId = 'NT-NB' + Math.floor(1000 + Math.random() * 9000);

    if (typeof window.ntTrackEvent === 'function') {
      const orderTotal = cart.reduce((sum, item) => sum + ((Number(item.price) || 0) * Math.max(1, Number(item.qty || item.quantity || 1))), 0);
      window.ntTrackEvent('purchase', {
        transaction_id: orderId,
        value: orderTotal,
        currency: 'VND',
        items: cart.map(it => ({
          item_id: it.productId || it.id,
          item_name: it.title,
          item_category: it.category || 'Streetwear',
          item_variant: it.size || 'M',
          price: Number(it.price) || 0,
          quantity: Math.max(1, Number(it.qty || it.quantity || 1))
        }))
      });
    }

    // Success Screen
    const modalContent = document.getElementById('checkout-form-container');
    modalContent.innerHTML = `
      <div style="text-align:center; padding:30px 10px;">
        <div style="width:70px; height:70px; background:#059669; color:#fff; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:2rem; margin:0 auto 20px;">✓</div>
        <h2 style="font-family:var(--font-heading); font-size:1.8rem; font-weight:900; margin-bottom:8px;">ĐẶT HÀNG THÀNH CÔNG!</h2>
        <p style="font-size:0.9375rem; color:#555; max-width:440px; margin:0 auto 20px;">Cảm ơn <strong>${name}</strong> đã ủng hộ NGUYEN TU FASHION. Đơn hàng của bạn sẽ được chuẩn bị và gửi ngay!</p>
        
        <div style="background:var(--bg-secondary); padding:20px; border-radius:12px; text-align:left; max-width:460px; margin:0 auto 24px; font-size:0.875rem;">
          <p>Mã đơn hàng: <strong style="color:var(--text-primary);">${orderId}</strong></p>
          <p>Số điện thoại: <strong>${phone}</strong></p>
          <p>Địa chỉ nhận: <strong>${address}, ${district}, Ninh Bình</strong></p>
          <p>Hình thức: <strong>${paymentMethod === 'vietqr' ? 'Chuyển khoản VietQR' : 'COD (Đồng kiểm khi nhận)'}</strong></p>
          <p style="margin-top:10px; color:#059669; font-weight:700;">🚀 Nhân viên CSKH tại Ninh Bình sẽ gọi xác nhận trong 10 phút!</p>
        </div>

        <button class="btn btn-dark" onclick="window.closeCheckoutModal(); location.reload();">Tiếp Tục Mua Sắm</button>
      </div>
    `;

    // Clear cart
    cart = [];
    saveState();
  };

  // ==========================================
  // 8. SMART SIZE CALCULATOR (GEN Z FIT)
  // ==========================================
  const heightSlider = document.getElementById('calc-height');
  const weightSlider = document.getElementById('calc-weight');
  const heightValText = document.getElementById('calc-height-val');
  const weightValText = document.getElementById('calc-weight-val');
  const sizeOutput = document.getElementById('calc-size-output');
  const feedbackOutput = document.getElementById('calc-feedback-text');
  let currentFit = 'oversized'; // 'slim', 'regular', 'oversized'

  const computeSmartSize = () => {
    if (!heightSlider || !weightSlider) return;
    const h = parseInt(heightSlider.value, 10);
    const w = parseInt(weightSlider.value, 10);

    if (heightValText) heightValText.textContent = `${h} cm`;
    if (weightValText) weightValText.textContent = `${w} kg`;

    let baseSize = 'M';

    if (h < 165) {
      if (w < 55) baseSize = 'M';
      else if (w <= 68) baseSize = 'L';
      else baseSize = 'XL';
    } else if (h <= 175) {
      if (w < 58) baseSize = 'M';
      else if (w <= 72) baseSize = 'L';
      else if (w <= 82) baseSize = 'XL';
      else baseSize = 'XXL';
    } else {
      if (w < 65) baseSize = 'L';
      else if (w <= 78) baseSize = 'XL';
      else baseSize = 'XXL';
    }

    // Adjust for fit preference
    if (currentFit === 'oversized') {
      if (baseSize === 'M' && (h >= 163 || w >= 52)) baseSize = 'L';
      else if (baseSize === 'L' && (h >= 172 || w >= 66)) baseSize = 'XL';
    } else if (currentFit === 'slim') {
      if (baseSize === 'XL' && w <= 75) baseSize = 'L';
      else if (baseSize === 'L' && w <= 60) baseSize = 'M';
    }

    if (sizeOutput) sizeOutput.textContent = `SIZE ${baseSize}`;
    const ctaBtn = document.querySelector('.calc-cta-btn');
    if (ctaBtn) {
      ctaBtn.innerHTML = `<span>Chọn Đồ Size ${baseSize} Ngay →</span>`;
    }
    if (feedbackOutput) {
      const fitDescriptions = {
        oversized: 'Form áo thả suông rộng rủ, vai trễ phóng khoáng chuẩn vibe streetwear sành điệu.',
        regular: 'Vừa vặn thoải mái với cơ thể, thanh lịch và linh hoạt cho mọi hoạt động.',
        slim: 'Gọn gàng, tôn dáng thể thao cá tính.'
      };
      feedbackOutput.textContent = fitDescriptions[currentFit];
    }
  };

  if (heightSlider) heightSlider.addEventListener('input', computeSmartSize);
  if (weightSlider) weightSlider.addEventListener('input', computeSmartSize);

  window.setFitPreference = (fit, btn) => {
    currentFit = fit;
    document.querySelectorAll('.fit-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    computeSmartSize();
  };

  // ==========================================
  // 9. FLASH SALE COUNTDOWN TIMER
  // ==========================================
  const startCountdown = () => {
    const hoursEl = document.getElementById('timer-hours');
    const minsEl = document.getElementById('timer-mins');
    const secsEl = document.getElementById('timer-secs');
    if (!hoursEl || !minsEl || !secsEl) return;

    let targetTime = new Date().getTime() + (14 * 3600 * 1000 + 42 * 60 * 1000);

    const updateTimer = () => {
      const now = new Date().getTime();
      const distance = targetTime - now;

      if (distance < 0) {
        targetTime = new Date().getTime() + 24 * 3600 * 1000;
        return;
      }

      const h = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const m = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const s = Math.floor((distance % (1000 * 60)) / 1000);

      hoursEl.textContent = String(h).padStart(2, '0');
      minsEl.textContent = String(m).padStart(2, '0');
      secsEl.textContent = String(s).padStart(2, '0');
    };

    updateTimer();
    setInterval(updateTimer, 1000);
  };

  // ==========================================
  // 10. FILTER & SEARCH HANDLERS
  // ==========================================
  const updateCircleActiveState = (category) => {
    document.querySelectorAll('.category-circle-item').forEach(item => {
      const onclickAttr = item.getAttribute('onclick') || '';
      if (onclickAttr.includes(`'${category}'`)) {
        item.classList.add('active');
      } else if (!onclickAttr.includes('flash-sale')) {
        item.classList.remove('active');
      }
    });
  };

  const filterButtons = document.querySelectorAll('.tab-btn');
  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      filterButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.getAttribute('data-filter') || 'all';
      updateCircleActiveState(currentFilter);
      renderProductGrid();
    });
  });

  const sortSelect = document.getElementById('product-sort-select');
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      currentSort = e.target.value;
      renderProductGrid();
    });
  }

  // Quick category circles click
  window.filterByCircle = (category) => {
    currentFilter = category;
    document.querySelectorAll('.tab-btn').forEach(btn => {
      if (btn.getAttribute('data-filter') === category) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
    updateCircleActiveState(category);
    const catalogEl = document.getElementById('catalog');
    if (catalogEl) catalogEl.scrollIntoView({ behavior: 'smooth' });
    renderProductGrid();
  };

  // Live Instant Search Modal
  window.openSearchModal = () => {
    const searchModal = document.getElementById('search-modal');
    if (searchModal) {
      searchModal.classList.add('active');
      const input = document.getElementById('search-input');
      if (input) {
        input.focus();
        input.value = '';
        renderSearchResults('');
      }
    }
  };

  window.closeSearchModal = () => {
    const searchModal = document.getElementById('search-modal');
    if (searchModal) searchModal.classList.remove('active');
  };

  window.handleSearchInput = (e) => {
    const query = e.target.value.toLowerCase().trim();
    renderSearchResults(query);
  };

  const renderSearchResults = (query) => {
    const resultsContainer = document.getElementById('search-results-list');
    if (!resultsContainer) return;

    if (!query) {
      resultsContainer.innerHTML = `
        <div style="font-size:0.8125rem; color:#888; padding:12px 0;">
          Gợi ý tìm kiếm phổ biến tại Ninh Bình: <strong>Mũ bucket LV</strong>, <strong>Jordan 1 Low</strong>, <strong>Adidas Samba</strong>, <strong>Áo thun LV đỏ mận</strong>, <strong>Sơ mi Hawaii</strong>
        </div>
      `;
      return;
    }

    const matches = PRODUCTS.filter(p => 
      p.title.toLowerCase().includes(query) || 
      p.categoryName.toLowerCase().includes(query) ||
      p.description.toLowerCase().includes(query)
    );

    if (matches.length === 0) {
      resultsContainer.innerHTML = `<p style="padding:20px 0; text-align:center; color:#888;">Không tìm thấy sản phẩm nào khớp với "${query}"</p>`;
      return;
    }

    resultsContainer.innerHTML = matches.map(p => `
      <div style="display:flex; align-items:center; gap:14px; padding:10px 0; border-bottom:1px solid #eee; cursor:pointer;" onclick="window.closeSearchModal(); window.openQuickView('${p.id}');">
        <img src="${p.image}" style="width:50px; height:60px; object-fit:cover; border-radius:6px;">
        <div style="flex:1;">
          <h4 style="font-size:0.875rem; font-weight:700;">${p.title}</h4>
          <span style="font-size:0.8125rem; font-weight:800; color:var(--text-primary);">${formatVND(p.price)}</span>
        </div>
        <span style="font-size:0.75rem; color:var(--accent-red); font-weight:700;">Xem →</span>
      </div>
    `).join('');
  };



  // ==========================================
  // CATALOG HORIZONTAL SCROLL (Lướt sang trái / phải khoảng tầm 7cm để nhìn rõ sản phẩm)
  // ==========================================
  const initCatalogScroll = () => {
    const viewport = document.getElementById('catalog-scroll-viewport');
    const prevBtn = document.getElementById('catalog-scroll-prev');
    const nextBtn = document.getElementById('catalog-scroll-next');
    if (!viewport) return;

    const scrollStep = 280; // Bước lướt khoảng tầm 7cm (~280px)

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        viewport.scrollBy({ left: -scrollStep, behavior: 'smooth' });
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        viewport.scrollBy({ left: scrollStep, behavior: 'smooth' });
      });
    }

    // Kéo thả chuột để lướt trái / phải tự nhiên trên desktop
    let isDown = false;
    let startX = 0;
    let scrollLeft = 0;
    let hasMoved = false;

    viewport.addEventListener('mousedown', (e) => {
      if (e.target.closest('button, a, input, select')) return;
      isDown = true;
      hasMoved = false;
      viewport.classList.add('is-dragging');
      startX = e.pageX - viewport.offsetLeft;
      scrollLeft = viewport.scrollLeft;
    });

    window.addEventListener('mouseup', () => {
      if (!isDown) return;
      isDown = false;
      viewport.classList.remove('is-dragging');
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      e.preventDefault();
      hasMoved = true;
      const x = e.pageX - viewport.offsetLeft;
      const walk = (x - startX) * 1.5;
      viewport.scrollLeft = scrollLeft - walk;
    });

    viewport.addEventListener('click', (e) => {
      if (hasMoved) {
        e.preventDefault();
        e.stopPropagation();
        hasMoved = false;
      }
    }, true);

    const updateArrows = () => {
      if (!prevBtn || !nextBtn) return;
      const maxScroll = viewport.scrollWidth - viewport.clientWidth;
      if (maxScroll <= 15) {
        prevBtn.style.display = 'none';
        nextBtn.style.display = 'none';
      } else {
        prevBtn.style.display = 'flex';
        nextBtn.style.display = 'flex';
        prevBtn.style.opacity = viewport.scrollLeft <= 10 ? '0.2' : '1';
        prevBtn.style.pointerEvents = viewport.scrollLeft <= 10 ? 'none' : 'auto';
        nextBtn.style.opacity = viewport.scrollLeft >= maxScroll - 10 ? '0.2' : '1';
        nextBtn.style.pointerEvents = viewport.scrollLeft >= maxScroll - 10 ? 'none' : 'auto';
      }
    };

    viewport.addEventListener('scroll', updateArrows, { passive: true });
    window.addEventListener('resize', updateArrows);
    window.updateCatalogArrows = updateArrows;
    setTimeout(updateArrows, 150);
  };

  // Mobile drawer trigger
  window.toggleMobileMenu = () => {
    if (typeof window.openMobileMenu === 'function' && typeof window.closeMobileMenu === 'function') {
      const drawer = document.getElementById('mobile-nav-drawer');
      if (drawer && drawer.classList.contains('active')) {
        window.closeMobileMenu();
      } else {
        window.openMobileMenu();
      }
    } else {
      document.getElementById('mobile-nav-drawer')?.classList.toggle('active');
      document.getElementById('mobile-drawer-backdrop')?.classList.toggle('active');
    }
  };

  // ==========================================
  // INITIALIZE
  // ==========================================
  // Reactive cart updates across tabs and bfcache
  window.addEventListener('storage', (e) => {
    if (!e || e.key === 'nguyentu_cart' || e.key === 'nguyentu_wishlist') {
      if (typeof window.getCart === 'function') {
        cart = normalizeCart(window.getCart());
      }
      updateCartUI();
    }
  });

  window.addEventListener('pageshow', () => {
    if (typeof window.getCart === 'function') {
      cart = normalizeCart(window.getCart());
    }
    updateCartUI();
  });

  window.addEventListener('cartUpdated', (e) => {
    if (e.detail && e.detail.cart) {
      cart = normalizeCart(e.detail.cart);
    } else if (typeof window.getCart === 'function') {
      cart = normalizeCart(window.getCart());
    }
    updateCartUI();
  });

  renderProductGrid();
  initCatalogScroll();
  updateCartUI();
  updateWishlistUI();
  computeSmartSize();
  startCountdown();
});
