import { Calendar, Lock, Mail, ShieldCheck, User, UserPlus } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function RegisterPage() {
  const navigate = useNavigate();

  const [name,       setName]       = useState("");
  const [dob,        setDob]        = useState("");
  const [sect,       setSect]       = useState("Sunni");
  const [email,      setEmail]      = useState("");
  const [otp,        setOtp]        = useState("");
  const [password,   setPassword]   = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");
  const [otpSent,    setOtpSent]    = useState(false);
  const [errorMsg,   setErrorMsg]   = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [loading,    setLoading]    = useState(false);

  const sendOTP = async () => {
    setErrorMsg("");
    if (!email) return setErrorMsg("Please enter your email first.");
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/auth/send-otp", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ email, type: "register" }),
      });
      const data = await res.json();
      if (!res.ok) { setErrorMsg(data.message || "Failed to send OTP."); return; }
      setSuccessMsg("OTP sent to your email! Check your inbox.");
      setOtpSent(true);
    } catch {
      setErrorMsg("Cannot reach server. Make sure backend is running.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    setErrorMsg("");
    if (!name || !dob || !email || !otp || !password || !confirmPwd)
      return setErrorMsg("Please fill all fields.");
    if (password !== confirmPwd)
      return setErrorMsg("Passwords do not match.");
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/auth/verify-otp", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ name, email, dob, sect, otp, password }),
      });
      const data = await res.json();
      if (!res.ok) { setErrorMsg(data.message || "Registration failed."); return; }
      localStorage.setItem("ppv_user", JSON.stringify(data.user));
      setSuccessMsg("Account created successfully! Redirecting...");
      setTimeout(() => navigate("/dashboard"), 1500);
    } catch {
      setErrorMsg("Cannot reach server. Make sure backend is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0f3d3e] text-white px-5">
      <div className="bg-[#083032] p-10 rounded-xl shadow-lg w-full max-w-lg">

        <div className="flex items-center gap-3 mb-8">
          <img src="/ppv-logo.png" alt="Logo" className="w-12 h-12" />
          <h1 className="text-2xl font-bold">Prayer Posture Validator</h1>
        </div>

        <h2 className="text-3xl font-bold text-center mb-6">Create Account</h2>

        {errorMsg   && <p className="text-red-400 text-center mb-3">{errorMsg}</p>}
        {successMsg && <p className="text-green-300 text-center mb-3">{successMsg}</p>}

        {/* Full Name */}
        <div className="mb-4">
          <label className="block mb-1">Full Name</label>
          <div className="flex items-center bg-[#0f3d3e] px-3 rounded-md">
            <User size={20} className="text-green-300" />
            <input type="text" placeholder="Enter your full name"
              autoComplete="off"
              className="w-full bg-transparent p-2 outline-none"
              onChange={(e) => setName(e.target.value)} />
          </div>
        </div>

        {/* Date of Birth */}
        <div className="mb-4">
          <label className="block mb-1">Date of Birth</label>
          <div className="flex items-center bg-[#0f3d3e] px-3 rounded-md">
            <Calendar size={20} className="text-green-300" />
            <input type="date"
              autoComplete="off"
              className="w-full bg-transparent p-2 outline-none"
              onChange={(e) => setDob(e.target.value)} />
          </div>
        </div>

        {/* Sect */}
        <div className="mb-4">
          <label className="block mb-1">Select Your Sect</label>
          <div className="flex items-center bg-[#0f3d3e] px-3 rounded-md">
            <ShieldCheck size={20} className="text-green-300" />
            <select className="w-full bg-transparent p-2 outline-none appearance-none"
              onChange={(e) => setSect(e.target.value)}>
              <option className="text-black">Sunni</option>
              <option className="text-black">Shia</option>
            </select>
          </div>
        </div>

        {/* Email */}
        <div className="mb-4">
          <label className="block mb-1">Email</label>
          <div className="flex items-center bg-[#0f3d3e] px-3 rounded-md">
            <Mail size={20} className="text-green-300" />
            <input type="email" placeholder="Enter your email"
              autoComplete="off"
              className="w-full bg-transparent p-2 outline-none"
              onChange={(e) => setEmail(e.target.value)} />
          </div>
        </div>

        {/* Send OTP Button */}
        {!otpSent && (
          <button onClick={sendOTP} disabled={loading}
            className="w-full bg-green-300 text-black py-2 rounded-md hover:bg-green-200 transition mb-4 disabled:opacity-60">
            {loading ? "Sending OTP..." : "Send OTP"}
          </button>
        )}

        {/* OTP Field */}
        {otpSent && (
          <div className="mb-4">
            <label className="block mb-1">Enter OTP</label>
            <input type="text" placeholder="Enter OTP sent to your email"
              autoComplete="off"
              className="w-full bg-[#0f3d3e] p-2 rounded-md outline-none"
              onChange={(e) => setOtp(e.target.value)} />
            <p className="text-right text-sm text-green-300 hover:underline cursor-pointer mt-1"
              onClick={() => { setOtpSent(false); setSuccessMsg(""); }}>
              Resend OTP
            </p>
          </div>
        )}

        {/* Password */}
        <div className="mb-4">
          <label className="block mb-1">Password</label>
          <div className="flex items-center bg-[#0f3d3e] px-3 rounded-md">
            <Lock size={20} className="text-green-300" />
            <input type="password" placeholder="Set your password"
              autoComplete="new-password"
              className="w-full bg-transparent p-2 outline-none"
              onChange={(e) => setPassword(e.target.value)} />
          </div>
        </div>

        {/* Confirm Password */}
        <div className="mb-4">
          <label className="block mb-1">Confirm Password</label>
          <div className="flex items-center bg-[#0f3d3e] px-3 rounded-md">
            <Lock size={20} className="text-green-300" />
            <input type="password" placeholder="Confirm your password"
              autoComplete="new-password"
              className="w-full bg-transparent p-2 outline-none"
              onChange={(e) => setConfirmPwd(e.target.value)} />
          </div>
        </div>

        {/* Create Account Button */}
        <button onClick={handleRegister} disabled={loading || !otpSent}
          className="w-full flex justify-center items-center gap-2 bg-green-300 text-black py-2 rounded-md hover:bg-green-200 transition mt-4 disabled:opacity-60">
          <UserPlus size={20} /> {loading ? "Creating account..." : "Create Account"}
        </button>

        <p className="text-center text-sm mt-4">
          Already have an account?{" "}
          <span className="text-green-300 cursor-pointer hover:underline"
            onClick={() => navigate("/login")}>
            Login
          </span>
        </p>

      </div>
    </div>
  );
}
