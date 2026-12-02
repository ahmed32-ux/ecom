
import { useCallback, useEffect, useState } from "react";
import {
    Search,
    RefreshCw,
    ShoppingBag,
    Eye,
    ChevronLeft,
    ChevronRight,
    X,
    Package,
    MapPin,
    User,
    LoaderCircle,
    RotateCcw,
    CreditCard,
    CalendarDays,
    ClipboardList,
    Mail,
    Phone,
    Hash
} from "lucide-react";

import api from "../api/axious";

// ==========================================
// CONSTANTS
// ==========================================

const ORDER_STATUSES = [
    "Pending",
    "Processing",
    "Shipped",
    "Delivered",
    "Cancelled"
];

const PAYMENT_STATUSES = [
    "Pending",
    "Paid",
    "Failed"
];

// ==========================================
// HELPERS
// ==========================================

const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-PK", {
        style: "currency",
        currency: "PKR",
        maximumFractionDigits: 0
    }).format(Number(amount) || 0);
};

const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "—";

    return parsedDate.toLocaleDateString("en-PK", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
};

const getCustomerName = (order) => {
    return (
        order?.shippingAddress?.fullName ||
        order?.userId?.name ||
        "Unknown Customer"
    );
};

const getCustomerEmail = (order) => {
    return order?.userId?.email || "—";
};

const getOrderId = (id) => {
    return id?.slice(-8).toUpperCase() || "N/A";
};

// ==========================================
// STATUS BADGE
// ==========================================

