
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axious";

function Login() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        email: "",
        password: "",
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    // Handle Input Changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // Handle Login
    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setLoading(true);

        try {
            const res = await api.post("/auth/login", form);

            // Get actual backend response
            const token = res.data?.token;

            // Support common user ID response structures
            const userId =
                res.data?.userId ||
                res.data?.user?._id ||
                res.data?.user?.id;

            const user = res.data?.user;

            if (!token || !userId) {
                throw new Error(
                    "Login response does not contain a token or user ID."
                );
            }

            // Save authentication data
            localStorage.setItem("token", token);
            localStorage.setItem("userId", String(userId));

            if (user) {
                localStorage.setItem("user", JSON.stringify(user));
            }

            // Update Navbar immediately
            window.dispatchEvent(new Event("authChange"));

            // Redirect to homepage
            navigate("/");

        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Login failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-10">

            <div className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">

                {/* Heading */}
                <div className="mb-8 text-center">
                    <h1 className="text-2xl font-bold text-gray-800">
                        Welcome Back
                    </h1>

                    <p className="mt-2 text-sm text-gray-500">
                        Login to your account to continue
                    </p>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="mb-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
                        {error}
                    </div>
                )}

                {/* Login Form */}
                <form onSubmit={handleSubmit} className="space-y-5">

                    {/* Email */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Email Address
                        </label>

                        <input
                            type="email"
                            name="email"
                            value={form.email}
                            onChange={handleChange}
                            placeholder="Enter your email"
                            autoComplete="email"
                            required
                            className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
                        />
                    </div>

                    {/* Password */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Password
                        </label>

                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                value={form.password}
                                onChange={handleChange}
                                placeholder="Enter your password"
                                autoComplete="current-password"
                                required
                                className="w-full rounded-lg border border-gray-300 px-4 py-3 pr-16 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
                            />

                            <button
                                type="button"
                                onClick={() => setShowPassword((prev) => !prev)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-green-600 hover:text-green-700"
                            >
                                {showPassword ? "Hide" : "Show"}
                            </button>
                        </div>
                    </div>

                    {/* Forgot Password */}
                    <div className="flex justify-end">
                        <Link
                            to="/forgot-password"
                            className="text-sm font-medium text-green-600 hover:text-green-700"
                        >
                            Forgot Password?
                        </Link>
                    </div>

                    {/* Login Button */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-lg bg-green-600 py-3 font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? "Signing In..." : "Login"}
                    </button>

                </form>

                {/* Signup */}
                <div className="mt-7 border-t border-gray-100 pt-6 text-center">
                    <p className="text-sm text-gray-500">
                        Don't have an account?

                        <Link
                            to="/signup"
                            className="ml-1 font-semibold text-green-600 hover:text-green-700"
                        >
                            Create Account
                        </Link>
                    </p>
                </div>

            </div>
        </div>
    );
}

export default Login;
