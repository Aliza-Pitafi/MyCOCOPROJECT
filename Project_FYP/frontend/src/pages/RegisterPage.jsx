import { Calendar, Lock, Mail, ShieldCheck, User, UserPlus } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function RegisterPage() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [dob, setDob] = useState("");
  const [sect, setSect] = useState("Sunni");
  const [email, setEmail] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Backend: Send OTP
  const sendOTP = async () => {
    if (!email) {
      setErrorMsg("Please enter email first.");
      return;
    }
    setErrorMsg("");
    setSuccessMsg("OTP sent to your email!");
    setOtpSent(true);
  };

  // Backend: Create Account
  const handleRegister = async () => {
    if (!name || !dob || !email || !otp || !password || !confirmPwd) {
      setErrorMsg("Please fill all fields.");
      return;
    }

    if (password !== confirmPwd) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    try {
      const response = await fetch("http://localhost:5000/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          dob,
          sect,
          email,
          otp,
          password,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setSuccessMsg("Account created successfully!");
        setTimeout(() => navigate("/login"), 1500);
      } else {
        setErrorMsg(data.message || "Registration failed.");
      }
    } catch (error) {
      setErrorMsg("Server error, try later.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0f3d3e] text-white px-5">
      <div className="bg-[#083032] p-10 rounded-xl shadow-lg w-full max-w-lg">

        {/* Logo + Title */}
        <div className="flex items-center gap-3 mb-8">
          <img src="/ppv-logo.png" alt="Logo" className="w-12 h-12" />
          <h1 className="text-2xl font-bold">Prayer Posture Validator</h1>
        </div>

        <h2 className="text-3xl font-bold text-center mb-6">Create Account</h2>

        {errorMsg && <p className="text-red-400 text-center mb-3">{errorMsg}</p>}
        {successMsg && <p className="text-green-300 text-center mb-3">{successMsg}</p>}

        {/* Name */}
        <div className="mb-4">
          <label className="block mb-1">Full Name</label>
          <div className="flex items-center bg-[#0f3d3e] px-3 rounded-md">
            <User size={20} className="text-green-300" />
            <input
              type="text"
              placeholder="Enter your full name"
              className="w-full bg-transparent p-2 outline-none"
              onChange={(e) => setName(e.target.value)}
            />
          </div>
        </div>

        {/* Date of Birth */}
        <div className="mb-4">
          <label className="block mb-1">Date of Birth</label>
          <div className="flex items-center bg-[#0f3d3e] px-3 rounded-md">
            <Calendar size={20} className="text-green-300" />
            <input
              type="date"
              className="w-full bg-transparent p-2 outline-none"
              onChange={(e) => setDob(e.target.value)}
            />
          </div>
        </div>

        {/* Sect */}
        <div className="mb-4">
  <label className="block mb-1">Select Your Sect</label>
  <div className="flex items-center bg-[#0f3d3e] px-3 rounded-md">
    <ShieldCheck size={20} className="text-green-300" />

    <select
      className="w-full bg-transparent p-2 outline-none appearance-none"
      onChange={(e) => setSect(e.target.value)}
    >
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
            <input
              type="email"
              placeholder="Enter your email"
              className="w-full bg-transparent p-2 outline-none"
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>

        {/* Send OTP Button */}
        {!otpSent && (
          <button
            onClick={sendOTP}
            className="w-full bg-green-300 text-black py-2 rounded-md hover:bg-green-200 transition mb-4"
          >
            Send OTP
          </button>
        )}

        {/* OTP Field */}
        {otpSent && (
          <div className="mb-4">
            <label className="block mb-1">Enter OTP</label>
            <input
              type="text"
              placeholder="Enter OTP sent to your email"
              className="w-full bg-[#0f3d3e] p-2 rounded-md outline-none"
              onChange={(e) => setOtp(e.target.value)}
            />
          </div>
        )}

        {/* Password */}
        <div className="mb-4">
          <label className="block mb-1">Password</label>
          <div className="flex items-center bg-[#0f3d3e] px-3 rounded-md">
            <Lock size={20} className="text-green-300" />
            <input
              type="password"
              placeholder="Set your password"
              className="w-full bg-transparent p-2 outline-none"
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
        </div>

        {/* Confirm Password */}
        <div className="mb-4">
          <label className="block mb-1">Confirm Password</label>
          <div className="flex items-center bg-[#0f3d3e] px-3 rounded-md">
            <Lock size={20} className="text-green-300" />
            <input
              type="password"
              placeholder="Confirm your password"
              className="w-full bg-transparent p-2 outline-none"
              onChange={(e) => setConfirmPwd(e.target.value)}
            />
          </div>
        </div>

        {/* Create Account Button */}
        <button
          onClick={handleRegister}
          className="w-full flex justify-center items-center gap-2 bg-green-300 text-black py-2 rounded-md hover:bg-green-200 transition mt-4"
        >
          <UserPlus size={20} /> Create Account
        </button>

        {/* Back to Login */}
        <p className="text-center text-sm mt-4">
          Already have an account?{" "}
          <span
            className="text-green-300 cursor-pointer hover:underline"
            onClick={() => navigate("/login")}
          >
            Login
          </span>
        </p>

      </div>
    </div>
  );
}
