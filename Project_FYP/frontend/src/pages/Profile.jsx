import { User } from "lucide-react";

export default function Profile() {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-6 flex items-center gap-3">
        <User size={32} className="text-green-300" /> Profile
      </h1>

      <div className="bg-[#083032] p-6 rounded-xl shadow-lg max-w-lg">
        
        <div className="flex items-center gap-5 mb-5">
          <img
            src="/profile-avatar.png"
            className="w-20 h-20 rounded-full border border-green-300"
          />
          <div>
            <h2 className="text-xl font-semibold">User Name</h2>
            <p className="text-gray-300">user@example.com</p>
          </div>
        </div>

        <div className="space-y-3 mt-5">
          <p><strong>Account Type:</strong> Sunni</p>
          <p><strong>Date of Birth:</strong> Jan 5, 2003</p>
        </div>

        <button className="mt-6 w-full bg-green-300 text-black py-2 rounded-md hover:bg-green-200 transition">
          Edit Profile
        </button>
      </div>
    </div>
  );
}
