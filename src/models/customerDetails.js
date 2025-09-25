import mongoose from "mongoose";

const customerSchema = new mongoose.Schema({
    customerName: {
    type: String,
    required: true,
  },
  contact1: {
    type: String,
    unique: true,
    required: true,
  },
  balance: {
    type: Number,
    default: 0,
  }, 
});

const Customer = mongoose.model("Customer", customerSchema);
export default Customer;