import express from "express";
import { addCustomer, getAllCustomers } from "../controllers/findCustomer.js";

const router = express.Router();

router.post("/add", addCustomer);
router.get("/all", getAllCustomers);

export default router;
 