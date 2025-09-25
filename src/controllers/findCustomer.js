import Customer from "../models/customerDetails.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";

// Fetch customer details based on contact number
export const findCustomer = asyncHandler(async (req, res, next) => {
    try {
        const customer = await Customer.findOne({ contact1: req.params.contact1 });

        if (!customer) {
            return next(new ApiError(404, "Customer not found"));
        }

        return res.status(200).json(new ApiResponse(200, {
            customerName: customer.customerName,
            balance: customer.balance
        }, "Customer found successfully"));
        
    } catch (error) {
        return next(new ApiError(500, "Internal Server Error", error));
    }
});


export const addCustomer = async (req, res) => {
  try {
    const { customerName, contact1, balance } = req.body;

    const existing = await Customer.findOne({ contact1 });

    if (existing) {
      // Update existing customer's balance
      existing.balance += Number(balance); // Ensure balance is a number
      await existing.save();
      return res.status(200).json({ message: "Existing customer updated with new balance." });
    }

    // Create new customer
    const customer = new Customer({ customerName, contact1, balance });
    await customer.save();
    res.status(201).json({ message: "New customer added successfully." });

  } catch (error) {
    res.status(500).json({ message: "Server error." });
  }
};

  // GET /customers/all
  export const getAllCustomers = async (req, res) => {
    try {
      const customers = await Customer.find().sort({ customerName: 1 });
      res.status(200).json(customers);
    } catch (error) {
      res.status(500).json({ message: "Server error." });
    }
  };