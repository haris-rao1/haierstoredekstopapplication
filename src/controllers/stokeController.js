import Stock from "../models/stock.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
// Method to get readable stock information
 function getReadableStock (item) {
  if (item.unitType === 'box') {
    const pieces = item.quantity * item.quantityInUnit; // Adjust according to how many pieces per box
    return `${item.quantity} boxes (${pieces} pieces)`;
  } else if (item.unitType === 'kilogram') {
    return `${item.quantity} kg`;
  } else if (item.unitType === 'packet') {
    return `${item.quantity} packets`;
  } else if (item.unitType === 'role') {
    return `${item.quantity} roles`;
  }
  return `${item.quantity} ${item.unitType || 'pieces'}`;
};
// Get All Stock Items
export const getStock = asyncHandler(async (req, res, next) => {
  try {
    const stockItems = await Stock.find();

    // Add a readable stock format for each item
    const formattedStockItems = stockItems.map(item => ({
      productName: item.productName,
      unitType: item.unitType,
      quantityInUnit: item.quantityInUnit,
      quantity: item.quantity,  // Method to display stock in a human-readable format
      totalPieceQuantity: item.totalPieceQuantity,  // Method to display stock in a human-readable format
      costPrice: item.costPrice,
      sellingPrice: item.sellingPrice,
      potentialProfit: item.potentialProfit,
    }));

    res.status(200).json(new ApiResponse(200, formattedStockItems, "Stock fetched successfully"));
  } catch (error) {
    next(new ApiError(500, "Failed to fetch stock items"));
  }
});

// Get Specific Stock
export const getSpecificStock = asyncHandler(async (req, res, next) => {
  const { productName } = req.params;  // Get the product name from URL params

  try {
    const stockData = await Stock.findOne({ productName });

    if (!stockData) {
      return res.status(404).json(new ApiResponse(404, null, "Item not found"));
    }
    // Format the stock data for a user-friendly output
    const formattedStockData = {
      productName: stockData.productName,
      unitType: stockData.unitType,
      totalPieceQuantity: stockData.totalPieceQuantity,  // Use the method for a readable stock format
      costPrice: stockData.costPrice,  // Format cost price to 2 decimal places
      sellingPrice: stockData.sellingPrice,  // Format selling price to 2 decimal places
      reorderLevel: stockData.reorderLevel,  // Format selling price to 2 decimal places
    };

    res.status(200).json(new ApiResponse(200, formattedStockData, "Stock fetched successfully"));
  } catch (error) {
    next(new ApiError(500, "Failed to fetch stock item"));
  }
});


// get low stocks

export const getlowStock = asyncHandler(async (req, res) => {
  try {
    const lowStockItems = await Stock.find({ $expr: { $lte: ["$totalPieceQuantity", "$reorderLevel"] } });
    if (!lowStockItems || lowStockItems.length === 0) {
      return res
        .status(200)
        .json(new ApiResponse(200, [], "All stock levels are sufficient."));
    }
    res
      .status(200)
      .json(
        new ApiResponse(
          200,
          lowStockItems,
          "Low stock items fetched successfully."
        )
      );
  } catch (error) { 
    throw new ApiError(500, "Failed to fetch stock data");
  }
});

export const updateStock = asyncHandler(async (req, res, next) => {
  const { productName } = req.params;
  const updateData = req.body;
  const updateStock = await Stock.findOneAndUpdate(
    { productName: productName },
    updateData,
    { new: true, runValidators: true }
  ); //returns the update student and runs validator
  if (!updateStock) {
    return next(new ApiError(404, "Stock not found"));
  }
  res
    .status(200)
    .json(
      new ApiResponse(200, updateStock, "Stock updated succefully")
    );
});