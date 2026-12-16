import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import Layout from './components/Layout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import PublicOnlyRoute from './components/PublicOnlyRoute.jsx';
import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import ResetPassword from './pages/ResetPassword.jsx';
import Contact from './pages/Contact.jsx';
import Browse from './pages/Browse.jsx';
import AddItem from './pages/AddItem.jsx';
import ItemDetail from './pages/ItemDetail.jsx';
import EditItem from './pages/EditItem.jsx';
import MyItems from './pages/MyItems.jsx';
import MyRequests from './pages/MyRequests.jsx';
import IncomingRequests from './pages/IncomingRequests.jsx';
import './styles/components.css';
import './styles/layout.css';
import './styles/pages.css';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ScrollToTop />
      <Routes>
        {/* Public Homepage & Contact */}
        <Route path="/" element={<Landing />} />
        <Route path="/contact" element={<Contact />} />

        {/* Guest-Only Authentication */}
        <Route element={<PublicOnlyRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
        </Route>

        {/* Protected Community Application */}
        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route path="/browse" element={<Browse />} />
            <Route path="/items/new" element={<AddItem />} />
            <Route path="/items/:id" element={<ItemDetail />} />
            <Route path="/items/:id/edit" element={<EditItem />} />
            <Route path="/my-items" element={<MyItems />} />
            <Route path="/requests/mine" element={<MyRequests />} />
            <Route path="/requests/incoming" element={<IncomingRequests />} />
          </Route>
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </MotionConfig>
  );
}
