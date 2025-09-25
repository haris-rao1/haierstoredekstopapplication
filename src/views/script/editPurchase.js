let editItemIndex = 0;
let allItems = [];

let purchaseInvoiceNumber;

// Get query parameter from URL
function getQueryParam(param) {
  const searchParams = new URLSearchParams(window.location.search);
  return searchParams.get(param);
}

window.addEventListener("DOMContentLoaded", async () => {
  purchaseInvoiceNumber = getQueryParam("purchaseInvoiceNumber");

  if (!purchaseInvoiceNumber) return;

  try {
    const res = await fetch(
      `/inventory/specificPurchase/${encodeURIComponent(purchaseInvoiceNumber)}`
    );
    const data = await res.json();

    if (!res.ok || !data.success) {
      return Swal.fire("Error", "Failed to load purchase data", "error");
    }

    const purchase = data.data;
    // Set main form values
    document.getElementById("dateOfPurchase").value =
      purchase.dateOfPurchase?.substring(0, 10);
    document.getElementById("supplierName").value = purchase.supplierName || "";
    document.getElementById("totalPurchaseAmount").value =
      purchase.totalPurchaseAmount || 0;
    document.getElementById("contact1").value = purchase.contact1;
    document.getElementById("contact2").value = purchase.contact2;

    // Clear existing rows if any
    document.getElementById("editItemsList").innerHTML = "";
    editItemIndex = 0;

    // Add all item rows
    purchase.items.forEach((item) => addEditItemRow(item));
  } catch (error) {
    Swal.fire("Error", "Could not load purchase data", "error");
  }
});

function addEditItemRow(item = {}) {
  const row = document.createElement("tr");
  row.innerHTML = `
    <td class="relative">
      <input type="text" name="items[${editItemIndex}][productName]" class="product-name-input w-full px-4 py-2 border rounded-md" oninput="handleInput(event); filterSuggestions(event)" value="${item.productName || ""}" autocomplete="off">
      <ul class="suggestions-list absolute w-full bg-white border rounded-lg shadow-md mt-1 hidden"></ul>
    </td>
    <td>
      <input type="text" name="items[${editItemIndex}][unitType]" class="w-full px-4 py-2 border rounded-md" value="${item.unitType || ""}" readonly>
      </input>
    </td>
    <td><input type="number" name="items[${editItemIndex}][unitQuantity]" class="w-full px-4 py-2 border rounded-md" value="${item.unitQuantity || 0}" oninput="handleInput(event)"></td>
    <td><input type="number" name="items[${editItemIndex}][quantityInUnit]" class="w-full px-4 py-2 border rounded-md" value="${item.quantityInUnit || 1}" oninput="handleInput(event)"></td>
    <td><input type="number" name="items[${editItemIndex}][totalPieceQuantity]" class="w-full px-4 py-2 border rounded-md" value="${item.totalPieceQuantity || 0}" oninput="handleInput(event)"></td>
    <td><input type="number" name="items[${editItemIndex}][itemAmount]" class="w-full px-4 py-2 border rounded-md" value="${item.itemAmount || 0}" oninput="handleInput(event)"></td>
    <td><input type="number" name="items[${editItemIndex}][totalAmount]" class="w-full px-4 py-2 border rounded-md" value="${item.totalAmount || 0}" readonly></td>
    <td><input type="number" name="items[${editItemIndex}][profitAmountPerItem]" class="w-full px-4 py-2 border rounded-md" value="${item.profitAmountPerItem || 0}"></td>
    <td><input type="number" name="items[${editItemIndex}][reorderLevel]" class="w-full px-4 py-2 border rounded-md" value="${item.reorderLevel || 0}"></td>
    <td><button type="button" onclick="this.closest('tr').remove(); calculateTotalPurchaseAmount()" class="bg-red-500 text-white px-4 py-2 rounded-md">Remove</button></td>
  `;
  document.getElementById("editItemsList").appendChild(row);
  editItemIndex++;
  hideInputs();
}

// Optional: Add event listeners to calculate totalAmount when inputs change
document
  .getElementById("updatePurchase")
  .addEventListener("input", function (e) {
    hideInputs();

    if (
      e.target.matches(
        'input[name*="unitQuantity"], input[name*="quantityInUnit"]'
      )
    ) {
      const row = e.target.closest("tr");
      const unitQuantity =
        parseInt(row.querySelector('input[name*="unitQuantity"]').value) || 0;
      const quantityInUnit =
        parseInt(row.querySelector('input[name*="quantityInUnit"]').value) || 0;
      const totalPieceQuantity = unitQuantity * quantityInUnit;
      row.querySelector('input[name*="totalPieceQuantity"]').value =
        totalPieceQuantity;
    }
    if (
      e.target.matches(
        'input[name*="itemAmount"], input[name*="totalPieceQuantity"],input[name*="unitQuantity"],input[name*="quantityInUnit"]'
      )
    ) {
      updateTotalAmount(e.target);
    }
  });

