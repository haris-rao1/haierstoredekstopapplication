import Stock from "../models/stock.js";
import Sales from "../models/sales.js";
import Customer from "../models/customerDetails.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import SalePerItem from "../models/salePerItemSchema.js";

export const processSale = asyncHandler(async (req, res, next) => {
    try {
        const { customerName, totalAmount, contact1, dateOfSale, paidAmount, previousRemainingBalance, soldProducts } = req.body;
        
        if ( !dateOfSale || paidAmount === undefined || !soldProducts || soldProducts.length === 0) {
            return next(new ApiError(400, "Invalid input data. Please provide all required fields."));
        }

        // **Check if sold products exist in stock**
        for (const product of soldProducts) {
            const stockItem = await Stock.findOne({
                productName: product.productName.trim(),
            });

            if (!stockItem) {
                return next(new ApiError(400, `Product ${product.productName} not found in stock.`));
            }
            if (stockItem.totalPieceQuantity < product.quantity) {
                return next(new ApiError(400, `Insufficient stock for ${product.productName}. Available: ${stockItem.totalPieceQuantity}, Required: ${product.quantity}`));
            }
        }

        // **Handle Previous Remaining Balance**
        let remainingPaidAmount = paidAmount; // Track how much of the paid amount is left

        if (previousRemainingBalance > 0) {
            const unpaidSales = await Sales.find({ contact1, isPaid: false }).sort({ dateOfSale: 1 });

            for (const oldSale of unpaidSales) {
                if (remainingPaidAmount <= 0) break; // Stop if there's no money left to allocate

                let dueAmount = oldSale.totalAmount - oldSale.paidAmount; // Amount left to be paid for this sale
                let amountToPay = Math.min(remainingPaidAmount, dueAmount); // Pay as much as possible

                oldSale.paidAmount += amountToPay;
                remainingPaidAmount -= amountToPay;

                if (oldSale.paidAmount >= oldSale.totalAmount) {
                    oldSale.isPaid = true;
                }

                await oldSale.save();
            }
        }
        // **Create and save the new sale**
        let finalRemainingBalance = (totalAmount + previousRemainingBalance) - paidAmount;
        let adjustedPaidAmount = Math.max(remainingPaidAmount, 0); // The remaining amount that can be applied to this sale

        const newSale = new Sales({
            customerName,
            contact1,
            totalAmount,
            isPaid: finalRemainingBalance <= 0,
            dateOfSale,
            paidAmount: adjustedPaidAmount, // Use only the remaining paid amount
            soldProducts,
            saleDate: dateOfSale,
            previousRemainingBalance
        });
        await newSale.save();
        // **Deduct stock quantities**
        for (const product of soldProducts) {
            await Stock.updateOne(
                { productName: product.productName.trim() },
                { $inc: { totalPieceQuantity: -product.quantity } }
            );

            // Save each sold product in the SoldProduct collection
            await new SalePerItem({
                invoiceNumber: newSale.invoiceNumber,
            
                productName: product.productName,
                quantity: product.quantity,
                purchasePerItem: product.purchasePerItem,
                sellingPrice: product.sellingPrice,
                customerSalePrice: product.customerSalePrice,
                discountAmount: product.discountPerItem,
                totalPrice: product.totalPrice,
                saleDate: dateOfSale,
                customerName,
                contact1,
            }).save();
        }
if(contact1){
    // **Update or Create Customer Balance**
    let customer = await Customer.findOne({ contact1 });
    
    if (customer) {
        customer.balance = finalRemainingBalance;
        await customer.save();
    } else {
        customer = new Customer({ customerName, contact1, balance: finalRemainingBalance });
        await customer.save();
    }
}
        return res.status(201).json(new ApiResponse(201, newSale, "Sale recorded successfully."));
    } catch (error) {
        return next(new ApiError(500, "Internal Server Error. Please try again later.", error));
    }
});
