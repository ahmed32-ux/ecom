
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axious";

export default function AddCategory() {
    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!name.trim()) {
            setError("Please enter a category name.");
            return;
        }

        try {
            setLoading(true);
            setError("");
            setSuccess("");

            const response = await api.post("/categories/add", {
                name: name.trim(),
            });

            setSuccess(
                response.data?.message ||
                "Category added successfully."
            );

            setName("");

        } catch (err) {
            console.error(
                "ADD CATEGORY ERROR:",
                err.response?.data || err.message
            );

            setError(
                err.response?.data?.message ||
                err.message ||
                "Unable to add category. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="mx-auto max-w-4xl">

            {/* Page Heading */}
            <div className="mb-8">
                <div className="flex items-center gap-2 text-sm text-gray-500">
                    <button
                        type="button"
                        onClick={() => navigate("/admin")}
                        className="transition hover:text-green-600"
                    >
                        Dashboard
                    </button>

                    <span>/</span>

                    <button
                        type="button"
                        onClick={() => navigate("/admin/categories")}
                        className="transition hover:text-green-600"
                    >
                        Categories
                    </button>

                    <span>/</span>

                    <span className="font-medium text-gray-800">
                        Add Category
                    </span>
                </div>

                <div className="mt-5">
                    <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                        Add New Category
                    </h1>

                    <p className="mt-2 text-sm leading-6 text-gray-500">
                        Create a category to organize your store products
                        and make browsing easier for customers.
                    </p>
                </div>
            </div>

            {/* Main Content */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

                {/* Form Card */}
                <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm lg:col-span-2">

                    {/* Card Header */}
                    <div className="border-b border-gray-100 px-6 py-5 sm:px-8">
                        <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-600">
                                <svg
                                    viewBox="0 0 24 24"
                                    width="22"
                                    height="22"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10H3V7Z" />
                                    <path d="M12 10v6M9 13h6" />
                                </svg>
                            </div>

                            <div>
                                <h2 className="font-semibold text-gray-900">
                                    Category Information
                                </h2>

                                <p className="mt-1 text-xs text-gray-500">
                                    Enter the basic details below
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Form */}
                    <form
                        onSubmit={handleSubmit}
                        className="space-y-6 p-6 sm:p-8"
                    >

                        {/* Category Name */}
                        <div>
                            <label
                                htmlFor="categoryName"
                                className="mb-2 block text-sm font-semibold text-gray-700"
                            >
                                Category Name
                                <span className="ml-1 text-red-500">*</span>
                            </label>

                            <input
                                id="categoryName"
                                type="text"
                                placeholder="e.g. Electronics, Clothing, Home & Living"
                                value={name}
                                onChange={(e) => {
                                    setName(e.target.value);
                                    setError("");
                                    setSuccess("");
                                }}
                                maxLength={60}
                                disabled={loading}
                                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-green-500 focus:bg-white focus:ring-4 focus:ring-green-50 disabled:cursor-not-allowed disabled:opacity-60"
                            />

                            <div className="mt-2 flex items-center justify-between">
                                <p className="text-xs text-gray-400">
                                    Choose a clear name customers can understand.
                                </p>

                                <span className="text-xs text-gray-400">
                                    {name.length}/60
                                </span>
                            </div>
                        </div>

                        {/* Error Message */}
                        {error && (
                            <div className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-4">
                                <svg
                                    viewBox="0 0 24 24"
                                    width="20"
                                    height="20"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    className="mt-0.5 shrink-0 text-red-500"
                                >
                                    <circle cx="12" cy="12" r="9" />
                                    <path d="M12 8v5M12 16h.01" />
                                </svg>

                                <p className="text-sm text-red-700">
                                    {error}
                                </p>
                            </div>
                        )}

                        {/* Success Message */}
                        {success && (
                            <div className="flex items-start gap-3 rounded-xl border border-green-100 bg-green-50 p-4">
                                <svg
                                    viewBox="0 0 24 24"
                                    width="20"
                                    height="20"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    className="mt-0.5 shrink-0 text-green-600"
                                >
                                    <path d="m5 12 4 4L19 6" />
                                    <circle cx="12" cy="12" r="9" />
                                </svg>

                                <p className="text-sm text-green-700">
                                    {success}
                                </p>
                            </div>
                        )}

                        {/* Actions */}
                        <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:justify-end">

                            <button
                                type="button"
                                onClick={() => navigate("/admin/products")}
                                disabled={loading}
                                className="rounded-xl border border-gray-200 bg-white px-6 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 hover:text-gray-900 disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={loading || !name.trim()}
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {loading ? (
                                    <>
                                        <svg
                                            className="h-4 w-4 animate-spin"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                        >
                                            <circle
                                                cx="12"
                                                cy="12"
                                                r="9"
                                                stroke="currentColor"
                                                strokeWidth="3"
                                                opacity="0.3"
                                            />
                                            <path
                                                d="M21 12a9 9 0 0 0-9-9"
                                                stroke="currentColor"
                                                strokeWidth="3"
                                                strokeLinecap="round"
                                            />
                                        </svg>
                                        Saving...
                                    </>
                                ) : (
                                    <>
                                        <svg
                                            viewBox="0 0 24 24"
                                            width="18"
                                            height="18"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                        >
                                            <path d="M12 5v14M5 12h14" />
                                        </svg>
                                        Add Category
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>

                {/* Side Information */}
                <div className="space-y-5">

                    {/* Help Card */}
                    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                            <svg
                                viewBox="0 0 24 24"
                                width="21"
                                height="21"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                            >
                                <circle cx="12" cy="12" r="9" />
                                <path d="M12 11v5M12 8h.01" />
                            </svg>
                        </div>

                        <h3 className="mt-4 font-semibold text-gray-900">
                            Category Tips
                        </h3>

                        <p className="mt-2 text-sm leading-6 text-gray-500">
                            Use short and meaningful category names so
                            customers can easily find the products they
                            are looking for.
                        </p>
                    </div>

                    {/* View Categories */}
                    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-green-600">
                            <svg
                                viewBox="0 0 24 24"
                                width="21"
                                height="21"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                            >
                                <path d="m3 7 9-4 9 4-9 5-9-5Z" />
                                <path d="m3 12 9 5 9-5M3 17l9 5 9-5" />
                            </svg>
                        </div>

                        <h3 className="mt-4 font-semibold text-gray-900">
                            Manage Categories
                        </h3>

                        <p className="mt-2 text-sm leading-6 text-gray-500">
                            View your existing categories and manage your
                            store organization.
                        </p>

                        <button
                            type="button"
                            onClick={() => navigate("/admin/categories")}
                            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-semibold text-green-700 transition hover:border-green-600 hover:bg-green-600 hover:text-white"
                        >
                            View All Categories

                            <svg
                                viewBox="0 0 24 24"
                                width="17"
                                height="17"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                            >
                                <path d="M5 12h14M12 5l7 7-7 7" />
                            </svg>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
