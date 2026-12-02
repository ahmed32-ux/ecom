
import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";

const menuItems = [
    {
        title: "Dashboard",
        path: "/admin",
        icon: "dashboard",
        end: true,
    },
    {
        title: "View Products",
        path: "/admin/products/all",
        icon: "package",
    },
    {
        title: "Add New Product",
        path: "/admin/products/add",
        icon: "plus",
    },
    {
        title: "View Orders",
        path: "/admin/orders/all",
        icon: "orders",
    },
    {
        title: "View Categories",
        path: "/admin/categories/all",
        icon: "layers",
    },
    {
        title: "Add Category",
        path: "/admin/categories/add",
        icon: "folder-plus",
    },
];

function AdminLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    const storedUser = (() => {
        try {
            return JSON.parse(localStorage.getItem("user") || "{}");
        } catch {
            return {};
        }
    })();

    const adminName = storedUser?.name || "Administrator";
    const adminInitial = adminName.charAt(0).toUpperCase();

    const currentPage =
        [...menuItems]
            .sort((a, b) => b.path.length - a.path.length)
            .find((item) =>
                item.end
                    ? location.pathname === item.path
                    : location.pathname === item.path ||
                      location.pathname.startsWith(`${item.path}/`)
            )?.title || "Admin Dashboard";

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("userId");
        localStorage.removeItem("user");

        window.dispatchEvent(new Event("authChange"));
        navigate("/login");
    };

    const renderIcon = (icon) => {
        const commonProps = {
            viewBox: "0 0 24 24",
            width: 20,
            height: 20,
            fill: "none",
            stroke: "currentColor",
            strokeWidth: 1.8,
            strokeLinecap: "round",
            strokeLinejoin: "round",
        };

        switch (icon) {
            case "dashboard":
                return (
                    <svg {...commonProps}>
                        <rect x="3" y="3" width="8" height="8" rx="1" />
                        <rect x="13" y="3" width="8" height="5" rx="1" />
                        <rect x="13" y="10" width="8" height="11" rx="1" />
                        <rect x="3" y="13" width="8" height="8" rx="1" />
                    </svg>
                );

            case "package":
                return (
                    <svg {...commonProps}>
                        <path d="m12 3 9 5-9 5-9-5 9-5Z" />
                        <path d="M3 8v9l9 5 9-5V8M12 13v9" />
                    </svg>
                );

            case "plus":
                return (
                    <svg {...commonProps}>
                        <circle cx="12" cy="12" r="9" />
                        <path d="M12 8v8M8 12h8" />
                    </svg>
                );

            case "orders":
                return (
                    <svg {...commonProps}>
                        <path d="M7 3h10l4 4v14H3V3h4Z" />
                        <path d="M7 3v5h10V3M7 13h10M7 17h7" />
                    </svg>
                );

            case "layers":
                return (
                    <svg {...commonProps}>
                        <path d="m12 3 9 5-9 5-9-5 9-5Z" />
                        <path d="m3 12 9 5 9-5M3 16l9 5 9-5" />
                    </svg>
                );

            case "folder-plus":
                return (
                    <svg {...commonProps}>
                        <path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10H3V7Z" />
                        <path d="M12 10v6M9 13h6" />
                    </svg>
                );

            case "store":
                return (
                    <svg {...commonProps}>
                        <path d="M3 10h18l-1.5-6h-15L3 10Z" />
                        <path d="M5 10v10h14V10M9 20v-6h6v6" />
                        <path d="M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" />
                    </svg>
                );

            case "logout":
                return (
                    <svg {...commonProps}>
                        <path d="M10 17l5-5-5-5M15 12H3" />
                        <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
                    </svg>
                );

            case "close":
                return (
                    <svg {...commonProps}>
                        <path d="M18 6 6 18M6 6l12 12" />
                    </svg>
                );

            case "menu":
                return (
                    <svg {...commonProps}>
                        <path d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                );

            default:
                return null;
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">

            {/* Mobile Overlay */}
            {sidebarOpen && (
                <button
                    type="button"
                    aria-label="Close navigation"
                    onClick={() => setSidebarOpen(false)}
                    className="fixed inset-0 z-40 cursor-default bg-gray-950/40 backdrop-blur-[2px] lg:hidden"
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-gray-200 bg-white shadow-sm transition-transform duration-300 ease-in-out ${
                    sidebarOpen
                        ? "translate-x-0"
                        : "-translate-x-full"
                } lg:translate-x-0`}
            >

                {/* Brand */}
                <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-gray-100 px-6">
                    <button
                        type="button"
                        onClick={() => navigate("/admin")}
                        className="text-left"
                    >
                        <h1 className="text-2xl font-bold tracking-tight text-green-600">
                            MyStore<span className="text-gray-900">.</span>
                        </h1>

                        <p className="mt-0.5 text-xs font-medium tracking-wide text-gray-400">
                            ADMINISTRATION
                        </p>
                    </button>

                    <button
                        type="button"
                        onClick={() => setSidebarOpen(false)}
                        className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 lg:hidden"
                        aria-label="Close sidebar"
                    >
                        {renderIcon("close")}
                    </button>
                </div>

                {/* Navigation */}
                <div className="flex-1 overflow-y-auto px-4 py-6">

                    <p className="mb-4 px-3 text-[11px] font-bold uppercase tracking-[0.12em] text-gray-400">
                        Workspace
                    </p>

                    <nav className="space-y-1">
                        {menuItems.map((item) => (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                end={item.end}
                                onClick={() => setSidebarOpen(false)}
                                className={({ isActive }) =>
                                    `group relative flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition-all duration-200 ${
                                        isActive
                                            ? "bg-green-50 text-green-700"
                                            : "text-gray-600 hover:bg-gray-50 hover:text-green-700"
                                    }`
                                }
                            >
                                {({ isActive }) => (
                                    <>
                                        {isActive && (
                                            <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-green-600" />
                                        )}

                                        <span
                                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition ${
                                                isActive
                                                    ? "bg-white text-green-600 shadow-sm"
                                                    : "bg-gray-50 text-gray-500 group-hover:bg-green-50 group-hover:text-green-600"
                                            }`}
                                        >
                                            {renderIcon(item.icon)}
                                        </span>

                                        <span className="flex-1">
                                            {item.title}
                                        </span>

                                        {isActive && (
                                            <span className="h-1.5 w-1.5 rounded-full bg-green-600" />
                                        )}
                                    </>
                                )}
                            </NavLink>
                        ))}
                    </nav>
                </div>

                {/* Sidebar Bottom */}
                <div className="shrink-0 border-t border-gray-100 p-4">

                    <NavLink
                        to="/"
                        onClick={() => setSidebarOpen(false)}
                        className="flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium text-gray-600 transition hover:bg-gray-50 hover:text-green-700"
                    >
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-50">
                            {renderIcon("store")}
                        </span>

                        Back to Store
                    </NavLink>

                    <button
                        type="button"
                        onClick={handleLogout}
                        className="mt-1 flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium text-red-600 transition hover:bg-red-50"
                    >
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-50">
                            {renderIcon("logout")}
                        </span>

                        Logout
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <div className="min-h-screen lg:pl-[260px]">

                {/* Top Header */}
                <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-gray-200 bg-white/95 px-5 backdrop-blur-sm sm:px-8">

                    <div className="flex min-w-0 items-center gap-3">

                        <button
                            type="button"
                            onClick={() => setSidebarOpen(true)}
                            className="rounded-xl border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-50 lg:hidden"
                            aria-label="Open sidebar"
                        >
                            {renderIcon("menu")}
                        </button>

                        <div className="min-w-0">
                            <h2 className="truncate text-base font-bold text-gray-900 sm:text-lg">
                                {currentPage}
                            </h2>

                            <p className="mt-0.5 hidden text-xs text-gray-500 sm:block">
                                Manage your MyStore business
                            </p>
                        </div>
                    </div>

                    {/* Admin Profile */}
                    <div className="flex shrink-0 items-center gap-3">

                        <div className="hidden text-right sm:block">
                            <p className="text-sm font-semibold text-gray-800">
                                {adminName}
                            </p>

                            <p className="mt-0.5 text-xs text-gray-500">
                                Store Administrator
                            </p>
                        </div>

                        <div className="flex h-10 w-10 items-center justify-center rounded-full border border-green-100 bg-green-50 text-sm font-bold text-green-700">
                            {adminInitial}
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <main className="min-w-0 p-4 sm:p-6 lg:p-8">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

export default AdminLayout;