function StatusBadge({ status }) {
    const styles = {
        Pending: "bg-amber-50 text-amber-700 ring-amber-600/10",
        Processing: "bg-blue-50 text-blue-700 ring-blue-600/10",
        Shipped: "bg-violet-50 text-violet-700 ring-violet-600/10",
        Delivered: "bg-emerald-50 text-emerald-700 ring-emerald-600/10",
        Cancelled: "bg-red-50 text-red-700 ring-red-600/10",
        Paid: "bg-emerald-50 text-emerald-700 ring-emerald-600/10",
        Failed: "bg-red-50 text-red-700 ring-red-600/10"
    };

    return (
        <span
            className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
                styles[status] || "bg-slate-100 text-slate-600 ring-slate-500/10"
            }`}
        >
            {status || "Unknown"}
        </span>
    );
}

// ==========================================
// SUMMARY CARD
// ==========================================

function SummaryCard({ title, value, icon: Icon }) {
    return (
        <div className="rounded-xl border border-slate-200 bg-white p-4 transition hover:border-slate-300 hover:shadow-sm sm:p-5">
            <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium text-slate-500">
                    {title}
                </p>

                <div className="rounded-lg bg-slate-50 p-2">
                    <Icon size={18} className="text-slate-500" />
                </div>
            </div>

            <h3 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">
                {value}
            </h3>
        </div>
    );
}

// ==========================================
// INPUT FIELD
// ==========================================

function DetailItem({ label, value, icon: Icon }) {
    return (
        <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                {Icon && <Icon size={13} />}
                {label}
            </p>

            <p className="mt-1.5 break-words text-sm font-medium text-slate-800">
                {value || "—"}
            </p>
        </div>
    );
}

// ==========================================
// ORDER DETAILS MODAL
// ==========================================

function OrderDetailsModal({ order, onClose, onUpdate }) {
    const [status, setStatus] = useState(order.status || "Pending");

    const [paymentStatus, setPaymentStatus] = useState(
        order.paymentStatus || "Pending"
    );

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const address = order.shippingAddress || {};

    const handleSave = async () => {
        setSaving(true);
        setError("");

        try {
            await onUpdate(order._id, {
                status,
                paymentStatus
            });

            onClose();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update this order. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-3 backdrop-blur-[2px] sm:p-5"
            onClick={(e) => {
                if (e.target === e.currentTarget && !saving) {
                    onClose();
                }
            }}
        >
            <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">

                {/* Modal Header */}
                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
                    <div>
                        <div className="flex items-center gap-2">
                            <h2 className="text-lg font-semibold text-slate-900">
                                Order Details
                            </h2>

                            <StatusBadge status={order.status} />
                        </div>

                        <p className="mt-1 text-xs text-slate-500">
                            Order #{getOrderId(order._id)}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={saving}
                        aria-label="Close modal"
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Modal Body */}
                <div className="overflow-y-auto p-5 sm:p-6">

                    {/* Customer Information */}
                    <section>
                        <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-900">
                            <User size={17} className="text-slate-500" />
                            Customer Information
                        </h3>

                        <div className="grid gap-5 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2">
                            <DetailItem
                                label="Customer Name"
                                value={getCustomerName(order)}
                                icon={User}
                            />

                            <DetailItem
                                label="Email Address"
                                value={getCustomerEmail(order)}
                                icon={Mail}
                            />

                            <DetailItem
                                label="Phone Number"
                                value={address.phone}
                                icon={Phone}
                            />

                            <DetailItem
                                label="Order Date"
                                value={formatDate(order.createdAt)}
                                icon={CalendarDays}
                            />
                        </div>
                    </section>

                    {/* Shipping Address */}
                    <section className="mt-7">
                        <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-900">
                            <MapPin size={17} className="text-slate-500" />
                            Shipping Address
                        </h3>

                        <div className="rounded-xl border border-slate-200 p-4">
                            <p className="text-sm font-semibold text-slate-800">
                                {address.fullName || "—"}
                            </p>

                            <p className="mt-2 text-sm leading-6 text-slate-500">
                                {address.address || "Address not provided"}
                            </p>

                            <p className="text-sm text-slate-500">
                                {[address.city, address.postalCode]
                                    .filter(Boolean)
                                    .join(", ") || "—"}
                            </p>

                            {address.phone && (
                                <p className="mt-2 text-sm text-slate-600">
                                    {address.phone}
                                </p>
                            )}
                        </div>
                    </section>

                    {/* Products */}
                    <section className="mt-7">
                        <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-900">
                            <Package size={17} className="text-slate-500" />
                            Ordered Products
                        </h3>

                        <div className="overflow-x-auto rounded-xl border border-slate-200">
                            <table className="w-full min-w-[500px] text-left">
                                <thead className="bg-slate-50">
                                    <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                        <th className="px-4 py-3">Product</th>
                                        <th className="px-4 py-3">Price</th>
                                        <th className="px-4 py-3">Qty</th>
                                        <th className="px-4 py-3 text-right">
                                            Total
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100">
                                    {(order.items || []).map((item, index) => (
                                        <tr key={item.productId || index}>
                                            <td className="px-4 py-3 text-sm font-medium text-slate-800">
                                                {item.name || "Product"}
                                            </td>

                                            <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-500">
                                                {formatCurrency(item.price)}
                                            </td>

                                            <td className="px-4 py-3 text-sm text-slate-500">
                                                {item.quantity}
                                            </td>

                                            <td className="whitespace-nowrap px-4 py-3 text-right text-sm font-semibold text-slate-800">
                                                {formatCurrency(
                                                    Number(item.price) *
                                                    Number(item.quantity)
                                                )}
                                            </td>
                                        </tr>
                                    ))}

                                    {(!order.items || order.items.length === 0) && (
                                        <tr>
                                            <td
                                                colSpan="4"
                                                className="px-4 py-8 text-center text-sm text-slate-500"
                                            >
                                                No products found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    {/* Payment Information */}
                    <section className="mt-7">
                        <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-900">
                            <CreditCard size={17} className="text-slate-500" />
                            Payment Information
                        </h3>

                        <div className="grid gap-4 rounded-xl border border-slate-200 p-4 sm:grid-cols-2">
                            <DetailItem
                                label="Payment Method"
                                value={order.paymentMethod}
                            />

                            <div>
                                <p className="text-xs font-medium text-slate-400">
                                    Payment Status
                                </p>

                                <div className="mt-2">
                                    <StatusBadge status={order.paymentStatus} />
                                </div>
                            </div>

                            <div className="sm:col-span-2">
                                <p className="text-xs font-medium text-slate-400">
                                    Total Amount
                                </p>

                                <p className="mt-1 text-2xl font-bold text-slate-900">
                                    {formatCurrency(order.totalAmount)}
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* Update Order */}
                    <section className="mt-7">
                        <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-900">
                            <ClipboardList size={17} className="text-slate-500" />
                            Manage Order
                        </h3>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700">
                                    Order Status
                                </label>

                                <select
                                    value={status}
                                    onChange={(e) => setStatus(e.target.value)}
                                    className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                                >
                                    {ORDER_STATUSES.map((item) => (
                                        <option key={item} value={item}>
                                            {item}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700">
                                    Payment Status
                                </label>

                                <select
                                    value={paymentStatus}
                                    onChange={(e) => setPaymentStatus(e.target.value)}
                                    className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                                >
                                    {PAYMENT_STATUSES.map((item) => (
                                        <option key={item} value={item}>
                                            {item}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {error && (
                            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                                {error}
                            </div>
                        )}

                        <div className="mt-6 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                            <button
                                type="button"
                                onClick={onClose}
                                disabled={saving}
                                className="h-11 rounded-lg border border-slate-200 px-5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                            >
                                Close
                            </button>

                            <button
                                type="button"
                                onClick={handleSave}
                                disabled={saving}
                                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-slate-900 px-6 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {saving && (
                                    <LoaderCircle
                                        size={17}
                                        className="animate-spin"
                                    />
                                )}

                                {saving ? "Saving Changes..." : "Save Changes"}
                            </button>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}

// ==========================================
// MAIN ORDER LIST
// ==========================================

function OrderList() {
    const [orders, setOrders] = useState([]);
    const [stats, setStats] = useState({});

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [paymentFilter, setPaymentFilter] = useState("");

    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");

    const [selectedOrder, setSelectedOrder] = useState(null);

    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);

    const [pagination, setPagination] = useState({
        total: 0,
        totalPages: 1
    });

    // ======================================
    // FETCH ORDERS
    // ======================================

    const fetchOrders = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const params = {
                page,
                limit,
                search: search.trim(),
                status: statusFilter,
                paymentStatus: paymentFilter,
                dateFrom,
                dateTo
            };

            Object.keys(params).forEach((key) => {
                if (params[key] === "") {
                    delete params[key];
                }
            });

            const response = await api.get("/order/admin/all", {
                params
            });

            const data = response.data;

            const orderData = Array.isArray(data.orders)
                ? data.orders
                : Array.isArray(data.data)
                    ? data.data
                    : [];

            setOrders(orderData);
            setStats(data.stats || {});

            setPagination({
                total: Number(
                    data.pagination?.total ?? data.total ?? 0
                ),
                totalPages: Math.max(
                    1,
                    Number(
                        data.pagination?.totalPages ??
                        data.totalPages ??
                        1
                    )
                )
            });
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load orders. Please try again."
            );

            setOrders([]);
        } finally {
            setLoading(false);
        }
    }, [
        page,
        limit,
        search,
        statusFilter,
        paymentFilter,
        dateFrom,
        dateTo
    ]);

    // ======================================
    // SEARCH DEBOUNCE / FETCH
    // ======================================

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchOrders();
        }, 350);

        return () => clearTimeout(timer);
    }, [fetchOrders]);

    // ======================================
    // UPDATE ORDER
    // ======================================

    const handleUpdateOrder = async (id, values) => {
        await api.patch(`/order/admin/${id}/status`, values);

        await fetchOrders();
    };

    // ======================================
    // RESET FILTERS
    // ======================================

    const resetFilters = () => {
        setSearch("");
        setStatusFilter("");
        setPaymentFilter("");
        setDateFrom("");
        setDateTo("");
        setPage(1);
    };

    // ======================================
    // SUMMARY DATA
    // ======================================

    const summary = [
        {
            title: "Total Orders",
            value: stats.totalOrders ?? pagination.total,
            icon: ShoppingBag
        },
        {
            title: "Pending",
            value: stats.pending ?? 0,
            icon: ClipboardList
        },
        {
            title: "Processing",
            value: stats.processing ?? 0,
            icon: RefreshCw
        },
        {
            title: "Shipped",
            value: stats.shipped ?? 0,
            icon: Package
        },
        {
            title: "Delivered",
            value: stats.delivered ?? 0,
            icon: ShoppingBag
        },
        {
            title: "Cancelled",
            value: stats.cancelled ?? 0,
            icon: X
        }
    ];

    // ======================================
    // PAGINATION
    // ======================================

    const startRecord = pagination.total === 0
        ? 0
        : (page - 1) * limit + 1;

    const endRecord = Math.min(
        page * limit,
        pagination.total
    );

    // ======================================
    // RENDER
    // ======================================

    return (
        <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">

            {/* Page Header */}
            <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <p className="text-sm font-medium text-slate-400">
                        Admin / Orders
                    </p>

                    <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
                        Orders
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        Manage customer orders, payments and deliveries.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={fetchOrders}
                    disabled={loading}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <RefreshCw
                        size={16}
                        className={loading ? "animate-spin" : ""}
                    />
                    Refresh Orders
                </button>
            </div>

            {/* Summary Cards */}
            <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
                {summary.map((item) => (
                    <SummaryCard
                        key={item.title}
                        title={item.title}
                        value={item.value}
                        icon={item.icon}
                    />
                ))}
            </div>

            {/* Main Container */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

                {/* Filters */}
                <div className="border-b border-slate-100 p-5 sm:p-6">

                    <div className="mb-5">
                        <h2 className="text-base font-semibold text-slate-900">
                            All Orders
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Find orders using customer details, status or date.
                        </p>
                    </div>

                    {/* Responsive Filter Grid */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                        {/* Search */}
                        <div className="relative min-w-0 xl:col-span-2">
                            <Search
                                size={18}
                                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <input
                                type="text"
                                value={search}
                                onChange={(e) => {
                                    setSearch(e.target.value);
                                    setPage(1);
                                }}
                                placeholder="Search order, customer, email or phone..."
                                className="h-11 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                            />
                        </div>

                        {/* Order Status */}
                        <select
                            value={statusFilter}
                            onChange={(e) => {
                                setStatusFilter(e.target.value);
                                setPage(1);
                            }}
                            className="h-11 min-w-0 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-600 outline-none transition hover:border-slate-300 focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                        >
                            <option value="">All Order Status</option>

                            {ORDER_STATUSES.map((status) => (
                                <option key={status} value={status}>
                                    {status}
                                </option>
                            ))}
                        </select>

                        {/* Payment Status */}
                        <select
                            value={paymentFilter}
                            onChange={(e) => {
                                setPaymentFilter(e.target.value);
                                setPage(1);
                            }}
                            className="h-11 min-w-0 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-600 outline-none transition hover:border-slate-300 focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                        >
                            <option value="">All Payment Status</option>

                            {PAYMENT_STATUSES.map((status) => (
                                <option key={status} value={status}>
                                    {status}
                                </option>
                            ))}
                        </select>

                        {/* From Date */}
                        <div className="min-w-0">
                            <label className="mb-1.5 block text-xs font-semibold text-slate-500">
                                From Date
                            </label>

                            <input
                                type="date"
                                value={dateFrom}
                                max={dateTo || undefined}
                                onChange={(e) => {
                                    setDateFrom(e.target.value);
                                    setPage(1);
                                }}
                                className="h-11 w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-600 outline-none transition hover:border-slate-300 focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                            />
                        </div>

                        {/* To Date */}
                        <div className="min-w-0">
                            <label className="mb-1.5 block text-xs font-semibold text-slate-500">
                                To Date
                            </label>

                            <input
                                type="date"
                                value={dateTo}
                                min={dateFrom || undefined}
                                onChange={(e) => {
                                    setDateTo(e.target.value);
                                    setPage(1);
                                }}
                                className="h-11 w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-600 outline-none transition hover:border-slate-300 focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                            />
                        </div>

                        {/* Clear Filters */}
                        <div className="flex items-end">
                            <button
                                type="button"
                                onClick={resetFilters}
                                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50"
                            >
                                <RotateCcw size={15} />
                                Clear Filters
                            </button>
                        </div>
                    </div>
                </div>

                {/* Orders Toolbar */}
                <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
                    <div>
                        <h3 className="text-sm font-semibold text-slate-800">
                            Orders List
                        </h3>

                        <p className="mt-1 text-xs text-slate-500">
                            {pagination.total} orders found
                        </p>
                    </div>

                    <select
                        value={limit}
                        onChange={(e) => {
                            setLimit(Number(e.target.value));
                            setPage(1);
                        }}
                        className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-600 outline-none transition focus:border-slate-400 sm:w-auto"
                    >
                        <option value={10}>10 per page</option>
                        <option value={25}>25 per page</option>
                        <option value={50}>50 per page</option>
                    </select>
                </div>

                {/* Error State */}
                {error && !loading && (
                    <div className="m-5 rounded-xl border border-red-200 bg-red-50 p-4 sm:m-6">
                        <p className="text-sm font-medium text-red-700">
                            {error}
                        </p>

                        <button
                            type="button"
                            onClick={fetchOrders}
                            className="mt-2 text-sm font-semibold text-red-700 underline underline-offset-4"
                        >
                            Try Again
                        </button>
                    </div>
                )}

                {/* Loading State */}
                {loading ? (
                    <div className="flex min-h-[300px] flex-col items-center justify-center gap-3">
                        <LoaderCircle
                            size={30}
                            className="animate-spin text-slate-400"
                        />

                        <p className="text-sm font-medium text-slate-500">
                            Loading orders...
                        </p>
                    </div>
                ) : error ? null : orders.length === 0 ? (

                    /* Empty State */
                    <div className="flex min-h-[300px] flex-col items-center justify-center px-5 text-center">
                        <div className="mb-4 rounded-2xl bg-slate-100 p-4">
                            <ShoppingBag
                                size={28}
                                className="text-slate-400"
                            />
                        </div>

                        <h3 className="text-base font-semibold text-slate-800">
                            No orders found
                        </h3>

                        <p className="mt-1 max-w-sm text-sm leading-6 text-slate-500">
                            We couldn't find any orders matching your search or filters.
                        </p>

                        <button
                            type="button"
                            onClick={resetFilters}
                            className="mt-4 text-sm font-semibold text-slate-700 underline underline-offset-4 hover:text-slate-900"
                        >
                            Clear all filters
                        </button>
                    </div>
                ) : (
                    <>
                        {/* Orders Table */}
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[1000px] text-left">
                                <thead className="bg-slate-50">
                                    <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                        <th className="px-5 py-4">
                                            Order ID
                                        </th>

                                        <th className="px-5 py-4">
                                            Customer
                                        </th>

                                        <th className="px-5 py-4">
                                            Products
                                        </th>

                                        <th className="px-5 py-4">
                                            Date
                                        </th>

                                        <th className="px-5 py-4">
                                            Amount
                                        </th>

                                        <th className="px-5 py-4">
                                            Payment
                                        </th>

                                        <th className="px-5 py-4">
                                            Status
                                        </th>

                                        <th className="px-5 py-4 text-right">
                                            Action
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100">
                                    {orders.map((order) => (
                                        <tr
                                            key={order._id}
                                            className="transition-colors hover:bg-slate-50/80"
                                        >
                                            {/* Order ID */}
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-2">
                                                    <Hash
                                                        size={14}
                                                        className="text-slate-400"
                                                    />

                                                    <span className="text-sm font-semibold text-slate-800">
                                                        {getOrderId(order._id)}
                                                    </span>
                                                </div>
                                            </td>

                                            {/* Customer */}
                                            <td className="px-5 py-4">
                                                <p className="text-sm font-semibold text-slate-800">
                                                    {getCustomerName(order)}
                                                </p>

                                                <p className="mt-1 text-xs text-slate-500">
                                                    {getCustomerEmail(order)}
                                                </p>
                                            </td>

                                            {/* Products */}
                                            <td className="px-5 py-4">
                                                <p className="text-sm font-medium text-slate-700">
                                                    {order.items?.length || 0} Products
                                                </p>

                                                <p className="mt-1 max-w-[180px] truncate text-xs text-slate-400">
                                                    {order.items?.map(
                                                        (item) => item.name
                                                    ).filter(Boolean).join(", ") || "—"}
                                                </p>
                                            </td>

                                            {/* Date */}
                                            <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600">
                                                {formatDate(order.createdAt)}
                                            </td>

                                            {/* Amount */}
                                            <td className="whitespace-nowrap px-5 py-4 text-sm font-semibold text-slate-800">
                                                {formatCurrency(order.totalAmount)}
                                            </td>

                                            {/* Payment */}
                                            <td className="px-5 py-4">
                                                <p className="mb-2 text-xs text-slate-500">
                                                    {order.paymentMethod || "—"}
                                                </p>

                                                <StatusBadge
                                                    status={order.paymentStatus}
                                                />
                                            </td>

                                            {/* Order Status */}
                                            <td className="px-5 py-4">
                                                <StatusBadge
                                                    status={order.status}
                                                />
                                            </td>

                                            {/* Action */}
                                            <td className="px-5 py-4 text-right">
                                                <button
                                                    type="button"
                                                    onClick={() => setSelectedOrder(order)}
                                                    className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                                                >
                                                    <Eye size={15} />
                                                    View Details
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        <div className="flex flex-col justify-between gap-4 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:px-6">

                            <p className="text-sm text-slate-500">
                                Showing{" "}
                                <span className="font-semibold text-slate-800">
                                    {startRecord}–{endRecord}
                                </span>{" "}
                                of{" "}
                                <span className="font-semibold text-slate-800">
                                    {pagination.total}
                                </span>{" "}
                                orders
                            </p>

                            <div className="flex items-center justify-between gap-3 sm:justify-end">
                                <button
                                    type="button"
                                    onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                                    disabled={page <= 1}
                                    aria-label="Previous page"
                                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    <ChevronLeft size={18} />
                                </button>

                                <span className="min-w-[100px] text-center text-sm font-medium text-slate-600">
                                    Page {page} of {pagination.totalPages}
                                </span>

                                <button
                                    type="button"
                                    onClick={() => setPage((prev) =>
                                        Math.min(pagination.totalPages, prev + 1)
                                    )}
                                    disabled={page >= pagination.totalPages}
                                    aria-label="Next page"
                                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    <ChevronRight size={18} />
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>

            {/* Order Details Modal */}
            {selectedOrder && (
                <OrderDetailsModal
                    order={selectedOrder}
                    onClose={() => setSelectedOrder(null)}
                    onUpdate={handleUpdateOrder}
                />
            )}
        </div>
    );
}

export default OrderList;
