document.getElementById("accountForm").addEventListener("submit", async function(event) {
    event.preventDefault();
    const formData = new FormData(this);
    const data = Object.fromEntries(formData.entries());

    const response = await fetch("http://localhost:3000/inventory/accounts/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
    });

    const result = await response.json();

    if (response.ok) {
        Swal.fire("Success", result.message, "success");
        this.reset();
        fetchAccounts();
    } else {
        Swal.fire("Error", result.message, "error");
    }
});


// Fetch and display accounts
async function fetchAccounts() {
    const response = await fetch("http://localhost:3000/inventory/accounts/all");
    const { data } = await response.json();
    const table = document.getElementById("accountTable");

    table.innerHTML = data.map(account => `
        <tr class="border-t text-gray-700">
            <td class="p-3">${account.name}</td>
            <td class="p-3">${account.details || "-"}</td>
            <td class="p-3 font-semibold text-green-600">${account.totalAmount}</td>
            <td class="p-3">${new Date(account.lastUpdated).toLocaleDateString()}</td>
            <td class="p-3 flex justify-center items-center gap-4">
    <img src="/delete.svg" class="cursor-pointer w-6 h-6 hover:opacity-75 transition transform hover:scale-110" onclick="deleteAccount('${account.name.replace(/'/g, "\\'")}')">
</td>

        </tr>
    `).join("");
}
fetchAccounts();


//delete the account    

async function deleteAccount(name) {
    const confirmDelete = await Swal.fire({
        title: "Are you sure?",
        text: `You are about to delete ${name}. This action cannot be undone!`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#3085d6",
        confirmButtonText: "Yes, delete it!",
    });

    if (confirmDelete.isConfirmed) {
        try {
            const response = await fetch(`http://localhost:3000/inventory/accounts/delete`, {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name }),
            });

            const result = await response.json();
            if (response.ok) {
                Swal.fire("Deleted!", result.message, "success");
                fetchAccounts(); // Refresh account list
            } else {
                Swal.fire("Error!", result.message, "error");
            }
        } catch (error) {
            Swal.fire("Error!", "Something went wrong.", "error");
        }
    }
}
