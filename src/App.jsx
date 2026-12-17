
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";

// Public website pages
import Home from "./pages/Home";
import Registration from "./pages/Registration";
import Payment from "./pages/Payment";

// Admin pages — coming soon
function AdminLogin() {
  return <div>Admin Login — Coming Soon</div>;
}

function AdminDashboard() {
  return <div>Admin Dashboard — Coming Soon</div>;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/register" element={<Registration />} />
        <Route path="/payment" element={<Payment />} />
        <Route path="/admin" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
