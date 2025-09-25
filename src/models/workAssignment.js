import mongoose from "mongoose";

const WorkAssignmentSchema = new mongoose.Schema(
  {
    empId: { type: Number, required: true },
    date: { type: Date, required: true },
    discription: { type: String },
    amountCollected: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const WorkAssignment = mongoose.model("WorkAssignment", WorkAssignmentSchema);
export default WorkAssignment;
