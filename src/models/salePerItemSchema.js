import mongoose from "mongoose";
const salePerItemSchema = new mongoose.Schema({
  invoiceNumber:{
    type: Number,
    required: true,
  },
  productName: {
    type: String,
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
  },
  purchasePerItem: {
    type: Number,
    required: true,
  },
  sellingPrice: {
    type: Number,
    required: true,
  },
  customerSalePrice: {
    type: Number,
    required: true,
  },
  discountAmount: {
    type: Number,
  },
  totalPrice: {
    type: Number,
    required: true,
  },
  customerName: {
    type: String,
  },
  contact1: {
    type: String,
  },
  saleDate: {
    type: Date,
    default: Date.now,
  },
});
const SalePerItem = mongoose.models.salePerItemSchema || mongoose.model("salePerItemSchema", salePerItemSchema);
export default SalePerItem;