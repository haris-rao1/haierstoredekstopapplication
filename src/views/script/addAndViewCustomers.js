let allCustomers = [];

async function loadCustomers() {
  const res = await fetch("/customers/all");
  allCustomers = await res.json();
  filterAndDisplayCustomers();
}

function filterAndDisplayCustomers() {
  const nameFilter = document.getElementById("searchName").value.toLowerCase();
  const contactFilter = document.getElementById("searchContact").value;
  const balanceFilter = document.getElementById("searchBalance").value;

  const filtered = allCustomers.filter(c => {
    const matchesName = c.customerName.toLowerCase().includes(nameFilter);
    const matchesContact = c.contact1.includes(contactFilter);
    const matchesBalance = balanceFilter === "" || c.balance > balanceFilter;
    return matchesName && matchesContact && matchesBalance;
  });

  const tbody = document.getElementById("customerTableBody");
  tbody.innerHTML = "";
let balance=0;
  filtered.forEach(c => {
 balance=balance +c.balance;
    tbody.innerHTML += `
      <tr class="border-t">
        <td class="p-2 border">${c.customerName}</td>
        <td class="p-2 border">${c.contact1}</td>
        <td class="p-2 border text-red-600 font-bold">Rs. ${c.balance}</td>
      </tr>
    `;
  });
document.getElementById("totalBalance").innerText = `Total Pending Amount: Rs. ${balance}`;
}

// Form submit
document.getElementById("customerForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const customerName = document.getElementById("customerName").value;
  const contact1 = document.getElementById("contact1").value;
  const balance = document.getElementById("balance").value;
swal.fire({
    title: "Adding Customer",
    text: "Please wait...",
    icon: "info",
    allowOutsideClick: false,
    didOpen: () => {
      swal.showLoading();
    },
  });
  const res = await fetch("/customers/add", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ customerName, contact1, balance }),
  });

  const data = await res.json();
  if (res.ok) {
swal.fire({
      title: "Success",
      text: "Customer added successfully!",
      icon: "success",
      button: "OK",
    });
    e.target.reset();
    loadCustomers();
    document.getElementById("customerStatus").innerText = "";
  } else {
    swal.fire({
      title: "Error",
      text: data.message,
      icon: "error",
      button: "OK",
    });
  }
});

// Search listeners
document.getElementById("searchName").addEventListener("input", filterAndDisplayCustomers);
document.getElementById("searchContact").addEventListener("input", filterAndDisplayCustomers);
document.getElementById("searchBalance").addEventListener("input", filterAndDisplayCustomers);

loadCustomers();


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
  console.error("Error fetching customer:", error);
}
}
}