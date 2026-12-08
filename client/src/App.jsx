import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute.js";
import PublicOnlyRoute from "./components/PublicOnlyRoute.js";
import Home from "./pages/Home.js";
import Login from "./pages/Login.js";
import Register from "./pages/Register.jsx";

export default function App() {
  return (
    <Routes>
      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        {/* Shaigan: wrap the routes below in <Route element={<Layout />}> (Navbar + footer). */}
        <Route path="/" element={<Home />} />
        {/* Abdullah: / (Browse), /items/new, /items/:id, /items/:id/edit, /my-items */}
        {/* Abdur: /requests/mine, /requests/incoming */}
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
