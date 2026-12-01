const express = require("express");
const router = express.Router();

const {
    addToCart,
    removeFromCart,
    updateCart,
    getCart
} = require("../controllers/cartController");

// Add product to cart
router.post("/add", addToCart);

// Remove product from cart
router.delete("/remove", removeFromCart);

// Update product quantity
router.put("/update", updateCart);

// Get cart by user ID
// Test Cart Router
router.get("/test", (req, res) => {
    res.json({
        success: true,
        message: "Cart router is working"
    });
});

// Get cart by User ID
router.get("/:userId", getCart);

module.exports = router;
