import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import Employee from "../models/employee.js";

export const addEmployee = asyncHandler(async (req, res) => {
  try {
    const employee = await Employee.create(req.body);
    res.status(201).json(new ApiResponse(201, employee, "Employee added successfully!"));
  } catch (error) {
    throw new ApiError(400, "Failed to add employee", error);
  }
});


export const getEmployees = asyncHandler(async (req, res) => {
  try {
    const employees = await Employee.find();
    res.status(200).json(new ApiResponse(200, employees, "Employees fetched successfully!"));
  } catch (error) {
    throw new ApiError(500, "Failed to fetch employees", error);
  }
});


export const getEmployeeById = asyncHandler(async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10); // Convert to Number
    
    if (isNaN(id)) {
      throw new ApiError(400, "Invalid ID format");
    }
  
    const employee = await Employee.findOne({ id });
    if (!employee) {
      throw new ApiError(404, "Employee not found");
    }

    res.status(200).json(new ApiResponse(200, employee, "Employee retrieved successfully"));
  } catch (error) {
    
    throw new ApiError(500, "Server Error");
  }
});



export const updateEmployee = asyncHandler(async (req, res) => {
    try {
      const { id } = req.params;
      const updateData = req.body;
  
      // Find and update employee
      const updatedEmployee = await Employee.findOneAndUpdate(
        { id: id }, // Find by Employee ID
        updateData, // Update with new data
        { new: true } // Return updated record
      );
  
      if (!updatedEmployee) {
        return res.status(404).json({ message: "Employee not found" });
      }
  
      res.json({ message: "Employee updated successfully", updatedEmployee });
    } catch (error) {
      res.status(500).json({ message: "Error updating employee", error });
    }
});
