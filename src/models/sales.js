import mongoose from "mongoose";
import saleInvoiceCounter from "./saleInvoiceSchema.js";
const salesSchema = new mongoose.Schema(
  {
    invoiceNumber: {
      type: Number,
      unique: true,
    },
    soldProducts: [
      {
        productName: { type: String, required: true },
        quantity: { type: Number, required: true },
        purchasePerItem: { type: Number, required: true },
        sellingPrice: { type: Number, required: true }, 
        customerSalePrice: { type: Number, required: true },
        discountPerItem: { type: Number },
        totalPrice: { type: Number, required: true },
      },
    ],
    discount: {
      type: Number,
      default: 0,
    }, // Discount in percentage
    totalAmount: {
      type: Number,
      required: true,
    },
    paidAmount: {
      type: Number,
      required: true,
    },
    customerName: {
      type: String,
    }, // Optional
    contact1: {
      type: String,
    }, // Optional
    isPaid: {
      type: Boolean,
      required: true,
    },
    saleDate: {
      type: Date,
      default: Date.now,
    },
    previousRemainingBalance:{
      type: Number,
    }
  },
  { timestamps: true }
);

// **Auto-Increment Invoice Number**
salesSchema.pre("save", async function (next) {
  try {
    if (!this.invoiceNumber) {
      const counter = await saleInvoiceCounter.findOneAndUpdate(
        { name: "invoiceNumber" }, // Filter condition
        { $inc: { seq: 1 } }, // Increment invoice counter
        { new: true, upsert: true } // Create if not exists
      );

      if (!counter) {
        throw new Error("Counter not found or failed to initialize");
      }

      this.invoiceNumber = counter.seq;
    }
    next();
  } catch (error) {
    next(error);
  }
});

// Check if model already exists, use it — otherwise create it
const Sales = mongoose.models.Sales || mongoose.model("Sales", salesSchema);
export default Sales;