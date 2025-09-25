// Initialize date display
document.getElementById('currentDate').textContent = new Date().toLocaleDateString('en-US', {
  weekday: 'long',
  year: 'numeric',
  month: 'long',
  day: 'numeric'
});

// View toggle functionality
document.getElementById('inventoryViewBtn').addEventListener('click', () => {
  document.getElementById('inventoryView').classList.remove('hidden');
  document.getElementById('operationsView').classList.add('hidden');
  document.getElementById('inventoryViewBtn').classList.add('active');
  document.getElementById('operationsViewBtn').classList.remove('active');
});

document.getElementById('operationsViewBtn').addEventListener('click', () => {
  document.getElementById('inventoryView').classList.add('hidden');
  document.getElementById('operationsView').classList.remove('hidden');
  document.getElementById('inventoryViewBtn').classList.remove('active');
  document.getElementById('operationsViewBtn').classList.add('active');
});

// Fetch dashboard data
async function fetchDashboardData() {
  try {
    const response = await fetch('/inventory/dashboard/data');
    const data = await response.json();
    
    // Update inventory view
    updateInventoryView(data);
    
    // Update operations view
    updateOperationsView(data);
    
  } catch (error) {
    console.error('Error loading dashboard:', error);
  }
}

function updateInventoryView(data) {
  // Update summary cards
  document.getElementById('totalInventoryValue').textContent = data.totalInventoryValue.toLocaleString();
  document.getElementById('potentialProfit').textContent = data.potentialProfit.toLocaleString();
  document.getElementById('monthlySales').textContent = data.monthlySales.toLocaleString();
  document.getElementById('monthlyExpenses').textContent = data.monthlyExpenses.toLocaleString();
  
  // Initialize charts
  renderSalesChart(data.salesTrend);
  renderInventoryChart(data.inventoryDistribution);
  
  // Populate recent activities
  populateRecentSales(data.recentSales);
  populateRecentPurchases(data.recentPurchases);
  
  // Populate alerts
  populateInventoryAlerts(data.lowStockItems);
}

function updateOperationsView(data) {
  // Update summary cards
  document.getElementById('activeEmployees').textContent = data.activeEmployees;
  document.getElementById('monthlySalaryExpenses').textContent = data.monthlySalaryExpenses.toLocaleString();
  document.getElementById('totalWorkAssignments').textContent = data.totalWorkAssignments;
  document.getElementById('totalAmountCollected').textContent = data.totalAmountCollected.toLocaleString();
  
  // Initialize charts
  renderAttendanceChart(data.attendanceData);
  renderExpenseChart(data.expenseDistribution);
  
  // Populate recent activities
  populateRecentExpenses(data.recentExpenses);
  populateRecentWorkAssignments(data.recentWorkAssignments);
  
  // Populate alerts
  populateEmployeeAlerts(data.employeeAlerts);
}

// Chart rendering functions
function renderSalesChart(salesData) {
  new Chart(document.getElementById('salesChart'), {
    type: 'line',
    data: {
      labels: salesData.labels,
      datasets: [{
        label: 'Sales Amount',
        data: salesData.values,
        borderColor: '#4F46E5',
        backgroundColor: 'rgba(79, 70, 229, 0.1)',
        tension: 0.3,
        fill: true
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: false }
      }
    }
  });
}

