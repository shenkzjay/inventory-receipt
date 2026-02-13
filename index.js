const sheet_URL = config.sheet_URL;

let inventory = [];
let cart = [];

// DOM Elements
const menuContainer = document.getElementById("menu-container");
const cartSection = document.getElementById("cart-section");
const searchContainer = document.getElementById("search-container-main");
const receiptOverlay = document.getElementById("receipt-overlay");
const receiptPreviewContent = document.getElementById("receipt-preview-content");

// Initialize
init();

function init() {
  createCartUI();
  createSearchUI();
  loadOfflineData();
}

function createCartUI() {
  cartSection.innerHTML = `
    <div id="cart-container">
      <h3>Your Bill</h3>
      <ul id="cart-list"></ul>
      <div id="cart-total">Total: ₦0.00</div>
      <div class="cart-actions">
        <button id="clear-cart" onclick="clearCart()">Clear</button>
        <button id="print-receipt" onclick="printReceipt()">Print Receipt</button>
      </div>
    </div>
  `;
}

function createSearchUI() {
  searchContainer.innerHTML = `
    <div class="search-container">
      <input type="text" id="search-input" class="search-input" placeholder="Search services..." oninput="handleSearch(event)">
    </div>
  `;
}

function refreshMenu() {
  console.log("Refreshing menu...");
  const syncBtn = document.getElementById("sync-btn");
  syncBtn.innerText = "Syncing...";
  syncBtn.disabled = true;

  Papa.parse(sheet_URL, {
    download: true,
    header: true,
    skipEmptyLines: true,
    complete: function (results) {
      inventory = results.data.filter((item) => item.itemName && item.itemPrice);
      localStorage.setItem("inventory", JSON.stringify(inventory));
      renderMenu(inventory.slice(0, 6));
      syncBtn.innerText = "Sync Prices";
      syncBtn.disabled = false;
    },
    error: function (err) {
      console.error("Error", err);
      alert("Failed to load menu. Using offline backup.");
      loadOfflineData();
      syncBtn.innerText = "Sync Prices";
      syncBtn.disabled = false;
    },
  });
}

function renderMenu(items) {
  menuContainer.innerHTML = "";

  if (!items || items.length === 0) {
    menuContainer.innerHTML = "<p class='no-results'>No services found matching your search.</p>";
    return;
  }

  items.forEach((item) => {
    const card = document.createElement("div");
    card.className = "item-card";
    card.onclick = () => addToCart(item.itemName, item.itemPrice);

    card.innerHTML = `
      <h3>${item.itemName}</h3>
      <div class="item-price">₦${parseFloat(item.itemPrice).toLocaleString()}</div>
    `;

    menuContainer.appendChild(card);
  });
}

function handleSearch(e) {
  const query = e.target.value.toLowerCase().trim();
  if (query.length === 0) {
    renderMenu(inventory);
    return;
  }

  const results = inventory.filter((item) => item.itemName?.toLowerCase().includes(query));
  renderMenu(results);
}

function addToCart(name, price) {
  const existingItem = cart.find((item) => item.name === name);
  const numPrice = parseFloat(price);

  if (existingItem) {
    existingItem.qty += 1;
  } else {
    cart.push({
      name: name,
      price: numPrice,
      qty: 1,
    });
  }

  renderCart();
}

function updateQty(index, delta) {
  cart[index].qty += delta;
  if (cart[index].qty <= 0) {
    cart.splice(index, 1);
  }
  renderCart();
}

function removeItem(index) {
  cart.splice(index, 1);
  renderCart();
}

function renderCart() {
  const cartList = document.getElementById("cart-list");
  const cartTotal = document.getElementById("cart-total");

  if (cart.length === 0) {
    cartList.innerHTML =
      "<li style='border:none; color:#94a3b8; font-size:0.875rem;'>No items in cart</li>";
    cartTotal.innerText = "Total: ₦0.00";
    return;
  }

  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  cartList.innerHTML = cart
    .map(
      (item, index) => `
    <li>
      <div class="cart-item-info">
        <span class="cart-item-name">${item.name}</span>
        <span class="cart-item-price">₦${item.price.toLocaleString()}</span>
      </div>
      <div class="cart-qty-controls">
        <button class="qty-btn" onclick="updateQty(${index}, -1)">-</button>
        <span>${item.qty}</span>
        <button class="qty-btn" onclick="updateQty(${index}, 1)">+</button>
        <button class="remove-item" onclick="removeItem(${index})">✕</button>
      </div>
    </li>
  `,
    )
    .join("");

  cartTotal.innerText = `Total: ₦${total.toLocaleString(undefined, { minimumFractionDigits: 2 })}`;
}

function clearCart() {
  cart = [];
  renderCart();
}

function printReceipt() {
  if (cart.length === 0) {
    alert("Please add items to the cart first!");
    return;
  }

  const now = new Date();
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  const receiptHTML = `
    <div class="receipt">
      <div style="text-align: center; border-bottom: 1px dashed #ccc; padding-bottom: 15px; margin-bottom: 15px;">
        <h2 style="margin: 0; color: #1e293b;">FRESHPRESS</h2>
        <p style="margin: 5px 0; font-size: 14px; color: #64748b;">Quality Laundry Services</p>
        <p style="margin: 5px 0; font-size: 12px; color: #64748b;">${now.toLocaleString()}</p>
      </div>
      
      <div style="margin-bottom: 15px;">
        ${cart
      .map(
        (item) => `
          <div style="display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 14px;">
            <span style="flex: 2;">${item.name} x ${item.qty}</span>
            <span style="flex: 1; text-align: right;">₦${(item.price * item.qty).toLocaleString()}</span>
          </div>
        `,
      )
      .join("")}
      </div>
      
      <div style="border-top: 1px dashed #ccc; padding-top: 10px; font-weight: 700; font-size: 18px; display: flex; justify-content: space-between;">
        <span>TOTAL:</span>
        <span>₦${total.toLocaleString()}</span>
      </div>
      
      <div style="text-align: center; margin-top: 20px; font-size: 12px; color: #64748b;">
        <p>Thank you for choosing FreshPress!</p>
        <p>Please come again.</p>
      </div>

      <div style="margin-top: 25px; display: flex; gap: 10px;" class="no-print">
        <button onclick="window.print()" style="flex: 1; background: #2563eb; color: white; padding: 10px; border-radius: 8px; font-weight: 600;">Print Now</button>
        <button onclick="closeReceipt()" style="flex: 1; background: #f1f5f9; color: #64748b; padding: 10px; border-radius: 8px; font-weight: 600;">Close</button>
      </div>
    </div>
  `;

  receiptPreviewContent.innerHTML = receiptHTML;
  receiptOverlay.style.display = "flex";
}

function closeReceipt() {
  receiptOverlay.style.display = "none";
  clearCart();
}

function loadOfflineData() {
  const saved = localStorage.getItem("inventory");
  if (saved) {
    inventory = JSON.parse(saved);
    renderMenu(inventory.slice(0, 6));
  } else {
    refreshMenu();
  }
}

// Global scope functions for onclick handlers
window.refreshMenu = refreshMenu;
window.clearCart = clearCart;
window.addToCart = addToCart;
window.updateQty = updateQty;
window.removeItem = removeItem;
window.printReceipt = printReceipt;
window.closeReceipt = closeReceipt;
window.handleSearch = handleSearch;
