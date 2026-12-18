const WHATSAPP_NUMBER = "558798173688";
const cart = [];
const cartCount = document.getElementById("cartCount");
const cartItemsEl = document.getElementById("cartItems");
const cartTotalEl = document.getElementById("cartTotal");
const cartDrawer = document.getElementById("cartDrawer");
const overlay = document.getElementById("overlay");

function formatBRL(v) {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}
function toggleCart(open) {
  cartDrawer.classList.toggle("open", open);
  overlay.classList.toggle("show", open);
}
function renderCart() {
  cartCount.textContent = cart.reduce((a, i) => a + i.qty, 0);
  if (!cart.length) {
    cartItemsEl.innerHTML = '<p class="empty-cart">Seu carrinho está vazio.</p>';
    cartTotalEl.textContent = "R$ 0,00";
    return;
  }
  let total = 0;
  cartItemsEl.innerHTML = "";
  cart.forEach((item, idx) => {
    total += item.price * item.qty;
    const row = document.createElement("div");
    row.className = "cart-row";
    row.innerHTML = `
      <div><strong>${item.name}</strong><div>${formatBRL(item.price * item.qty)}</div></div>
      <div class="qty-controls">
        <button type="button" class="qty-btn" data-dec="${idx}">-</button>
        <span>${item.qty}</span>
        <button type="button" class="qty-btn" data-inc="${idx}">+</button>
      </div>`;
    cartItemsEl.appendChild(row);
  });
  cartTotalEl.textContent = formatBRL(total);
  updateCheckoutState();
}
document.querySelectorAll(".add-to-cart").forEach((btn) => {
  btn.addEventListener("click", () => {
    const name = btn.dataset.name;
    const price = parseFloat(btn.dataset.price);
    const ex = cart.find((i) => i.name === name);
    if (ex) ex.qty += 1;
    else cart.push({ name, price, qty: 1 });
    renderCart();
    toggleCart(true);
  });
});
cartItemsEl.addEventListener("click", (e) => {
  if (e.target.dataset.inc !== undefined) {
    cart[parseInt(e.target.dataset.inc, 10)].qty += 1;
    renderCart();
  } else if (e.target.dataset.dec !== undefined) {
    const idx = parseInt(e.target.dataset.dec, 10);
    if (cart[idx].qty > 1) cart[idx].qty -= 1;
    else cart.splice(idx, 1);
    renderCart();
  }
});
document.getElementById("openCartBtn").addEventListener("click", () => toggleCart(true));
document.getElementById("closeCartBtn").addEventListener("click", () => toggleCart(false));
overlay.addEventListener("click", () => toggleCart(false));
const orderFlavorsInput = document.getElementById("orderFlavors");
const checkoutBtn = document.getElementById("checkoutBtn");

function updateCheckoutState() {
  if (!checkoutBtn) return;
  const hasItems = cart.length > 0;
  const hasFlavors = (orderFlavorsInput?.value.trim().length || 0) >= 2;
  checkoutBtn.disabled = !(hasItems && hasFlavors);
  checkoutBtn.textContent = !hasItems
    ? "Adicione itens ao carrinho"
    : !hasFlavors
      ? "Preencha os sabores para finalizar"
      : "Finalizar no WhatsApp";
}

orderFlavorsInput?.addEventListener("input", updateCheckoutState);

checkoutBtn?.addEventListener("click", () => {
  if (!cart.length) return;
  const lines = cart.map((i) => `• ${i.qty}x ${i.name} (${formatBRL(i.price * i.qty)})`);
  const total = cart.reduce((a, i) => a + i.price * i.qty, 0);
  const flavors = orderFlavorsInput?.value.trim();
  if (!flavors || flavors.length < 2) return;
  const note = document.getElementById("orderNote")?.value.trim();
  const flavorsText = `\n\n*Sabores:* ${flavors}`;
  const noteText = note ? `\n*Observação:* ${note}` : "";
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Olá! Pedido Pizzaria D'Itália:\n\n${lines.join("\n")}${flavorsText}${noteText}\n\n*Total: ${formatBRL(total)}*`)}`, "_blank");
});
let activeCategory = "todos";
const searchInput = document.getElementById("searchInput");
function filterMenu() {
  const q = (searchInput?.value || "").trim().toLowerCase();
  document.querySelectorAll(".menu-item").forEach((item) => {
    const ok = (activeCategory === "todos" || item.dataset.category === activeCategory) && (!q || item.textContent.toLowerCase().includes(q));
    item.classList.toggle("hidden", !ok);
  });
}
document.querySelectorAll(".tab").forEach((t) => t.addEventListener("click", () => {
  document.querySelectorAll(".tab").forEach((x) => x.classList.remove("active"));
  t.classList.add("active");
  activeCategory = t.dataset.category;
  filterMenu();
}));
searchInput?.addEventListener("input", filterMenu);
document.getElementById("menuToggle").addEventListener("click", () => document.getElementById("nav").classList.toggle("open"));
document.getElementById("contactForm")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("contactName").value.trim();
  const msg = document.getElementById("contactMessage").value.trim();
  if (name.length < 2 || msg.length < 5) return;
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Olá! Sou ${name}.\n\n${msg}`)}`, "_blank");
});

// Modo Escuro
const themeToggle = document.getElementById("themeToggle");
if (localStorage.getItem("ditalia_dark") === "1") {
  document.body.classList.add("dark-mode");
  if (themeToggle) themeToggle.textContent = "☀️";
}
themeToggle?.addEventListener("click", () => {
  const isDark = document.body.classList.toggle("dark-mode");
  themeToggle.textContent = isDark ? "☀️" : "🌙";
  localStorage.setItem("ditalia_dark", isDark ? "1" : "0");
});

// Mini cardápio clicável de sabores no carrinho
document.getElementById("miniFlavorList")?.addEventListener("click", (e) => {
  const flavor = e.target.dataset.flavor;
  if (!flavor || !orderFlavorsInput) return;
  const current = orderFlavorsInput.value.trim();
  orderFlavorsInput.value = current ? `${current}, ${flavor}` : flavor;
  updateCheckoutState();
});