function renderInventoryChart(inventoryData) {
  new Chart(document.getElementById('inventoryChart'), {
    type: 'doughnut',
    data: {
      labels: inventoryData.labels,
      datasets: [{
        data: inventoryData.values,
        backgroundColor: [
          '#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'
        ],
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { position: 'right' }
      }
    }
  });
}

function renderAttendanceChart(attendanceData) {
  new Chart(document.getElementById('attendanceChart'), {
    type: 'bar',
    data: {
      labels: attendanceData.labels,
      datasets: [{
        label: 'Present',
        data: attendanceData.present,
        backgroundColor: '#10B981'
      }, {
        label: 'Absent',
        data: attendanceData.absent,
        backgroundColor: '#EF4444'
      }]
    },
    options: {
      responsive: true,
      scales: {
        x: { stacked: true },
        y: { stacked: true }
      }
    }
  });
}

function renderExpenseChart(expenseData) {
  new Chart(document.getElementById('expenseChart'), {
    type: 'pie',
    data: {
      labels: expenseData.labels,
      datasets: [{
        data: expenseData.values,
        backgroundColor: [
          '#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'
        ],
        borderWidth: 1
      }]
    },
    options: {
      responsive: true
    }
  });
}

// Data population functions
function populateRecentSales(sales) {
  const container = document.getElementById('recentSales');
  container.innerHTML = sales.map(sale => `
    <div class="p-4 bg-gray-50 rounded-md flex justify-between items-center">
      <div>
        <div class="font-medium">Invoice #${sale.invoiceNumber}</div>
        <div class="text-sm text-gray-500">${new Date(sale.saleDate).toLocaleDateString()}</div>
      </div>
      <div class="text-primary font-bold">Rs ${sale.totalAmount.toLocaleString()}</div>
    </div>
  `).join('');
}

function populateRecentPurchases(purchases) {
  const container = document.getElementById('recentPurchases');
  container.innerHTML = purchases.map(purchase => `
    <div class="p-4 bg-gray-50 rounded-md">
      <div class="flex justify-between items-center mb-1">
        <span class="font-medium">${purchase.supplierName}</span>
        <span class="text-warning font-bold">Rs ${purchase.totalPurchaseAmount.toLocaleString()}</span>
      </div>
      <div class="text-sm text-gray-500">${new Date(purchase.dateOfPurchase).toLocaleDateString()}</div>
      <div class="text-xs mt-1">${purchase.items.length} items</div>
    </div>
  `).join('');
}

function populateRecentExpenses(expenses) {
  const container = document.getElementById('recentExpenses');
  container.innerHTML = expenses.map(expense => `
    <div class="p-4 bg-gray-50 rounded-md">
      <div class="flex justify-between items-center mb-1">
        <span class="font-medium">${expense.expanceName}</span>
        <span class="text-danger font-bold">Rs ${expense.amount.toLocaleString()}</span>
      </div>
      <div class="text-sm text-gray-500">${new Date(expense.date).toLocaleDateString()}</div>
      ${expense.description ? `<div class="text-xs mt-1 text-gray-600">${expense.description}</div>` : ''}
    </div>
  `).join('');
}

function populateRecentWorkAssignments(assignments) {
  const container = document.getElementById('recentWorkAssignments');
  container.innerHTML = assignments.map(assignment => `
    <div class="p-4 bg-gray-50 rounded-md">
      <div class="flex justify-between items-center mb-1">
        <span class="font-medium">Employee #${assignment.empId}</span>
        <span class="text-success font-bold">Rs ${assignment.amountCollected.toLocaleString()}</span>
      </div>
      <div class="text-sm text-gray-500">${new Date(assignment.date).toLocaleDateString()}</div>
      ${assignment.discription ? `<div class="text-xs mt-1 text-gray-600">${assignment.discription}</div>` : ''}
    </div>
  `).join('');
}

function populateInventoryAlerts(lowStockItems) {
  const container = document.getElementById('lowStockAlerts');
  container.innerHTML = lowStockItems.map(item => `
    <div class="flex justify-between items-center p-3 bg-red-50 rounded-md">
      <span>${item.productName}</span>
      <div class="flex items-center gap-4">
        <span class="text-red-600">${item.totalPieceQuantity} left</span>
        <span class="text-sm text-gray-500">Reorder at ${item.reorderLevel}</span>
      </div>
    </div>
  `).join('');
  document.getElementById('inventoryAlertsCount').textContent = lowStockItems.length;
}

function populateEmployeeAlerts(employeeAlerts) {
  const container = document.getElementById('employeeAlerts');
  container.innerHTML = employeeAlerts.map(emp => `
    <div class="flex justify-between items-center p-3 bg-yellow-50 rounded-md">
      <span>${emp.name} (${emp.role})</span>
      <div class="flex items-center gap-4">
        ${emp.status === "Inactive" ? 
          '<span class="text-red-600">Inactive</span>' : 
          `<span class="text-purple-600">Loan: Rs ${emp.loanAmount.toLocaleString()}</span>`
        }
      </div>
    </div>
  `).join('');
  document.getElementById('operationsAlertsCount').textContent = employeeAlerts.length;
}

// Initial load
fetchDashboardData();
// Refresh every 5 minutes
setInterval(fetchDashboardData, 300000);