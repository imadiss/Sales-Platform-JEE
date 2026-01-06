import { Routes, Route, Navigate } from "react-router-dom";
import ManagerLayout from "./global/ManagerLayout";
import SalesManagement from "./sales";
import Logout from "../logout.jsx";

export default function ManagerRoutes() {
  return (
    <Routes>
      <Route path="/" element={<ManagerLayout />}>
        <Route index element={<Navigate to="sales" />} />
		<Route path="sales" element={<SalesManagement />} />
		<Route path="logout" element={<Logout />} />
      </Route>
    </Routes>
  );
}
