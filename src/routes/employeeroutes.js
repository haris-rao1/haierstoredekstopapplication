import express from "express";
import { addEmployee, getEmployeeById, getEmployees, updateEmployee } from "../controllers/employeeContoller.js";



const router = express.Router();

// Reports Management Routes
router.post("/addEmployee",  addEmployee);
router.put("/update/:id", updateEmployee);
router.get("/allEmployee", getEmployees);
router.get("/getEmployeeById/:id",getEmployeeById)


export default router;