
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const {
    placeOrder,
    getMyOrders,
    getOrderById,
    getAllOrders,
    updateOrderStatus
} = require("../controllers/orderController");

// Customer Routes
router.post("/place-order", authMiddleware, placeOrder);

router.get("/my-orders", authMiddleware, getMyOrders);

router.get("/:id", authMiddleware, getOrderById);

// Admin Routes
router.get(
    "/admin/all",
    authMiddleware,
    adminMiddleware,
    getAllOrders
);

router.patch(
    "/admin/:id/status",
    authMiddleware,
    adminMiddleware,
    updateOrderStatus
);

module.exports = router;
