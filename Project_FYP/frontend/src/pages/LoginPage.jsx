import { Lock, LogIn, Mail, UserPlus } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function LoginPage() {
  const navigate = useNavigate();

  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading,  setLoading]  = useState(false);

  const handleLogin = async () => {
    setErrorMsg("");

    // frontend validation
    if (!email)    return setErrorMsg("Please enter your email.");
    if (!password) return setErrorMsg("Please enter your password.");

    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/auth/login", {
        method:      "POST",
        headers:     { "Content-Type": "application/json" },
        credentials: "include",                              // send/receive httpOnly cookie
        body:        JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.message || "Login failed. Please try again.");
        return;
      }

      // save user info in localStorage for UI use (NOT the token — that's in cookie)
      localStorage.setItem("ppv_user", JSON.stringify(data.user));
      navigate("/dashboard");

    } catch {
      setErrorMsg("Cannot reach server. Make sure backend is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0f3d3e] text-white px-5">
      <div className="bg-[#083032] p-10 rounded-xl shadow-lg w-full max-w-md">

        {/* Logo + Title */}
        <div className="flex items-center gap-3 mb-6">
          <img src="/ppv-logo.png" alt="Logo" className="w-10 h-10" />
          <span className="text-xl font-bold">Prayer Posture Validator</span>
        </div>

        <h2 className="text-3xl font-bold text-center mb-6">Login</h2>

        {errorMsg && (
          <p className="text-red-400 text-center mb-4">{errorMsg}</p>
        )}

        {/* Email */}
        <div className="mb-5">
          <label className="block mb-1">Email</label>
          <div className="flex items-center bg-[#0f3d3e] rounded-md px-3">
            <Mail size={20} className="text-green-300" />
            <input
              type="email"
              placeholder="Enter your email"
              className="w-full bg-transparent p-2 outline-none"
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>

        {/* Password */}
        <div className="mb-5">
          <label className="block mb-1">Password</label>
          <div className="flex items-center bg-[#0f3d3e] rounded-md px-3">
            <Lock size={20} className="text-green-300" />
            <input
              type="password"
              placeholder="Enter your password"
              className="w-full bg-transparent p-2 outline-none"
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
        </div>

        {/* Forgot Password */}
        <p
          className="text-right text-sm text-green-300 hover:underline cursor-pointer mb-5"
          onClick={() => navigate("/forgot-password")}
        >
          Forgot Password?
        </p>

        {/* Login Button */}
        <button
          onClick={handleLogin}
          disabled={loading}
          className="w-full flex justify-center items-center gap-2 bg-green-300 text-black py-2 rounded-md hover:bg-green-200 transition disabled:opacity-60"
        >
          <LogIn size={20} /> {loading ? "Logging in..." : "Login"}
        </button>

        <div className="text-center my-4 text-gray-300">OR</div>

        {/* Create Account */}
        <button
          onClick={() => navigate("/register")}
          className="w-full flex justify-center items-center gap-2 bg-[#0b4870] py-2 rounded-md hover:bg-[#083b5b] transition"
        >
          <UserPlus size={20} /> Create Account
        </button>

      </div>
    </div>
  );
}
