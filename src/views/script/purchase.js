let itemIndex = 1;

// Function to add a new item row
function addItem() {
  const newRow = document.createElement('tr');
  newRow.innerHTML = `
            <td class="relative">
  <input type="text" name="items[${itemIndex}][productName]"
         class="product-name-input w-full px-4 py-2 border border-gray-300 rounded-md"
         oninput="handleInput(event); filterSuggestions(event)" autocomplete="off">

  <ul class="suggestions-list absolute w-full bg-white border border-gray-200 rounded-lg shadow-md mt-1 hidden"></ul>
</td>

            <td>
                <select name="items[${itemIndex}][unitType]" class="w-full px-4 py-2 border border-gray-300 rounded-md">
                    <option value="piece">Piece</option>
                    <option value="box">Box</option>
                    <option value="packet">Packet</option>
                </select>
            </td>
            <td>
                <input type="number" name="items[${itemIndex}][unitQuantity]" required class="w-full px-4 py-2 border border-gray-300 rounded-md" min="1" oninput="handleInput(event)" autocomplete="off">
            </td>
            <td>
                <input type="number" name="items[${itemIndex}][quantityInUnit]" required class="w-full px-4 py-2 border border-gray-300 rounded-md" value="1" oninput="handleInput(event)" autocomplete="off">
            </td>
            
            <td>
                <input type="number" name="items[${itemIndex}][totalPieceQuantity]" required class="w-full px-4 py-2 border border-gray-300 rounded-md" oninput="handleInput(event)" autocomplete="off">
            </td>
            <td>
                <input type="number" name="items[${itemIndex}][itemAmount]" required class="w-full px-4 py-2 border border-gray-300 rounded-md" oninput="handleInput(event)" autocomplete="off">
            </td>
            <td>
                <input type="number" name="items[${itemIndex}][totalAmount]" required class="w-full px-4 py-2 border border-gray-300 rounded-md" readonly autocomplete="off">
            </td>
            <td>
                <input type="number" name="items[${itemIndex}][profitAmountPerItem]" required  class="w-full px-4 py-2 border border-gray-300 rounded-md"  autocomplete="off">
            </td>
            <td>
                <input type="number" name="items[${itemIndex}][reorderLevel]" class="w-full px-4 py-2 border border-gray-300 rounded-md"  autocomplete="off">
            </td>
            <td>
                <button type="button" class="bg-red-500 text-white px-4 py-2 rounded-md" onclick="removeItem(this)">Remove</button>
            </td>
        `;
  document.getElementById('itemsList').appendChild(newRow);
  itemIndex++;
  hideInputs()
}

// Function to remove an item row
function removeItem(button) {
  const row = button.closest('tr');
  row.remove();
}

// Optional: Add event listeners to calculate totalAmount when inputs change
document.getElementById('purchaseForm').addEventListener('input', function (e) {
  hideInputs()

  if (e.target.matches('input[name*="unitQuantity"], input[name*="quantityInUnit"]')) {
    const row = e.target.closest('tr');
    const unitQuantity = parseInt(row.querySelector('input[name*="unitQuantity"]').value) || 0;
    const quantityInUnit = parseInt(row.querySelector('input[name*="quantityInUnit"]').value) || 0;
    const totalPieceQuantity = unitQuantity * quantityInUnit;
    row.querySelector('input[name*="totalPieceQuantity"]').value = totalPieceQuantity;
  }
  if (e.target.matches('input[name*="itemAmount"], input[name*="totalPieceQuantity"],input[name*="unitQuantity"],input[name*="quantityInUnit"]')) {
    updateTotalAmount(e.target);
  }
});

function updateTotalAmount(input) {
  const row = input.closest('tr');
  const unitType = (row.querySelector('select[name*="unitType"]').value) || 0;
  const unitQuantity = parseInt(row.querySelector('input[name*="unitQuantity"]').value) || 0;
  const itemAmount = parseInt(row.querySelector('input[name*="itemAmount"]').value) || 0;
  const totalPieceQuantity = parseInt(row.querySelector('input[name*="totalPieceQuantity"]').value) || 0;
  let totalAmount;
if(unitType=="piece"){
   totalAmount = itemAmount * totalPieceQuantity;
}
else{
  totalAmount=itemAmount * unitQuantity;
}

  row.querySelector('input[name*="totalAmount"]').value = totalAmount;
  calculateTotalPurchaseAmount();
}


// set date to default
document.addEventListener("DOMContentLoaded", updateDate)
function updateDate() {
  hideInputs()
  let now = new Date();
  now.setHours(now.getHours() + 5); // Adjust for Pakistan Standard Time (UTC+5)
  let today = now.toISOString().split('T')[0]; // Format as YYYY-MM-DD
  document.getElementById("dateOfPurchase").value = today;
};

