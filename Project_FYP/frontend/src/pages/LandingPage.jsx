import {
  BookOpen,
  CheckCircle2,
  FileUp,
  Home,
  Info,
  LayoutDashboard,
  LogIn,
  Mail,
  Phone,
  PhoneCall,
  Sparkles,
  UserCheck,
  Wrench
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="bg-[#0f3d3e] text-white scroll-smooth">

     
      <nav className="flex items-center justify-between px-10 py-5 bg-[#083032] shadow-lg sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <img 
            src="/ppv-logo.png" 
            alt="Logo" 
            className="w-10 h-10"
          />
          <span className="text-xl font-bold">Prayer Posture Validator</span>
        </div>

        <ul className="flex items-center gap-8 text-lg">
          <a href="#home" className="flex items-center gap-1 cursor-pointer hover:text-green-300">
            <Home size={18} /> Home
          </a>

          <a href="#about" className="flex items-center gap-1 cursor-pointer hover:text-green-300">
            <Info size={18} /> About
          </a>

          <a href="#how" className="flex items-center gap-1 cursor-pointer hover:text-green-300">
            <Wrench size={18} /> How to Work
          </a>

          <a href="#features" className="flex items-center gap-1 cursor-pointer hover:text-green-300">
            <Sparkles size={18} /> Features
          </a>

          <a href="#contact" className="flex items-center gap-1 cursor-pointer hover:text-green-300">
            <Phone size={18} /> Contact
          </a>

          <a href="/login">
  <button className="px-8 py-3 bg-[#0b4870] rounded-md hover:bg-[#083b5b] transition">
    Login
  </button>
</a>



          <a href="/register">
  <button className="px-8 py-3 bg-green-300 text-black rounded-md hover:bg-green-200 transition">
    Learn
  </button>
</a>

        </ul>
      </nav>


      
      <section id="home" className="grid grid-cols-1 md:grid-cols-2 items-center px-10 py-20">
        
       
        <div>
          <h1 className="text-5xl font-bold leading-tight mb-5">
            Prayer Posture <br /> Validator
          </h1>
          <p className="text-lg text-gray-200 mb-8">
            A web application to learn and check your Salah (prayer) postures.
          </p>

          <div className="flex gap-5">
           <a href="/login">
  <button className="px-8 py-3 bg-[#0b4870] rounded-md hover:bg-[#083b5b] transition">
    Login
  </button>
</a>



            <a href="/register">
  <button className="px-8 py-3 bg-green-300 text-black rounded-md hover:bg-green-200 transition">
    Learn
  </button>
</a>

          </div>
        </div>

      
        <div className="flex justify-center mt-10 md:mt-0">
          <img 
            src="/ppv-illustration.png" 
            alt="Salah Posture" 
            className="w-[380px] rounded-lg"
          />
        </div>
      </section>



    
      <section id="about" className="px-10 py-24 bg-[#0d4748] text-center">
        
        <div className="flex justify-center mb-4">
          <Info size={45} className="text-green-300" />
        </div>

        <h2 className="text-4xl font-bold mb-6">About</h2>
        
        <p className="text-lg text-gray-200 leading-relaxed max-w-3xl mx-auto">
          Prayer Posture Validator is an Islamic learning tool designed to help Muslims 
          learn, improve, and validate their Salah postures using modern technology. 
          It guides beginners, children, new Muslims, and anyone wanting to perfect 
          their prayer by offering posture learning, feedback, and analysis.
        </p>
      </section>



     
      <section id="how" className="px-10 py-24 text-center">
        
        <div className="flex justify-center mb-4">
          <Wrench size={45} className="text-green-300" />
        </div>

        <h2 className="text-4xl font-bold mb-10">How It Works</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 max-w-5xl mx-auto">

          <div className="bg-[#083032] p-6 rounded-xl shadow-lg">
            <UserCheck size={40} className="text-green-300 mx-auto mb-3" />
            <h3 className="text-2xl font-semibold mb-3">1. Registration</h3>
            <p className="text-gray-300">Create your account using name, email & OTP verification.</p>
          </div>

          <div className="bg-[#083032] p-6 rounded-xl shadow-lg">
            <LogIn size={40} className="text-green-300 mx-auto mb-3" />
            <h3 className="text-2xl font-semibold mb-3">2. Login</h3>
            <p className="text-gray-300">Access your dashboard securely with login credentials.</p>
          </div>

          <div className="bg-[#083032] p-6 rounded-xl shadow-lg">
            <LayoutDashboard size={40} className="text-green-300 mx-auto mb-3" />
            <h3 className="text-2xl font-semibold mb-3">3. Dashboard</h3>
            <p className="text-gray-300">Navigate resources, tools & posture evaluation modules.</p>
          </div>

          <div className="bg-[#083032] p-6 rounded-xl shadow-lg">
            <FileUp size={40} className="text-green-300 mx-auto mb-3" />
            <h3 className="text-2xl font-semibold mb-3">4. Upload Image</h3>
            <p className="text-gray-300">Upload your prayer posture image for validation (coming soon).</p>
          </div>

          <div className="bg-[#083032] p-6 rounded-xl shadow-lg">
            <CheckCircle2 size={40} className="text-green-300 mx-auto mb-3" />
            <h3 className="text-2xl font-semibold mb-3">5. View Results</h3>
            <p className="text-gray-300">Get posture accuracy, feedback & improvement suggestions.</p>
          </div>

        </div>
      </section>



      
      <section id="features" className="px-10 py-24 bg-[#0d4748] text-center">

        <div className="flex justify-center mb-4">
          <Sparkles size={45} className="text-green-300" />
        </div>

        <h2 className="text-4xl font-bold mb-10">Features</h2>

        <ul className="text-lg text-gray-200 leading-relaxed max-w-xl mx-auto space-y-3">
          <li className="flex items-center justify-center gap-2">
            <BookOpen size={20} className="text-green-300" /> Islamic guided posture learning
          </li>

          <li className="flex items-center justify-center gap-2">
            <LayoutDashboard size={20} className="text-green-300" /> Clean and user-friendly dashboard
          </li>

          <li className="flex items-center justify-center gap-2">
            <UserCheck size={20} className="text-green-300" /> Secure authentication & OTP system
          </li>

          <li className="flex items-center justify-center gap-2">
            <Sparkles size={20} className="text-green-300" /> AI-based Salah posture validation (final release)
          </li>

          <li className="flex items-center justify-center gap-2">
            <CheckCircle2 size={20} className="text-green-300" /> Progress tracking & reports
          </li>
        </ul>
      </section>



     
      <section id="contact" className="px-10 py-24 text-center">

        <div className="flex justify-center mb-4">
          <PhoneCall size={45} className="text-green-300" />
        </div>

        <h2 className="text-4xl font-bold mb-5">Contact Us</h2>

        <p classname="text-lg text-gray-200 mb-5">Reach out anytime:</p>

        <p className="text-lg flex justify-center items-center gap-2">
          <Mail size={22} /> 
          <span>Email: <span className="text-green-300">support@prayerposture.com</span></span>
        </p>

        <p className="text-lg mt-2 flex justify-center items-center gap-2">
          <PhoneCall size={22} />
          <span>Phone: <span className="text-green-300">+92 3053940500</span></span>
        </p>
      </section>

    </div>
  );
}
