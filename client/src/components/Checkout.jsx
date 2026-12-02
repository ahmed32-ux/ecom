
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./home/Footer";
import api from "../api/axious";

function Checkout() {
    const navigate = useNavigate();

    const userId = localStorage.getItem("userId");
    const token = localStorage.getItem("token");

    const [cartItems, setCartItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [order, setOrder] = useState(null);

    const [paymentMethod, setPaymentMethod] = useState("COD");

    const [shippingAddress, setShippingAddress] = useState({
        fullName: "",
        phone: "",
        address: "",
        city: "",
        postalCode: ""
    });

    const formatPrice = (price) =>
        new Intl.NumberFormat("en-PK").format(Number(price) || 0);

    // Fetch cart from backend
    useEffect(() => {
        const fetchCart = async () => {
            if (!userId || !token) {
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                setError("");

                const res = await api.get(`/cart/${userId}`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                const items = res.data?.cart?.items || [];

                const formattedItems = items
                    .filter((item) => item.productId)
                    .map((item) => ({
                        _id: item.productId._id,
                        name: item.productId.name,
                        price: Number(item.productId.price) || 0,
                        image: item.productId.image,
                        quantity: Number(item.quantity) || 1
                    }));

                setCartItems(formattedItems);

            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load your cart."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchCart();
    }, [userId, token]);

    // Calculate subtotal
    const subtotal = cartItems.reduce(
        (total, item) => total + item.price * item.quantity,
        0
    );

    // Handle input changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setShippingAddress((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // Place order
    const handlePlaceOrder = async (e) => {
        e.preventDefault();

        setError("");

        if (!userId || !token) {
            navigate("/login");
            return;
        }

        if (cartItems.length === 0) {
            setError("Your cart is empty.");
            return;
        }

        if (
            !shippingAddress.fullName.trim() ||
            !shippingAddress.phone.trim() ||
            !shippingAddress.address.trim() ||
            !shippingAddress.city.trim()
        ) {
            setError("Please complete all required shipping details.");
            return;
        }

        try {
            setSubmitting(true);

            const response = await api.post(
                "/order/place-order",
                {
                    shippingAddress,
                    paymentMethod
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (response.data?.success) {
                setOrder(response.data.order);
                setCartItems([]);

                window.dispatchEvent(new Event("cartUpdated"));
            }

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to place your order. Please try again."
            );
        } finally {
            setSubmitting(false);
        }
    };

    // Loading
    if (loading) {
        return (
            <>
                <Navbar />

                <main className="flex min-h-[60vh] items-center justify-center bg-gray-50">
                    <div className="text-center">
                        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-green-100 border-t-green-600" />
                        <p className="mt-4 text-sm text-gray-500">
                            Loading checkout...
                        </p>
                    </div>
                </main>

                <Footer />
            </>
        );
    }

    // Order success
    if (order) {
        return (
            <>
                <Navbar />

                <main className="flex min-h-[75vh] items-center justify-center bg-gray-50 px-5 py-16">
                    <div className="w-full max-w-lg rounded-3xl border border-gray-100 bg-white p-8 text-center shadow-sm sm:p-12">

                        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-50">
                            <svg
                                className="h-10 w-10 text-green-600"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M5 13l4 4L19 7"
                                />
                            </svg>
                        </div>

                        <h1 className="mt-6 text-2xl font-bold text-gray-900">
                            Order Placed Successfully!
                        </h1>

                        <p className="mt-3 text-sm leading-6 text-gray-500">
                            Thank you for shopping with MyStore.
                            Your order has been received.
                        </p>

                        <div className="mt-8 rounded-xl bg-gray-50 p-5 text-left">
                            <div className="flex justify-between gap-3 text-sm">
                                <span className="text-gray-500">
                                    Order ID
                                </span>
                                <span className="break-all font-semibold text-gray-900">
                                    {order._id}
                                </span>
                            </div>

                            <div className="mt-4 flex justify-between text-sm">
                                <span className="text-gray-500">
                                    Order Status
                                </span>
                                <span className="font-semibold text-amber-600">
                                    {order.status}
                                </span>
                            </div>

                            <div className="mt-4 flex justify-between text-sm">
                                <span className="text-gray-500">
                                    Payment Method
                                </span>
                                <span className="font-semibold text-gray-900">
                                    {order.paymentMethod === "COD"
                                        ? "Cash on Delivery"
                                        : "Online Payment"}
                                </span>
                            </div>

                            <div className="mt-4 flex justify-between text-sm">
                                <span className="text-gray-500">
                                    Total Amount
                                </span>
                                <span className="font-bold text-green-600">
                                    Rs. {formatPrice(order.totalAmount)}
                                </span>
                            </div>
                        </div>

                        <button
                            onClick={() => navigate("/")}
                            className="mt-8 w-full rounded-xl bg-green-600 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-green-700"
                        >
                            Continue Shopping
                        </button>
                    </div>
                </main>

                <Footer />
            </>
        );
    }

    return (
        <>
            <Navbar />

            <main className="min-h-screen bg-gray-50">
                <section className="mx-auto max-w-7xl px-5 py-10 sm:px-6 lg:px-8">

                    {/* Header */}
                    <div className="mb-10">
                        <p className="text-sm font-semibold text-green-600">
                            MyStore Checkout
                        </p>

                        <h1 className="mt-3 text-3xl font-bold text-gray-900">
                            Complete Your Order
                        </h1>

                        <p className="mt-2 text-sm text-gray-500">
                            Enter your delivery details and review your order.
                        </p>
                    </div>

                    {!userId || !token ? (
                        <div className="rounded-2xl border border-gray-100 bg-white p-10 text-center shadow-sm">
                            <h2 className="text-xl font-bold text-gray-900">
                                Login Required
                            </h2>

                            <p className="mt-2 text-sm text-gray-500">
                                Please login before proceeding to checkout.
                            </p>

                            <button
                                onClick={() => navigate("/login")}
                                className="mt-6 rounded-xl bg-green-600 px-7 py-3 text-sm font-semibold text-white hover:bg-green-700"
                            >
                                Login Now
                            </button>
                        </div>
                    ) : cartItems.length === 0 ? (
                        <div className="rounded-2xl border border-gray-100 bg-white p-10 text-center shadow-sm">
                            <h2 className="text-xl font-bold text-gray-900">
                                Your cart is empty
                            </h2>

                            <p className="mt-2 text-sm text-gray-500">
                                Add some products before proceeding to checkout.
                            </p>

                            <button
                                onClick={() => navigate("/products")}
                                className="mt-6 rounded-xl bg-green-600 px-7 py-3 text-sm font-semibold text-white hover:bg-green-700"
                            >
                                Explore Products
                            </button>
                        </div>
                    ) : (
                        <form onSubmit={handlePlaceOrder}>
                            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">

                                {/* Checkout Form */}
                                <div className="space-y-6 lg:col-span-2">

                                    {/* Shipping Information */}
                                    <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
                                        <div className="mb-6">
                                            <h2 className="text-xl font-bold text-gray-900">
                                                Shipping Information
                                            </h2>

                                            <p className="mt-1 text-sm text-gray-500">
                                                Where should we deliver your order?
                                            </p>
                                        </div>

                                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                                            <div className="sm:col-span-2">
                                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                                    Full Name *
                                                </label>

                                                <input
                                                    type="text"
                                                    name="fullName"
                                                    value={shippingAddress.fullName}
                                                    onChange={handleChange}
                                                    placeholder="Enter your full name"
                                                    required
                                                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
                                                />
                                            </div>

                                            <div>
                                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                                    Phone Number *
                                                </label>

                                                <input
                                                    type="tel"
                                                    name="phone"
                                                    value={shippingAddress.phone}
                                                    onChange={handleChange}
                                                    placeholder="03XXXXXXXXX"
                                                    required
                                                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
                                                />
                                            </div>

                                            <div>
                                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                                    City *
                                                </label>

                                                <input
                                                    type="text"
                                                    name="city"
                                                    value={shippingAddress.city}
                                                    onChange={handleChange}
                                                    placeholder="Enter your city"
                                                    required
                                                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
                                                />
                                            </div>

                                            <div className="sm:col-span-2">
                                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                                    Complete Address *
                                                </label>

                                                <textarea
                                                    name="address"
                                                    value={shippingAddress.address}
                                                    onChange={handleChange}
                                                    placeholder="House number, street, area..."
                                                    rows="3"
                                                    required
                                                    className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
                                                />
                                            </div>

                                            <div>
                                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                                    Postal Code
                                                </label>

                                                <input
                                                    type="text"
                                                    name="postalCode"
                                                    value={shippingAddress.postalCode}
                                                    onChange={handleChange}
                                                    placeholder="Optional"
                                                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Payment Method */}
                                    <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
                                        <h2 className="text-xl font-bold text-gray-900">
                                            Payment Method
                                        </h2>

                                        <p className="mt-1 text-sm text-gray-500">
                                            Select how you want to pay.
                                        </p>

                                        <div className="mt-6 space-y-4">

                                            <label className={`flex cursor-pointer items-center gap-4 rounded-xl border p-4 transition ${
                                                paymentMethod === "COD"
                                                    ? "border-green-500 bg-green-50"
                                                    : "border-gray-200 hover:border-gray-300"
                                            }`}>
                                                <input
                                                    type="radio"
                                                    name="paymentMethod"
                                                    value="COD"
                                                    checked={paymentMethod === "COD"}
                                                    onChange={() => setPaymentMethod("COD")}
                                                    className="h-4 w-4 accent-green-600"
                                                />

                                                <div className="flex-1">
                                                    <p className="text-sm font-semibold text-gray-900">
                                                        Cash on Delivery
                                                    </p>

                                                    <p className="mt-1 text-xs text-gray-500">
                                                        Pay when your order arrives.
                                                    </p>
                                                </div>
                                            </label>

                                            <label className={`flex cursor-pointer items-center gap-4 rounded-xl border p-4 transition ${
                                                paymentMethod === "Online"
                                                    ? "border-green-500 bg-green-50"
                                                    : "border-gray-200 hover:border-gray-300"
                                            }`}>
                                                <input
                                                    type="radio"
                                                    name="paymentMethod"
                                                    value="Online"
                                                    checked={paymentMethod === "Online"}
                                                    onChange={() => setPaymentMethod("Online")}
                                                    className="h-4 w-4 accent-green-600"
                                                />

                                                <div className="flex-1">
                                                    <p className="text-sm font-semibold text-gray-900">
                                                        Online Payment
                                                    </p>

                                                    <p className="mt-1 text-xs text-gray-500">
                                                        Select online payment for your order.
                                                    </p>
                                                </div>
                                            </label>
                                        </div>

                                        {paymentMethod === "Online" && (
                                            <p className="mt-4 rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-700">
                                                Online payment gateway is not connected yet.
                                                This option currently creates an order with
                                                Pending payment status.
                                            </p>
                                        )}
                                    </div>

                                    {/* Error */}
                                    {error && (
                                        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                                            {error}
                                        </div>
                                    )}
                                </div>

                                {/* Order Summary */}
                                <aside className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm lg:sticky lg:top-24">

                                    <h2 className="text-xl font-bold text-gray-900">
                                        Order Summary
                                    </h2>

                                    <div className="mt-6 max-h-72 space-y-5 overflow-y-auto">
                                        {cartItems.map((item) => (
                                            <div
                                                key={item._id}
                                                className="flex gap-4"
                                            >
                                                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                                                    <img
                                                        src={
                                                            item.image ||
                                                            "https://placehold.co/200x200?text=Product"
                                                        }
                                                        alt={item.name}
                                                        className="h-full w-full object-cover"
                                                    />
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <h3 className="truncate text-sm font-semibold text-gray-900">
                                                        {item.name}
                                                    </h3>

                                                    <p className="mt-1 text-xs text-gray-500">
                                                        Quantity: {item.quantity}
                                                    </p>

                                                    <p className="mt-1 text-sm font-semibold text-gray-900">
                                                        Rs. {formatPrice(item.price * item.quantity)}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="mt-6 space-y-4 border-t border-gray-100 pt-5">
                                        <div className="flex justify-between text-sm text-gray-500">
                                            <span>Subtotal</span>
                                            <span>
                                                Rs. {formatPrice(subtotal)}
                                            </span>
                                        </div>

                                        <div className="flex justify-between border-t border-gray-100 pt-4">
                                            <span className="font-semibold text-gray-900">
                                                Total Amount
                                            </span>

                                            <span className="text-xl font-bold text-green-600">
                                                Rs. {formatPrice(subtotal)}
                                            </span>
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={submitting || cartItems.length === 0}
                                        className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-4 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {submitting ? (
                                            <>
                                                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                                                Placing Order...
                                            </>
                                        ) : (
                                            "Place Order"
                                        )}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => navigate("/cart")}
                                        className="mt-3 w-full rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                                    >
                                        Back to Cart
                                    </button>

                                    <p className="mt-4 text-center text-xs leading-5 text-gray-400">
                                        Please review your delivery details before placing your order.
                                    </p>
                                </aside>
                            </div>
                        </form>
                    )}
                </section>
            </main>

            <Footer />
        </>
    );
}

export default Checkout;
