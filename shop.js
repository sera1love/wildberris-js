let catalog = document.querySelector("#catalog");
let counter = document.querySelector("#counter");
let container = document.querySelector("#products-list");
let categoryButtons = document.querySelectorAll(".category");
let sortButtons = document.querySelectorAll(".sort");

let selectedCategory = "Все товары";
let sortDirection = "";
let allProducts = [];

let productss = [];

async function loadProducts() {
  try {
    const response = await fetch("./products.json");
    const data = await response.json();
    productss = data.products;
    updateCatalog();
  } catch (error) {
    console.error("Ошибка загрузки продуктов:", error);
  }
}

loadProducts();

let searchQuery = "";
let priceFrom = null;
let priceTo = null;
let selectedId = 0;
let cart = [];

let notice = document.querySelector("#notice");
let details = document.querySelector("#details");
let cartBox = document.querySelector("#cart");
let positionsValue = document.querySelector("#positions");
let unitsValue = document.querySelector("#units");
let totalValue = document.querySelector("#total");
let searchInput = document.querySelector("#search");
let minInput = document.querySelector("#minPrice");
let maxInput = document.querySelector("#maxPrice");
let detailIdInput = document.querySelector("#detailId");
let cartIdInput = document.querySelector("#cartId");

function filterByCategory() {
  let result = [];
  for (let i = 0; i < productss.length; i++) {
    let product = productss[i];
    if ((selectedCategory === "Все товары" || product.category === selectedCategory) &&
        (searchQuery === "" || product.name.toLowerCase().includes(searchQuery)) &&
        (priceFrom === null || product.price >= priceFrom) &&
        (priceTo === null || product.price <= priceTo)) {
      result.push(product);
    }
  }
  return result;
}

function sortByPrice(list) {
  let copy = [];
  for (let i = 0; i < list.length; i++) {
    copy.push(list[i]);
  }
  if (sortDirection === "asc") {
    copy.sort(function (a, b) { return a.price - b.price; });
  }
  if (sortDirection === "desc") {
    copy.sort(function (a, b) { return b.price - a.price; });
  }
  return copy;
}

function showInfo(list) {
  catalog.textContent = "";
  catalog.className = "";
  counter.textContent = `Всего товаров: ${list.length}`;

  if (list.length === 0) {
    catalog.textContent = "Товары не найдены";
    catalog.className = "empty";
    return;
  }

  list.forEach((product) => {
    const card = document.createElement("div");
    card.className = product.id === selectedId ? "product selected" : "product";

    card.innerHTML = `
      <span class="name">${product.name}</span>
      <span class="category-label">${product.category}</span>
      <span class="price">${product.price.toLocaleString("ru-RU")} р</span>
      <button class="more">Подробнее</button>
    `;

    card.querySelector(".more").addEventListener("click", () => {
      selectProduct(product.id);
    });

    catalog.appendChild(card);
  });
}


function updateCatalog() {
  showInfo(sortByPrice(filterByCategory()));
}

function setActive(buttons, button) {
  for (let i = 0; i < buttons.length; i++) {
    buttons[i].classList.remove("active");
  }
  if (button !== null) {
    button.classList.add("active");
  }
}

function setNotice(text, type) {
  notice.textContent = text;
  notice.className = "notice " + type;
}

function findProduct(id) {
  for (let i = 0; i < productss.length; i++) {
    if (productss[i].id === id) {
      return productss[i];
    }
  }
  return null;
}

function findCartItem(id) {
  for (let i = 0; i < cart.length; i++) {
    if (cart[i].productId === id) {
      return cart[i];
    }
  }
  return null;
}

function showDetails() {
  let product = findProduct(selectedId);
  if (product === null) {
    details.textContent = "Товар не выбран";
    return;
  }
  details.textContent = product.name + "\nID " + product.id + " | " + product.category + " | " + product.price.toLocaleString("ru-RU") + " ₽";
}

function selectProduct(id) {
  let product = findProduct(id);
  if (product === null) {
    selectedId = 0;
    detailIdInput.value = "";
    showDetails();
    updateCatalog();
    setNotice("Товар с ID " + id + " не найден. Выбор сброшен.", "error");
    return;
  }
  selectedId = product.id;
  detailIdInput.value = product.id;
  showDetails();
  updateCatalog();
  setNotice("Выбран товар: " + product.name + ".", "ok");
}

function addToCart() {
  let product = findProduct(selectedId);
  if (product === null) {
    setNotice("Сначала выберите товар: нажмите «Подробнее» или введите ID.", "error");
    return;
  }
  let item = findCartItem(product.id);
  if (item === null) {
    cart.push({ productId: product.id, quantity: 1 });
  } else {
    item.quantity += 1;
  }
  showCart();
  setNotice(product.name + " добавлен в корзину.", "ok");
}

function changeQty(id, step) {
  let item = findCartItem(id);
  if (item === null) {
    setNotice("Товара с ID " + id + " нет в корзине. Данные не изменились.", "error");
    return;
  }
  if (item.quantity === 1 && step === -1) {
    removeItem(id);
    return;
  }
  item.quantity += step;
  showCart();
  setNotice("Количество изменено.", "ok");
}

