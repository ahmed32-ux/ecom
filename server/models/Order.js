
const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({

    // User Reference
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    // Ordered Products
    items: [
        {
            productId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Product",
                required: true
            },

            name: {
                type: String,
                required: true
            },

            price: {
                type: Number,
                required: true
            },

            quantity: {
                type: Number,
                required: true
            }
        }
    ],

    // Total Amount
    totalAmount: {
        type: Number,
        required: true
    },

    // Payment Method
    paymentMethod: {
        type: String,
        enum: ["COD", "Online"],
        default: "COD"
    },

    // Payment Status
    paymentStatus: {
        type: String,
        enum: ["Pending", "Paid", "Failed"],
        default: "Pending"
    },

    // Order Status
    status: {
        type: String,
        enum: [
            "Pending",
            "Processing",
            "Shipped",
            "Delivered",
            "Cancelled"
        ],
        default: "Pending"
    },

    // Shipping Address
    shippingAddress: {
        fullName: String,
        phone: String,
        address: String,
        city: String,
        postalCode: String
    }

}, { timestamps: true });

module.exports = mongoose.model("Order", orderSchema);
