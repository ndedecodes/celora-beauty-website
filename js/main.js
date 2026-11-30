// CELORA storefront interactions: product display, shopping bag and mobile navigation.
(() => {
  const products = window.CELORA_PRODUCTS || [];
  const productGrid = document.getElementById("productGrid");
  const cartItems = document.getElementById("cartItems");
  const bagCount = document.getElementById("bagCount");
  const cartHeadingCount = document.getElementById("cartHeadingCount");
  const cartSubtotal = document.getElementById("cartSubtotal");
  const toast = document.getElementById("toast");
  const productDialog = document.getElementById("productDialog");
  let cart = JSON.parse(localStorage.getItem("celoraCart") || "[]");

  // Formats numeric prices as Kenyan shillings.
  const money = (amount) => new Intl.NumberFormat("en-KE", {
    style: "currency", currency: "KES", maximumFractionDigits: 0
  }).format(amount);

  // Returns the product photo used across the catalogue and shopping bag.
  function productImage(product, alt = product.name) {
    return `<img class="product-photo" src="${product.image}" alt="${alt}" loading="lazy">`;
  }

  // Creates one product card from a product object in products.js.
  function renderProduct(product) {
    return `
      <article class="product-card">
        <div class="product-visual" style="--product-bg:${product.background}" data-view="${product.id}" tabindex="0" role="button" aria-label="View ${product.name}">
          ${productImage(product)}
          <span class="product-tag">${product.tag}</span>
          <button class="quick-view" type="button" data-view="${product.id}">QUICK VIEW ↗</button>
        </div>
        <div class="product-info">
          <div><h3>${product.name}</h3><p>${product.category}</p></div>
          <span class="product-price">${money(product.price)}</span>
        </div>
        <button class="add-button" type="button" data-add="${product.id}">ADD TO BAG&nbsp; +</button>
      </article>`;
  }

  // Draws the catalogue on the shop page.
  if (productGrid) productGrid.innerHTML = products.map(renderProduct).join("");

  // Saves the current bag so it remains after a page refresh on this device.
  function saveCart() {
    localStorage.setItem("celoraCart", JSON.stringify(cart));
  }

  // Adds an item or increases its quantity if it is already in the bag.
  function addToCart(id) {
    const existing = cart.find((item) => item.id === id);
    if (existing) existing.quantity += 1;
    else cart.push({ id, quantity: 1 });
    saveCart();
    renderCart();
    showToast("Added to your bag");
  }

  // Updates the header count and any cart details present on the current page.
  function renderCart() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = cart.reduce((sum, item) => {
      const product = products.find((entry) => entry.id === item.id);
      return sum + (product ? product.price * item.quantity : 0);
    }, 0);

    if (bagCount) bagCount.textContent = totalItems;
    if (cartHeadingCount) cartHeadingCount.textContent = `(${totalItems})`;
    if (cartSubtotal) cartSubtotal.textContent = money(subtotal);

    if (!cartItems) return;
    if (!cart.length) {
      cartItems.innerHTML = '<p class="empty-cart">Your bag is waiting for something lovely.</p>';
      return;
    }

    cartItems.innerHTML = cart.map((item) => {
      const product = products.find((entry) => entry.id === item.id);
      if (!product) return "";
      return `
        <div class="cart-row">
          <div class="cart-thumb" style="--product-bg:${product.background}">${productImage(product, "")}</div>
          <div>
            <h3>${product.name}</h3><p>${money(product.price)}</p>
            <div class="quantity-controls">
              <button type="button" data-quantity="${product.id}" data-change="-1" aria-label="Decrease quantity">−</button>
              <span>${item.quantity}</span>
              <button type="button" data-quantity="${product.id}" data-change="1" aria-label="Increase quantity">+</button>
            </div>
          </div>
          <button class="remove-item" type="button" data-remove="${product.id}">REMOVE</button>
        </div>`;
    }).join("");
  }

  // Shows a short confirmation message.
  let toastTimer;
  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
  }

  // Opens the product information dialog.
  function openProduct(id) {
    const product = products.find((entry) => entry.id === id);
    if (!product || !productDialog) return;
    document.getElementById("productDialogContent").innerHTML = `
      <div class="dialog-product">
        <div class="product-visual" style="--product-bg:${product.background}">${productImage(product)}</div>
        <div><p class="eyebrow">${product.category}</p><h2>${product.name}</h2>
        <p>${product.description}</p><h3>${money(product.price)}</h3>
        <button class="button button-dark" type="button" data-add="${product.id}">ADD TO BAG <span>↗</span></button></div>
      </div>`;
    productDialog.showModal();
  }

  // One delegated click listener handles buttons created dynamically above.
  document.addEventListener("click", (event) => {
    const addButton = event.target.closest("[data-add]");
    const viewButton = event.target.closest("[data-view]");
    const quantityButton = event.target.closest("[data-quantity]");
    const removeButton = event.target.closest("[data-remove]");

    if (addButton) {
      addToCart(addButton.dataset.add);
      if (productDialog.open) productDialog.close();
    } else if (viewButton && productDialog) {
      openProduct(viewButton.dataset.view);
    } else if (quantityButton) {
      const item = cart.find((entry) => entry.id === quantityButton.dataset.quantity);
      if (item) item.quantity += Number(quantityButton.dataset.change);
      cart = cart.filter((entry) => entry.quantity > 0);
      saveCart();
      renderCart();
    } else if (removeButton) {
      cart = cart.filter((entry) => entry.id !== removeButton.dataset.remove);
      saveCart();
      renderCart();
    }
  });

  const closeProductDialog = document.getElementById("closeProductDialog");
  if (closeProductDialog && productDialog) {
    closeProductDialog.addEventListener("click", () => productDialog.close());
  }

  // The sample checkout deliberately does not collect payment or customer details.
  const checkoutButton = document.getElementById("checkoutButton");
  if (checkoutButton) checkoutButton.addEventListener("click", () => {
    showToast("Demo only — connect a secure checkout to accept orders.");
  });

  // Mobile navigation expands and collapses when its menu button is pressed.
  const menuToggle = document.getElementById("menuToggle");
  const mainNav = document.getElementById("mainNav");
  if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
    });
    mainNav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
      mainNav.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded", "false");
    }));
  }

  // This is a front-end confirmation only; connect an email marketing service to store subscribers.
  const newsletterForm = document.getElementById("newsletterForm");
  if (newsletterForm) newsletterForm.addEventListener("submit", (event) => {
    event.preventDefault();
    document.getElementById("newsletterMessage").textContent = "Thank you — the form is a demo and is not yet connected to a mailing list.";
    event.target.reset();
  });

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
  renderCart();
})();
