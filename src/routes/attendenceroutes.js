import express from "express";
import Employee from "../models/employee.js";
import { getAttendenceData } from "../controllers/attendenceDetails.js";

const router = express.Router();

router.post("/mark", async (req, res) => {
  try {

    const { date, empId, attendanceStatus, salaryAmount } = req.body;

    if (!date || !empId || !attendanceStatus || !salaryAmount) {
      return res.status(400).json({ message: "Required fields missing" });
    }

    const employeeId = parseInt(empId);
    const dailyAmount = parseFloat(salaryAmount) || 0;
    const employee = await Employee.findOne({ id: employeeId });

    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    const attendanceDateOnly = new Date(date).toISOString().split("T")[0];

    const alreadyMarked = employee.attendance.find(att => {
      const existingDateOnly = new Date(att.date).toISOString().split("T")[0];
      return existingDateOnly === attendanceDateOnly;
    });
    if (alreadyMarked) {
      alreadyMarked.attendanceType = attendanceStatus;
      alreadyMarked.dailyAmount = dailyAmount;
    } else {
      employee.attendance.push({
        date: new Date(date),
        attendanceType: attendanceStatus,
        dailyAmount,
      });
    }

    await employee.save();

    res.json({ message: "Attendance marked successfully" });

  } catch (error) {
    res.status(500).json({ message: "Failed to mark attendance" });
  }
});




router.get("/marked-today", async (req, res) => {
  try {
    const selectedDate = req.query.date; // Get the date from the query parameter
    if (!selectedDate) {
      return res.status(400).json({ message: "Date is required" });
    }

    const employees = await Employee.find();

    const result = employees.map(emp => {
      const todayAttendance = emp.attendance.find(
        att => new Date(att.date).toISOString().split("T")[0] === selectedDate
      );
      if (todayAttendance) {
        return {
          id: emp.id,
          name: emp.name,
          attendanceType: todayAttendance.attendanceType,
          dailyAmount: todayAttendance.dailyAmount
        };
      }
    }).filter(Boolean);

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: "Error fetching marked attendance" });
  }
});


router.get("/active", async (req, res) => {
    try {
        const employees = await Employee.find({ status: "Active" }, { id: 1, name: 1, salaryAmount: 1 });
        res.json(employees);
      } catch (err) {
        res.status(500).json({ message: "Failed to load employees" });
      }
});

router.get("/attendenceDetails/:employeeId", getAttendenceData);
  export default router;