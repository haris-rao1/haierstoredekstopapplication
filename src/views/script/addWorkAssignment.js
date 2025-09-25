// Load employees on page load
let employees = [];
let employee = "";

// Set date to default
function updateDate() {
  let now = new Date();
  now.setHours(now.getHours() + 5); // Adjust for Pakistan Standard Time (UTC+5)
  let today = now.toISOString().split("T")[0]; // Format as YYYY-MM-DD
  document.getElementById("date").value = today;
}

window.onload = async function () {
  try {
    updateDate();
    const res = await fetch("/attendence/active");
    employees = await res.json();
  } catch (err) {
    Swal.fire("Error", "Failed to load employees", "error");
  }
};

// 🔁 Make sure the employee ID input has id="empId" in your HTML
document.getElementById("empId").addEventListener("input", async (e) => {
  const empId = e.target.value;
  employee = employees.find((emp) => emp.id == empId);
  if (employee) {
    document.getElementById("empName").value = employee.name;
  } else {
    document.getElementById("empName").value = "";
  }
});

document.getElementById("submit").addEventListener("click", function (e) {
  e.preventDefault(); // Prevent form submission

  const empId = document.getElementById("empId").value;
  const empName = document.getElementById("empName").value;
  const date = document.getElementById("date").value;
  const discription = document.getElementById("discription").value;
  const amountCollected = document.getElementById("amountCollected").value;

  if (!empId || !empName) {
    Swal.fire("Error", "Please select an employee", "error");
    return;
  }

  if (!amountCollected) {
    Swal.fire("Error", "Please enter amount collected", "error");
    return;
  }

  const data = {
    empId,
    date,
    discription,
    amountCollected,
  };

  const url = "/work-assignment/addWorkAssignment";
  const options = {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  };
  fetch(url, options)
    .then((response) => response.json())
    .then((data) => {
      if (data.statusCode === 201) {
        Swal.fire("Success", data.message, "success").then(() => {
          document.getElementById("assignmentForm").reset(); // ✅ Reset form
          updateDate(); // ✅ Reset date to today
        });
      } else {
        Swal.fire("Error", data.message, "error");
      }
    })
    .catch((error) => {
      Swal.fire("Error", "Something went wrong!", "error");
    });
});
