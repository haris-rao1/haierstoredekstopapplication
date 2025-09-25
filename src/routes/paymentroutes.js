import express from "express";
import { findPayment, handlePayment } from "../controllers/payment.js";

const router = express.Router();


router.post("/payment",handlePayment)
router.post("/findPayment",findPayment)

export default router;