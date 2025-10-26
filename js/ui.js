function renderItems(sortBy = "name", search = "") {
  const tbody = document.querySelector("#inventoryTable tbody");
  let items = getItems();

  if (search) {
    items = items.filter(i => i.name.toLowerCase().includes(search.toLowerCase()));
  }

  items.sort((a, b) => (a[sortBy] > b[sortBy] ? 1 : -1));

  tbody.innerHTML = "";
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
      <td><button onclick="deleteItem(${i})">Delete</button></td>
    `;
    tbody.appendChild(tr);
  });

  document.getElementById("totalSkus").textContent = items.length;
  document.getElementById("totalQty").textContent = totalQty;
  document.getElementById("totalValue").textContent = `₹${totalValue.toFixed(2)}`;
  document.getElementById("lowStock").textContent = lowCount;

  renderCategorySummary(items);
}

function renderCategorySummary(items) {
  const summary = document.getElementById("categorySummary");
  const categories = {};
  items.forEach(item => {
    if (!categories[item.category]) categories[item.category] = { count: 0, value: 0 };
    categories[item.category].count++;
    categories[item.category].value += item.price * item.quantity;
  });
  summary.innerHTML = "";
  for (const [cat, data] of Object.entries(categories)) {
    const li = document.createElement("li");
    li.textContent = `${cat}: ${data.count} items — ₹${data.value.toFixed(2)}`;
    summary.appendChild(li);
  }
}
