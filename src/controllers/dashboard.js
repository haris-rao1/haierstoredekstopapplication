// controllers/dashboardController.js
import Stock from '../models/stock.js';
import Sales from '../models/sales.js';
import Employee from '../models/employee.js';
import Purchase from '../models/purchase.js';
import Expense from '../models/expanse.js';
import WorkAssignment from '../models/workAssignment.js';

export const getDashboardData = async (req, res) => {
  try {
    console.log("Fetching dashboard data...");
    // 1. Inventory Summary
    const stocks = await Stock.find({});
    const totalInventoryValue = stocks.reduce((sum, stock) => sum + (stock.totalValue || 0), 0);
    const potentialProfit = stocks.reduce((sum, stock) => sum + (stock.potentialProfit || 0), 0);
    
    // 2. Sales Data (current month)
    const currentMonthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const monthlySales = await Sales.aggregate([
      { $match: { saleDate: { $gte: currentMonthStart } } },
      { $group: { _id: null, total: { $sum: "$totalAmount" } } }
    ]);
    
    // 3. Expense Data (current month)
    const monthlyExpenses = await Expense.aggregate([
      { $match: { date: { $gte: currentMonthStart } } },
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);
    
    // 4. Employee Data
    const activeEmployees = await Employee.countDocuments({ status: "Active" });
    
    // 5. Salary Expenses (current month)
    const monthlySalaryExpenses = await Employee.aggregate([
      { $match: { status: "Active" } },
      { $group: { _id: null, total: { $sum: "$salaryAmount" } } }
    ]);
    
    //6. Get start and end of today
const startOfToday = new Date();
startOfToday.setHours(0, 0, 0, 0);

const endOfToday = new Date();
endOfToday.setHours(23, 59, 59, 999);

// 6. Work Assignment Data for Today
const totalWorkAssignments = await WorkAssignment.countDocuments({
   date: { $gte: currentMonthStart } }
);

const totalAmountCollectedData = await WorkAssignment.aggregate([
    { $match: { date: { $gte: currentMonthStart } } },
  {
    $group: {
      _id: null,
      total: { $sum: "$amountCollected" }
    }
  }
]);
const totalAmountCollected = totalAmountCollectedData[0]?.total || 0;
    // 7. Recent Transactions
    const recentSales = await Sales.find().sort({ saleDate: -1 }).limit(5);
    const recentPurchases = await Purchase.find().sort({ dateOfPurchase: -1 }).limit(5);
    const recentExpenses = await Expense.find().sort({ date: -1 }).limit(5);
    const recentWorkAssignments = await WorkAssignment.find().sort({ date: -1 }).limit(5);
    
    // 8. Low Stock Alerts
    const lowStockItems = await Stock.find({ 
      $expr: { $lte: ["$totalPieceQuantity", "$reorderLevel"] } 
    }).select('productName totalPieceQuantity reorderLevel');
    // 9. Employee Alerts
    const employeeAlerts = await Employee.find({ 
      $or: [{ status: "Inactive" }, { loanAmount: { $gt: 0 } }] 
    }).select('name role status loanAmount');
    
    // 10. Sales Trend (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    
    const salesTrend = await Sales.aggregate([
      { $match: { saleDate: { $gte: sixMonthsAgo } } },
      { 
        $group: {
          _id: { $dateToString: { format: "%Y-%m", date: "$saleDate" } },
          total: { $sum: "$totalAmount" }
        }
      },
      { $sort: { "_id": 1 } }
    ]);
    
    // 11. Inventory Distribution (top 5 items)
    const inventoryDistribution = await Stock.find()
      .sort({ totalValue: -1 })
      .limit(5)
      .select('productName totalValue');
    
    // 12. Attendance Data
    const attendanceData = await Employee.aggregate([
      { $unwind: "$attendance" },
      { 
        $group: {
          _id: "$name",
          present: { 
            $sum: { 
              $cond: [{ $eq: ["$attendance.attendanceType", "Present"] }, 1, 0] 
            } 
          },
          absent: { 
            $sum: { 
              $cond: [{ $eq: ["$attendance.attendanceType", "Absent"] }, 1, 0] 
            } 
          }
        }
      }
    ]);
    
    // 13. Expense Distribution
    const expenseDistribution = await Expense.aggregate([
      { 
        $group: {
          _id: "$expanceName",
          total: { $sum: "$amount" }
        }
      },
      { $sort: { total: -1 } },
      { $limit: 5 }
    ]);
    
    res.json({
      // Inventory View Data
      totalInventoryValue,
      potentialProfit,
      monthlySales: monthlySales.length ? monthlySales[0].total : 0,
      monthlyExpenses: monthlyExpenses.length ? monthlyExpenses[0].total : 0,
      recentSales,
      recentPurchases,
      lowStockItems,
      salesTrend: {
        labels: salesTrend.map(item => item._id),
        values: salesTrend.map(item => item.total)
      },
      inventoryDistribution: {
        labels: inventoryDistribution.map(item => item.productName),
        values: inventoryDistribution.map(item => item.totalValue)
      },
      
      // Operations View Data
      activeEmployees,
      monthlySalaryExpenses: monthlySalaryExpenses.length ? monthlySalaryExpenses[0].total : 0,
      totalWorkAssignments,
      totalAmountCollected: totalAmountCollected || 0,
      recentExpenses,
      recentWorkAssignments,
      employeeAlerts,
      attendanceData: {
        labels: attendanceData.map(item => item._id),
        present: attendanceData.map(item => item.present),
        absent: attendanceData.map(item => item.absent)
      },
      expenseDistribution: {
        labels: expenseDistribution.map(item => item._id),
        values: expenseDistribution.map(item => item.total)
      }
    });
    
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};