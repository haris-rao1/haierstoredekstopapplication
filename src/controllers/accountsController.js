import Account from "../models/accounts.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";


//  Add or update account
export const addAccount = asyncHandler(async (req, res, next) => {
    let { name, details, amount } = req.body;
    name = name.trim(); // Remove spaces from the start and end of the name

    if (!name || !amount) {
        return next(new ApiError(400, "Account name and amount are required."));
    }

    let account = await Account.findOne({ name });

    if (account) {
        // Update existing account
        account.totalAmount += Number(amount);
        if(details){
            account.details=details;
        }
        account.lastUpdated = new Date();
        await account.save();
    } else {
        // Create new account
        account = await Account.create({
            name,
            details,
            totalAmount: amount,
        });
    }

    res.status(201).json(new ApiResponse(201, account, "Account updated successfully"));
});

//  Get all accounts
export const getAccounts = asyncHandler(async (req, res) => {
    const accounts = await Account.find().sort({ lastUpdated: -1 });
    res.status(200).json(new ApiResponse(200, accounts, "All accounts fetched"));
});

// delete specific account
export const deleteAccount = asyncHandler(async (req, res) => {
    const { name } = req.body;

    if (!name) throw new ApiError(400, "Account name is required");

    const account = await Account.findOneAndDelete({ name });

    if (!account) throw new ApiError(404, "Account not found");

    res.status(200).json(new ApiResponse(200, `${name} has been deleted successfully.`));
});