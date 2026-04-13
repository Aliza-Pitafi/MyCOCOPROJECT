import {
  BookOpen,
  History,
  LayoutDashboard,
  LogOut,
  Upload,
  User
} from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function DashboardSidebar({ isOpen }) {
  const navigate = useNavigate();

  const menuItems = [
    { name: "Dashboard", icon: <LayoutDashboard size={20} />, path: "/dashboard" },
    { name: "Learn Salah", icon: <BookOpen size={20} />, path: "/dashboard/learn-salah" },
    { name: "Upload Posture", icon: <Upload size={20} />, path: "/dashboard/upload-posture" },
    { name: "History", icon: <History size={20} />, path: "/dashboard/history" },
    { name: "Profile", icon: <User size={20} />, path: "/dashboard/profile" }
  ];

  return (
    <div className={`${isOpen ? "w-64" : "w-20"} bg-[#083032] h-screen p-5 pt-8 fixed transition-all duration-300`}>
    
      <div className="flex items-center gap-3 mb-10">
        <img src="/ppv-logo.png" className="w-10 h-10" />
        {isOpen && <h2 className="font-bold text-lg">Prayer Posture</h2>}
      </div>

    
      <ul className="space-y-5">
        {menuItems.map((item) => (
          <li
            key={item.name}
            onClick={() => navigate(item.path)}
            className="flex items-center gap-3 hover:text-green-300 cursor-pointer"
          >
            {item.icon}
            {isOpen && <span>{item.name}</span>}
          </li>
        ))}

        
        <li
          onClick={() => navigate("/login")}
          className="flex items-center gap-3 text-red-300 hover:text-red-500 mt-10 cursor-pointer"
        >
          <LogOut size={20} />
          {isOpen && <span>Logout</span>}
        </li>
      </ul>
    </div>
  );
}
