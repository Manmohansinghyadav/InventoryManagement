function exportCSV() {
  const items = getItems();
  let csv = "Name,Category,Quantity,Price,Date\n";
  items.forEach(i => {
    csv += `${i.name},${i.category},${i.quantity},${i.price},${i.date}\n`;
  });
  const blob = new Blob([csv], { type: "text/csv" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "inventory.csv";
  link.click();
}

function importCSV(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (event) => {
    const rows = event.target.result.split("\n").slice(1);
    const newItems = rows
      .map(r => r.split(","))
      .filter(r => r.length >= 4 && r[0])
      .map(([name, category, quantity, price, date]) => ({
        name, category, quantity: +quantity, price: +price, date: date || new Date().toLocaleString()
      }));
    const items = [...getItems(), ...newItems];
    saveItems(items);
    renderItems();
  };
  reader.readAsText(file);
}
