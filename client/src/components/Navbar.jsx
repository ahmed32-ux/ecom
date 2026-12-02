
import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import api from "../api/axious";

function Navbar({ search = "", setSearch = () => {} }) {
    const [menuOpen, setMenuOpen] = useState(false);
    const [cartCount, setCartCount] = useState(0);
    const [profileOpen, setProfileOpen] = useState(false);

    const [userId, setUserId] = useState(
        () => localStorage.getItem("userId")
    );

    const profileRef = useRef(null);
    const navigate = useNavigate();

    // Navigation link styling
    const navLinkClass = ({ isActive }) =>
        `transition-colors duration-200 ${
            isActive
                ? "font-semibold text-green-600"
                : "text-gray-600 hover:text-green-600"
        }`;

    // Authentication State Synchronization
    useEffect(() => {
        const syncAuth = () => {
            setUserId(localStorage.getItem("userId"));
            setProfileOpen(false);
        };

        window.addEventListener("authChange", syncAuth);
        window.addEventListener("storage", syncAuth);

        return () => {
            window.removeEventListener("authChange", syncAuth);
            window.removeEventListener("storage", syncAuth);
        };
    }, []);

    // Close Profile Dropdown When Clicking Outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                profileRef.current &&
                !profileRef.current.contains(event.target)
            ) {
                setProfileOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);

        return () => {
            document.removeEventListener(
                "mousedown",
                handleClickOutside
            );
        };
    }, []);

    // Load Cart From Backend
    useEffect(() => {
        let cancelled = false;

        const loadCart = async () => {
            if (!userId) {
                setCartCount(0);
                return;
            }

            try {
                const res = await api.get(`/cart/${userId}`);

                if (cancelled) return;

                const items = res.data?.cart?.items || [];

                const totalQuantity = items.reduce(
                    (total, item) =>
                        total + Number(item.quantity || 0),
                    0
                );

                setCartCount(totalQuantity);
            } catch (error) {
                if (!cancelled) {
                    setCartCount(0);
                }

                if (error.response?.status !== 404) {
                    console.error("Cart loading error:", error);
                }
            }
        };

        loadCart();

        const handleCartUpdate = () => {
            loadCart();
        };

        window.addEventListener("cartUpdated", handleCartUpdate);

        return () => {
            cancelled = true;
            window.removeEventListener(
                "cartUpdated",
                handleCartUpdate
            );
        };
    }, [userId]);

    // Close Mobile Menu
    const closeMenu = () => {
        setMenuOpen(false);
        setProfileOpen(false);
    };

    // Logout Function
    const logOut = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("userId");
        localStorage.removeItem("user");

        setUserId(null);
        setCartCount(0);
        setProfileOpen(false);
        setMenuOpen(false);

        window.dispatchEvent(new Event("authChange"));

        navigate("/login");
    };

    // Navigation Links
    const navLinks = [
        { name: "Home", path: "/" },
        { name: "Categories", path: "/categories" },
        { name: "Products", path: "/products" },
        { name: "About", path: "/about" },
    ];

    // Profile Icon
    const ProfileIcon = ({ className = "h-5 w-5" }) => (
        <svg
            className={className}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
        >
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.7"
                d="M20 21a8 8 0 0 0-16 0M12 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"
            />
        </svg>
    );

    // Logout Icon
    const LogoutIcon = () => (
        <svg
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
        >
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.7"
                d="M9 17l5-5-5-5m5 5H3m9-9h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"
            />
        </svg>
    );

    return (
        <nav className="sticky top-0 z-50 border-b border-gray-100 bg-white/95 backdrop-blur-md">

            <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">

                {/* Logo */}
                <Link
                    to="/"
                    onClick={closeMenu}
                    className="text-2xl font-extrabold tracking-tight text-green-600"
                >
                    My<span className="text-gray-900">Store.</span>
                </Link>

                {/* Desktop Navigation */}
                <div className="hidden items-center gap-7 lg:flex">
                    {navLinks.map((link) => (
                        <NavLink
                            key={link.path}
                            to={link.path}
                            className={navLinkClass}
                        >
                            {link.name}
                        </NavLink>
                    ))}
                </div>

                {/* Desktop Search */}
                <div className="hidden xl:block">
                    <input
                        type="search"
                        placeholder="Search products..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-64 rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm outline-none transition focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-100"
                    />
                </div>

                {/* Right Actions */}
                <div className="flex items-center gap-3">

                    {/* Cart */}
                    <Link
                        to="/cart"
                        onClick={closeMenu}
                        className="inline-flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2 text-sm font-semibold text-gray-700 transition hover:border-green-200 hover:bg-green-600 hover:text-white sm:px-4"
                    >
                        <svg
                            className="h-5 w-5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="1.7"
                                d="M3 3h2l2.2 12.1a2 2 0 0 0 2 1.6h8.3a2 2 0 0 0 2-1.6L21 7H6M10 21a1 1 0 1 0 0-2 1 1 0 0 0 0 2zm8 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2z"
                            />
                        </svg>

                        <span className="hidden sm:inline">Cart</span>

                        {cartCount > 0 && (
                            <span className="rounded-full bg-green-600 px-2 py-0.5 text-xs text-white">
                                {cartCount}
                            </span>
                        )}
                    </Link>

                    {/* Desktop Authentication */}
                    {userId ? (
                        <div
                            className="relative hidden sm:block"
                            ref={profileRef}
                        >
                            <button
                                type="button"
                                onClick={() =>
                                    setProfileOpen((prev) => !prev)
                                }
                                className="flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-green-200 hover:bg-green-50 hover:text-green-700"
                                aria-expanded={profileOpen}
                                aria-label="Open account menu"
                            >
                                <ProfileIcon />

                                <span>My Account</span>

                                <svg
                                    className={`h-4 w-4 transition-transform duration-200 ${
                                        profileOpen ? "rotate-180" : ""
                                    }`}
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="m6 9 6 6 6-6"
                                    />
                                </svg>
                            </button>

                            {/* Profile Dropdown */}
                            {profileOpen && (
                                <div className="absolute right-0 top-full mt-3 w-56 overflow-hidden rounded-xl border border-gray-100 bg-white py-2 shadow-xl">

                                    <div className="border-b border-gray-100 px-4 py-3">
                                        <p className="text-sm font-semibold text-gray-900">
                                            My Account
                                        </p>
                                        <p className="mt-1 text-xs text-gray-500">
                                            Manage your account
                                        </p>
                                    </div>

                                    <Link
                                        to="/profile"
                                        onClick={() => setProfileOpen(false)}
                                        className="flex items-center gap-3 px-4 py-3 text-sm text-gray-700 transition hover:bg-green-50 hover:text-green-700"
                                    >
                                        <ProfileIcon />
                                        My Profile
                                    </Link>

                                    <button
                                        type="button"
                                        onClick={logOut}
                                        className="flex w-full items-center gap-3 border-t border-gray-100 px-4 py-3 text-left text-sm text-red-600 transition hover:bg-red-50"
                                    >
                                        <LogoutIcon />
                                        Logout
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <Link
                            to="/login"
                            onClick={closeMenu}
                            className="hidden rounded-xl bg-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700 sm:block"
                        >
                            Login
                        </Link>
                    )}

                    {/* Mobile Menu Button */}
                    <button
                        type="button"
                        onClick={() => setMenuOpen((prev) => !prev)}
                        className="rounded-xl border border-gray-200 p-2 text-gray-700 transition hover:bg-gray-50 lg:hidden"
                        aria-label="Toggle navigation menu"
                        aria-expanded={menuOpen}
                    >
                        {menuOpen ? (
                            <svg
                                className="h-5 w-5"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M6 6l12 12M18 6L6 18"
                                />
                            </svg>
                        ) : (
                            <svg
                                className="h-5 w-5"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M4 6h16M4 12h16M4 18h16"
                                />
                            </svg>
                        )}
                    </button>
                </div>
            </div>

            {/* Mobile / Tablet Menu */}
            {menuOpen && (
                <div className="border-t border-gray-100 bg-white px-5 py-5 lg:hidden">
                    <div className="flex flex-col gap-4">

                        {/* Mobile Navigation */}
                        {navLinks.map((link) => (
                            <NavLink
                                key={link.path}
                                to={link.path}
                                onClick={closeMenu}
                                className={navLinkClass}
                            >
                                {link.name}
                            </NavLink>
                        ))}

                        {/* Mobile Search */}
                        <input
                            type="search"
                            placeholder="Search products..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-100"
                        />

                        {/* Mobile Authentication */}
                        {userId ? (
                            <div className="flex flex-col gap-2 border-t border-gray-100 pt-4">

                                <Link
                                    to="/profile"
                                    onClick={closeMenu}
                                    className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-green-50 hover:text-green-700"
                                >
                                    <ProfileIcon />
                                    My Profile
                                </Link>

                                <button
                                    type="button"
                                    onClick={logOut}
                                    className="flex w-full items-center gap-3 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-100"
                                >
                                    <LogoutIcon />
                                    Logout
                                </button>
                            </div>
                        ) : (
                            <Link
                                to="/login"
                                onClick={closeMenu}
                                className="w-full rounded-xl bg-green-600 px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-green-700"
                            >
                                Login
                            </Link>
                        )}
                    </div>
                </div>
            )}
        </nav>
    );
}

export default Navbar;
