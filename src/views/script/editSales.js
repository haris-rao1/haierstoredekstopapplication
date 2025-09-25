let totalAmount;
// Extract invoice number from URL
const urlParams = new URLSearchParams(window.location.search);
const invoiceNumber = urlParams.get("purchaseInvoiceNumber");

if (invoiceNumber) {
    fetch(`/inventory/getSale?invoiceNumber=${invoiceNumber}`)
        .then(response => response.json())
        .then(data => {
            if (data.error) {
                Swal.fire('Error', data.message || 'Error', 'error');
                return;
            }
            // Populate form fields
            document.getElementById("invoiceNumber").innerText = data.data.invoiceNumber;
            document.getElementById("invoiceHidden").value = data.data.invoiceNumber;
            document.getElementById("contact1").value = data.data.contact1;
            document.getElementById("totalAmount").value = data.data.totalAmount;
            document.getElementById("customerName").value = data.data.customerName || "";
            document.getElementById("paidAmount").value = data.data.paidAmount;
            totalAmount=data.data.totalAmount;
            // Populate sold products table
            const soldProductsTable = document.getElementById("soldProductsTable");
            soldProductsTable.innerHTML = "";

            data.data.soldProducts.forEach((product, index) => {
                const row = document.createElement("tr");
                row.innerHTML = `
                    <td class="border p-2">${product.productName}</td>
                    <td class="border p-2"><input type="number" name="quantity" value="${product.quantity}" class="w-full p-1 border quantity-input" data-index="${index}"></td>
                    <td class="border p-2"><input type="number" name="purchasePerItem" value="${product.purchasePerItem}" class="w-full p-1 border"></td>
                    <td class="border p-2"><input type="number" name="sellingPrice" value="${product.sellingPrice}" class="w-full p-1 border sellingPrice-input" data-index="${index}" readonly></td>
                    <td class="border p-2"><input type="number" name="customerSalePrice" value="${product.customerSalePrice}" class="w-full p-1 border customerSalePrice-input" data-index="${index}"></td>
                    <td class="border p-2"><input type="number" name="totalPrice" value="${product.totalPrice}" class="w-full p-1 border totalPrice-input" data-index="${index}" readonly></td>
                `;
                soldProductsTable.appendChild(row);
            });

            // Attach event listeners to update total price when quantity or customerSalePrice changes
            document.querySelectorAll(".quantity-input, .customerSalePrice-input").forEach(input => {
                input.addEventListener("input", updateTotalPrice);
            });

        })
        .catch(error => Swal.fire('Error', error || "Error fetching sale:", 'error'));
} else {
    alert("Invoice number is missing in the URL.");
}

// Function to update total price when quantity or customerSalePrice changes
function updateTotalPrice(event) {
    const index = event.target.dataset.index;
    const quantityInput = document.querySelector(`.quantity-input[data-index="${index}"]`);
    const customerSalePriceInput = document.querySelector(`.customerSalePrice-input[data-index="${index}"]`);
    const totalPriceInput = document.querySelector(`.totalPrice-input[data-index="${index}"]`);

    const quantity = parseInt(quantityInput.value) || 0;
    const customerSalePrice = parseInt(customerSalePriceInput.value) || 0;
    const totalPrice = quantity * customerSalePrice;

    totalPriceInput.value = totalPrice;

    // Update total amount field
    updateTotalAmount();
}

// Function to update total amount field
function updateTotalAmount() {
    totalAmount=0;
    document.querySelectorAll(".totalPrice-input").forEach(input => {
        totalAmount += parseInt(input.value) || 0;
    });

    document.getElementById("totalAmount").value = totalAmount;
}

// Form Submission
document.getElementById("editSaleForm").addEventListener("submit", function (event) {
    event.preventDefault();

    const updatedSale = {
        invoiceNumber: document.getElementById("invoiceHidden").value,
        customerName: document.getElementById("customerName").value,
        contact1: document.getElementById("contact1").value,
        totalAmount:totalAmount,
        paidAmount: Number(document.getElementById("paidAmount").value),
        soldProducts: []
    };

    document.querySelectorAll("#soldProductsTable tr").forEach(row => {
        const productName = row.cells[0].innerText;
        const quantity = Number(row.cells[1].querySelector("input").value);
        const purchasePerItem = Number(row.cells[2].querySelector("input").value);
        const sellingPrice = Number(row.cells[3].querySelector("input").value); 
        const customerSalePrice = Number(row.cells[4].querySelector("input").value);    
        const totalPrice = Number(row.cells[5].querySelector("input").value);
        updatedSale.soldProducts.push({ productName, quantity,totalAmount, purchasePerItem, sellingPrice, customerSalePrice, totalPrice });
    });
    Swal.fire({
        title: 'Submitting...',
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading(),
      });
    
    fetch("/inventory/updateSale", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedSale)
    })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                Swal.fire('Success', 'updated!', 'success');
            } else {

                Swal.fire('Error', data.message || 'Error', 'error');
            }
        })
        .catch(error => Swal.fire('Error', error || "Error updating sale:", 'error'));
});