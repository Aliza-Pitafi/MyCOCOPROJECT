import { Bell, Menu } from "lucide-react";

export default function DashboardNavbar({ toggleSidebar }) {
  return (
    <div className="flex justify-between items-center px-6 py-4 bg-[#083032] shadow-md">

     
      <button
        onClick={toggleSidebar}
        className="p-2 bg-[#0a4a4c] rounded hover:bg-[#0c5c5f]"
      >
        <Menu size={22} />
      </button>

    
      <div className="flex items-center gap-5">
        <Bell size={22} className="cursor-pointer hover:text-green-300" />
        <img
          src="/profile-avatar.png"
          className="w-10 h-10 rounded-full border border-green-300"
        />
      </div>
    </div>
  );
}
