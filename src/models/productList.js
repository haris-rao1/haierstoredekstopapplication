import mongoose from "mongoose";

const productListSchema = new mongoose.Schema(
  {
    productName: {
      type: String,
      required: true,
      unique: true, // Ensures product names are unique
    },
  },
  { timestamps: true }
);

const productList = mongoose.model("productList", productListSchema);
export default productList;
