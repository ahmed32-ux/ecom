
import { Routes, Route } from "react-router-dom";

import Signup from "./components/Signup";
import Login from "./components/Login";

import AddProduct from "./Admin/AddProduct";
import ProductList from "./Admin/ProductList";
import EditProduct from "./Admin/EditProduct";

import AddCategory from "./Admin/AddCategory";
import CategoryList from "./Admin/CategoryList";

import AdminLayout from "./Admin/AdminLayout";
import AdminDashboard from "./Admin/AdminDashboard";

import Home from "./components/Home";
import About from "./components/About";
import Categories from "./components/Categories";
import Products from "./components/Products";
import Cart from "./components/Cart";
import ProductDetails from "./components/ProductDetails";
import Profile from "./components/Profile";

function App() {
    return (
        <Routes>
            {/* Customer Store */}
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/categories" element={<Categories />} />
            <Route path="/products" element={<Products />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/product/:id" element={<ProductDetails />} />
            <Route path="/profile" element={<Profile />} />

            {/* Authentication */}
            <Route path="/signup" element={<Signup />} />
            <Route path="/login" element={<Login />} />

            {/* Admin Panel with Shared Sidebar */}
            <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboard />} />

                <Route path="products/all" element={<ProductList />} />
                <Route path="products/add" element={<AddProduct />} />
                <Route path="products/edit/:id" element={<EditProduct />} />

                <Route path="categories/add" element={<AddCategory />} />
                <Route path="categories/all" element={<CategoryList />} />
            </Route>
        </Routes>
    );
}

export default App;
