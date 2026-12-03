
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, Mail, LockKeyhole, Eye, EyeOff } from "lucide-react";
import api from "../api/axious";

function AdminLogin() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        email: "",
        password: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!form.email.trim() || !form.password) {
            setError("Please enter your email and password.");
            return;
        }

        try {
            setLoading(true);

            const response = await api.post("/auth/login", {
                email: form.email.trim().toLowerCase(),
                password: form.password
            });

            const { token, user } = response.data;

            // Only admin accounts are allowed here
            if (user?.role !== "admin") {
                setError("Access denied. This account is not an admin.");
                return;
            }

            // Keep admin session separate from customer session
            localStorage.setItem("adminToken", token);
            localStorage.setItem("adminUser", JSON.stringify(user));

            window.dispatchEvent(new Event("authChange"));

            navigate("/admin", { replace: true });

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to login. Please check your credentials."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-100 flex items-center justify-center px-4 py-10">

            <div className="w-full max-w-md">

                <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-7 sm:p-9">

                    {/* Logo / Header */}
                    <div className="flex flex-col items-center text-center mb-8">

                        <div className="w-16 h-16 rounded-2xl bg-slate-900 flex items-center justify-center mb-5">
                            <ShieldCheck className="w-8 h-8 text-white" />
                        </div>

                        <h1 className="text-2xl font-bold text-slate-900">
                            Admin Portal
                        </h1>

                        <p className="text-sm text-slate-500 mt-2">
                            Sign in to manage your MyStore dashboard
                        </p>

                    </div>

                    {/* Error */}
                    {error && (
                        <div className="mb-5 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
                            {error}
                        </div>
                    )}

                    {/* Login Form */}
                    <form onSubmit={handleSubmit} className="space-y-5">

                        {/* Email */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Admin Email
                            </label>

                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />

                                <input
                                    type="email"
                                    name="email"
                                    value={form.email}
                                    onChange={handleChange}
                                    placeholder="admin@example.com"
                                    autoComplete="username"
                                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent transition"
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Password
                            </label>

                            <div className="relative">
                                <LockKeyhole className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />

                                <input
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    value={form.password}
                                    onChange={handleChange}
                                    placeholder="Enter your password"
                                    autoComplete="current-password"
                                    className="w-full pl-11 pr-12 py-3 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent transition"
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                                >
                                    {showPassword ? (
                                        <EyeOff className="w-5 h-5" />
                                    ) : (
                                        <Eye className="w-5 h-5" />
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3 rounded-xl bg-slate-900 text-white font-semibold hover:bg-slate-800 disabled:opacity-60 disabled:cursor-not-allowed transition"
                        >
                            {loading ? "Signing in..." : "Sign In to Admin"}
                        </button>

                    </form>

                    <div className="mt-7 pt-5 border-t border-slate-100 text-center">
                        <p className="text-xs text-slate-500">
                            Restricted access. Authorized administrators only.
                        </p>
                    </div>

                </div>

                <p className="text-center text-sm text-slate-500 mt-5">
                    MyStore Administration
                </p>

            </div>
        </div>
    );
}

export default AdminLogin;