function removeItem(id) {
  let rest = [];
  let found = false;
  for (let i = 0; i < cart.length; i++) {
    if (cart[i].productId === id) {
      found = true;
    } else {
      rest.push(cart[i]);
    }
  }
  if (!found) {
    setNotice("Товара с ID " + id + " нет в корзине. Данные не изменились.", "error");
    return;
  }
  cart = rest;
  showCart();
  setNotice("Позиция удалена из корзины.", "ok");
}

function clearCart() {
  cart = [];
  showCart();
  setNotice("Корзина очищена. Каталог и фильтры не изменились.", "ok");
}

function showCart() {
  let text = "";
  let units = 0;
  let total = 0;
  for (let i = 0; i < cart.length; i++) {
    let product = findProduct(cart[i].productId);
    let quantity = cart[i].quantity;
    let sum = product.price * quantity;
    units += quantity;
    total += sum;
    text += "ID " + product.id + " | " + product.name + " | " + product.price.toLocaleString("ru-RU") + " ₽ × " + quantity + " = " + sum.toLocaleString("ru-RU") + " ₽\n";
  }
  if (cart.length === 0) {
    cartBox.textContent = "Корзина пуста";
  } else {
    cartBox.textContent = text;
  }
  positionsValue.textContent = cart.length;
  unitsValue.textContent = units;
  totalValue.textContent = total.toLocaleString("ru-RU") + " р";
}

function readPrice(input) {
  let text = input.value.trim();
  if (text === "") {
    return null;
  }
  return Number(text);
}

function applyFilters() {
  let from = readPrice(minInput);
  let to = readPrice(maxInput);
  if (from !== null && (!Number.isFinite(from) || from < 0)) {
    setNotice("Цена 'от' должна быть неотрицательным числом. Фильтр не применён.", "error");
    return;
  }
  if (to !== null && (!Number.isFinite(to) || to < 0)) {
    setNotice("Цена 'до' должна быть неотрицательным числом. Фильтр не применён.", "error");
    return;
  }
  if (from !== null && to !== null && from > to) {
    setNotice("Минимальная цена не может быть, больше максимальной. Фильтр не применён.", "error");
    return;
  }
  searchQuery = searchInput.value.trim().toLowerCase();
  priceFrom = from;
  priceTo = to;
  updateCatalog();
  setNotice("Фильтры применены.", "ok");
}

function resetFilters() {
  searchInput.value = "";
  minInput.value = "";
  maxInput.value = "";
  searchQuery = "";
  priceFrom = null;
  priceTo = null;
  selectedCategory = "Все товары";
  sortDirection = "";
  setActive(categoryButtons, allBtn);
  setActive(sortButtons, null);
  updateCatalog();
  setNotice("Фильтры сброшены. Корзина сохранена.", "ok");
}

function cartAction(step) {
  let text = cartIdInput.value.trim();
  let id = Number(text);
  if (text === "" || !Number.isFinite(id)) {
    setNotice("Введите числовой ID позиции корзины.", "error");
    return;
  }
  if (step === 0) {
    removeItem(id);
  } else {
    changeQty(id, step);
  }
}

let allBtn = document.querySelector("#all");
let electronicsBtn = document.querySelector("#electronics");
let clothesBtn = document.querySelector("#clothes");
let homeBtn = document.querySelector("#home");
let ascBtn = document.querySelector("#asc");
let descBtn = document.querySelector("#desc");

allBtn.addEventListener("click", function () {
  selectedCategory = "Все товары";
  setActive(categoryButtons, allBtn);
  updateCatalog();
});

electronicsBtn.addEventListener("click", function () {
  selectedCategory = "Электроника";
  setActive(categoryButtons, electronicsBtn);
  updateCatalog();
});

clothesBtn.addEventListener("click", function () {
  selectedCategory = "Одежда";
  setActive(categoryButtons, clothesBtn);
  updateCatalog();
});

homeBtn.addEventListener("click", function () {
  selectedCategory = "Дом";
  setActive(categoryButtons, homeBtn);
  updateCatalog();
});

ascBtn.addEventListener("click", function () {
  sortDirection = "asc";
  setActive(sortButtons, ascBtn);
  updateCatalog();
});

descBtn.addEventListener("click", function () {
  sortDirection = "desc";
  setActive(sortButtons, descBtn);
  updateCatalog();
});

document.querySelector("#apply").addEventListener("click", applyFilters);
document.querySelector("#reset").addEventListener("click", resetFilters);
document.querySelector("#addBtn").addEventListener("click", addToCart);
document.querySelector("#clearBtn").addEventListener("click", clearCart);
document.querySelector("#cartPlus").addEventListener("click", function () { cartAction(1); });
document.querySelector("#cartMinus").addEventListener("click", function () { cartAction(-1); });
document.querySelector("#cartRemove").addEventListener("click", function () { cartAction(0); });

document.querySelector("#detailBtn").addEventListener("click", function () {
  let text = detailIdInput.value.trim();
  let id = Number(text);
  if (text === "" || !Number.isFinite(id)) {
    setNotice("Введите числовой ID товара.", "error");
    return;
  }
  selectProduct(id);
});

updateCatalog();
showDetails();
showCart();
