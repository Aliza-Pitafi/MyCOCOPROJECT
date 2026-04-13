import { CheckCircle2, KeyRound, Lock, Mail } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function ForgotPassword() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1); 
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");
  const [msg, setMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

 
  const sendOTP = async () => {
    if (!email) {
      setErrorMsg("Please enter your email.");
      return;
    }
    setErrorMsg("");
    setMsg("OTP has been sent to your email!");
    setStep(2);

    
  };

  
  const verifyOTP = () => {
    if (!otp) {
      setErrorMsg("Please enter OTP.");
      return;
    }
    setErrorMsg("");
    setMsg("OTP verified! You can now reset your password.");
    setStep(3);
  };

 
  const resetPassword = async () => {
    if (!newPwd || !confirmPwd) {
      setErrorMsg("Please fill all fields.");
      return;
    }
    if (newPwd !== confirmPwd) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    setErrorMsg("");
    setMsg("Password has been reset successfully!");

    

    setTimeout(() => navigate("/login"), 1500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0f3d3e] text-white px-5">
      <div className="bg-[#083032] p-10 rounded-xl shadow-lg w-full max-w-md">

      
        <div className="flex items-center gap-3 mb-8">
          <img src="/ppv-logo.png" alt="Logo" className="w-10 h-10" />
          <h1 className="text-xl font-bold">Prayer Posture Validator</h1>
        </div>

        <h2 className="text-3xl font-bold text-center mb-6">Forgot Password</h2>

        {msg && <p className="text-green-300 text-center mb-3">{msg}</p>}
        {errorMsg && <p className="text-red-400 text-center mb-3">{errorMsg}</p>}

       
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
              className="w-full bg-green-300 text-black py-2 rounded-md hover:bg-green-200 transition"
            >
              Send OTP
            </button>
          </>
        )}

        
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
              className="w-full bg-green-300 text-black py-2 rounded-md hover:bg-green-200 transition"
            >
              Verify OTP
            </button>
          </>
        )}

       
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
              className="w-full bg-green-300 text-black py-2 rounded-md hover:bg-green-200 transition"
            >
              Reset Password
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
