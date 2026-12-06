// const express = require("express");
// const cors = require("cors");
// require("dotenv").config();
// const mongoose = require("mongoose");
// const authRoute = require("../routes/authRoutes");
// const productRoute = require ("../routes/productRoutes")
// const categoryRoute = require ("../routes/categoryRoutes");
// const cartRoute = require ("../routes/cartRoutes")
// const orderRoutes = require("../routes/orderRoutes");
// const adminRoutes = require("../routes/adminRoutes");

// // Create Express App
// const app = express();

// // Middleware
// // app.use(cors());

// app.use(cors({
//     origin: "https://ecom-1-vlnd.onrender.com",
// }));
// app.use(express.json());

// // Routes
// app.use("/api/auth", authRoute);
// app.use("/api/product", productRoute);
// app.use("/api/categories", categoryRoute);
// app.use("/api/cart", cartRoute);
// app.use("/api/order", orderRoutes);
// app.use("/api/admin", adminRoutes);




// // DOT ENV
// const PORT = process.env.PORT || 5000;
// const DB_URL = process.env.MONGO_URI;

// // DB CONNECTION
// mongoose.connect(DB_URL)
//     .then(() => console.log("MongoDB Connected Successfully"))
//     .catch((err) => console.log("MongoDB Connection Error:", err));

// // Home Route
// app.get("/", (req, res) => {
//     res.send("Ecom Server is running");
// });
// app.get("/api/cart-test", (req, res) => {
//     res.json({
//         success: true,
//         message: "Cart route is working"
//     });
// });

// // Start Server
// app.listen(PORT, () => {
//     console.log(`Server running on port ${PORT}`);
// });



const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const mongoose = require("mongoose");

dotenv.config();

const authRoute = require("../routes/authRoutes");
const productRoute = require("../routes/productRoutes");
const categoryRoute = require("../routes/categoryRoutes");
const cartRoute = require("../routes/cartRoutes");
const orderRoutes = require("../routes/orderRoutes");
const adminRoutes = require("../routes/adminRoutes");

const app = express();

// Middleware
app.use(cors({
    origin: [
        "https://ecom-1-vlnd.onrender.com"
    ],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
}));

app.use(express.json());

// API Routes
app.use("/api/auth", authRoute);
app.use("/api/product", productRoute);
app.use("/api/categories", categoryRoute);
app.use("/api/cart", cartRoute);
app.use("/api/order", orderRoutes);
app.use("/api/admin", adminRoutes);

// Home Route
app.get("/", (req, res) => {
    res.send("Ecom Server is running");
});

// Cart Test Route
app.get("/api/cart-test", (req, res) => {
    res.json({
        success: true,
        message: "Cart route is working",
    });
});

// Database Connection & Server Start
const PORT = process.env.PORT || 5000;
const DB_URL = process.env.MONGO_URI;

async function startServer() {
    try {
        if (!DB_URL) {
            throw new Error("MONGO_URI is missing in environment variables");
        }

        await mongoose.connect(DB_URL);

        console.log("MongoDB Connected Successfully");

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server Startup Error:", error.message);
        process.exit(1);
    }
}

startServer();

