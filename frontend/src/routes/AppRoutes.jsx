import { Routes, Route } from 'react-router-dom';

import Home from '../pages/Home';
import Login from '../pages/Login';
import Register from '../pages/Register';
import Dashboard from '../pages/Dashboard';
import BookAppointment from '../pages/BookAppointment';
import MyAppointments from '../pages/MyAppointments';
import DoctorPanel from '../pages/DoctorPanel';
import NotFound from '../pages/NotFound';

// AppRoutes: the central URL -> page mapping.
// Private pages will later be wrapped in <ProtectedRoute> once auth exists.
function AppRoutes() {
  return (
    <Routes>
      {/* Login is the default landing page */}
      <Route path="/" element={<Login />} />
      <Route path="/login" element={<Login />} />
      <Route path="/home" element={<Home />} />
      <Route path="/register" element={<Register />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/book" element={<BookAppointment />} />
      <Route path="/appointments" element={<MyAppointments />} />
      <Route path="/doctor" element={<DoctorPanel />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default AppRoutes;
