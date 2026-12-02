
const express = require("express");
const router = express.Router();

const {
    SignupUser,
    loginUser,
    getProfile
} = require("../controllers/authController");

const authMiddleware = require("../middleware/authMiddleware");

// Signup
router.post("/signup", SignupUser);

// Login
router.post("/login", loginUser);

// Get Logged-in User Profile
router.get("/profile", authMiddleware, getProfile);

module.exports = router;
