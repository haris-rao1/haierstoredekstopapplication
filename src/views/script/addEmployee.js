document.getElementById("employee-form").addEventListener("submit", async function(event) {
    event.preventDefault();

    const employeeData = {
      name: document.getElementById("name").value,
      role: document.getElementById("role").value,
      contact1: document.getElementById("contact1").value,
      joiningDate: document.getElementById("joiningDate").value,
      // salaryType: document.getElementById("salaryType").value,
      salaryAmount: document.getElementById("salaryAmount").value,
    };

    try {
      Swal.fire({
        title: 'Submitting...',
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading(),
      });    
      const response = await fetch("/employee/addEmployee", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(employeeData),
      });

      if (response.ok) {
        Swal.fire("Success!", "Employee added successfully!", "success");
        document.getElementById("employee-form").reset();
        document.getElementById("name").classList.remove("border-green-500", "border-red-500");
        document.getElementById("role").classList.remove("border-green-500", "border-red-500");
        document.getElementById("contact1").classList.remove("border-green-500", "border-red-500");
        document.getElementById("joiningDate").classList.remove("border-green-500", "border-red-500");
        // document.getElementById("salaryType").classList.remove("border-green-500", "border-red-500");
        document.getElementById("salaryAmount").classList.remove("border-green-500", "border-red-500");


      } else {
        Swal.fire("Error!", "Failed to add employee!", "error");
      }
    } catch (error) {
      Swal.fire("Error!", error.message || "Something went wrong!", "error");
    }
  }); 

  document.addEventListener("DOMContentLoaded", updateDate)
  function updateDate() {
    let now = new Date();
    now.setHours(now.getHours() + 5); // Adjust for Pakistan Standard Time (UTC+5)
    let today = now.toISOString().split("T")[0]; // Format as YYYY-MM-DD
    document.getElementById("joiningDate").value = today;
  }; 