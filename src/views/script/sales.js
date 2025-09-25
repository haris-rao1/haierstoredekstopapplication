let typingTimer;
const typingDelay = 300; // Delay in milliseconds
let costPriceGlobal = 0;
let soldProducts = [];
let totalAmount=0;
let totalAmountWithPreviousAmount=0;
let purchasePerItem;
let discountInput;
let discountPerItem;
let discountAmount;
let paidAmount=0;
let previousRemainingBalance=0;
let customerSalePrice;
let productType;
// Load product names for suggestions
let allItems = [];
let voucherData;
document.addEventListener("DOMContentLoaded",updateDate)

function updateDate() {
  let now = new Date();
  now.setHours(now.getHours() + 5); // Adjust for Pakistan Standard Time (UTC+5)
  let today = now.toISOString().split('T')[0]; // Format as YYYY-MM-DD
  document.getElementById("dateOfSale").value = today;
};
// show and hide customer payment section
document.getElementById("showDetailsCheckbox").addEventListener("change", function () {
  const section = document.getElementById("customerPaymentSection");
  section.classList.toggle("hidden", !this.checked);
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
  const query = event.target.value.trim().toLowerCase();
  const suggestionsList = document.getElementById("suggestionsList");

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
        document.getElementById("productName").value = item;
        suggestionsList.classList.add("hidden");
          fetchStockData();
      });
      suggestionsList.appendChild(li);
    });

    suggestionsList.classList.remove("hidden");
  }
}

// Hide suggestions when clicking outside
document.addEventListener("click", (event) => {
  const suggestionsList = document.getElementById("suggestionsList");
  const inputBox = document.getElementById("productName");

  if (!suggestionsList.contains(event.target) && event.target !== inputBox) {
    suggestionsList.classList.add("hidden");
  }
});


 
// Fetch stock data
async function fetchStockData() {
  const productName = document.getElementById("productName").value.trim();
  if (productName === "") return;

  try {
    const response = await fetch(`/inventory/specificStock/${encodeURIComponent(productName)}`);
    if (!response.ok) {
      throw new Error("Stock data not found");
    }

    const data = await response.json();
 
    costPriceGlobal = (data.data.sellingPrice) || 0;
    document.getElementById("stockavailable").value = data.data.totalPieceQuantity || 0;
    purchasePerItem= data.data.costPrice || 0;

    // Ensure correct min/max constraints
    document.getElementById("quantitySold").max = data.data.totalPieceQuantity;
    document.getElementById("sellingPrice").min = costPriceGlobal;

  } catch (error) {
    document.getElementById("stockavailable").value = 0;
  }
}

// Validate quantity input
document.getElementById("quantitySold").addEventListener("input", function () {
  let quantityInput = document.getElementById("quantitySold");
  let stockAvailable = parseInt(document.getElementById("stockavailable").value) || 0;

  let enteredQuantity = parseInt(quantityInput.value) || 0;

  if (enteredQuantity < 0) {
    quantityInput.value = 0;
  } else if (enteredQuantity > stockAvailable) {
    quantityInput.value = stockAvailable;
  }
  document.getElementById("sellingPrice").value=(costPriceGlobal);
  updateTotalPrice(); // Update total price dynamically
});

// Validate selling price input
document.getElementById("sellingPrice").addEventListener("input", function () {
  clearTimeout(typingTimer);

  typingTimer = setTimeout(() => {
    let sellingPrice = document.getElementById("sellingPrice");
    let enteredSellingPrice = sellingPrice.value || 0;
    sellingPrice.classList.remove('border-red-500');
    sellingPrice.classList.add('border-gray-200');

    if (enteredSellingPrice < costPriceGlobal) {
      sellingPrice.classList.remove('border-gray-200');
      sellingPrice.classList.add('border-red-500'); 
    }

    updateTotalPrice(); // Update total price dynamically
  }, typingDelay);
});
document.getElementById("discountPerItem").addEventListener("input",updateTotalPrice);

