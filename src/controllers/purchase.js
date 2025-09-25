import { asyncHandler } from "../utils/asyncHandler.js";
import Purchase from "../models/purchase.js";
import Stock from "../models/stock.js"; // Import Stock model
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import mongoose from "mongoose";

export const addNewPurchase = asyncHandler(async (req, res, next) => {
  try {
    const {
      supplierName,
      contact1,
      contact2,
      dateOfPurchase,
      items,
      totalPurchaseAmount,
      totalPaidAmount,
    } = req.body;

    if (!supplierName || !dateOfPurchase || !items || items.length === 0) {
      return next(new ApiError(400, "Supplier name, date and at least one item are required."));
    }

    let isPaid = false;

    for (let item of items) {
      const updateFields = {
        $inc: {
          totalPieceQuantity: item.totalPieceQuantity,
        },
        $set: {
          unitType: item.unitType,
          quantityInUnit: parseInt(item.quantityInUnit),
          costPrice: parseInt(item.itemAmount),
          sellingPrice: parseInt(item.itemAmount) + parseInt(item.profitAmountPerItem || 0),
        },
      };

      if (item.reorderLevel && item.reorderLevel !== "" && item.reorderLevel !== null && item.reorderLevel !== undefined) {
        updateFields.$set.reorderLevel = parseInt(item.reorderLevel);
      }

      await Stock.findOneAndUpdate(
        { productName: item.productName },
        updateFields,
        { upsert: true, new: true }
      );
    }

    isPaid = totalPaidAmount >= totalPurchaseAmount;

    const newPurchase = new Purchase({
      supplierName,
      contact1,
      contact2,
      dateOfPurchase,
      items,
      totalPaidAmount,
      isPaid,
    });

    await newPurchase.save();

    res.status(201).json(
      new ApiResponse(201, newPurchase, "Purchase added and stock updated successfully.")
    );
  } catch (error) {
    return res.status(500).json(new ApiError(500, error.message || "Failed to process purchase."));
  }
});

export const getSpecificPurchase = asyncHandler(async (req, res, next) => {
  const { purchaseInvoiceNumber } = req.params;  // Fix variable name


  // Fetch item from the database (use findOne for a single item)
  const purchaseData = await Purchase.findOne({purchaseInvoiceNumber: purchaseInvoiceNumber });
  
  if (!purchaseData) {
    return res.status(404).json(new ApiResponse(404, null, "Item not found"));
  }

  res.status(200).json(new ApiResponse(200, purchaseData, "Stock fetched successfully"));
});

export const updatePurchase = asyncHandler(async (req, res, next) => {
  try {
    const { purchaseInvoiceNumber } = req.params;
    const updateData = req.body;

    const existingPurchase = await Purchase.findOne({ purchaseInvoiceNumber });

    if (!existingPurchase) {
      return next(new ApiError(404, "Purchase record not found"));
    }

    const previousItems = existingPurchase.items;
    const newItems = updateData.items;

    for (let i = 0; i < newItems.length; i++) {
      const newItem = newItems[i];
      const prevItem = previousItems.find(p => p.productName === newItem.productName);

      const newQty = newItem.totalPieceQuantity;
      const oldQty = prevItem ? prevItem.totalPieceQuantity : 0;
      const qtyDiff = newQty - oldQty;

      const stockItem = await Stock.findOne({ productName: newItem.productName });

      if (!stockItem) {
        return next(new ApiError(404, `Stock not found for ${newItem.productName}`));
      }

      if (qtyDiff > 0) {
        stockItem.totalPieceQuantity += qtyDiff;
      } else if (qtyDiff < 0) {
        if (stockItem.totalPieceQuantity < Math.abs(qtyDiff)) {
          return next(new ApiError(400, `Not enough stock for ${newItem.productName} to subtract ${Math.abs(qtyDiff)} pieces`));
        }
        stockItem.totalPieceQuantity += qtyDiff; // qtyDiff negative, subtracts
      }

      await stockItem.save();
    }

    const updatedPurchase = await Purchase.findOneAndUpdate(
      { purchaseInvoiceNumber },
      updateData,
      { new: true, runValidators: true }
    );

    res.status(200).json(new ApiResponse(200, updatedPurchase, "Purchase and stock updated successfully"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, error.message || "Something went wrong during update"));
  }
});