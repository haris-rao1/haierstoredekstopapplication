const apiUrl = "/employee";

// ✅ Function to get Employee ID from URL
function getEmployeeIdFromUrl() {
    const params = new URLSearchParams(window.location.search);
    return params.get("id"); // Extracts 'id' from ?id=123
}

// ✅ Fetch Employee Data and Populate Form
async function fetchEmployee() {
    const employeeId = getEmployeeIdFromUrl();

    if (!employeeId) {
        Swal.fire('Error', "No Employee ID found in URL.");
        return;
    }

    try {
        const response = await fetch(`${apiUrl}/getEmployeeById/${employeeId}`);
        const data = await response.json();

        if (!data ) {
  Swal.fire('Error', "Employee not found!");
            return;
        }

        // Display Form and Fill with Employee Data
        document.getElementById("updateForm").style.display = "block";
        document.getElementById("name").value = data.data.name;
        document.getElementById("role").value = data.data.role;
        document.getElementById("contact1").value = data.data.contact1;
        document.getElementById("joiningDate").value = new Date(data.data.joiningDate).toISOString().split("T")[0];
        document.getElementById("salaryType").value = data.data.salaryType;
        document.getElementById("salaryAmount").value = data.data.salaryAmount;

    } catch (error) {
        Swal.fire('Error', error.message || "Error fetching employee.",'error');
    }
}

// ✅ Update Employee Data on Form Submission
document.getElementById("updateForm").addEventListener("submit", async function (event) {
    event.preventDefault();
    const employeeId = getEmployeeIdFromUrl(); // Get ID from URL

    if (!employeeId) {
        alert("Employee ID is missing.");
        return;
    }

    const updatedData = {
        name: document.getElementById("name").value,
        role: document.getElementById("role").value,
        contact1: document.getElementById("contact1").value,
        joiningDate: document.getElementById("joiningDate").value,
        salaryType: document.getElementById("salaryType").value,
        salaryAmount: document.getElementById("salaryAmount").value,
    };

    try {
        const response = await fetch(`${apiUrl}/update/${employeeId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(updatedData),
        });

        const result = await response.json();
        alert(result.message);
    } catch (error) {
        alert("Error updating employee.");
    }
});

// ✅ Run Fetch Employee when Page Loads
window.onload = fetchEmployee;
