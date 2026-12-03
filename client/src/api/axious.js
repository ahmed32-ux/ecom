
import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:5000/api",
    headers: {
        "Content-Type": "application/json",
    },
});

// const api = axios.create({
//     baseURL: import.meta.env.VITE_API_URL,
//     headers: {
//         "Content-Type": "application/json",
//     },
// });

// Automatically attach the correct JWT token
api.interceptors.request.use(
    (config) => {
        if (typeof window !== "undefined") {
            const isAdminRequest = config.url?.startsWith("/admin");

            const token = isAdminRequest
                ? localStorage.getItem("adminToken")
                : localStorage.getItem("token");

            if (token) {
                config.headers = config.headers || {};
                config.headers.Authorization = `Bearer ${token}`;
            }
        }

        return config;
    },
    (error) => Promise.reject(error)
);

export default api;
