import Stock from "../models/stock.js";
import Sales from "../models/sales.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import Customer from "../models/customerDetails.js";
import SalePerItem from "../models/salePerItemSchema.js";
//  Get sale by invoice number
export const getSale = asyncHandler(async (req, res, next) => {
    const { invoiceNumber } = req.query;

    if (!invoiceNumber) {
        return next(new ApiError(400, "Invoice number is required."));
    }

    const sale = await Sales.findOne({ invoiceNumber: Number(invoiceNumber) });

    if (!sale) {
        return next(new ApiError(404, "Sale not found."));
    }

    res.status(200).json(new ApiResponse(200, sale, "Sale retrieved successfully."));
});


// Update sale details

export const updateSale = asyncHandler(async (req, res, next) => {
    const { invoiceNumber, contact1, totalAmount, customerName, paidAmount, soldProducts } = req.body;
    if (!invoiceNumber) {
        return next(new ApiError(400, "Invoice number is required for updating."));
    }

    // Find the existing sale record
    const existingSale = await Sales.findOne({ invoiceNumber: Number(invoiceNumber) });
    if (!existingSale) {
        return next(new ApiError(404, "Sale record not found."));
    }
    let customer;
    if(contact1){
        // Find the customer
        customer= await Customer.findOne({ contact1 });
        if (!customer) {
            return next(new ApiError(404, "Customer not found."));
        }
    }

    let stockErrors = [];
    let stockUpdates = [];

    // First, check if all stock items have enough stock
    for (const newProduct of soldProducts) {
        const { productName, quantity,totalAmount,sellingPrice,customerSalePrice,totalPrice } = newProduct;
        
        let stockItem = await Stock.findOne({ productName });
    
        if (!stockItem) {
            stockErrors.push(`Stock not found for ${productName}`);
            continue;
        }
    
        // Find the previous sale data
        const previousProduct = existingSale.soldProducts.find(p => p.productName === productName);
        const previousQuantity = previousProduct ? previousProduct.quantity : 0;
        const quantityDifference = quantity - previousQuantity;
    
        if (stockItem.quantity - quantityDifference < 0) {
            stockErrors.push(`Not enough stock for ${productName} (Available: ${stockItem.quantity}, Required: ${quantity})`);
        } else {
            stockUpdates.push({ stockItem, quantityDifference });
        }
        // Overwrite SalePerItem entry
        await SalePerItem.findOneAndUpdate(
            {  invoiceNumber: existingSale.invoiceNumber, productName },
            { 
                invoiceNumber: existingSale.invoiceNumber,
                productName,
                quantity, 
                totalAmount,
                sellingPrice,
                customerSalePrice,
                totalPrice, 
            },
            { upsert: true, new: true }
        );
    }
    

    // If any stock error exists, stop and return an error
    if (stockErrors.length > 0) {
        return next(new ApiError(400, `Cannot update sale. Errors: ${stockErrors.join(", ")}`));
    }

    // If all stock items are valid, update stock
    for (const { stockItem, quantityDifference } of stockUpdates) {
        stockItem.quantity -= quantityDifference;
        await stockItem.save();
    }

    // **Calculate Previous and New Pending Amounts**
    const previousPendingAmount = existingSale.totalAmount - existingSale.paidAmount; // Old pending amount
    const newPendingAmount = totalAmount - paidAmount; // New pending amount

    // **Adjust Customer Balance**
    const balanceChange = newPendingAmount - previousPendingAmount; // Difference between old and new pending amounts
   
   if(customer){
       customer.balance += balanceChange;
       await customer.save();
    }

    // Update the sale record
    const updatedSale = await Sales.findOneAndUpdate(
        { invoiceNumber: Number(invoiceNumber) },
        {
            $set: {
                customerName,
                contact1,
                totalAmount,
                paidAmount,
                isPaid: totalAmount === paidAmount,
                soldProducts,
            },
        },
        { new: true, runValidators: true }
    );

    res.status(200).json(new ApiResponse(200, updatedSale, "Sale, stock, and customer balance updated successfully."));
});
   