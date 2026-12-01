
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/home/Footer";
import api from "../api/axious";

function Cart() {
    const navigate = useNavigate();

    const [cartItems, setCartItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [updatingId, setUpdatingId] = useState(null);

    const userId = localStorage.getItem("userId");

    const formatPrice = (price) =>
        new Intl.NumberFormat("en-PK").format(Number(price) || 0);

    // Fetch cart from backend
    const fetchCart = async () => {
        if (!userId) {
            setCartItems([]);
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError("");

            const res = await api.get(`/cart/${userId}`);

            const items = res.data?.cart?.items || [];

            // Convert populated backend items into frontend format
            const formattedItems = items
                .filter((item) => item.productId)
                .map((item) => ({
                    _id: item.productId._id,
                    name: item.productId.name,
                    price: Number(item.productId.price) || 0,
                    image: item.productId.image,
                    category: item.productId.category,
                    quantity: item.quantity,
                }));

            setCartItems(formattedItems);

        } catch (err) {
            if (err.response?.status === 404) {
                setCartItems([]);
            } else {
                setError(
                    err.response?.data?.message ||
                    "Unable to load your cart. Please try again."
                );
            }
        } finally {
            setLoading(false);
        }
    };

    // Initial cart loading
    useEffect(() => {
        if (!userId) {
            setLoading(false);
            setCartItems([]);
            return;
        }

        fetchCart();
    }, [userId]);

    // Calculate subtotal
    const subtotal = cartItems.reduce(
        (total, item) =>
            total + item.price * item.quantity,
        0
    );

    // Update product quantity in backend
    const updateQuantity = async (productId, change) => {
        const item = cartItems.find(
            (product) => product._id === productId
        );

        if (!item) return;

        const newQuantity = item.quantity + change;

        if (newQuantity < 1) return;

        try {
            setUpdatingId(productId);

            await api.put("/cart/update", {
                userId,
                productId,
                quantity: newQuantity,
            });

            setCartItems((prev) =>
                prev.map((product) =>
                    product._id === productId
                        ? { ...product, quantity: newQuantity }
                        : product
                )
            );

            window.dispatchEvent(new Event("cartUpdated"));

        } catch (err) {
            alert(
                err.response?.data?.message ||
                "Unable to update quantity."
            );
        } finally {
            setUpdatingId(null);
        }
    };

    // Remove product from backend
    const removeItem = async (productId) => {
        try {
            setUpdatingId(productId);

            await api.delete("/cart/remove", {
                data: {
                    userId,
                    productId,
                },
            });

            setCartItems((prev) =>
                prev.filter((item) => item._id !== productId)
            );

            window.dispatchEvent(new Event("cartUpdated"));

        } catch (err) {
            alert(
                err.response?.data?.message ||
                "Unable to remove product."
            );
        } finally {
            setUpdatingId(null);
        }
    };

    // Loading state
    if (loading) {
        return (
            <>
                <Navbar />

                <main className="flex min-h-[60vh] items-center justify-center bg-gray-50">
                    <div className="text-center">
                        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-green-100 border-t-green-600" />
                        <p className="mt-4 text-sm text-gray-500">
                            Loading your cart...
                        </p>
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
                            Shopping Cart
                        </p>

                        <h1 className="mt-3 text-3xl font-bold text-gray-900 sm:text-4xl">
                            Shopping Cart
                        </h1>

                        <p className="mt-2 text-gray-500">
                            Review your items before proceeding to checkout.
                        </p>
                    </div>

                    {/* Error */}
                    {error && (
                        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                            {error}

                            <button
                                onClick={fetchCart}
                                className="ml-2 font-semibold underline"
                            >
                                Try again
                            </button>
                        </div>
                    )}

                    {!userId ? (
                        /* Login Required */
                        <div className="rounded-3xl border border-gray-100 bg-white px-6 py-20 text-center shadow-sm">
                            <h2 className="text-2xl font-bold text-gray-900">
                                Login Required
                            </h2>

                            <p className="mt-3 text-gray-500">
                                Please login to view your shopping cart.
                            </p>

                            <button
                                onClick={() => navigate("/login")}
                                className="mt-8 rounded-xl bg-green-600 px-8 py-3.5 text-sm font-semibold text-white transition hover:bg-green-700"
                            >
                                Login Now
                            </button>
                        </div>
                    ) : cartItems.length === 0 ? (
                        /* Empty Cart */
                        <div className="rounded-3xl border border-gray-100 bg-white px-6 py-20 text-center shadow-sm">

                            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-green-50">
                                <svg
                                    className="h-12 w-12 text-green-600"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="1.5"
                                        d="M3 3h2l2.5 12h11l2-8H6"
                                    />
                                    <circle cx="9" cy="20" r="1" />
                                    <circle cx="18" cy="20" r="1" />
                                </svg>
                            </div>

                            <h2 className="mt-6 text-2xl font-bold text-gray-900">
                                Your cart is empty!
                            </h2>

                            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-gray-500">
                                Looks like you haven't added anything to
                                your cart yet. Explore our products and
                                find something you love.
                            </p>

                            <button
                                onClick={() => navigate("/products")}
                                className="mt-8 rounded-xl bg-green-600 px-8 py-3.5 text-sm font-semibold text-white transition hover:bg-green-700"
                            >
                                Explore Products
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">

                            {/* Cart Items */}
                            <div className="space-y-5 lg:col-span-2">

                                <div className="flex items-center justify-between">
                                    <h2 className="text-xl font-bold text-gray-900">
                                        Cart Items
                                    </h2>

                                    <span className="text-sm text-gray-500">
                                        {cartItems.reduce(
                                            (total, item) => total + item.quantity,
                                            0
                                        )} items
                                    </span>
                                </div>

                                {cartItems.map((item) => (
                                    <div
                                        key={item._id}
                                        className="flex flex-col gap-5 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:flex-row"
                                    >
                                        {/* Image */}
                                        <div className="h-32 w-full shrink-0 overflow-hidden rounded-xl bg-gray-100 sm:w-32">
                                            <img
                                                src={
                                                    item.image ||
                                                    "https://placehold.co/300x300?text=Product"
                                                }
                                                alt={item.name}
                                                className="h-full w-full object-cover"
                                            />
                                        </div>

                                        {/* Details */}
                                        <div className="flex flex-1 flex-col justify-between gap-4">

                                            <div className="flex justify-between gap-3">
                                                <div>
                                                    <p className="text-xs font-medium text-green-600">
                                                        {item.category}
                                                    </p>

                                                    <h3 className="mt-2 text-lg font-semibold text-gray-900">
                                                        {item.name}
                                                    </h3>

                                                    <p className="mt-2 text-sm text-gray-500">
                                                        Rs. {formatPrice(item.price)}
                                                    </p>
                                                </div>

                                                <button
                                                    onClick={() => removeItem(item._id)}
                                                    disabled={updatingId === item._id}
                                                    className="h-fit text-sm font-medium text-red-500 transition hover:text-red-700 disabled:opacity-50"
                                                >
                                                    Remove
                                                </button>
                                            </div>

                                            <div className="flex items-center justify-between">

                                                {/* Quantity */}
                                                <div className="flex items-center overflow-hidden rounded-lg border border-gray-200">
                                                    <button
                                                        onClick={() =>
                                                            updateQuantity(item._id, -1)
                                                        }
                                                        disabled={
                                                            item.quantity <= 1 ||
                                                            updatingId === item._id
                                                        }
                                                        className="px-4 py-2 text-gray-600 hover:bg-gray-100 disabled:opacity-40"
                                                    >
                                                        -
                                                    </button>

                                                    <span className="min-w-10 text-center text-sm font-semibold">
                                                        {item.quantity}
                                                    </span>

                                                    <button
                                                        onClick={() =>
                                                            updateQuantity(item._id, 1)
                                                        }
                                                        disabled={updatingId === item._id}
                                                        className="px-4 py-2 text-gray-600 hover:bg-gray-100 disabled:opacity-40"
                                                    >
                                                        +
                                                    </button>
                                                </div>

                                                {/* Item Total */}
                                                <p className="font-bold text-gray-900">
                                                    Rs. {formatPrice(
                                                        item.price * item.quantity
                                                    )}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                ))}

                                <button
                                    onClick={() => navigate("/products")}
                                    className="text-sm font-semibold text-green-600 transition hover:text-green-700"
                                >
                                    Continue Shopping
                                </button>
                            </div>

                            {/* Order Summary */}
                            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm lg:sticky lg:top-24">

                                <h2 className="text-xl font-bold text-gray-900">
                                    Order Summary
                                </h2>

                                <div className="mt-6 space-y-4">
                                    <div className="flex justify-between text-sm text-gray-500">
                                        <span>Subtotal</span>
                                        <span>
                                            Rs. {formatPrice(subtotal)}
                                        </span>
                                    </div>

                                    <div className="flex justify-between text-sm text-gray-500">
                                        <span>Shipping</span>
                                        <span className="font-medium text-green-600">
                                            Calculated at checkout
                                        </span>
                                    </div>

                                    <div className="border-t border-gray-100 pt-4">
                                        <div className="flex justify-between">
                                            <span className="font-semibold text-gray-900">
                                                Total Amount
                                            </span>

                                            <span className="text-xl font-bold text-green-600">
                                                Rs. {formatPrice(subtotal)}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <button
                                    onClick={() => navigate("/checkout")}
                                    className="mt-7 w-full rounded-xl bg-green-600 py-4 text-sm font-semibold text-white transition hover:bg-green-700"
                                >
                                    Proceed to Checkout
                                </button>

                                <p className="mt-4 text-center text-xs leading-5 text-gray-400">
                                    Secure checkout. Your order details
                                    will be confirmed before payment.
                                </p>
                            </div>
                        </div>
                    )}
                </section>
            </main>

            <Footer />
        </>
    );
}

export default Cart;
