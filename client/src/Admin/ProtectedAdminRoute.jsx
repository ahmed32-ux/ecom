
import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import api from "../api/axious";

function ProtectedAdminRoute({ children }) {
    const [isChecking, setIsChecking] = useState(true);
    const [isAdmin, setIsAdmin] = useState(false);

    useEffect(() => {
        let isMounted = true;

        const verifyAdmin = async () => {
            const token = localStorage.getItem("token");

            if (!token) {
                if (isMounted) {
                    setIsChecking(false);
                }
                return;
            }

            try {
                // const response = await api.get("/admin/dashboard", {
                //     headers: {
                //         Authorization: `Bearer ${token}`
                //     }
                // });

                const response = await api.get("/admin/dashboard");
                const admin = response.data?.admin;

                if (isMounted) {
                    setIsAdmin(admin?.role === "admin");
                }

            } catch (error) {
                console.log(
                    "Admin Verification Failed:",
                    error.response?.data?.message || error.message
                );

                if (isMounted) {
                    setIsAdmin(false);
                }
            } finally {
                if (isMounted) {
                    setIsChecking(false);
                }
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

    if (!localStorage.getItem("token")) {
        return <Navigate to="/login" replace />;
    }

    if (!isAdmin) {
        return <Navigate to="/" replace />;
    }

    return children;
}

export default ProtectedAdminRoute;
