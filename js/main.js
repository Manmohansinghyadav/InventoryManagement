// ===== MAIN.JS =====
document.addEventListener("DOMContentLoaded", () => {
  renderItems();

  // Elements
  const addBtn = document.getElementById("addItemBtn");
  const modal = document.getElementById("addItemModal");
  const closeBtn = modal.querySelector(".close");
  const modalForm = document.getElementById("modalAddForm");
  const searchBox = document.getElementById("searchBox");
  const sortSelect = document.getElementById("sortSelect");

  // Open modal
  addBtn.addEventListener("click", () => {
    modal.style.display = "block";
  });

  // Close modal
  closeBtn.addEventListener("click", () => modal.style.display = "none");
  window.addEventListener("click", e => {
    if (e.target === modal) modal.style.display = "none";
  });

  // Handle modal form submit
  modalForm.addEventListener("submit", e => {
    e.preventDefault();
    addItemFromModal();
    modalForm.reset();
    modal.style.display = "none";
  });

  // Search and sort
  searchBox.addEventListener("input", () => renderItems(sortSelect.value, searchBox.value));
  sortSelect.addEventListener("change", () => renderItems(sortSelect.value, searchBox.value));
});

// ===== LOCAL STORAGE =====
function getItems() {
  return JSON.parse(localStorage.getItem("inventory")) || [];
}

function saveItems(items) {
  localStorage.setItem("inventory", JSON.stringify(items));
}

// ===== ADD ITEM FROM MODAL =====
function addItemFromModal() {
  const name = document.getElementById("modalName").value.trim();
  const category = document.getElementById("modalCategory").value.trim();
  const quantity = parseInt(document.getElementById("modalQuantity").value);
  const price = parseFloat(document.getElementById("modalPrice").value);

  if (!name || !category || quantity <= 0 || price <= 0) {
    return alert("Please enter valid values!");
  }

  const items = getItems();
  items.push({ name, category, quantity, price, date: new Date().toLocaleString() });
  saveItems(items);
  renderItems();
}

// ===== DELETE ITEM =====
function deleteItem(index) {
  const items = getItems();
  if (confirm("Delete this item?")) {
    items.splice(index, 1);
    saveItems(items);
    renderItems();
  }
}

// ===== RENDER ITEMS =====
function renderItems(sortBy = "name", search = "") {
  const tbody = document.querySelector("#inventoryTable tbody");
  let items = getItems();

  // FILTER
  if (search) {
    items = items.filter(item => item.name.toLowerCase().includes(search.toLowerCase()));
  }

  // SORT
  items.sort((a, b) => {
    if (sortBy === "quantity" || sortBy === "price") return a[sortBy] - b[sortBy];
    return a[sortBy].localeCompare(b[sortBy]);
  });

  // CLEAR TABLE
  tbody.innerHTML = "";

  if (items.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; color:red;">No items found</td></tr>`;
    renderCategorySummary([]);
    updateSummary({ totalSkus: 0, totalQty: 0, totalValue: 0, lowCount: 0 });
    return;
  }

  // TABLE ROWS
  let totalQty = 0, totalValue = 0, lowCount = 0;

  items.forEach((item, i) => {
    const total = item.price * item.quantity;
    totalQty += item.quantity;
    totalValue += total;
    if (item.quantity < 10) lowCount++;

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${i + 1}</td>
      <td>${item.name}</td>
      <td>${item.category}</td>
      <td class="${item.quantity < 10 ? 'low-stock' : ''}">${item.quantity}</td>
      <td>₹${item.price.toFixed(2)}</td>
      <td>₹${total.toFixed(2)}</td>
      <td>${item.date}</td>
      <td><button class="delete-btn" onclick="deleteItem(${i})">Delete</button></td>
    `;
    tbody.appendChild(tr);
  });

  // UPDATE SUMMARY
  updateSummary({ totalSkus: items.length, totalQty, totalValue, lowCount });

  // UPDATE CATEGORY
  renderCategorySummary(items);
}

// ===== UPDATE SUMMARY CARDS =====
function updateSummary({ totalSkus, totalQty, totalValue, lowCount }) {
  document.getElementById("totalSkus").textContent = totalSkus;
  document.getElementById("totalQty").textContent = totalQty;
  document.getElementById("totalValue").textContent = `₹${totalValue.toFixed(2)}`;
  document.getElementById("lowStock").textContent = lowCount;
}

// ===== CATEGORY SUMMARY =====
function renderCategorySummary(items) {
  const summary = document.getElementById("categorySummary");
  summary.innerHTML = "";

  const categories = {};
  items.forEach(item => {
    if (!categories[item.category]) categories[item.category] = { count: 0, value: 0 };
    categories[item.category].count++;
    categories[item.category].value += item.price * item.quantity;
  });

  for (const [cat, data] of Object.entries(categories)) {
    const li = document.createElement("li");
    li.textContent = `${cat}: ${data.count} items — ₹${data.value.toFixed(2)}`;
    summary.appendChild(li);
  }
}