// Function to update total price
function updateTotalPrice() {
  let quantitySold = parseInt(document.getElementById("quantitySold").value) || 0;
  let sellingPrice = parseInt(document.getElementById("sellingPrice").value) || 0;
   discountInput = document.getElementById('discountPerItem').value;
  discountPerItem = parseInt(discountInput) || 0;
  
  // Calculate total price before discount
  let totalBeforeDiscount = quantitySold * sellingPrice;

  // Calculate discount amount
   discountAmount = (discountPerItem ) * quantitySold;
   customerSalePrice=sellingPrice-discountAmount;
  // Final price after discount
  let finalPrice = totalBeforeDiscount - discountAmount;
  document.getElementById("totalPrice").value = finalPrice;
}


// Function to update Total Amount
function updateTotalAmount() {
  totalAmount = soldProducts.reduce((sum, product) => sum + product.totalPrice, 0);
  totalAmountWithPreviousAmount=totalAmount+previousRemainingBalance;
  document.getElementById("totalSoldAmount").value=totalAmountWithPreviousAmount;
  document.getElementById("paidAmount").value=totalAmountWithPreviousAmount;
  paidAmount=parseInt(document.getElementById("paidAmount").value) || 0;
  document.getElementById("remainingAmount").value=totalAmountWithPreviousAmount-paidAmount;
}

// Function to remove a product from the list
function removeProduct(index) {
  soldProducts.splice(index, 1); // Remove from array
  updateProductList(); // Refresh UI
}
function confirmDelete(index) {
  Swal.fire({
    title: "Are you sure?",
    text: "You won't be able to revert this!",
    icon: "warning", // Default warning icon
    showCancelButton: true,
    confirmButtonColor: "#d33",
    cancelButtonColor: "#3085d6",
    confirmButtonText: '<i class="fas fa-trash"></i> Delete', // Add trash icon to button
    cancelButtonText: "Cancel"
  }).then((result) => {
    if (result.isConfirmed) {
      removeProduct(index); // Call your delete function
      Swal.fire("Deleted!", "The item has been removed.", "success");
    }
  });
}
 
function updateProductList() {
  const productList = document.getElementById("productList");
  productList.innerHTML = "";

  soldProducts.forEach((product, index) => {
    const li = document.createElement("li");
    li.classList.add("flex", "justify-between", "bg-white", "p-2", "rounded", "shadow");

    li.innerHTML = `
      <span>${product.productName} </span>
      <span> ${product.quantity}</span>
      <span> ${product.sellingPrice}</span>
      <span> ${product.discountPerItem }</span>
      <span class="font-bold text-red-700">Rs${product.totalPrice}</span>
      <button onclick="confirmDelete(${index})" class="text-red-600 font-bold">
        <img src=/delete.svg></img>
      </button>
    `;
    productList.appendChild(li);
  });
  document.getElementById("productName").value="";
  document.getElementById("stockavailable").value="";
  document.getElementById("quantitySold").value="";
  document.getElementById("sellingPrice").value="";
  document.getElementById("totalPrice").value="";
  document.getElementById("discountPerItem").value="";
  document.getElementById("sellingPrice").classList.remove('border-red-500');
  document.getElementById("sellingPrice").classList.add('border-gray-200');

  updateTotalAmount();
}


document.getElementById("addProductBtn").addEventListener("click",function(){
  let productName = document.getElementById("productName").value.trim();
  let quantitySold = parseInt(document.getElementById("quantitySold").value) || 0;
  let sellingPrice = parseInt(document.getElementById("sellingPrice").value) || 0;

  let totalPrice = quantitySold * sellingPrice;

  if (productName === "" || quantitySold <= 0) {
    Swal.fire('Error','Please enter valid details', 'error');
    return;
  }
// Check if product already exists, update quantity & total
let existingProduct = soldProducts.find(p => p.productName === productName);
if (existingProduct) {
  existingProduct.quantity += quantitySold;
  existingProduct.totalPrice += totalPrice;
} else {
  soldProducts.push({
    productType:productType,
    productName: productName,
    quantity: quantitySold,
    purchasePerItem:purchasePerItem,
    discountPerItem:discountInput,
    customerSalePrice:customerSalePrice,
    sellingPrice: sellingPrice,
    totalPrice: totalPrice-discountAmount,
  });
}
updateProductList(); // Refresh UI
})

