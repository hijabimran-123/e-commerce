/* ===================================================
   SHOE HUB - KIDS SHOES & SANDALS E-COMMERCE
   Interactive JavaScript Functionality
   Beginner-friendly, organized, and robust
   =================================================== */

document.addEventListener('DOMContentLoaded', () => {

  // ==================== 1. CURRENCY & HELPER UTILITIES ====================
  // Safely parse price strings like "9,437PKR", "11,657", etc. into numbers
  function parsePrice(priceStr) {
    if (typeof priceStr === 'number') return priceStr;
    if (!priceStr) return 0;
    const clean = String(priceStr).replace(/[^0-9.]/g, '');
    return parseFloat(clean) || 0;
  }

  // Format numbers into standard PKR currency string (e.g., "9,437 PKR")
  function formatPKR(amount) {
    const rounded = Math.round(amount || 0);
    return `${rounded.toLocaleString('en-PK')} PKR`;
  }

  // ==================== 2. SHOPPING CART STATE & UI ====================
  let cartItems = [];
  const cartCountBadge = document.getElementById('cartCount');
  const cartBtn = document.getElementById('cartBtn');
  const cartModalBackdrop = document.getElementById('cartModalBackdrop');
  const closeCartModal = document.getElementById('closeCartModal');
  const cartItemsList = document.getElementById('cartItemsList');
  const emptyCartState = document.getElementById('emptyCartState');
  const cartSubtotal = document.getElementById('cartSubtotal');
  const checkoutBtn = document.getElementById('checkoutBtn');
  const shopNowCartBtn = document.getElementById('shopNowCartBtn');

  // Update Cart Badge, Item List, and Subtotal in PKR
  function updateCartUI(triggerBump = false) {
    // 1. Calculate total items count and total price
    const totalCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
    const totalAmount = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);

    // 2. Update navbar badge
    if (cartCountBadge) {
      cartCountBadge.textContent = totalCount;
      if (triggerBump) {
        cartCountBadge.classList.remove('bump');
        void cartCountBadge.offsetWidth; // Trigger reflow for animation
        cartCountBadge.classList.add('bump');
      }
    }

    // 3. Render items in cart modal or show empty state
    if (cartItems.length === 0) {
      if (emptyCartState) emptyCartState.style.display = 'block';
      if (cartItemsList) cartItemsList.innerHTML = '';
      if (cartSubtotal) cartSubtotal.textContent = '0 PKR';
    } else {
      if (emptyCartState) emptyCartState.style.display = 'none';

      if (cartItemsList) {
        cartItemsList.innerHTML = '';

        cartItems.forEach((item, index) => {
          const itemRow = document.createElement('div');
          itemRow.className = 'cart-item-row';

          const imgMarkup = item.image
            ? `<img src="${item.image}" alt="${item.name}" class="cart-item-img" loading="lazy">`
            : `<div class="cart-item-img" style="display:flex;align-items:center;justify-content:center;color:var(--primary-color);"><i class="fa-solid fa-shoe-prints"></i></div>`;

          itemRow.innerHTML = `
            ${imgMarkup}
            <div class="cart-item-info">
              <h4>${item.name}</h4>
              <div class="cart-item-price-unit">${formatPKR(item.price)} each</div>
              <div class="cart-item-total">${formatPKR(item.price * item.quantity)}</div>
            </div>
            <div class="cart-qty-control">
              <button type="button" class="qty-btn btn-qty-minus" data-index="${index}" data-name="${item.name}" aria-label="Decrease quantity">
                <i class="fa-solid fa-minus"></i>
              </button>
              <span class="cart-qty-value">${item.quantity}</span>
              <button type="button" class="qty-btn btn-qty-plus" data-index="${index}" data-name="${item.name}" aria-label="Increase quantity">
                <i class="fa-solid fa-plus"></i>
              </button>
            </div>
            <button type="button" class="cart-item-remove" data-index="${index}" data-name="${item.name}" title="Remove item" aria-label="Remove item">
              <i class="fa-solid fa-trash-can"></i>
            </button>
          `;
          cartItemsList.appendChild(itemRow);
        });

        attachCartItemEvents();
      }

      if (cartSubtotal) {
        cartSubtotal.textContent = formatPKR(totalAmount);
      }
    }
  }

  // Attach event listeners for +, -, and Remove buttons
  function attachCartItemEvents() {
    // Decrease Quantity Button (-)
    const minusBtns = cartItemsList.querySelectorAll('.btn-qty-minus');
    minusBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const itemIndex = parseInt(e.currentTarget.getAttribute('data-index'), 10);
        if (cartItems[itemIndex]) {
          if (cartItems[itemIndex].quantity > 1) {
            cartItems[itemIndex].quantity -= 1;
            updateCartUI();
          } else {
            const removedName = cartItems[itemIndex].name;
            cartItems.splice(itemIndex, 1);
            updateCartUI();
            showToast(`Removed "${removedName}" from cart`, 'fa-solid fa-trash-can');
          }
        }
      });
    });

    // Increase Quantity Button (+)
    const plusBtns = cartItemsList.querySelectorAll('.btn-qty-plus');
    plusBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const itemIndex = parseInt(e.currentTarget.getAttribute('data-index'), 10);
        if (cartItems[itemIndex]) {
          cartItems[itemIndex].quantity += 1;
          updateCartUI();
        }
      });
    });

    // Remove Item Button
    const removeBtns = cartItemsList.querySelectorAll('.cart-item-remove');
    removeBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const itemIndex = parseInt(e.currentTarget.getAttribute('data-index'), 10);
        if (cartItems[itemIndex]) {
          const removedName = cartItems[itemIndex].name;
          cartItems.splice(itemIndex, 1);
          updateCartUI();
          showToast(`Removed "${removedName}" from cart`, 'fa-solid fa-trash-can');
        }
      });
    });
  }

  // Open & Close Cart Modal
  if (cartBtn && cartModalBackdrop && closeCartModal) {
    cartBtn.addEventListener('click', () => {
      cartModalBackdrop.classList.add('active');
    });

    closeCartModal.addEventListener('click', () => {
      cartModalBackdrop.classList.remove('active');
    });

    cartModalBackdrop.addEventListener('click', (e) => {
      if (e.target === cartModalBackdrop) {
        cartModalBackdrop.classList.remove('active');
      }
    });

    if (shopNowCartBtn) {
      shopNowCartBtn.addEventListener('click', () => {
        cartModalBackdrop.classList.remove('active');
      });
    }

    if (checkoutBtn) {
      checkoutBtn.addEventListener('click', () => {
        if (cartItems.length === 0) {
          showToast('Your shopping bag is empty!', 'fa-solid fa-circle-exclamation');
          return;
        }
        const totalAmount = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
        showToast(`Thank you! Order placed successfully for ${formatPKR(totalAmount)}!`, 'fa-solid fa-circle-check');
        cartItems = [];
        updateCartUI();
        cartModalBackdrop.classList.remove('active');
      });
    }
  }

  // ==================== 3. MOBILE MENU TOGGLE ====================
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');
  const navItems = document.querySelectorAll('.nav-item');

  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      navLinks.classList.toggle('open');
    });

    // Automatically close mobile menu when clicking a link
    navItems.forEach(item => {
      item.addEventListener('click', () => {
        navLinks.classList.remove('open');
      });
    });
  }

  // ==================== 4. ACTIVE NAV LINK ON SCROLL ====================
  const sections = document.querySelectorAll('section');
  window.addEventListener('scroll', () => {
    let currentSection = '';
    const scrollPosition = window.scrollY + 150;

    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
        currentSection = section.getAttribute('id');
      }
    });

    navItems.forEach(item => {
      item.classList.remove('active');
      if (item.getAttribute('href') === `#${currentSection}`) {
        item.classList.add('active');
      }
    });
  });

  // ==================== 5. CATEGORY FILTER FUNCTIONALITY ====================
  const filterButtons = document.querySelectorAll('.filter-btn');
  const productCards = document.querySelectorAll('.product-card');

  function applyCategoryFilter(selectedFilter) {
    // 1. Highlight the active filter button
    filterButtons.forEach(btn => {
      if (btn.getAttribute('data-filter') === selectedFilter) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    // 2. Filter products based on selected criteria
    productCards.forEach(card => {
      const gender = card.getAttribute('data-gender'); // 'girls' or 'boys'
      const type = card.getAttribute('data-type');     // 'shoes' or 'sandals'

      let isMatch = false;

      if (selectedFilter === 'all') {
        isMatch = true;
      } else if (selectedFilter === 'girls' && gender === 'girls') {
        isMatch = true;
      } else if (selectedFilter === 'boys' && gender === 'boys') {
        isMatch = true;
      } else if (selectedFilter === 'shoes' && type === 'shoes') {
        isMatch = true;
      } else if (selectedFilter === 'sandals' && type === 'sandals') {
        isMatch = true;
      }

      if (isMatch) {
        card.classList.remove('hide');
      } else {
        card.classList.add('hide');
      }
    });
  }

  // Add click listeners to filter buttons
  filterButtons.forEach(button => {
    button.addEventListener('click', () => {
      const filterValue = button.getAttribute('data-filter');
      applyCategoryFilter(filterValue);
    });
  });

  // Support category filtering from footer links
  const footerFilterLinks = document.querySelectorAll('.footer-filter-link');
  footerFilterLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const filterValue = link.getAttribute('data-filter');
      applyCategoryFilter(filterValue);
    });
  });

  // ==================== 6. ADD TO CART BUTTONS ====================
  const addToCartButtons = document.querySelectorAll('.btn-cart');

  addToCartButtons.forEach(button => {
    button.addEventListener('click', (e) => {
      e.preventDefault();
      const card = button.closest('.product-card');
      const productName = button.getAttribute('data-name') || (card ? card.querySelector('.product-name')?.textContent.trim() : 'Footwear');
      const rawPrice = button.getAttribute('data-price') || (card ? card.querySelector('.product-price')?.textContent.trim() : '0');
      const parsedPrice = parsePrice(rawPrice);
      const productImg = card ? card.querySelector('.product-image img')?.getAttribute('src') : '';

      // Check if item is already in cart
      const existingItem = cartItems.find(item => item.name === productName);

      if (existingItem) {
        existingItem.quantity += 1;
        showToast(`Added another "${productName}" (Qty: ${existingItem.quantity})!`, 'fa-solid fa-cart-plus');
      } else {
        cartItems.push({
          name: productName,
          price: parsedPrice,
          image: productImg,
          quantity: 1
        });
        showToast(`Added "${productName}" to cart!`, 'fa-solid fa-cart-plus');
      }

      updateCartUI(true);
    });
  });

  // ==================== 7. BUY NOW QUICK CHECKOUT MODAL ====================
  const buyNowButtons = document.querySelectorAll('.btn-buy');
  const buyModalBackdrop = document.getElementById('buyModalBackdrop');
  const closeBuyModal = document.getElementById('closeBuyModal');
  const buyItemName = document.getElementById('buyItemName');
  const buyItemPrice = document.getElementById('buyItemPrice');
  const confirmBuyBtn = document.getElementById('confirmBuyBtn');
  const buyCustomerName = document.getElementById('buyCustomerName');
  const buyCustomerAddress = document.getElementById('buyCustomerAddress');

  buyNowButtons.forEach(button => {
    button.addEventListener('click', (e) => {
      e.preventDefault();
      const card = button.closest('.product-card');
      const name = button.getAttribute('data-name') || (card ? card.querySelector('.product-name')?.textContent.trim() : 'Footwear');
      const rawPrice = button.getAttribute('data-price') || (card ? card.querySelector('.product-price')?.textContent.trim() : '0');
      const numPrice = parsePrice(rawPrice);

      if (buyItemName && buyItemPrice) {
        buyItemName.textContent = name;
        buyItemPrice.textContent = formatPKR(numPrice);
      }

      if (buyModalBackdrop) {
        buyModalBackdrop.classList.add('active');
      }
    });
  });

  if (closeBuyModal && buyModalBackdrop) {
    closeBuyModal.addEventListener('click', () => {
      buyModalBackdrop.classList.remove('active');
    });

    buyModalBackdrop.addEventListener('click', (e) => {
      if (e.target === buyModalBackdrop) {
        buyModalBackdrop.classList.remove('active');
      }
    });
  }

  if (confirmBuyBtn) {
    confirmBuyBtn.addEventListener('click', () => {
      const nameVal = buyCustomerName.value.trim();
      const addrVal = buyCustomerAddress.value.trim();

      if (!nameVal || !addrVal) {
        showToast('Please fill in your name and delivery address!', 'fa-solid fa-circle-exclamation');
        return;
      }

      showToast(`Order confirmed for ${nameVal}! Thank you!`, 'fa-solid fa-circle-check');
      buyCustomerName.value = '';
      buyCustomerAddress.value = '';
      buyModalBackdrop.classList.remove('active');
    });
  }

  // ==================== 9. TOAST NOTIFICATION HELPER ====================
  const toast = document.getElementById('toastNotification');
  const toastMessage = document.getElementById('toastMessage');
  let toastTimer;

  function showToast(message, iconClass = 'fa-solid fa-circle-check') {
    if (!toast || !toastMessage) return;

    toast.querySelector('.toast-icon').className = `toast-icon ${iconClass}`;
    toastMessage.textContent = message;
    toast.classList.add('show');

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, 3000);
  }

  // Initialize Cart UI
  updateCartUI();

});