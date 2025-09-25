import mongoose from "mongoose";
import productList from "./productList.js";
import purchaseInvoiceCounter from "./purchaseInvoiceSchema.js";

const purchaseSchema = new mongoose.Schema(
  {
    purchaseInvoiceNumber: {
      type: Number,
      required: true,
      unique: true, // Ensure uniqueness
    },
    supplierName: {
      type: String,
      required: true,
    },
    contact1: {
      type: String,
    },
    contact2: {
      type: String,
    },
    dateOfPurchase: {
      type: Date,
      required: true,
    },
    items: [
      {
        productName: {
          type: String,
          required: true,
        },
        unitType: {
          type: String,
          required: true,
          enum: ['piece', 'box', 'packet'],
          default: 'piece'
        },
        unitQuantity: {
          type: Number,
          default: 1,
        },
        quantityInUnit:{ 
          type: Number,
          default: 1,
        },
        totalPieceQuantity: {
          type: Number,
          default: 0,
          required: true,
        },
        itemAmount: {
          type: Number,
          default: 0,
          required: true,
        },
        totalAmount: {
          type: Number,
          default: 0, 
        },
        profitAmountPerItem: {
          type: Number,
        },
        totalProfitAmountExpected: {
          type: Number,
        },
        reorderLevel: {
          type: Number,
          default: 10,
        },
      }
    ],
    totalPaidAmount: {
      type: Number,
      required: true,
    },
    isPaid: {
      type: Boolean,
      required: true,
    },
    totalPurchaseAmount: {
      type: Number,
      default: 0, // This will hold the sum of all totalAmount values
    }
  },
  { timestamps: true }
);

// 🔹 Middleware to Ensure Product Exists & Generate Invoice Number
purchaseSchema.pre("validate", async function (next) {
  try {
    // Step 1: Ensure Each Product in Items Exists in ProductList
    for (const item of this.items) {
      const existingProduct = await productList.findOne({ productName: item.productName });

      if (!existingProduct) {
        await productList.create({ productName: item.productName });
      }

      // Calculate totalAmount for each item
      item.totalAmount = item.itemAmount * item.totalPieceQuantity;

      // Optional: Profit Calculation (if you want to calculate profit)
      if (item.profitAmountPerItem) {
        const profitAmount = (parseInt(item.profitAmountPerItem) / 100) * item.itemAmount;
        item.totalProfitAmountExpected = profitAmount * item.totalPieceQuantity;
      }
    }

    // Step 2: Update totalPurchaseAmount for the entire purchase
    this.totalPurchaseAmount = this.items.reduce(
      (total, item) => total + item.totalAmount,
      0
    );

    // Step 3: Generate Purchase Invoice Number if Not Set
    if (!this.purchaseInvoiceNumber) {
      const counter = await purchaseInvoiceCounter.findOneAndUpdate(
        { name: "purchaseInvoice" },
        { $inc: { seq: 1 } },
        { new: true, upsert: true }
      );

      if (!counter) {
        throw new Error("Counter not found or failed to initialize");
      }

      this.purchaseInvoiceNumber = counter.seq; // Assign the incremented value
    }

    next(); // Everything is set, move to saving the document
  } catch (error) {
    next(error);
  }
});

const Purchase = mongoose.model("Purchase", purchaseSchema);
export default Purchase;