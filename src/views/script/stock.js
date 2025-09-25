let stockData = []; // Global variable to store stock data

document.addEventListener('DOMContentLoaded', async () => {
  await loadStockData(); // Load stock on page load
});

async function loadStockData() {
  try {
    const response = await fetch("/inventory/stock");
    const stockItems = await response.json();
    stockData = stockItems.data || []; // Store stock in global variable
    fetchStock(stockData); // Display full stock initially
  } catch (error) {
    console.error("Error loading stock records:", error.message);
  }
}

document.querySelector("#filter").addEventListener("click", filterStock);

document.getElementById("productName").addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    event.preventDefault(); // Prevent form submission or page reload
    filterStock(); // Call the filter function
  }
});

function filterStock() {
  const nameFilter = document.getElementById("productName").value.trim().toLowerCase();
  let filteredStock = stockData; // Use the stored stock data

  if (nameFilter) {
    // Filter by both product type and name
    filteredStock = stockData.filter(item =>
      item.productName?.toLowerCase().includes(nameFilter)
    );
  } 
  fetchStock(filteredStock); // Update table with filtered data
}

function pluralizeUnit(unit, count) {
  if (!unit) return '';
  const lower = unit.toLowerCase();
  if (lower === 'box') return count === 1 ? 'box' : 'boxes';
  if (lower === 'packet') return count === 1 ? 'packet' : 'packets';
  return count === 1 ? unit : unit + 's';
}

function formatStock(totalPieceQuantity, quantityInUnit, unitType) {
  const totalPieces = totalPieceQuantity || 0;
  const unitSize = quantityInUnit || 1;
  const fullUnits = Math.floor(totalPieces / unitSize);
  const remainingPieces = totalPieces % unitSize;

  const unitLabel = pluralizeUnit(unitType, fullUnits);
  const pieceLabel = remainingPieces === 1 ? 'piece' : 'pieces';

  if (remainingPieces > 0) {
    return `${fullUnits} ${unitLabel} & ${remainingPieces} ${pieceLabel}`;
  } else {
    return `${fullUnits} ${unitLabel}`;
  }
}

function fetchStock(filteredStock) {
  const stockTableBody = document.getElementById('stock-table-body');
  stockTableBody.innerHTML = ''; // Clear previous entries

  if (filteredStock.length === 0) {
    stockTableBody.innerHTML = `<tr><td colspan="7" class="py-2 px-4 text-center">No records found</td></tr>`;
    return;
  }

  filteredStock.forEach((item, index) => {
    const formattedStock = formatStock(item.totalPieceQuantity, item.quantityInUnit, item.unitType);

    const row = document.createElement('tr');
    row.innerHTML = `
      <td class="py-2 px-4">${index + 1}</td>
      <td class="py-2 px-4">${item.productName || '-'}</td>
      <td class="py-2 px-4">${formattedStock}</td>
      <td class="py-2 px-4">Rs${(item.costPrice) || '0'}</td>
      <td class="py-2 px-4">Rs${(item.costPrice * item.totalPieceQuantity) || '0'}</td>
      <td class="py-2 px-4">Rs${(item.sellingPrice - item.costPrice) || '0'}</td>
      <td class="py-2 px-4">Rs${parseInt(item.potentialProfit) || '0'}</td>
      <td class="py-2 px-4 flex justify-center">
        <img src="/edit.svg" class="cursor-pointer hover:opacity-75 transition" onclick="editItem('${item.productName}')">
      </td>
    `;
    stockTableBody.appendChild(row);
  });
}

// Redirect to editStock with item name in query parameters
function editItem(productName) {
  window.location.href = `/editStock?item=${encodeURIComponent(productName)}`;
}
