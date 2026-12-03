const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// Protect all admin routes
router.use(authMiddleware);
router.use(adminMiddleware);

// Test Admin Access
router.get("/dashboard", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to Admin Dashboard",
        admin: req.user
    });
});

module.exports = router;
