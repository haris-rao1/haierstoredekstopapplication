import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import Expense from "../models/expanse.js";
import Account from "../models/accounts.js";
import Sales from "../models/sales.js"

export const addExpanse=asyncHandler(async (req, res) => {
    const { date, expanceName, bankName, amount, description } = req.body;

    if (!date || !expanceName || !amount || !bankName) {
        throw new ApiError(400, "Date, Expense Name, Bank Name, and Amount are required.");
    }

    // Fetch the bank details to check balance
    const bank = await Account.findOne({ name:bankName });
    if (!bank) {
        throw new ApiError(404, "Bank not found. Please ensure the bank is registered.");
    }

    if (amount > bank.totalAmount) {
        throw new ApiError(400, `Insufficient balance in ${bankName}. Available: ${bank.totalAmount}`);
    }

    // Create new expense entry
    const expense = new Expense({
        date,
        expanceName,
        bankName,
        amount,
        description,
    });

    await expense.save();

    // Deduct the expense amount from the bank balance
    bank.totalAmount -= amount;
    await bank.save();
 
    res.status(201).json(new ApiResponse(201, expense, "Expense added successfully"));
  });


  export const getExpenses = asyncHandler(async (req, res) => {
    const { bankName, fromDate, toDate } = req.query;

    let filter = {};
    let dateFilter = {};

    if (fromDate) dateFilter.$gte = new Date(fromDate);
    if (toDate) dateFilter.$lte = new Date(toDate);

    if (Object.keys(dateFilter).length > 0) {
        filter.createdAt = dateFilter; // Apply date filter for expenses
    }

    if (bankName) {
        filter.bankName = { $regex: new RegExp(bankName, "i") }; // Case-insensitive search
    }

    // Fetch expenses within the date range
    const expenses = await Expense.find(filter).sort({ createdAt: -1 });

    // Fetch sales within the same date range
    let salesFilter = {};
    if (Object.keys(dateFilter).length > 0) {
        salesFilter.saleDate = dateFilter; // Apply date filter for sales
    }

    const sales = await Sales.find(salesFilter);

    // Calculate total sales profit
    let totalSalesProfit = 0;
    for (const sale of sales) {
        for (const product of sale.soldProducts) {
            const profitPerItem = product.customerSalePrice - product.purchasePerItem;    
            const quantity = product.quantity || 1; // Default to 1 if no quantity field
            totalSalesProfit += profitPerItem * quantity;
        }
    }  
    res.status(200).json(new ApiResponse(200, { expenses, totalSalesProfit }, "Data fetched successfully"));
});


export const deleteExpense = asyncHandler(async (req, res) => {
    const { id } = req.body;

    if (!id) throw new ApiError(400, "Id is required");

    const expense = await Expense.findOneAndDelete({ id });

    if (!expense) throw new ApiError(404, "Expense not found");
    const result=await Account.findOneAndUpdate(
        {name:expense.bankName},
        {$inc:{totalAmount:expense.amount}},
        { new: true, runValidators: true }
    )
    res.status(200).json(new ApiResponse(200, `${id} has been deleted successfully.`));
});