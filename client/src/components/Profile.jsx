
import { useEffect, useState } from "react";
import api from "../api/axious";
import Navbar from "../components/Navbar";
import Footer from "../components/home/Footer";

function Profile() {
    const [user, setUser] = useState(null);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [orderLoading, setOrderLoading] = useState(true);
    const [error, setError] = useState("");

    const token = localStorage.getItem("token");

    useEffect(() => {
        const fetchProfile = async () => {
            if (!token) {
                setError("Please login to view your profile.");
                setLoading(false);
                setOrderLoading(false);
                return;
            }

            try {
                const response = await api.get("/auth/profile", {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                setUser(response.data.user || response.data);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load profile information."
                );
            } finally {
                setLoading(false);
            }

            try {
                const response = await api.get("/order/my-orders", {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                setOrders(
                    response.data.orders ||
                    response.data.data ||
                    []
                );
            } catch (err) {
                console.error("Orders Error:", err);
                setOrders([]);
            } finally {
                setOrderLoading(false);
            }
        };

        fetchProfile();
    }, [token]);

    const formatDate = (date) => {
        if (!date) return "N/A";

        return new Date(date).toLocaleDateString("en-US", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
    };

    const getStatusStyle = (status) => {
        const value = status?.toLowerCase();

        if (value === "delivered") {
            return "bg-green-100 text-green-700";
        }

        if (value === "cancelled") {
            return "bg-red-100 text-red-700";
        }

        if (value === "pending") {
            return "bg-yellow-100 text-yellow-700";
        }

        return "bg-blue-100 text-blue-700";
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <p className="text-gray-500">Loading profile...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
                <div className="bg-white rounded-xl shadow-sm p-8 text-center">
                    <h2 className="text-xl font-semibold text-gray-800">
                        Profile Unavailable
                    </h2>
                    <p className="mt-2 text-gray-500">{error}</p>
                </div>
            </div>
        );
    }

    return (
        <Navbar/>
        <div className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-5xl space-y-8">

                {/* Page Header */}
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">
                        My Profile
                    </h1>
                    <p className="mt-2 text-gray-500">
                        View your account information and previous orders.
                    </p>
                </div>

                {/* Profile Information */}
                <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
                    <div className="mb-6 border-b border-gray-100 pb-5">
                        <h2 className="text-xl font-semibold text-gray-900">
                            Personal Information
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            Your registered account details.
                        </p>
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2">
                        <div>
                            <p className="text-sm font-medium text-gray-500">
                                Full Name
                            </p>
                            <p className="mt-2 text-base font-semibold text-gray-900">
                                {user?.name || "N/A"}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm font-medium text-gray-500">
                                Email Address
                            </p>
                            <p className="mt-2 break-all text-base font-semibold text-gray-900">
                                {user?.email || "N/A"}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Previous Orders */}
                <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
                    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-5">
                        <div>
                            <h2 className="text-xl font-semibold text-gray-900">
                                My Previous Orders
                            </h2>
                            <p className="mt-1 text-sm text-gray-500">
                                Your order history and purchase details.
                            </p>
                        </div>

                        <span className="rounded-full bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700">
                            {orders.length} Orders
                        </span>
                    </div>

                    {orderLoading ? (
                        <p className="py-8 text-center text-gray-500">
                            Loading your orders...
                        </p>
                    ) : orders.length === 0 ? (
                        <div className="py-12 text-center">
                            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
                                <svg
                                    className="h-8 w-8 text-gray-400"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="1.5"
                                        d="M3 3h2l2.4 12.5a2 2 0 002 1.5h8.8a2 2 0 002-1.5L22 8H6"
                                    />
                                </svg>
                            </div>

                            <h3 className="mt-4 text-lg font-semibold text-gray-900">
                                No Orders Yet
                            </h3>

                            <p className="mt-2 text-sm text-gray-500">
                                You haven't placed any orders yet.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-5">
                            {orders.map((order, index) => (
                                <div
                                    key={order._id || order.id || index}
                                    className="rounded-xl border border-gray-100 p-5 transition hover:border-gray-200 hover:shadow-sm"
                                >
                                    <div className="flex flex-wrap items-center justify-between gap-4">
                                        <div>
                                            <p className="text-xs text-gray-500">
                                                Order ID
                                            </p>
                                            <p className="mt-1 font-semibold text-gray-900">
                                                #{String(
                                                    order._id || order.id
                                                ).slice(-8).toUpperCase()}
                                            </p>
                                        </div>

                                        <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(order.status)}`}>
                                            {order.status || "Processing"}
                                        </span>
                                    </div>

                                    <div className="mt-5 grid grid-cols-2 gap-4 border-t border-gray-100 pt-5 sm:grid-cols-3">
                                        <div>
                                            <p className="text-xs text-gray-500">
                                                Order Date
                                            </p>
                                            <p className="mt-1 text-sm font-medium text-gray-800">
                                                {formatDate(order.createdAt || order.orderDate)}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-gray-500">
                                                Total Amount
                                            </p>
                                            <p className="mt-1 text-sm font-semibold text-gray-900">
                                                Rs. {Number(
                                                    order.totalAmount ??
                                                    order.totalPrice ??
                                                    order.total ??
                                                    0
                                                ).toLocaleString()}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-gray-500">
                                                Payment Status
                                            </p>
                                            <p className="mt-1 text-sm font-medium capitalize text-gray-800">
                                                {order.paymentStatus || "N/A"}
                                            </p>
                                        </div>
                                    </div>

                                    {order.items?.length > 0 && (
                                        <div className="mt-5 border-t border-gray-100 pt-4">
                                            <p className="mb-3 text-sm font-semibold text-gray-800">
                                                Ordered Products
                                            </p>

                                            <div className="space-y-3">
                                                {order.items.map((item, i) => (
                                                    <div
                                                        key={item._id || i}
                                                        className="flex items-center justify-between gap-3 text-sm"
                                                    >
                                                        <div>
                                                            <p className="font-medium text-gray-800">
                                                                {item.productId?.name ||
                                                                    item.product?.name ||
                                                                    item.name ||
                                                                    "Product"}
                                                            </p>
                                                            <p className="text-xs text-gray-500">
                                                                Quantity: {item.quantity || 1}
                                                            </p>
                                                        </div>

                                                        <p className="font-medium text-gray-800">
                                                            Rs. {Number(
                                                                item.price || 0
                                                            ).toLocaleString()}
                                                        </p>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

            </div>
        </div>
        <Footer/>
    );
}

export default Profile;
