import express from 'express';
const router = express.Router(); 


router.get('/', (req, res) => {
    res.render('main'); // Renders mainpage.ejs
});

router.get('/dashboard', (req, res) => {
    res.render('dashboard'); // Renders mainpage.ejs
});

router.get('/sales', (req, res) => {
    res.render('sales'); // Renders mainpage.ejs
});

router.get('/purchase', (req, res) => {
    res.render('purchase'); // Renders mainpage.ejs 
});

router.get('/stock', (req, res) => {
    res.render('stock'); // Renders mainpage.ejs
});

router.get('/editStock', (req, res) => {
    res.render('editStock'); // Renders mainpage.ejs
});

router.get('/editPurchase', (req, res) => {
    res.render('editPurchase'); // Renders mainpage.ejs
});

router.get('/editSales', (req, res) => {
    res.render('editSales'); // Renders mainpage.ejs
});

router.get('/reports',(req, res) => {
    res.render('reports'); // Renders mainpage.ejs
});

router.get('/notifications', (req, res) => {
    res.render('notifications'); // Renders mainpage.ejs
});

router.get('/addExpense', (req, res) => {
    res.render('addExpense'); // Renders mainpage.ejs
});

router.get('/viewExpenses', (req, res) => {
    res.render('viewExpenses'); // Renders mainpage.ejs
});

router.get('/accountsDetails',(req, res) => {
    res.render('accountsDetails'); // Renders mainpage.ejs
});

router.get('/payment', (req, res) => {
    res.render('payment'); // Renders mainpage.ejs
});

router.get('/employee', (req, res) => {
    res.render('employee'); // Renders mainpage.ejs
});

router.get('/addEmployee', (req, res) => {
    res.render('addEmployee'); // Renders mainpage.ejs
});

router.get('/updateEmployee', (req, res) => {
    res.render('updateEmployee'); // Renders mainpage.ejs
});

router.get('/attendence', (req, res) => {
    res.render('attendence'); // Renders mainpage.ejs
});

router.get('/addWorkAssignment', (req, res) => {
    res.render('addWorkAssignment'); // Renders mainpage.ejs
});

router.get('/workAssignment',(req, res) => {
    res.render('workAssignment'); // Renders mainpage.ejs
});

router.get('/attendenceDetails', (req, res) => {
    res.render('attendenceDetails'); // Renders mainpage.ejs
});

router.get('/addAndViewCustomers',(req, res) => {
    res.render('addAndViewCustomers'); // Renders mainpage.ejs
});
 
router.get('/permissionNotGranted', (req, res) => {
    res.render('permissionNotGranted'); // Renders permissionNotGranted.ejs
});
export default router;