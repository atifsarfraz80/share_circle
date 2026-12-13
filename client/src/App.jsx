import { Navigate, Route, Routes } from "react-router-dom";
import ItemsLayout from "./components/ItemsLayout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import PublicOnlyRoute from "./components/PublicOnlyRoute.jsx";
import AddItem from "./pages/AddItem.jsx";
import Browse from "./pages/Browse.jsx";
import EditItem from "./pages/EditItem.jsx";
import ItemDetail from "./pages/ItemDetail.jsx";
import Login from "./pages/Login.jsx";
import MyItems from "./pages/MyItems.jsx";
import Register from "./pages/Register.jsx";
import MyRequests from "./pages/MyRequests.jsx";
import IncomingRequests from "./pages/IncomingRequests.jsx";
import "./pages/Items.css";

export default function App() {
  return (
    <Routes>
      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        {/* Shaigan: replace ItemsLayout with the real Layout (Navbar + footer). */}
        <Route element={<ItemsLayout />}>
          <Route path="/" element={<Browse />} />
          <Route path="/items/new" element={<AddItem />} />
          <Route path="/items/:id" element={<ItemDetail />} />
          <Route path="/items/:id/edit" element={<EditItem />} />
          <Route path="/my-items" element={<MyItems />} />
          <Route path="/requests/mine" element={<MyRequests />} />
          <Route path="/requests/incoming" element={<IncomingRequests />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
