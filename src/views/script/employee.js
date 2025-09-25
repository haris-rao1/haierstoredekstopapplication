  async function loadEmployees() {
    const response = await fetch("/employee/allEmployee");
    const employees = await response.json();
    const employeeData=await employees.data;
    const employeeList = document.getElementById("employee-list");
    employeeList.innerHTML = "";
    employeeData && employeeData.forEach((employee) => {
      const row = `<tr class="text-sm">
        <td class="border border-gray-300 px-4 py-2">${employee.id}</td>
        <td class="border border-gray-300 px-4 py-2">${employee.name}</td>
        <td class="border border-gray-300 px-4 py-2">${employee.role}</td>
        <td class="border border-gray-300 px-4 py-2">${employee.contact1}</td>
        <td class="border border-gray-300 px-4 py-2">${new Date(employee.joiningDate).toLocaleDateString()}</td>
        <td class="border border-gray-300 px-4 py-2">${employee.salaryType}</td>
        <td class="border border-gray-300 px-4 py-2">${employee.salaryAmount} PKR</td>
       
        <td class="border border-gray-300 px-4 py-2 justify-center text-sm flex gap-2">
            <button onclick="editEmployee(${employee.id})" class="bg-yellow-500 text-white  px-4 py-1 rounded-2xl ">Edit</button>
            <button onclick="viewWorkAssignment(${employee.id})" class="bg-blue-500 text-white px-4 py-1 rounded-2xl">Work Assignments</button>
            <button onclick="viewAttendence(${employee.id})" class="bg-green-500 text-white px-4 py-1 rounded-2xl">Work Perfomance</button>
        </td>
      </tr>`;
      employeeList.innerHTML += row;
    });
  }

document.getElementById("add-employee").addEventListener("click",()=>{
  window.location.href = `/addEmployee`;
})

function editEmployee(id){
  window.location.href = `/updateEmployee?id=${id}`;
}

function viewWorkAssignment(id){
  window.location.href = `/workAssignment?empId=${id}`;
}

function viewAttendence(id){
  window.location.href = `/attendenceDetails?id=${id}`;
}

  window.onload = loadEmployees;