document.getElementById("paidAmount").addEventListener("input",()=>{
 paidAmount=parseInt(document.getElementById("paidAmount").value);
 if(!paidAmount){
  paidAmount=0;
}
 else if(paidAmount>totalAmountWithPreviousAmount){
    paidAmount = totalAmountWithPreviousAmount;
    document.getElementById("paidAmount").value = totalAmountWithPreviousAmount;
  }
  document.getElementById("remainingAmount").value=totalAmountWithPreviousAmount-paidAmount;
})


async function searchCustomer(event) {
  const contact1 = event.target.value;

  // Check if 11 digits are entered
  if (contact1.length === 12) {
    try {
      const response = await fetch(`/inventory/customer/${encodeURIComponent(contact1)}`);
      const data = await response.json();
      const statusDiv = document.getElementById("customerStatus");
      const nameInput = document.getElementById("customerName");

      if (response.ok) {
        previousRemainingBalance=data.data.balance;
        // If customer exists, show name and balance
        nameInput.value = data.data.customerName || "";
        statusDiv.innerHTML = `Regular Customer! Pending Balance: <strong>PKR ${data.data.balance}</strong>`;
        statusDiv.classList.remove("text-red-600");
        statusDiv.classList.add("text-green-600");
        
      } else {
        // If customer is not found, show message
        previousRemainingBalance=0;
        nameInput.value = ""; // Clear name input
        statusDiv.innerHTML = "New customer. No pending balance.";
        statusDiv.classList.remove("text-green-600");
        statusDiv.classList.add("text-red-600");
      }
    } catch (error) {
      previousRemainingBalance=0;
    }
    finally{
      updateTotalAmount();
    }
  }
}

document.getElementById("submitSaleBtn").addEventListener("click", () => {
  addSaleData(false); // Only saves the sale
});

document.getElementById("printBtn").addEventListener("click", async () => {
  await addSaleData(true); // Saves and then prints
});


async function addSaleData(shouldPrint) {   
  try {      
    let customerName = document.getElementById('customerName').value || "";
    let contact1 = document.getElementById('contact1').value || "";
    let dateOfSale = document.getElementById('dateOfSale').value || Date.now();
    let saleData = {
      customerName,
      contact1,
      dateOfSale,
      totalAmount: Number(totalAmount),
      paidAmount: Number(paidAmount),
      previousRemainingBalance,
      soldProducts
    };
if(soldProducts.length<=0){
  Swal.fire('Error', "Please enter all required fields", 'error');  
}

    Swal.fire({
      title: 'Submitting...',
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading(),
    });

    const response = await fetch("/inventory/sales", {       
      method: 'POST',       
      headers: { 'Content-Type': 'application/json' },       
      body: JSON.stringify(saleData)     
    });

    const responseData = await response.json();

    if (response.ok) {
        voucherData = responseData.data;
        Swal.fire('Success', 'Sale recorded successfully', 'success');

        // Reset input fields
        document.getElementById('customerName').value = '';
        document.getElementById('contact1').value = '';
        document.getElementById('dateOfSale').value = '';
        document.getElementById('paidAmount').value = '';
        document.getElementById('totalSoldAmount').value = '';
        document.getElementById('remainingAmount').value = '';
        document.querySelector("#productList").innerHTML = '';
        document.getElementById("customerStatus").innerHTML = '';
        
        // Reset input field styles
        ["contact1", "customerName", "dateOfSale"].forEach(id => {
            const element = document.getElementById(id);
            element.classList.remove("border-green-500");
            element.classList.add("border-gray-200");
        });

        soldProducts = [];
        updateDate();

        // If the print button was clicked, print the voucher after saving
        if (shouldPrint) {
            printVoucher(voucherData);
        }
    } else {
        throw new Error(responseData.message || 'Failed to save sale');
    }
} catch (error) { 
    Swal.fire('Error', error.message || JSON.stringify(error), 'error');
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
            <td class="text-right">${item.discountPerItem || "0%"}</td>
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
            <p class="total-line"><span>Total Amount:</span> Rs ${data.totalAmount}</p>
            <p class="total-line"><span>Previous Pending Amount:</span> Rs ${data.previousRemainingBalance}</p>
            <p class="total-line"><span>Total Bill:</span> Rs ${data.totalAmount+data.previousRemainingBalance}</p>
            <p class="total-line"><span>Paid Amount:</span> Rs ${data.paidAmount}</p>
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
