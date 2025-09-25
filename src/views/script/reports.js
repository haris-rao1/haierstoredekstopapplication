let currentFilter = "all"; // Default filter

document.getElementById('generateReport').addEventListener('click', async function () {
  const reportType = document.getElementById('reportType').value;
  const fromDate = document.getElementById('fromDate').value;
  const toDate = document.getElementById('toDate').value;
  const contact1 = document.getElementById("contact1").value;

  const productName=document.getElementById("productName").value;
  const encodedProductName = encodeURIComponent(productName);

  let apiUrl = `/inventory/reports?type=${reportType}`;

  if (fromDate) apiUrl += `&fromDate=${fromDate}`;
  if (toDate) apiUrl += `&toDate=${toDate}`;
  if (contact1) apiUrl += `&contact1=${contact1}`;
  if (productName) apiUrl += `&productName=${encodedProductName}`;

  // Add isPaid filter only if it's not "all"
  if (currentFilter === 'paid') apiUrl += `&isPaid=true`;
  if (currentFilter === 'unpaid') apiUrl += `&isPaid=false`;

  try {
    const response = await fetch(apiUrl);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Something went wrong');
    }

    if (reportType === "purchase") {
      renderPurchaseTable(data.data);
    } else if (!productName) {
      renderSalesTable(data.data);
    }
    else{
      renderSalesTableforSpecficNameType(data.data)
    }
  } catch (error) {
    Swal.fire('Error', error.message, 'error');
  }
});

// Handle filter button clicks
document.getElementById("filterAll").addEventListener("click", () => setActiveFilter("all"));
document.getElementById("filterPaid").addEventListener("click", () => setActiveFilter("paid"));
document.getElementById("filterUnpaid").addEventListener("click", () => setActiveFilter("unpaid"));

