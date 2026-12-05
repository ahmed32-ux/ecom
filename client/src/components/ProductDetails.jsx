
import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/home/Footer";
import api from "../api/axious";

function ProductDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [addingToCart, setAddingToCart] = useState(false);
    const [error, setError] = useState("");
    const [cartMessage, setCartMessage] = useState("");

    // Fetch Product Details
    useEffect(() => {
        const fetchProduct = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await api.get(`/product/${id}`);

                const productData =
                    response.data?.product ||
                    response.data?.data ||
                    response.data;

                setProduct(productData);
            } catch (err) {
                console.error("Product Details Error:", err);

                setError(
                    err.response?.data?.message ||
                    "Unable to load product details."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchProduct();
    }, [id]);

    // Add Product To Cart
    const handleAddToCart = async () => {
        const userId = localStorage.getItem("userId");

        if (!userId) {
            navigate("/login");
            return;
        }

        if (!product?._id) {
            setCartMessage("Product ID is missing.");
            return;
        }

        try {
            setAddingToCart(true);
            setCartMessage("");

            const response = await api.post("/cart/add", {
                userId,
                productId: product._id,
            });

            console.log("ADD TO CART SUCCESS:", response.data);

            setCartMessage(
                response.data?.message ||
                "Product added to cart successfully."
            );

            // Update Navbar Cart Count
            window.dispatchEvent(new Event("cartUpdated"));

            console.log("CART UPDATE EVENT DISPATCHED");

        } catch (err) {
            console.error("Add To Cart Error:", err);

            setCartMessage(
                err.response?.data?.message ||
                "Unable to add product to cart."
            );
        } finally {
            setAddingToCart(false);
        }
    };

    return (
        <>
            <Navbar />

            <main className="min-h-screen bg-gray-50 px-5 py-10 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-7xl">

                    <Link
                        to="/products"
                        className="text-sm font-medium text-green-600 hover:text-green-700"
                    >
                        Back to Products
                    </Link>

                    {loading && (
                        <div className="py-20 text-center text-gray-500">
                            Loading product details...
                        </div>
                    )}

                    {!loading && error && (
                        <div className="py-20 text-center">
                            <h2 className="text-xl font-semibold text-gray-900">
                                Product not found
                            </h2>

                            <p className="mt-2 text-gray-500">
                                {error}
                            </p>
                        </div>
                    )}

                    {!loading && !error && product && (
                        <div className="mt-8 grid grid-cols-1 gap-10 rounded-2xl border border-gray-100 bg-white p-6 md:grid-cols-2 md:p-10">

                            {/* Product Image */}
                            <div className="flex items-center justify-center overflow-hidden rounded-2xl bg-gray-50">
                                <img
                                    src={
                                        product.image ||
                                        "https://placehold.co/600x600?text=Product"
                                    }
                                    alt={product.name || "Product"}
                                    className="max-h-[500px] w-full object-contain"
                                />
                            </div>

                            {/* Product Information */}
                            <div className="flex flex-col justify-center">

                                <span className="w-fit rounded-lg bg-green-50 px-3 py-1 text-sm font-medium text-green-700">
                                    {product.category || "Uncategorized"}
                                </span>

                                <h1 className="mt-4 text-3xl font-bold text-gray-900 sm:text-4xl">
                                    {product.name}
                                </h1>

                                <p className="mt-4 text-2xl font-bold text-green-600">
                                    Rs. {product.price}
                                </p>

                                <div className="mt-6 border-t border-gray-100 pt-6">
                                    <h2 className="text-lg font-semibold text-gray-900">
                                        Product Description
                                    </h2>

                                    <p className="mt-3 leading-7 text-gray-600">
                                        {product.description ||
                                            "No description available."}
                                    </p>
                                </div>

                                <div className="mt-6">
                                    <p className="text-sm text-gray-500">
                                        Category
                                    </p>

                                    <p className="mt-1 font-medium text-gray-900">
                                        {product.category || "N/A"}
                                    </p>
                                </div>

                                {/* Cart Message */}
                                {cartMessage && (
                                    <p className="mt-5 rounded-lg bg-gray-50 px-4 py-3 text-sm text-gray-700">
                                        {cartMessage}
                                    </p>
                                )}

                                {/* Add to Cart */}
                                <button
                                    type="button"
                                    onClick={handleAddToCart}
                                    disabled={addingToCart}
                                    className="mt-8 w-full rounded-xl bg-green-600 py-4 font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {addingToCart
                                        ? "Adding to Cart..."
                                        : "Add to Cart"}
                                </button>

                                {/* Buy Now Button*/}
                                <button
                                    type="button"
                                    onClick={handleAddToCart}
                                    disabled={addingToCart}
                                    className="mt-3 w-full rounded-xl border border-gray-200 py-4 font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-60"
                                >
                                    Buy Now
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </main>

            <Footer />
        </>
    );
}

export default ProductDetails;