function hideInputs() {
  document.querySelectorAll("#editItemsList tr").forEach((row) => {
    const unitType = row.querySelector('input[name*="unitType"]').value;
    const quantityInUnitInput = row.querySelector(
      'input[name*="quantityInUnit"]'
    );
    const totalPieceQuantityInput = row.querySelector(
      'input[name*="totalPieceQuantity"]'
    );

    if (unitType === "piece") {
      quantityInUnitInput.style.visibility = "hidden";
      totalPieceQuantityInput.style.visibility = "hidden";
    } else {
      quantityInUnitInput.style.visibility = "visible";
      totalPieceQuantityInput.style.visibility = "visible";
    }
  });
}

function updateTotalAmount(input) {
  const row = input.closest("tr");
  const unitType = row.querySelector('input[name*="unitType"]').value || 0;
  const unitQuantity =
    parseInt(row.querySelector('input[name*="unitQuantity"]').value) || 0;
  const itemAmount =
    parseInt(row.querySelector('input[name*="itemAmount"]').value) || 0;
  const totalPieceQuantity =
    parseInt(row.querySelector('input[name*="totalPieceQuantity"]').value) || 0;
  let totalAmount;
  if (unitType == "piece") {
    totalAmount = itemAmount * totalPieceQuantity;
  } else {
    totalAmount = itemAmount * unitQuantity;
  }

  row.querySelector('input[name*="totalAmount"]').value = totalAmount;
  calculateTotalPurchaseAmount();
}

function calculateTotalPurchaseAmount() {
  let total = 0;
  document
    .querySelectorAll('#editItemsList input[name*="[totalAmount]"]')
    .forEach((input) => {
      total += parseFloat(input.value) || 0;
    });
  document.getElementById("totalPurchaseAmount").value = total;
}

document
  .getElementById("updatePurchase")
  .addEventListener("submit", async function (e) {
    e.preventDefault();
    // Adjust itemAmount based on unitType
    document.querySelectorAll("#itemsList tr").forEach((row) => {
      const unitTypeInput = row.querySelector('select[name*="unitType"]');
      const itemAmountInput = row.querySelector('input[name*="itemAmount"]');
      const quantityInUnitInput = row.querySelector(
        'input[name*="quantityInUnit"]'
      );

      if (unitTypeInput && itemAmountInput && quantityInUnitInput) {
        const unitType = unitTypeInput.value.trim().toLowerCase();
        if (unitType != "piece") {
          const itemAmount = parseInt(itemAmountInput.value) || 0;
          const quantityInUnit = parseInt(quantityInUnitInput.value) || 1;

          const updatedAmount = itemAmount / quantityInUnit;
          itemAmountInput.value = updatedAmount;
        }
      }
    });

    const form = e.target;
    const formData = new FormData(form);
    const formJSON = { items: [] };

    formData.forEach((value, key) => {
      const keys = key.match(/[^\[\]]+/g);
      if (keys[0] === "items") {
        const index = parseInt(keys[1]);
        if (!formJSON.items[index]) formJSON.items[index] = {};
        formJSON.items[index][keys[2]] = value;
      } else {
        formJSON[keys[0]] = value;
      }
    });
    
  Swal.fire({
    title: 'Submitting...',
    allowOutsideClick: false,
    didOpen: () => Swal.showLoading(),
  });

    try {
      const res = await fetch(`/inventory/editPurchase/${encodeURIComponent(purchaseInvoiceNumber)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formJSON),
      });
      const result = await res.json();
      if (result.success) {
        Swal.fire("Success", "Updated Successfully!", "success");
      } else {
        Swal.fire("Error", result.message || "Failed to update.", "error");
      }
    } catch (error) {
      Swal.fire("Error", "Something went wrong!", "error");
    }
  });

// Product name suggestions setup
window.onload = async () => {
  try {
    const res = await fetch("/inventory/productNames");
    const data = await res.json();
    if (res.ok) allItems = data.data.items || [];
  } catch (err) {
    console.error("Error loading product names:", err);
  }
};

function filterSuggestions(event) {
  const input = event.target;
  const query = input.value.trim().toLowerCase();
  const suggestionsList =
    input.parentElement.querySelector(".suggestions-list");
  suggestionsList.innerHTML = "";
  suggestionsList.classList.add("hidden");

  if (!query) return;

  const filtered = allItems.filter((item) =>
    item.toLowerCase().includes(query)
  );
  filtered.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    li.classList.add("px-4", "py-2", "cursor-pointer", "hover:bg-gray-200");
    li.onclick = () => {
      input.value = item;
      suggestionsList.classList.add("hidden");
    };
    suggestionsList.appendChild(li);
  });

  if (filtered.length) suggestionsList.classList.remove("hidden");
}