function setActiveFilter(filter) {
  currentFilter = filter;

  // Highlight the active button
  const buttons = document.querySelectorAll(".filter-btn");
  buttons.forEach(button => button.classList.remove("active-btn"));

  document.getElementById(`filter${filter.charAt(0).toUpperCase() + filter.slice(1)}`).classList.add("active-btn");

  // Auto-trigger report generation when the filter changes
  document.getElementById('generateReport').click();
}

    
function renderPurchaseTable(data) {
  const viewTable = document.getElementById("viewTable");

  // Ensure the table has the correct structure
  viewTable.innerHTML = `
    <thead>
      <tr class="bg-gray-100">
      <th class="border px-4 py-2">Invoice Number</th>
      <th class="border px-4 py-2">Supplier Name</th>
        <th class="border px-4 py-2">Date</th>
        <th class="border px-4 py-2">Total Amount</th>
        <th class="border px-4 py-2">Paid Amount</th>
        <th class="border px-4 py-2">Fully Paid</th>
        <th class="border px-4 py-2">Reorder Level</th>
        <th class="border px-4 py-2">Number</th>
        <th class="border px-4 py-2">Edit</th>
      </tr>
    </thead>
    <tbody id="reportTableBody" class="bg-white"></tbody>
    <tfoot id="reportTableFooter" class="bg-gray-50 font-bold"></tfoot>
  `;

  const tableBody = document.getElementById("reportTableBody");
  const tableFooter = document.getElementById("reportTableFooter");
  tableBody.innerHTML = "";

  if (data.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="11" class="text-center p-4">No data found</td>
      </tr>`;
    return;
  }

  let totalAmount = 0;
  let totalPaid = 0;

  data.forEach((item) => {
    totalAmount += item.totalAmount || 0;
    totalPaid += item.paidAmount || 0;
    const row = `
      <tr>
        <td class="border px-4 py-2">${item.purchaseInvoiceNumber}</td>
        <td class="border px-4 py-2">${item.supplierName}</td>
        <td class="border px-4 py-2">${new Date(item.dateOfPurchase).toISOString().split("T")[0]}</td>
        <td class="border px-4 py-2">${item.totalAmount || item.totalPurchaseAmount}</td>
        <td class="border px-4 py-2">${item.paidAmount || item.totalPaidAmount}</td>
        <td class="border px-4 py-2">${item.isPaid ? 'Yes' : 'No'}</td> 
        <td class="border px-4 py-2">${item.reorderLevel || ""}</td>
        <td class="border px-4 py-2">${item.contact1}</td>
        <td class="border px-4 py-2">
          <img src="/edit.svg" class="cursor-pointer hover:opacity-75 transition" onclick="editPurchase('${item.purchaseInvoiceNumber}')">
        </td>
      </tr>`;
      
    tableBody.insertAdjacentHTML("beforeend", row);
  });

  const pendingAmount = totalAmount - totalPaid;

  const summaryRow = `
    <tr>
      <td colspan="4" class="border px-4 py-2 text-right">Total:</td>
      <td class="border px-4 py-2">${totalAmount}</td>
      <td class="border px-4 py-2">${totalPaid}</td>
      <td colspan="5" class="border px-4 py-2 text-left">Pending Amount: ${pendingAmount}</td>
    </tr>`;
  
  tableFooter.innerHTML = summaryRow;
}


function renderSalesTable(data) {
  const viewTable = document.getElementById("viewTable");

  // Ensure the table has the correct structure
  viewTable.innerHTML = `
    <thead>
      <tr class="bg-gray-100">
        <th class="border px-4 py-2">Invoice Number</th>
        <th class="border px-4 py-2">Date</th>
        <th class="border px-4 py-2">Customer Name</th>
        <th class="border px-4 py-2">Contact No</th>
        <th class="border px-4 py-2">Fully Paid</th>
        <th class="border px-4 py-2">Sold Items</th>
        <th class="border px-4 py-2">Total Amount</th>
        <th class="border px-4 py-2">Paid Amount</th>
        <th class="border px-4 py-2">Edit</th>
        <th class="border px-4 py-2">Print</th>
      </tr>
    </thead>
    <tbody id="reportTableBody" class="bg-white"></tbody>
    <tfoot id="reportTableFooter" class="bg-gray-50 font-bold"></tfoot>
  `;

  const tableBody = document.getElementById("reportTableBody");
  const tableFooter = document.getElementById("reportTableFooter");
  tableBody.innerHTML = "";

  if (data.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="9" class="text-center p-4">No data found</td>
      </tr>`;
    tableFooter.innerHTML = ""; // Clear footer if no data
    return;
  }

  let totalAmount = 0;
  let totalPaid = 0;

  data.forEach((item) => {
    totalAmount += item.totalAmount || 0;
    totalPaid += item.paidAmount || 0;

    const row = `
      <tr>
        <td class="border px-4 py-2">${item.invoiceNumber}</td>
        <td class="border px-4 py-2">${new Date(item.saleDate).toISOString().split("T")[0]}</td>
        <td class="border px-4 py-2">${item.customerName}</td>
        <td class="border px-4 py-2">${item.contact1}</td>
        <td class="border px-4 py-2">${item.isPaid ? 'Yes' : 'No'}</td>
        <td class="border px-4 py-2">${item.soldProducts.length}</td>
        <td class="border px-4 py-2">${item.totalAmount}</td>
        <td class="border px-4 py-2">${item.paidAmount}</td>
        <td class="border px-4 py-2">
          <img src="/edit.svg" class="cursor-pointer hover:opacity-75 transition" onclick="editSales('${item.invoiceNumber}')">
        </td>
        <td class="border px-4 py-2">
          <img src="/print.svg" class="cursor-pointer hover:opacity-75 transition" onclick="printSales('${item.invoiceNumber}')">
        </td>
      </tr>`;
      
    tableBody.insertAdjacentHTML("beforeend", row);
  });

  const pendingAmount = totalAmount - totalPaid;

  const summaryRow = `
    <tr>
      <td colspan="6" class="border px-4 py-2 text-right">Total:</td>
      <td class="border px-4 py-2">${totalAmount}</td>
      <td class="border px-4 py-2">${totalPaid}</td>
      <td class="border px-4 py-2 text-left">Pending: ${pendingAmount}</td>
    </tr>`;

  tableFooter.innerHTML = summaryRow;
}


