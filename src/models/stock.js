import mongoose from "mongoose";

const stockSchema = new mongoose.Schema(
  {
    productName: {
      type: String,
      required: [true, "Item name is required"],
      trim: true,
      index: true
    },
    unitType: {
      type: String,
      required: true,
      enum: ['piece', 'kilogram', 'box', 'packet', 'role'],
      default: 'piece'
    },
    quantityInUnit: {
      type: Number,
      default: 1,
    },
    totalPieceQuantity: {
      type: Number,
      required: [true, "Quantity is required"],
      min: [0, "Quantity cannot be negative"]
    },
    costPrice: {
      type: Number,
      required: [true, "Cost price is required"],
      min: [0, "Cost price cannot be negative"]
    },
    sellingPrice: {
      type: Number,
      required: [true, "Selling price is required"],
      min: [0, "Selling price cannot be negative"]
    },
    reorderLevel: {
      type: Number,
      default: 10,
      min: [0, "Reorder level cannot be negative"]
    },
  },
  { 
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Virtual for total inventory value
stockSchema.virtual('totalValue').get(function() {
  return this.totalPieceQuantity * this.costPrice;
});

// Virtual for potential profit
stockSchema.virtual('potentialProfit').get(function() {
  return parseInt(this.totalPieceQuantity * (this.sellingPrice - this.costPrice));
});



// Prevent overwriting the model
const Stock = mongoose.models.Stock || mongoose.model("Stock", stockSchema);
export default Stock;