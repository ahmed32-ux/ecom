
const Order = require("../models/Order");
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const mongoose = require("mongoose");

// Place New Order
const placeOrder = async (req, res) => {
    try {
        const userId = req.user.id;
        const { shippingAddress, paymentMethod } = req.body;

        // Find user's cart
        const cart = await Cart.findOne({ userId });

        if (!cart || cart.items.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Your cart is empty"
            });
        }

        // Validate shipping address
        if (
            !shippingAddress?.fullName ||
            !shippingAddress?.phone ||
            !shippingAddress?.address ||
            !shippingAddress?.city
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide complete shipping details"
            });
        }

        const orderItems = [];
        let totalAmount = 0;

        // Prepare order items
        for (const item of cart.items) {
            const product = await Product.findById(item.productId);

            if (!product) {
                return res.status(404).json({
                    success: false,
                    message: "One of the products no longer exists"
                });
            }

            const price = Number(product.price);

            if (!Number.isFinite(price) || price < 0) {
                return res.status(400).json({
                    success: false,
                    message: `Invalid price for ${product.name}`
                });
            }

            if (
                Number.isFinite(product.stock) &&
                product.stock < item.quantity
            ) {
                return res.status(400).json({
                    success: false,
                    message: `Insufficient stock for ${product.name}`
                });
            }

            orderItems.push({
                productId: product._id,
                name: product.name,
                price,
                quantity: item.quantity
            });

            totalAmount += price * item.quantity;
        }

        // Create order
        const order = await Order.create({
            userId,
            items: orderItems,
            totalAmount,
            paymentMethod: paymentMethod || "COD",
            paymentStatus: "Pending",
            status: "Pending",
            shippingAddress
        });

        // Clear cart after successful order
        await Cart.deleteOne({ _id: cart._id });

        return res.status(201).json({
            success: true,
            message: "Order placed successfully",
            order
        });

    } catch (error) {
        console.log("Place Order Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to place order",
            error: error.message
        });
    }
};


// Get Logged-in User's Previous Orders
const getMyOrders = async (req, res) => {
    try {
        const userId = req.user.id;

        const orders = await Order.find({ userId })
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            totalOrders: orders.length,
            orders
        });

    } catch (error) {
        console.log("Get My Orders Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch orders",
            error: error.message
        });
    }
};


// Get Single Order Details
const getOrderById = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Order ID"
            });
        }

        const order = await Order.findOne({
            _id: id,
            userId
        });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        return res.status(200).json({
            success: true,
            order
        });

    } catch (error) {
        console.log("Get Order Details Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch order details",
            error: error.message
        });
    }
};


// Export all controller functions
module.exports = {
    placeOrder,
    getMyOrders,
    getOrderById
};
