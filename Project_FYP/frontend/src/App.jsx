import { BrowserRouter, Route, Routes } from "react-router-dom";

import ForgotPassword from "./pages/ForgotPassword";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";

import Dashboard from "./pages/Dashboard";
import DashboardHome from "./pages/DashboardHome";
import History from "./pages/History";
import LearnSalah from "./pages/LearnSalah";
import Profile from "./pages/Profile";
import UploadPosture from "./pages/UploadPosture";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public Pages */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* Dashboard (Protected Pages UI) */}
        <Route path="/dashboard" element={<Dashboard />}>
          <Route index element={<DashboardHome />} /> 
          <Route path="learn-salah" element={<LearnSalah />} />
          <Route path="upload-posture" element={<UploadPosture />} />
          <Route path="history" element={<History />} />
          <Route path="profile" element={<Profile />} />
        </Route>

      </Routes>
    </BrowserRouter>
  );
}

export default App;