function hideInputs(){
  document.querySelectorAll('#itemsList tr').forEach(row => {
    const unitTypeInput = row.querySelector('select[name*="unitType"]');
    const quantityInUnitInput = row.querySelector('input[name*="quantityInUnit"]');
    const totalPieceQuantityInput = row.querySelector('input[name*="totalPieceQuantity"]');

    if (unitTypeInput && quantityInUnitInput && totalPieceQuantityInput) {
      const unitType = unitTypeInput.value.trim().toLowerCase();

      if (unitType === 'piece') {
        quantityInUnitInput.style.visibility = 'hidden';
        totalPieceQuantityInput.style.visibility = 'hidden';
      } else {
        quantityInUnitInput.style.visibility = 'visible';
        totalPieceQuantityInput.style.visibility = 'visible';
      }
    }
  });
}
function calculateTotalPurchaseAmount() {
  let grandTotal = 0;
  document.querySelectorAll('input[name*="[totalAmount]"]').forEach(input => {
    grandTotal += parseFloat(input.value) || 0;
  });
  document.getElementById('totalPurchaseAmount').value = grandTotal;
}

document.getElementById('purchaseForm').addEventListener('submit', function (e) {
  e.preventDefault(); 

  // Adjust itemAmount based on unitType
  document.querySelectorAll('#itemsList tr').forEach(row => {
    const unitTypeInput = row.querySelector('select[name*="unitType"]');
    const itemAmountInput = row.querySelector('input[name*="itemAmount"]');
    const quantityInUnitInput = row.querySelector('input[name*="quantityInUnit"]');

    if (unitTypeInput && itemAmountInput && quantityInUnitInput) {
      const unitType = unitTypeInput.value.trim().toLowerCase();
      if (unitType !== 'piece') {
        const itemAmount = parseFloat(itemAmountInput.value) || 0;
        const quantityInUnit = parseInt(quantityInUnitInput.value) || 1;
        const updatedAmount = itemAmount / quantityInUnit;
        itemAmountInput.value = updatedAmount;
      }
    }
  });

  Swal.fire({
    title: 'Submitting...',
    allowOutsideClick: false,
    didOpen: () => Swal.showLoading(),
  });

  const form = document.getElementById('purchaseForm');
  const formData = new FormData(form);
  const formJSON = { items: [] };

  formData.forEach((value, key) => {
    const keys = key.match(/[^[\]]+/g);
    if (keys[0] === 'items') {
      const index = parseInt(keys[1], 10);
      if (!formJSON.items[index]) {
        formJSON.items[index] = {};
      }
      formJSON.items[index][keys[2]] = value;
    } else {
      formJSON[keys[0]] = value;
    }
  });

  // ✅ Filter out null/undefined items
  formJSON.items = formJSON.items.filter(item => item != null);


  fetch('/inventory/purchase', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(formJSON),
  })
  .then(res => res.json())
  .then(response => {
    if (response.success) {
      Swal.fire('Success', 'Added Successfully!', 'success');
      form.reset();
      itemIndex = 0;
      updateDate();
      document.getElementById('itemsList').innerHTML = '';
      document.querySelectorAll('#purchaseForm input, #purchaseForm select').forEach(el => {
        el.classList.remove('border-red-500', 'border-green-500', 'text-green-500');
      });
    } else {
      throw new Error();
    }
  })
  .catch(error => {
    Swal.fire('Error', error.message || JSON.stringify(error), 'error');
  });
});


window.onload = async function () {
  try {
    const response = await fetch(`/inventory/productNames`);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.data.message || "Failed to load product list");
    }

    allItems = data.data.items; // Store items for local filtering
  } catch (error) {
    console.error("Error loading products:", error);
  } 
};

// Function to filter suggestions locally
function filterSuggestions(event) {
  const input = event.target;
  const query = input.value.trim().toLowerCase();

  // Find the nearest .suggestions-list element (ul next to the input)
  const suggestionsList = input.parentElement.querySelector(".suggestions-list");

  // Clear previous suggestions
  suggestionsList.innerHTML = "";
  suggestionsList.classList.add("hidden");

  if (query.length === 0) return;

  const filteredItems = allItems.filter(item => item.toLowerCase().includes(query));

  if (filteredItems.length > 0) {
    filteredItems.forEach(item => {
      const li = document.createElement("li");
      li.textContent = item;
      li.classList.add("px-4", "py-2", "cursor-pointer", "hover:bg-gray-200");

      li.addEventListener("click", () => {
        input.value = item;
        suggestionsList.classList.add("hidden");

        if (window.location.pathname.includes("sales")) {
          fetchStockData(); // Assuming it uses the selected item
        }
      });
 
      suggestionsList.appendChild(li);
    });

    suggestionsList.classList.remove("hidden");
  }
}