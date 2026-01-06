import { Routes, Route, Navigate } from "react-router-dom";
import AdminLayout from "./global/AdminLayout";
import Dashboard from "./dashboard";
import UserManagement from "./users";
import CategoryManagement from "./categories";
import ProductManagement from "./products";
import SalesManagement from "./sales";
import Logout from "../logout.jsx";
import AI from "./AI";

export default function AdminRoutes() {
  return (
    <Routes>
      <Route path="/" element={<AdminLayout />}>
        <Route index element={<Navigate to="dashboard" />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="users" element={<UserManagement />} />
		<Route path="categories" element={<CategoryManagement />} />
		<Route path="products" element={<ProductManagement />} />
		<Route path="sales" element={<SalesManagement />} />
		<Route path="ai" element={<AI />} />
		<Route path="logout" element={<Logout />} />
      </Route>
    </Routes>
  );
}
