const urlParams = new URLSearchParams(window.location.search);
const empId = urlParams.get("empId");
async function fetchAssignments() {
  const start = document.getElementById("startDate").value;
  const end = document.getElementById("endDate").value;

  let query = `/work-assignment?empId=${empId}`;
  if (start && end) query += `&startDate=${start}&endDate=${end}`;
  const res = await fetch(query);
  const data = await res.json();
  
  const table = document.getElementById("assignmentTable");
  table.innerHTML = "";

  data.data.forEach((item) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td class="border px-4 py-2">${new Date(item.date).toLocaleDateString()}</td>
      <td class="border px-4 py-2">
        <input type="text" value="${item.discription || ""}" id="desc-${item._id}" class="w-full border px-2 py-1 rounded"/>
      </td>
      <td class="border px-4 py-2">
        <input type="number" value="${item.amountCollected}" id="amt-${item._id}" class="w-full border px-2 py-1 rounded"/>
      </td>
      <td class="border px-4 py-2 flex gap-2">
        <button onclick="updateAssignment('${item._id}')" class="bg-green-500 text-white px-2 py-1 rounded">Update</button>
        <button onclick="deleteAssignment('${item._id}')" class="bg-red-500 text-white px-2 py-1 rounded">Delete</button>
      </td>
    `;
    table.appendChild(tr);
  });
}

async function updateAssignment(id) {
  const desc = document.getElementById(`desc-${id}`).value;
  const amount = document.getElementById(`amt-${id}`).value;

  const res = await fetch(`/work-assignment/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      discription: desc,
      amountCollected: Number(amount),
    }),
  });

  if (res.ok) {
    Swal.fire("Updated!", "Work assignment updated successfully.", "success");
    fetchAssignments();
  } else {
    Swal.fire("Error", "Failed to update", "error");
  }
}

async function deleteAssignment(id) {
  const result = await Swal.fire({
    title: "Are you sure?",
    text: "You won't be able to revert this!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#e3342f",
    cancelButtonColor: "#6c757d",
    confirmButtonText: "Yes, delete it!"
  });

  if (result.isConfirmed) {
    const res = await fetch(`/work-assignment/${id}`, { method: "DELETE" });
    if (res.ok) {
      Swal.fire("Deleted!", "Work assignment deleted.", "success");
      fetchAssignments();
    } else {
      Swal.fire("Error", "Failed to delete", "error");
    }
  }
}

window.onload = fetchAssignments;