
import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import api from "../api/axious";

function ProtectedAdminRoute({ children }) {
    const [isChecking, setIsChecking] = useState(true);
    const [isAdmin, setIsAdmin] = useState(false);

    useEffect(() => {
        let isMounted = true;

        const verifyAdmin = async () => {
            const adminToken = localStorage.getItem("adminToken");

            if (!adminToken) {
                if (isMounted) setIsChecking(false);
                return;
            }

            try {
                const response = await api.get("/admin/dashboard");

                if (isMounted) {
                    setIsAdmin(
                        response.data?.admin?.role === "admin"
                    );
                }
            } catch (error) {
                console.error("Admin verification failed:", error);

                if (isMounted) {
                    localStorage.removeItem("adminToken");
                    localStorage.removeItem("adminUser");
                    setIsAdmin(false);
                }
            } finally {
                if (isMounted) setIsChecking(false);
            }
        };

        verifyAdmin();

        return () => {
            isMounted = false;
        };
    }, []);

    if (isChecking) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <p className="text-sm text-slate-600">
                    Verifying admin access...
                </p>
            </div>
        );
    }

    if (!isAdmin) {
        return localStorage.getItem("token")
            ? <Navigate to="/" replace />
            : <Navigate to="/admin/login" replace />;
    }

    return children;
}

export default ProtectedAdminRoute;
