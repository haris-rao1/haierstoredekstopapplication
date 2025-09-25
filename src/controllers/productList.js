import productList from "../models/productList.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import Account from "../models/accounts.js";

// Fetch all products and store in array
export const getProductNames = asyncHandler(async (req, res, next) => {
    try {
        const products = await productList.find({}, "productName"); // Fetch only the `name` field
        if (!products || products.length === 0) {
            return next(new ApiError(404, "No products found"));
        }

        const productNames = products.map(product => product.productName); // Store names in an array
        res.json(new ApiResponse(200, { items: productNames }, "Product list fetched successfully"));
    } catch (error) {
        return next(new ApiError(500, "Internal Server Error", error));
    }
});




export const getBankNames = asyncHandler(async (req, res, next) => {
    try {
        const bank = await Account.find({}, "name"); // Fetch only the `name` field
        if (!bank || bank.length === 0) {
            return next(new ApiError(404, "No bank found"));
        }

        const names = bank.map(bank => bank.name); // Store names in an array
        res.json(new ApiResponse(200, { items: names }, "Product list fetched successfully"));
    } catch (error) {
        return next(new ApiError(500, "Internal Server Error", error));
    }
});