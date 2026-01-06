import { Routes, Route, Navigate } from "react-router-dom";
import AnalystLayout from "./global/AnalystLayout";
import Dashboard from "./dashboard";
import Logout from "../logout.jsx";
import AI from "./AI";

export default function AnalystRoutes() {
  return (
    <Routes>
      <Route path="/" element={<AnalystLayout />}>
        <Route index element={<Navigate to="dashboard" />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="ai" element={<AI />} />
		<Route path="logout" element={<Logout />} />
      </Route>
    </Routes>
  );
} 
