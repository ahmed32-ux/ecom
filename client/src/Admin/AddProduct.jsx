
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axious";

export default function AddProduct() {
    const navigate = useNavigate();

    const [categories, setCategories] = useState([]);
    const [loadingCategories, setLoadingCategories] = useState(true);
    const [categoryError, setCategoryError] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [imageError, setImageError] = useState(false);

    const initialProduct = {
        name: "",
        description: "",
        price: "",
        category: "",
        stock: "",
        image: "",
    };

    const [product, setProduct] = useState(initialProduct);

    // Fetch categories from backend
    const fetchCategories = async () => {
        try {
            setLoadingCategories(true);
            setCategoryError("");

            const response = await api.get("/categories");

            const categoryList = Array.isArray(response.data)
                ? response.data
                : response.data?.categories ||
                  response.data?.data ||
                  [];

            setCategories(categoryList);

        } catch (err) {
            console.error("CATEGORY FETCH ERROR:", err);

            setCategoryError(
                err.response?.data?.message ||
                "Unable to load categories. Please try again."
            );
        } finally {
            setLoadingCategories(false);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    // Handle input changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setProduct((prev) => ({
            ...prev,
            [name]: value,
        }));

        setError("");
        setSuccess("");

        if (name === "image") {
            setImageError(false);
        }
    };

    // Submit product
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!product.name.trim()) {
            setError("Please enter a product name.");
            return;
        }

        if (!product.description.trim()) {
            setError("Please enter a product description.");
            return;
        }

        if (!product.category) {
            setError("Please select a product category.");
            return;
        }

        if (product.price === "" || Number(product.price) < 0) {
            setError("Please enter a valid product price.");
            return;
        }

        if (
            product.stock === "" ||
            !Number.isInteger(Number(product.stock)) ||
            Number(product.stock) < 0
        ) {
            setError("Please enter a valid stock quantity.");
            return;
        }

        try {
            setLoading(true);
            setError("");
            setSuccess("");

            const response = await api.post("/product/add", {
                ...product,
                name: product.name.trim(),
                description: product.description.trim(),
                price: Number(product.price),
                stock: Number(product.stock),
                image: product.image.trim(),
            });

            console.log("PRODUCT ADDED:", response.data);

            setSuccess(
                response.data?.message ||
                "Product added successfully."
            );

            setProduct(initialProduct);
            setImageError(false);

        } catch (err) {
            console.error(
                "ADD PRODUCT ERROR:",
                err.response?.data || err.message
            );

            setError(
                err.response?.data?.message ||
                err.message ||
                "Unable to add product. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const inputStyle =
        "w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-green-500 focus:bg-white focus:ring-4 focus:ring-green-50 disabled:cursor-not-allowed disabled:opacity-60";

    const labelStyle =
        "mb-2 block text-sm font-semibold text-gray-700";

    return (
        <div className="mx-auto max-w-5xl">

            {/* Page Heading */}
            <div className="mb-8">
                <div className="flex flex-wrap items-center gap-2 text-sm text-gray-500">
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
                        onClick={() => navigate("/admin/products")}
                        className="transition hover:text-green-600"
                    >
                        Products
                    </button>

                    <span>/</span>

                    <span className="font-medium text-gray-800">
                        Add Product
                    </span>
                </div>

                <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                            Add New Product
                        </h1>

                        <p className="mt-2 text-sm leading-6 text-gray-500">
                            Add product details, pricing and inventory
                            information to your store.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => navigate("/admin/products")}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 hover:text-gray-900"
                    >
                        <svg
                            viewBox="0 0 24 24"
                            width="18"
                            height="18"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="m15 18-6-6 6-6" />
                        </svg>

                        Back to Products
                    </button>
                </div>
            </div>

            {/* Main Layout */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

                {/* Product Form */}
                <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm lg:col-span-2">

                    {/* Form Header */}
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
                                    <path d="M12 3 3 8l9 5 9-5-9-5Z" />
                                    <path d="m3 12 9 5 9-5M3 16l9 5 9-5" />
                                </svg>
                            </div>

                            <div>
                                <h2 className="font-semibold text-gray-900">
                                    Product Information
                                </h2>

                                <p className="mt-1 text-xs text-gray-500">
                                    Complete the details to list your product
                                </p>
                            </div>
                        </div>
                    </div>

                    <form
                        onSubmit={handleSubmit}
                        className="space-y-7 p-6 sm:p-8"
                    >

                        {/* Basic Information */}
                        <section>
                            <div className="mb-5">
                                <h3 className="text-sm font-bold text-gray-900">
                                    Basic Details
                                </h3>

                                <p className="mt-1 text-xs text-gray-500">
                                    Enter the product name and description.
                                </p>
                            </div>

                            <div className="space-y-5">

                                <div>
                                    <label
                                        htmlFor="productName"
                                        className={labelStyle}
                                    >
                                        Product Name
                                        <span className="ml-1 text-red-500">*</span>
                                    </label>

                                    <input
                                        id="productName"
                                        type="text"
                                        name="name"
                                        value={product.name}
                                        onChange={handleChange}
                                        placeholder="Enter product name"
                                        maxLength={100}
                                        className={inputStyle}
                                        disabled={loading}
                                        required
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="productDescription"
                                        className={labelStyle}
                                    >
                                        Product Description
                                        <span className="ml-1 text-red-500">*</span>
                                    </label>

                                    <textarea
                                        id="productDescription"
                                        name="description"
                                        value={product.description}
                                        onChange={handleChange}
                                        placeholder="Describe your product, its features and details..."
                                        rows={5}
                                        maxLength={2000}
                                        className={`${inputStyle} resize-y`}
                                        disabled={loading}
                                        required
                                    />

                                    <p className="mt-2 text-right text-xs text-gray-400">
                                        {product.description.length}/2000
                                    </p>
                                </div>

                            </div>
                        </section>

                        <div className="border-t border-gray-100" />

                        {/* Pricing and Inventory */}
                        <section>
                            <div className="mb-5">
                                <h3 className="text-sm font-bold text-gray-900">
                                    Pricing & Inventory
                                </h3>

                                <p className="mt-1 text-xs text-gray-500">
                                    Set the selling price and available quantity.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                                <div>
                                    <label
                                        htmlFor="productPrice"
                                        className={labelStyle}
                                    >
                                        Price (Rs.)
                                        <span className="ml-1 text-red-500">*</span>
                                    </label>

                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-gray-400">
                                            Rs.
                                        </span>

                                        <input
                                            id="productPrice"
                                            type="number"
                                            name="price"
                                            value={product.price}
                                            onChange={handleChange}
                                            placeholder="0.00"
                                            min="0"
                                            step="0.01"
                                            className={`${inputStyle} pl-14`}
                                            disabled={loading}
                                            required
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label
                                        htmlFor="productStock"
                                        className={labelStyle}
                                    >
                                        Available Stock
                                        <span className="ml-1 text-red-500">*</span>
                                    </label>

                                    <input
                                        id="productStock"
                                        type="number"
                                        name="stock"
                                        value={product.stock}
                                        onChange={handleChange}
                                        placeholder="Enter quantity"
                                        min="0"
                                        step="1"
                                        className={inputStyle}
                                        disabled={loading}
                                        required
                                    />
                                </div>

                            </div>
                        </section>

                        <div className="border-t border-gray-100" />

                        {/* Category */}
                        <section>
                            <div className="mb-5">
                                <h3 className="text-sm font-bold text-gray-900">
                                    Product Organization
                                </h3>

                                <p className="mt-1 text-xs text-gray-500">
                                    Select the category that best describes this product.
                                </p>
                            </div>

                            <div>
                                <label
                                    htmlFor="productCategory"
                                    className={labelStyle}
                                >
                                    Product Category
                                    <span className="ml-1 text-red-500">*</span>
                                </label>

                                <select
                                    id="productCategory"
                                    name="category"
                                    value={product.category}
                                    onChange={handleChange}
                                    className={inputStyle}
                                    disabled={loadingCategories || loading || categories.length === 0}
                                    required
                                >
                                    <option value="">
                                        {loadingCategories
                                            ? "Loading categories..."
                                            : "Select a category"}
                                    </option>

                                    {categories.map((item) => (
                                        <option
                                            key={item._id}
                                            value={item.name}
                                        >
                                            {item.name}
                                        </option>
                                    ))}
                                </select>

                                {loadingCategories && (
                                    <p className="mt-2 text-xs text-gray-500">
                                        Please wait while categories are loading.
                                    </p>
                                )}

                                {!loadingCategories && categoryError && (
                                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-100 bg-red-50 p-3">
                                        <p className="text-sm text-red-700">
                                            {categoryError}
                                        </p>

                                        <button
                                            type="button"
                                            onClick={fetchCategories}
                                            className="text-sm font-semibold text-red-700 underline"
                                        >
                                            Try again
                                        </button>
                                    </div>
                                )}

                                {!loadingCategories &&
                                    !categoryError &&
                                    categories.length === 0 && (
                                        <div className="mt-3 rounded-xl border border-amber-100 bg-amber-50 p-4">
                                            <p className="text-sm text-amber-800">
                                                No categories are available yet.
                                                Create a category before adding products.
                                            </p>

                                            <button
                                                type="button"
                                                onClick={() => navigate("/admin/categories/add")}
                                                className="mt-3 text-sm font-semibold text-amber-800 underline"
                                            >
                                                Add New Category
                                            </button>
                                        </div>
                                    )}
                            </div>
                        </section>

                        <div className="border-t border-gray-100" />

                        {/* Product Image */}
                        <section>
                            <div className="mb-5">
                                <h3 className="text-sm font-bold text-gray-900">
                                    Product Image
                                </h3>

                                <p className="mt-1 text-xs text-gray-500">
                                    Add an image URL to display your product in the store.
                                </p>
                            </div>

                            <div>
                                <label
                                    htmlFor="productImage"
                                    className={labelStyle}
                                >
                                    Image URL
                                </label>

                                <input
                                    id="productImage"
                                    type="url"
                                    name="image"
                                    value={product.image}
                                    onChange={handleChange}
                                    placeholder="https://example.com/product-image.jpg"
                                    className={inputStyle}
                                    disabled={loading}
                                />

                                <p className="mt-2 text-xs text-gray-400">
                                    Use a publicly accessible image URL.
                                </p>
                            </div>

                            {/* Image Preview */}
                            {product.image.trim() && (
                                <div className="mt-5 rounded-xl border border-gray-200 bg-gray-50 p-4">
                                    <div className="mb-3 flex items-center justify-between">
                                        <p className="text-sm font-semibold text-gray-700">
                                            Image Preview
                                        </p>

                                        <span className="text-xs text-gray-400">
                                            Preview
                                        </span>
                                    </div>

                                    {imageError ? (
                                        <div className="flex min-h-36 flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 bg-white px-4 text-center">
                                            <svg
                                                viewBox="0 0 24 24"
                                                width="30"
                                                height="30"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="1.5"
                                                className="text-gray-400"
                                            >
                                                <rect x="3" y="3" width="18" height="18" rx="2" />
                                                <circle cx="8.5" cy="8.5" r="1.5" />
                                                <path d="m21 15-5-5L5 21" />
                                            </svg>

                                            <p className="mt-2 text-sm font-medium text-gray-600">
                                                Image could not be loaded
                                            </p>

                                            <p className="mt-1 text-xs text-gray-400">
                                                Check the URL and try again.
                                            </p>
                                        </div>
                                    ) : (
                                        <img
                                            src={product.image}
                                            alt="Product preview"
                                            onError={() => setImageError(true)}
                                            onLoad={() => setImageError(false)}
                                            className="h-44 w-44 rounded-xl border border-gray-200 bg-white object-contain p-2"
                                        />
                                    )}
                                </div>
                            )}
                        </section>

                        {/* Error / Success */}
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

                        {/* Form Actions */}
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
                                disabled={
                                    loading ||
                                    loadingCategories ||
                                    !!categoryError ||
                                    categories.length === 0
                                }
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
                                        Saving Product...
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
                                        Add Product
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>

                {/* Side Information */}
                <div className="space-y-5">

                    {/* Product Tips */}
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
                            Product Listing Tips
                        </h3>

                        <ul className="mt-4 space-y-3 text-sm leading-6 text-gray-500">
                            <li className="flex gap-2">
                                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-green-500" />
                                Use a clear and descriptive product name.
                            </li>

                            <li className="flex gap-2">
                                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-green-500" />
                                Include useful product details in the description.
                            </li>

                            <li className="flex gap-2">
                                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-green-500" />
                                Set an accurate price and stock quantity.
                            </li>

                            <li className="flex gap-2">
                                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-green-500" />
                                Use a good-quality product image.
                            </li>
                        </ul>
                    </div>

                    {/* Category Management */}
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
                                <path d="M3 7h18M3 12h18M3 17h18" />
                            </svg>
                        </div>

                        <h3 className="mt-4 font-semibold text-gray-900">
                            Manage Categories
                        </h3>

                        <p className="mt-2 text-sm leading-6 text-gray-500">
                            Keep your products organized by managing
                            your store categories.
                        </p>

                        <button
                            type="button"
                            onClick={() => navigate("/admin/categories")}
                            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-semibold text-green-700 transition hover:border-green-600 hover:bg-green-600 hover:text-white"
                        >
                            View Categories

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

                        <button
                            type="button"
                            onClick={() => navigate("/admin/categories/add")}
                            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 hover:text-gray-900"
                        >
                            Add New Category
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
