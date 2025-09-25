import express from "express";
import { addNewPurchase, getSpecificPurchase, updatePurchase } from "../controllers/purchase.js";
import { getStock, updateStock } from "../controllers/stokeController.js";
import { processSale } from "../controllers/sales.js";
import { getlowStock } from "../controllers/stokeController.js";
import { getProductNames,getBankNames } from "../controllers/productList.js";
import { getSpecificStock } from "../controllers/stokeController.js";
import { getDashboardData } from "../controllers/dashboard.js";
import { findCustomer } from "../controllers/findCustomer.js";
import { generateReport } from "../controllers/reports.js";
import { getSale, updateSale } from "../controllers/editSales.js";
import { addAccount,getAccounts,deleteAccount } from "../controllers/accountsController.js";
import { addExpanse, deleteExpense, getExpenses } from "../controllers/expanseController.js";
// create router 
const router = express.Router();

console.log("Inventory Routes Loaded");

 
router.get("/dashboard/data", getDashboardData);



// RESTful routes for student management
router.post("/purchase",  addNewPurchase); // Add a new student

router.get("/specificPurchase/:purchaseInvoiceNumber", getSpecificPurchase);

router.put('/editPurchase/:purchaseInvoiceNumber',updatePurchase)

router.post('/sales', processSale)

router.get('/getSale', getSale)

router.post('/updateSale', updateSale)

router.get("/stock", getStock);

router.get("/specificStock/:productName", getSpecificStock);

router.put('/updateStock/:productName',updateStock)

router.get("/lowStock", getlowStock);

//load product names
router.get("/productNames", getProductNames);

//load bank names
router.get("/bankNames", getBankNames);


router.get("/reports",  generateReport);

router.get('/customer/:contact1', findCustomer)

router.post("/accounts/add", addAccount);

router.get("/accounts/all", getAccounts);

router.delete("/accounts/delete", deleteAccount);

router.post("/expenses/add",addExpanse)

router.get("/expenses/show",getExpenses)

router.delete("/expenses/delete", deleteExpense);

export default router; 