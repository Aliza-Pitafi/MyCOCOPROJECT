import { CheckCircle2, KeyRound, Lock, Mail } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function ForgotPassword() {
  const navigate = useNavigate();

  const [step,       setStep]       = useState(1);
  const [email,      setEmail]      = useState("");
  const [otp,        setOtp]        = useState("");
  const [newPwd,     setNewPwd]     = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");
  const [msg,        setMsg]        = useState("");
  const [errorMsg,   setErrorMsg]   = useState("");
  const [loading,    setLoading]    = useState(false);

  // ── Step 1: Send OTP to email ──────────────────────────────────────────────
  const sendOTP = async () => {
    setErrorMsg("");
    if (!email) return setErrorMsg("Please enter your email.");

    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/forgot-password/send-otp", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ email }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.message || "Failed to send OTP.");
        return;
      }

      setMsg("OTP sent to your email!");
      setStep(2);

    } catch {
      setErrorMsg("Cannot reach server. Make sure backend is running.");
    } finally {
      setLoading(false);
    }
  };

  // ── Step 2: Verify OTP ─────────────────────────────────────────────────────
  const verifyOTP = async () => {
    setErrorMsg("");
    if (!otp) return setErrorMsg("Please enter the OTP.");

    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/forgot-password/verify-otp", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ email, otp }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.message || "OTP verification failed.");
        return;
      }

      setMsg("OTP verified! Set your new password.");
      setStep(3);

    } catch {
      setErrorMsg("Cannot reach server. Make sure backend is running.");
    } finally {
      setLoading(false);
    }
  };

  // ── Step 3: Reset Password ─────────────────────────────────────────────────
  const resetPassword = async () => {
    setErrorMsg("");
    if (!newPwd || !confirmPwd) return setErrorMsg("Please fill all fields.");
    if (newPwd !== confirmPwd)  return setErrorMsg("Passwords do not match.");

    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/forgot-password/reset", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ email, otp, newPassword: newPwd }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.message || "Password reset failed.");
        return;
      }

      setMsg("Password reset successfully! Redirecting to login...");
      setTimeout(() => navigate("/login"), 1500);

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
        <div className="flex items-center gap-3 mb-8">
          <img src="/ppv-logo.png" alt="Logo" className="w-10 h-10" />
          <h1 className="text-xl font-bold">Prayer Posture Validator</h1>
        </div>

        <h2 className="text-3xl font-bold text-center mb-6">Forgot Password</h2>

        {msg      && <p className="text-green-300 text-center mb-3">{msg}</p>}
        {errorMsg && <p className="text-red-400 text-center mb-3">{errorMsg}</p>}

        {/* Step 1 — Enter Email */}
        {step === 1 && (
          <>
            <label className="block mb-1">Enter Your Email</label>
            <div className="flex items-center bg-[#0f3d3e] rounded-md px-3 mb-5">
              <Mail size={20} className="text-green-300" />
              <input
                type="email"
                placeholder="Enter your email"
                className="w-full bg-transparent p-2 outline-none"
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <button
              onClick={sendOTP}
              disabled={loading}
              className="w-full bg-green-300 text-black py-2 rounded-md hover:bg-green-200 transition disabled:opacity-60"
            >
              {loading ? "Sending..." : "Send OTP"}
            </button>
          </>
        )}

        {/* Step 2 — Enter OTP */}
        {step === 2 && (
          <>
            <label className="block mb-1">Enter OTP</label>
            <div className="flex items-center bg-[#0f3d3e] rounded-md px-3 mb-5">
              <KeyRound size={20} className="text-green-300" />
              <input
                type="text"
                placeholder="Enter OTP"
                className="w-full bg-transparent p-2 outline-none"
                onChange={(e) => setOtp(e.target.value)}
              />
            </div>
            <button
              onClick={verifyOTP}
              disabled={loading}
              className="w-full bg-green-300 text-black py-2 rounded-md hover:bg-green-200 transition disabled:opacity-60"
            >
              {loading ? "Verifying..." : "Verify OTP"}
            </button>
            <p
              className="text-center text-sm text-green-300 hover:underline cursor-pointer mt-3"
              onClick={() => { setStep(1); setMsg(""); }}
            >
              Resend OTP
            </p>
          </>
        )}

        {/* Step 3 — New Password */}
        {step === 3 && (
          <>
            <label className="block mb-1">New Password</label>
            <div className="flex items-center bg-[#0f3d3e] rounded-md px-3 mb-4">
              <Lock size={20} className="text-green-300" />
              <input
                type="password"
                placeholder="Enter new password"
                className="w-full bg-transparent p-2 outline-none"
                onChange={(e) => setNewPwd(e.target.value)}
              />
            </div>

            <label className="block mb-1">Confirm Password</label>
            <div className="flex items-center bg-[#0f3d3e] rounded-md px-3 mb-4">
              <CheckCircle2 size={20} className="text-green-300" />
              <input
                type="password"
                placeholder="Confirm your password"
                className="w-full bg-transparent p-2 outline-none"
                onChange={(e) => setConfirmPwd(e.target.value)}
              />
            </div>

            <button
              onClick={resetPassword}
              disabled={loading}
              className="w-full bg-green-300 text-black py-2 rounded-md hover:bg-green-200 transition disabled:opacity-60"
            >
              {loading ? "Resetting..." : "Reset Password"}
            </button>
          </>
        )}

        <p className="text-center text-sm mt-4">
          Remember your password?{" "}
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