function renderSalesTableforSpecficNameType(data) {
  const viewTable = document.getElementById("viewTable");
  // Ensure the table has the correct structure
  viewTable.innerHTML = `
    <thead>
      <tr class="bg-gray-100">
      <th class="border px-4 py-2">Invoice Number</th>
      <th class="border px-4 py-2">Product Name</th>
        <th class="border px-4 py-2">Date</th>
        <th class="border px-4 py-2">Customer Name</th>
        <th class="border px-4 py-2">Contact No</th>
        <th class="border px-4 py-2">Sold Items</th>
        <th class="border px-4 py-2">Purchase Price</th>
        <th class="border px-4 py-2">Sale Price</th>
        <th class="border px-4 py-2">Discount Amount</th>
      </tr>
    </thead>
    <tbody id="reportTableBody" class="bg-white"></tbody>
    <tfoot id="reportTableFooter" class="bg-gray-50 font-bold"></tfoot>
  `;

  const tableBody = document.getElementById("reportTableBody");
  const tableFooter = document.getElementById("reportTableFooter");
  tableBody.innerHTML = "";

  if (data.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="9" class="text-center p-4">No data found</td>
      </tr>`;
    tableFooter.innerHTML = ""; // Clear footer if no data
    return;
  }

  data.forEach((item) => {

    const row = `
      <tr>
        <td class="border px-4 py-2">${item.invoiceNumber}</td>
        <td class="border px-4 py-2">${item.productName}</td>
        <td class="border px-4 py-2">${new Date(item.saleDate).toISOString().split("T")[0]}</td>
        <td class="border px-4 py-2">${item.customerName}</td>
        <td class="border px-4 py-2">${item.contact1}</td>
        <td class="border px-4 py-2">${item.quantity}</td>
        <td class="border px-4 py-2">${item.purchasePerItem}</td>
        <td class="border px-4 py-2">${item.customerSalePrice}</td>
        <td class="border px-4 py-2">${item.discountAmount || " "}</td>
      </tr>`;
    tableBody.insertAdjacentHTML("beforeend", row);
  });
}

document.getElementById("downloadExcel").addEventListener("click", async () => {
  const table = document.getElementById("viewTable");
  if (!table) return Swal.fire("Error", "Table not found", "error");

  const result = await window.excelAPI.exportHtmlTable(table.outerHTML);

  if (result.success) {
    Swal.fire("Success", `Excel saved to: ${result.path}`, "success");
  } else {
    Swal.fire("Error", result.message || "Export failed", "error");
  }
});
 
function editPurchase(purchaseInvoiceNumber){
  window.location.href = `/editPurchase?purchaseInvoiceNumber=${encodeURIComponent(purchaseInvoiceNumber)}`;
}
 

function editSales(invoiceNumber){
  window.location.href = `/editSales?purchaseInvoiceNumber=${encodeURIComponent(invoiceNumber)}`;
}


function printSales(invoiceNumber) {
  if (invoiceNumber) {
    fetch(`/inventory/getSale?invoiceNumber=${invoiceNumber}`)
      .then(response => response.json())
      .then(data => {
        if (data.error) {
          Swal.fire('Error', data.message || 'Error', 'error');
          return;
        } else {
          printVoucher(data.data);
        }
      })
      .catch(error => {
        Swal.fire('Error', 'An error occurred while fetching sale data', 'error');
      });
  }
}

function printVoucher(data){
  const printWindow = window.open('', '', 'width=900,height=600');

  // Format the date and time
  const date = new Date(data.saleDate);
const formattedDate = date.toISOString().split("T")[0]; // "2025-03-06"

  const formattedTime = new Date(data.createdAt).toLocaleTimeString();

  // Generate table rows for sold products
  let itemsHtml = data.soldProducts.map(item => `
      <tr>
          <td>${item.productName}</td>
          <td class="text-right">${item.quantity}</td>
          <td class="text-right">${item.sellingPrice}</td>
          <td class="text-right">${item.discountPercentage || "0%"}</td>
          <td class="text-right">${item.sellingPrice-item.customerSalePrice}</td>
          <td class="text-right">${item.totalPrice}</td>
      </tr>
  `).join('');
  printWindow.document.write(`
    <html>
      <head>
        <title>Print Voucher</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; text-align: center; }
          table { width: 100%; border-collapse: collapse; margin-top: 10px; }
          th, td { border: 1px solid black; padding: 6px; text-align: right; }
          th { background-color: #4CAF50; color: white; text-align: center; }
          h2 { margin-bottom: 5px; }
          .text-left { text-align: left; }
          .total-line { font-weight: bold; }
        </style>
      </head>
      <body>
        <div id="receipt" class="w-72 bg-white p-4 shadow-md border border-gray-300 text-sm">
          <h2>Haier Store</h2>
          <p>03438856701 | Haier store near nadra office zaman chowk dadyal azad kashmir.</p>
          <hr>
          <p><strong>Invoice Number:</strong> ${data.invoiceNumber}</p>
          <p><strong>Customer Name:</strong> ${data.customerName}</p>
          <p><strong>Customer Number:</strong> ${data.contact1}</p>
          <p><strong>Date:</strong> ${formattedDate} | <strong>Time:</strong> ${formattedTime}</p>
          <hr>

          <table>
              <thead>
                  <tr>
                      <th class="text-left">Item</th>
                      <th>Qty</th>
                      <th>Rate</th>
                      <th>Discount %</th>
                      <th>Discount Amount</th>
                      <th>Total Price</th>
                  </tr>
              </thead>
              <tbody>
                  ${itemsHtml}
              </tbody>
          </table>

          <hr>
          <p class="total-line"><span>Total Bill:</span> Rs ${data.totalAmount}</p>
          <p class="total-line"><span>Paid Amount:</span> Rs ${data.paidAmount}</p>
          <p class="total-line"><span>Remaining Amount:</span> Rs ${data.totalAmount-data.paidAmount}</p>
          <hr>

          <p class="text-center font-bold mt-4">Thank you for visiting!</p>
          <p class="text-center text-xs">Haier Store</p>
        </div>
        <script>
          window.onload = function() {
            window.print();
            window.close();
          };
        </script>
      </body>
    </html>
  `);

  printWindow.document.close();
}