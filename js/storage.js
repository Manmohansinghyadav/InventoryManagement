function getItems() {
  return JSON.parse(localStorage.getItem("inventory")) || [];
}

function saveItems(items) {
  localStorage.setItem("inventory", JSON.stringify(items));
}
