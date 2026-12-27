const express = require("express");
const router = express.Router();


const { getAllBonds, addBond, updateBond } = require("../controllers/bondController");
const { purchaseBond, getUserPurchases,  getAllUserInvestments } = require("../controllers/purchaseController");
const { authenticateToken, requireRoles } = require("../../utils/authMiddleware");


// Bond Routes
router.get("/bonds", getAllBonds);
router.post("/bonds", authenticateToken, requireRoles("admin"), addBond);
router.put("/bonds/:id", authenticateToken, requireRoles("admin"), updateBond);

// Purchase Routes
router.post("/purchases", authenticateToken, requireRoles("customer"), purchaseBond);
router.get("/purchases", authenticateToken, requireRoles("customer"), getUserPurchases);

router.get("/admin/investments", authenticateToken, requireRoles("admin"), getAllUserInvestments); // Admin access only

module.exports = router;
