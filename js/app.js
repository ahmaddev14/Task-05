const productGrid = document.getElementById('productGrid');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const filterBtns = document.querySelectorAll('.filter-btn');
const sortSelect = document.getElementById('sortSelect');
const cartBtn = document.getElementById('cartBtn');
const cartModal = document.getElementById('cartModal');
const closeCart = document.getElementById('closeCart');
const modalOverlay = document.getElementById('modalOverlay');
const cartItems = document.getElementById('cartItems');
const cartCount = document.getElementById('cartCount');
const subtotalEl = document.getElementById('subtotal');
const taxEl = document.getElementById('tax');
const totalEl = document.getElementById('total');
const checkoutBtn = document.getElementById('checkoutBtn');
const notification = document.getElementById('notification');

let cart = [];
let currentCategory = 'all';
let currentSearch = '';
let currentSort = 'default';

function displayProducts() {
  let filteredProducts = products;
  if (currentCategory !== 'all') {
    filteredProducts = filteredProducts.filter(p => p.category === currentCategory);
  }
  if (currentSearch) {
    filteredProducts = filteredProducts.filter(p => 
      p.name.toLowerCase().includes(currentSearch.toLowerCase()) ||
      p.description.toLowerCase().includes(currentSearch.toLowerCase())
    );
  }
  if (currentSort === 'price-low') {
    filteredProducts.sort((a, b) => a.price - b.price);
  } else if (currentSort === 'price-high') {
    filteredProducts.sort((a, b) => b.price - a.price);
  } else if (currentSort === 'name') {
    filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
  }
  productGrid.innerHTML = '';
  if (filteredProducts.length === 0) {
    productGrid.innerHTML = '<p style="grid-column: 1/-1; text-align:center; padding:40px; color:#999;">No products found</p>';
    return;
  }
  filteredProducts.forEach(product => {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.innerHTML = `
      <div class="product-image">${product.image}</div>
      <span class="product-category">${product.category}</span>
      <div class="product-name">${product.name}</div>
      <div class="product-description">${product.description}</div>
      <div class="product-price">$${product.price.toFixed(2)}</div>
      <button class="add-to-cart-btn" onclick="addToCart(${product.id})">Add to Cart</button>
    `;
    productGrid.appendChild(card);
  });
}

function addToCart(productId) {
  const product = products.find(p => p.id === productId);
  const existingItem = cart.find(item => item.id === productId);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity: 1
    });
  }
  updateCart();
  showNotification(`${product.name} added to cart!`);
}

function updateCart() {
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  cartCount.textContent = itemCount;
  if (cart.length === 0) {
    cartItems.innerHTML = '<div class="empty-cart">Your cart is empty</div>';
    updateSummary(0, 0, 0);
    return;
  }
  cartItems.innerHTML = '';
  cart.forEach((item, index) => {
    const itemDiv = document.createElement('div');
    itemDiv.className = 'cart-item';
    itemDiv.innerHTML = `
      <div class="cart-item-image">${item.image}</div>
      <div class="cart-item-details">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">$${item.price.toFixed(2)}</div>
        <div class="cart-item-quantity">
          <button class="qty-btn" onclick="decreaseQty(${index})">-</button>
          <span>${item.quantity}</span>
          <button class="qty-btn" onclick="increaseQty(${index})">+</button>
          <button class="remove-btn" onclick="removeItem(${index})">Remove</button>
        </div>
      </div>
    `;
    cartItems.appendChild(itemDiv);
  });
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const tax = subtotal * 0.1;
  const total = subtotal + tax;
  updateSummary(subtotal, tax, total);
}

function updateSummary(subtotal, tax, total) {
  subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
  taxEl.textContent = `$${tax.toFixed(2)}`;
  totalEl.textContent = `$${total.toFixed(2)}`;
}

function increaseQty(index) {
  cart[index].quantity += 1;
  updateCart();
}

function decreaseQty(index) {
  if (cart[index].quantity > 1) {
    cart[index].quantity -= 1;
    updateCart();
  }
}

function removeItem(index) {
  const itemName = cart[index].name;
  cart.splice(index, 1);
  updateCart();
  showNotification(`${itemName} removed from cart`);
}

function showNotification(message) {
  notification.textContent = message;
  notification.classList.add('show');
  setTimeout(() => {
    notification.classList.remove('show');
  }, 3000);
}

searchBtn.addEventListener('click', () => {
  currentSearch = searchInput.value;
  displayProducts();
});

searchInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    currentSearch = searchInput.value;
    displayProducts();
  }
});

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentCategory = btn.dataset.category;
    displayProducts();
  });
});

sortSelect.addEventListener('change', () => {
  currentSort = sortSelect.value;
  displayProducts();
});

cartBtn.addEventListener('click', () => {
  cartModal.classList.add('active');
});

closeCart.addEventListener('click', () => {
  cartModal.classList.remove('active');
});

modalOverlay.addEventListener('click', () => {
  cartModal.classList.remove('active');
});

checkoutBtn.addEventListener('click', () => {
  if (cart.length === 0) {
    alert('Your cart is empty!');
    return;
  }
  const total = totalEl.textContent;
  alert(`Checkout successful! Total: ${total}\nThank you for your purchase!`);
  cart = [];
  updateCart();
  cartModal.classList.remove('active');
});

displayProducts();