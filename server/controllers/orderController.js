
const Order = require("../models/Order");
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const User = require("../models/User");
const mongoose = require("mongoose");


// ==========================================
// CUSTOMER: PLACE NEW ORDER
// ==========================================

const placeOrder = async (req, res) => {
    try {
        const userId = req.user.id;
        const { shippingAddress, paymentMethod } = req.body;

        // Validate payment method
        const allowedPaymentMethods = ["COD", "Online"];

        if (
            paymentMethod &&
            !allowedPaymentMethods.includes(paymentMethod)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment method"
            });
        }

        // Find user's cart
        const cart = await Cart.findOne({ userId });

        if (!cart || !cart.items || cart.items.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Your cart is empty"
            });
        }

        // Validate shipping address
        if (
            !shippingAddress?.fullName?.trim() ||
            !shippingAddress?.phone?.trim() ||
            !shippingAddress?.address?.trim() ||
            !shippingAddress?.city?.trim()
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
            const quantity = Number(item.quantity);

            if (!Number.isFinite(price) || price < 0) {
                return res.status(400).json({
                    success: false,
                    message: `Invalid price for ${product.name}`
                });
            }

            if (!Number.isInteger(quantity) || quantity < 1) {
                return res.status(400).json({
                    success: false,
                    message: `Invalid quantity for ${product.name}`
                });
            }

            if (
                Number.isFinite(Number(product.stock)) &&
                Number(product.stock) < quantity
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
                quantity
            });

            totalAmount += price * quantity;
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


// ==========================================
// CUSTOMER: GET MY ORDERS
// ==========================================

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


// ==========================================
// CUSTOMER: GET SINGLE ORDER
// ==========================================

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


// ==========================================
// ADMIN: GET ALL ORDERS
// ==========================================

const getAllOrders = async (req, res) => {
    try {
        const {
            search = "",
            status = "",
            paymentStatus = "",
            startDate = "",
            endDate = "",
            page = 1,
            limit = 10
        } = req.query;

        const currentPage = Math.max(1, parseInt(page, 10) || 1);
        const perPage = Math.min(
            100,
            Math.max(1, parseInt(limit, 10) || 10)
        );

        const filter = {};

        // Search
        if (search.trim()) {
            const escapedSearch = search.trim().replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&"
            );

            const searchRegex = new RegExp(escapedSearch, "i");

            const matchingUsers = await User.find({
                $or: [
                    { name: searchRegex },
                    { email: searchRegex }
                ]
            }).select("_id");

            const searchConditions = [
                { "shippingAddress.fullName": searchRegex },
                { "shippingAddress.phone": searchRegex },
                { "shippingAddress.city": searchRegex },
                { "items.name": searchRegex },
                {
                    userId: {
                        $in: matchingUsers.map(user => user._id)
                    }
                }
            ];

            if (mongoose.Types.ObjectId.isValid(search.trim())) {
                searchConditions.push({
                    _id: search.trim()
                });
            }

            filter.$or = searchConditions;
        }

        // Validate and apply order status
        const allowedStatuses = [
            "Pending",
            "Processing",
            "Shipped",
            "Delivered",
            "Cancelled"
        ];

        if (status) {
            if (!allowedStatuses.includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid order status filter"
                });
            }

            filter.status = status;
        }

        // Validate and apply payment status
        const allowedPaymentStatuses = [
            "Pending",
            "Paid",
            "Failed"
        ];

        if (paymentStatus) {
            if (!allowedPaymentStatuses.includes(paymentStatus)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid payment status filter"
                });
            }

            filter.paymentStatus = paymentStatus;
        }

        // Date filters
        if (startDate || endDate) {
            filter.createdAt = {};

            if (startDate) {
                const fromDate = new Date(startDate);

                if (Number.isNaN(fromDate.getTime())) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid start date"
                    });
                }

                fromDate.setHours(0, 0, 0, 0);
                filter.createdAt.$gte = fromDate;
            }

            if (endDate) {
                const toDate = new Date(endDate);

                if (Number.isNaN(toDate.getTime())) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid end date"
                    });
                }

                toDate.setHours(23, 59, 59, 999);
                filter.createdAt.$lte = toDate;
            }
        }

        // Validate date range
        if (
            filter.createdAt?.$gte &&
            filter.createdAt?.$lte &&
            filter.createdAt.$gte > filter.createdAt.$lte
        ) {
            return res.status(400).json({
                success: false,
                message: "Start date cannot be after end date"
            });
        }

        // Fetch orders
        const totalOrders = await Order.countDocuments(filter);

        const orders = await Order.find(filter)
            .populate("userId", "name email")
            .sort({ createdAt: -1 })
            .skip((currentPage - 1) * perPage)
            .limit(perPage);

        // Overall statistics
        const [
            allOrders,
            pendingOrders,
            processingOrders,
            shippedOrders,
            deliveredOrders,
            cancelledOrders
        ] = await Promise.all([
            Order.countDocuments(),
            Order.countDocuments({ status: "Pending" }),
            Order.countDocuments({ status: "Processing" }),
            Order.countDocuments({ status: "Shipped" }),
            Order.countDocuments({ status: "Delivered" }),
            Order.countDocuments({ status: "Cancelled" })
        ]);

        return res.status(200).json({
            success: true,
            orders,
            totalOrders,
            currentPage,
            limit: perPage,
            totalPages: Math.ceil(totalOrders / perPage),
            statistics: {
                totalOrders: allOrders,
                pending: pendingOrders,
                processing: processingOrders,
                shipped: shippedOrders,
                delivered: deliveredOrders,
                cancelled: cancelledOrders
            }
        });

    } catch (error) {
        console.log("Get All Orders Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch all orders",
            error: error.message
        });
    }
};


// ==========================================
// ADMIN: UPDATE ORDER STATUS
// ==========================================

const updateOrderStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, paymentStatus } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Order ID"
            });
        }

        const allowedStatuses = [
            "Pending",
            "Processing",
            "Shipped",
            "Delivered",
            "Cancelled"
        ];

        const allowedPaymentStatuses = [
            "Pending",
            "Paid",
            "Failed"
        ];

        const updates = {};

        if (status !== undefined) {
            if (!allowedStatuses.includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid order status"
                });
            }

            updates.status = status;
        }

        if (paymentStatus !== undefined) {
            if (!allowedPaymentStatuses.includes(paymentStatus)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid payment status"
                });
            }

            updates.paymentStatus = paymentStatus;
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide a status to update"
            });
        }

        const order = await Order.findByIdAndUpdate(
            id,
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        ).populate("userId", "name email");

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Order updated successfully",
            order
        });

    } catch (error) {
        console.log("Update Order Status Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update order",
            error: error.message
        });
    }
};


// ==========================================
// EXPORT CONTROLLERS
// ==========================================

module.exports = {
    placeOrder,
    getMyOrders,
    getOrderById,
    getAllOrders,
    updateOrderStatus
};
