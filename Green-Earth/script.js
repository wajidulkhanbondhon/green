const API = "https://openapi.programming-hero.com/api";
const fallbackImage = "assets/plant-card.png";
let allPlants = [];
let cart = [];
let activeCategory = "all";
let selectedPlant = null;

const $ = (selector) => document.querySelector(selector);
const categoryList = $("#categoryList");
const plantGrid = $("#plantGrid");
const loading = $("#loading");
const emptyState = $("#emptyState");
const cartList = $("#cartList");
const cartTotal = $("#cartTotal");
const modal = $("#plantModal");

function unwrap(payload) {
  if (payload?.data?.data) return payload.data.data;
  if (payload?.data) return payload.data;
  if (payload?.plants) return payload.plants;
  if (payload?.categories) return payload.categories;
  if (payload?.plant) return payload.plant;
  return payload;
}

async function fetchJSON(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Request failed: ${response.status}`);
  return response.json();
}

function normalizePlant(raw) {
  if (!raw) return null;
  return {
    id: String(raw.id ?? raw._id ?? raw.plantId ?? Math.random()),
    name: raw.name ?? raw.plant_name ?? "Unnamed Plant",
    description:
      raw.description ??
      raw.short_description ??
      raw.details ??
      "A beautiful tree ready to make the earth greener.",
    category: raw.category ?? raw.category_name ?? "Tree",
    price: Number(raw.price ?? raw.cost ?? 0),
    image: raw.image ?? raw.image_url ?? raw.img ?? fallbackImage,
    details:
      raw.details ??
      raw.description ??
      "This plant is a wonderful choice for creating a greener and healthier environment.",
  };
}

function setLoading(show) {
  loading.classList.toggle("hidden", !show);
  if (show) {
    plantGrid.innerHTML = "";
    emptyState.classList.add("hidden");
  }
}

function renderPlants(plants) {
  setLoading(false);
  plantGrid.innerHTML = "";
  emptyState.classList.toggle("hidden", plants.length !== 0);
  plants.forEach((plant) => plantGrid.appendChild(createPlantCard(plant)));
}

function createPlantCard(plant) {
  const article = document.createElement("article");
  article.className = "plant-card";
  article.innerHTML = `
    <div class="plant-img-wrap"><img class="plant-img" src="${escapeAttr(plant.image)}" alt="${escapeAttr(plant.name)}" loading="lazy"></div>
    <div class="plant-info">
      <span class="pill">${escapeHtml(plant.category)}</span>
      <h3 class="plant-name" tabindex="0">${escapeHtml(plant.name)}</h3>
      <p class="plant-desc">${escapeHtml(plant.description)}</p>
      <div class="card-bottom"><span class="price">৳${plant.price}</span><button class="add-btn">Add to Cart</button></div>
    </div>`;
  const image = article.querySelector(".plant-img");
  image.addEventListener("error", () => (image.src = fallbackImage));
  article
    .querySelector(".plant-name")
    .addEventListener("click", () => openModal(plant));
  article.querySelector(".plant-name").addEventListener("keydown", (e) => {
    if (e.key === "Enter") openModal(plant);
  });
  article.querySelector(".add-btn").addEventListener("click", (e) => {
    e.stopPropagation();
    addToCart(plant);
  });
  return article;
}

function escapeHtml(value) {
  return String(value).replace(
    /[&<>'"]/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[
        c
      ],
  );
}
function escapeAttr(value) {
  return escapeHtml(value);
}

function renderCategories(categories) {
  categoryList.innerHTML = "";
  const allBtn = document.createElement("button");
  allBtn.className = `category-btn ${activeCategory === "all" ? "active" : ""}`;
  allBtn.dataset.category = "all";
  allBtn.textContent = "All Trees";
  allBtn.onclick = () => selectCategory("all");
  categoryList.appendChild(allBtn);
  categories.forEach((cat) => {
    const id = String(cat.id ?? cat.category_id ?? cat._id ?? "");
    const name = cat.category_name ?? cat.name ?? cat.category ?? "Category";
    if (!id) return;
    const btn = document.createElement("button");
    btn.className = `category-btn ${activeCategory === id ? "active" : ""}`;
    btn.dataset.category = id;
    btn.textContent = name;
    btn.onclick = () => selectCategory(id);
    categoryList.appendChild(btn);
  });
}

async function loadCategories() {
  try {
    const payload = await fetchJSON(`${API}/categories`);
    const data = unwrap(payload);
    renderCategories(Array.isArray(data) ? data : []);
  } catch (error) {
    console.error(error);
    renderCategories([]);
  }
}

async function loadAllPlants() {
  setLoading(true);
  try {
    const payload = await fetchJSON(`${API}/plants`);
    const data = unwrap(payload);
    allPlants = (Array.isArray(data) ? data : [])
      .map(normalizePlant)
      .filter(Boolean);
    renderPlants(allPlants);
  } catch (error) {
    console.error(error);
    setLoading(false);
    plantGrid.innerHTML =
      '<div class="empty-state" style="grid-column:1/-1">Could not load plants. Please check your internet connection and refresh the page.</div>';
  }
}

async function selectCategory(id) {
  activeCategory = String(id);
  document
    .querySelectorAll(".category-btn")
    .forEach((btn) =>
      btn.classList.toggle("active", btn.dataset.category === activeCategory),
    );
  if (activeCategory === "all") {
    renderPlants(allPlants);
    return;
  }
  setLoading(true);
  try {
    const payload = await fetchJSON(
      `${API}/category/${encodeURIComponent(activeCategory)}`,
    );
    const data = unwrap(payload);
    renderPlants(
      (Array.isArray(data) ? data : []).map(normalizePlant).filter(Boolean),
    );
  } catch (error) {
    console.error(error);
    setLoading(false);
    renderPlants(
      allPlants.filter(
        (p) =>
          String(p.category).toLowerCase() === activeCategory.toLowerCase(),
      ),
    );
  }
}

async function openModal(plant) {
  selectedPlant = plant;
  $("#modalImage").src = plant.image || fallbackImage;
  $("#modalImage").onerror = () => ($("#modalImage").src = fallbackImage);
  $("#modalTitle").textContent = plant.name;
  $("#modalCategory").textContent = plant.category;
  $("#modalDescription").textContent = plant.details || plant.description;
  $("#modalPrice").textContent = plant.price;
  modal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
  try {
    const payload = await fetchJSON(
      `${API}/plant/${encodeURIComponent(plant.id)}`,
    );
    const detail = normalizePlant(unwrap(payload));
    if (detail) {
      selectedPlant = { ...plant, ...detail };
      $("#modalDescription").textContent = detail.details || detail.description;
      $("#modalPrice").textContent = detail.price;
      $("#modalImage").src = detail.image || plant.image || fallbackImage;
    }
  } catch (error) {
    console.warn("Detail request failed; using card data.", error);
  }
}

function closeModal() {
  modal.classList.add("hidden");
  document.body.style.overflow = "";
  selectedPlant = null;
}
$("#modalClose").onclick = closeModal;
$("#modalBackdrop").onclick = closeModal;
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !modal.classList.contains("hidden")) closeModal();
});
$("#modalAdd").onclick = () => {
  if (selectedPlant) {
    addToCart(selectedPlant);
    closeModal();
  }
};

function addToCart(plant) {
  const existing = cart.find((item) => item.id === plant.id);
  if (existing) existing.qty += 1;
  else cart.push({ ...plant, qty: 1 });
  renderCart();
  showToast(`${plant.name} added to cart`);
}
function removeFromCart(id) {
  cart = cart.filter((item) => item.id !== id);
  renderCart();
}
function renderCart() {
  if (!cart.length)
    cartList.innerHTML = '<p class="cart-empty">Your cart is empty.</p>';
  else
    cartList.innerHTML = cart
      .map(
        (item) =>
          `<div class="cart-item"><div><div class="cart-item-name">${escapeHtml(item.name)} ${item.qty > 1 ? `×${item.qty}` : ""}</div><div class="cart-item-price">৳${item.price * item.qty}</div></div><button class="remove-btn" aria-label="Remove ${escapeAttr(item.name)}" data-id="${escapeAttr(item.id)}">×</button></div>`,
      )
      .join("");
  cartList
    .querySelectorAll(".remove-btn")
    .forEach((btn) => (btn.onclick = () => removeFromCart(btn.dataset.id)));
  cartTotal.textContent = cart.reduce(
    (sum, item) => sum + (Number(item.price) || 0) * item.qty,
    0,
  );
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => toast.classList.remove("show"), 1800);
}
$("#treeForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = $("#name").value.trim();
  const count = $("#treeCount").value;
  showToast(`Thank you, ${name}! Your ${count} tree pledge is recorded.`);
  e.target.reset();
});
$("#mobileMenu").onclick = () => $("#mobileNav").classList.toggle("open");
document
  .querySelectorAll("#mobileNav a")
  .forEach((a) => (a.onclick = () => $("#mobileNav").classList.remove("open")));

Promise.all([loadCategories(), loadAllPlants()]);
