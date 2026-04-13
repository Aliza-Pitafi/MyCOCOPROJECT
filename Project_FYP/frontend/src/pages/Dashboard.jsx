import { useState } from "react";
import { Outlet } from "react-router-dom";
import DashboardNavbar from "../components/DashboardNavbar";
import DashboardSidebar from "../components/DashboardSidebar";

export default function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="flex min-h-screen bg-[#0f3d3e] text-white">

      
      <DashboardSidebar isOpen={sidebarOpen} />

      
      <div className={`flex-1 transition-all ${sidebarOpen ? "ml-64" : "ml-20"}`}>

     
        <DashboardNavbar toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

        
        <div className="p-8">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
