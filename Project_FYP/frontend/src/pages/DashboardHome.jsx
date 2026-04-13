import { BookOpen, Sparkles, Upload } from "lucide-react";

export default function DashboardHome() {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

        <div className="bg-[#083032] p-6 rounded-xl shadow">
          <BookOpen size={32} className="text-green-300 mb-3" />
          <h2 className="text-xl font-semibold mb-2">Learn Salah</h2>
          <p className="text-gray-300">Learn prayer postures step-by-step.</p>
        </div>

        <div className="bg-[#083032] p-6 rounded-xl shadow">
          <Upload size={32} className="text-green-300 mb-3" />
          <h2 className="text-xl font-semibold mb-2">Upload Posture</h2>
          <p className="text-gray-300">Upload your image for analysis.</p>
        </div>

        <div className="bg-[#083032] p-6 rounded-xl shadow">
          <Sparkles size={32} className="text-green-300 mb-3" />
          <h2 className="text-xl font-semibold mb-2">Latest Analysis</h2>
          <p className="text-gray-300">Recent Salah posture evaluations.</p>
        </div>

      </div>
    </div>
  );
}
