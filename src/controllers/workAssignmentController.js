import WorkAssignment from "../models/workAssignment.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const addWorkAssignment = asyncHandler(async (req, res, next) => {
  try {
    const { empId, date, discription, amountCollected } = req.body;

    if (!empId || !date ) {
      return next(new ApiError(400, "Employee ID, date and discription are required"));
    }

    const newAssignment = await WorkAssignment.create({
      empId,
      date,
      discription,
      amountCollected: Number(amountCollected),
    });
    return res.status(200).json(new ApiResponse(201, newAssignment, "Work assignment added"));
  } catch (error) {
    return res
      .status(500)
      .json(new ApiError(500, error.message || "Something went wrong"));
  }
});


export const getWorkAssignments = asyncHandler(async (req, res) => {
  const { empId, startDate, endDate } = req.query;
  const query = { empId: Number(empId) };

  if (startDate && endDate) {
    query.date = { $gte: new Date(startDate), $lte: new Date(endDate) };
  }

  try {
    const records = await WorkAssignment.find(query).sort({ date: -1 });
    return res.status(200).json(new ApiResponse(200, records, "Assienments fetched successfully"));
  } catch (err) {
    res.status(500).json({ message: "Server error" });
    res.status(500).json(new ApiError(500,err.message || "Something went wrong"));
  }
})

export const deleteWorkAssignment = asyncHandler(async (req, res) => {
  try
  {
  const deleted = await WorkAssignment.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ message: "Assignment not found" });
  res.status(200).json(new ApiResponse(200,deleted, "Assignment deleted successfully"));
}
  catch (error) { 
    res.status(500).json(new ApiError(500, error.message || "Something went wrong"));
  }
});

export const updateWorkAssignment = asyncHandler(async (req, res) => {
  const updated = await WorkAssignment.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true }
  );
  if (!updated) return res.status(404).json(new ApiError(404, "Assignment not found"));
res.status(200).json(new ApiResponse(200,updated, "Assignment updated successfully"));
});