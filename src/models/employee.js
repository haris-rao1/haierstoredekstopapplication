import mongoose from "mongoose";
import EmployeeCounter from "./employeeCounterSchema.js";

const EmployeeSchema = new mongoose.Schema({
  id: { type: Number, unique: true },
  name: { type: String, required: true },
  role: { type: String, required: true },
  contact1: { type: String, required: true },
  joiningDate: { type: Date, required: true },
  salaryType: { type: String, enum: ["monthly", "daily"], default: "daily"  },
  salaryAmount: { type: Number, required: true },
  loanAmount: { type: Number, default: 0 },
  status: { type: String, enum: ["Active", "Inactive"], default: "Active" },
  // New fields for attendance tracking
  attendance: [{
    date: { type: Date, required: true },
    attendanceType: { type: String, default: "Present", enum: ["Present", "Absent","Half Leave"] },
    dailyAmount: { type: Number, default: 0 },
  }],
});

// Auto-increment `id` before saving
EmployeeSchema.pre("save", async function (next) {
  try {
    if (!this.id) {
      const counter = await EmployeeCounter.findOneAndUpdate(
        { name: "EmployeeNumber" },
        { $inc: { seq: 1 } },
        { new: true, upsert: true }
      );
      this.id = counter.seq;
    }
    next();
  } catch (error) {
    next(error);
  }
});

const Employee = mongoose.model("Employee", EmployeeSchema);
export default Employee;