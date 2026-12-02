
import { Link } from "react-router-dom";

function AdminDashboard() {
    const quickActions = [
        {
            title: "Add New Product",
            description: "Add a new item to your store collection.",
            path: "/admin/products/add",
            icon: "plus",
        },
        {
            title: "View Products",
            description: "Manage and update your existing products.",
            path: "/admin/products",
            icon: "package",
        },
        {
            title: "Add Category",
            description: "Create a category for your products.",
            path: "/admin/categories/add",
            icon: "folder",
        },
        {
            title: "View Categories",
            description: "Organize and manage store categories.",
            path: "/admin/categories",
            icon: "layers",
        },
    ];

    return (
        <div className="mx-auto max-w-7xl">

            {/* Welcome Section */}
            <div className="mb-8 rounded-2xl bg-green-600 px-6 py-8 text-white sm:px-8">
                <p className="text-sm font-medium text-green-100">
                    MyStore Administration
                </p>

                <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
                    Welcome to your Dashboard
                </h1>

                <p className="mt-3 max-w-xl text-sm leading-6 text-green-50">
                    Manage your products, organize categories and keep your
                    online store running smoothly.
                </p>
            </div>

            {/* Page Heading */}
            <div className="mb-6">
                <h2 className="text-xl font-bold text-gray-900">
                    Quick Actions
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                    Choose an action to manage your store.
                </p>
            </div>

            {/* Action Cards */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {quickActions.map((action) => (
                    <Link
                        key={action.title}
                        to={action.path}
                        className="group rounded-2xl border border-gray-200 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-green-200 hover:shadow-md"
                    >
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-green-600 transition group-hover:bg-green-600 group-hover:text-white">
                            {action.icon === "plus" && (
                                <svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" strokeWidth="1.8">
                                    <path d="M12 5v14M5 12h14" />
                                </svg>
                            )}

                            {action.icon === "package" && (
                                <svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" strokeWidth="1.8">
                                    <path d="m12 3 9 5-9 5-9-5 9-5Z" />
                                    <path d="M3 8v9l9 5 9-5V8M12 13v9" />
                                </svg>
                            )}

                            {action.icon === "folder" && (
                                <svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" strokeWidth="1.8">
                                    <path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10H3V7Z" />
                                    <path d="M12 10v6M9 13h6" />
                                </svg>
                            )}

                            {action.icon === "layers" && (
                                <svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" strokeWidth="1.8">
                                    <path d="m12 3 9 5-9 5-9-5 9-5Z" />
                                    <path d="m3 12 9 5 9-5M3 16l9 5 9-5" />
                                </svg>
                            )}
                        </div>

                        <h3 className="mt-5 text-base font-semibold text-gray-900">
                            {action.title}
                        </h3>

                        <p className="mt-2 text-sm leading-6 text-gray-500">
                            {action.description}
                        </p>

                        <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-green-600">
                            Open Section
                            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M5 12h14M12 5l7 7-7 7" />
                            </svg>
                        </div>
                    </Link>
                ))}
            </div>

            {/* Getting Started */}
            <div className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 sm:p-8">
                <h2 className="text-lg font-bold text-gray-900">
                    Store Management
                </h2>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500">
                    Use the sidebar to access your store management sections.
                    You can add products, organize categories and manage your
                    existing store inventory from one place.
                </p>
            </div>
        </div>
    );
}

export default AdminDashboard;
