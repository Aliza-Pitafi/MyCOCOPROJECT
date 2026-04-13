import { History as HistoryIcon } from "lucide-react";

export default function History() {
  const dummyHistory = [
    { date: "Nov 22, 2025", posture: "Ruku", result: "Correct" },
    { date: "Nov 21, 2025", posture: "Sajdah", result: "Incorrect" },
    { date: "Nov 20, 2025", posture: "Qiyam", result: "Correct" },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6 flex items-center gap-3">
        <HistoryIcon size={32} className="text-green-300" /> History
      </h1>

      <div className="bg-[#083032] p-6 rounded-xl shadow-lg">
        <table className="w-full text-left">
          <thead>
            <tr className="text-green-300 border-b border-gray-600">
              <th className="py-2">Date</th>
              <th>Posture</th>
              <th>Result</th>
            </tr>
          </thead>

          <tbody>
            {dummyHistory.map((item, index) => (
              <tr key={index} className="border-b border-gray-700">
                <td className="py-2">{item.date}</td>
                <td>{item.posture}</td>
                <td className="text-green-300">{item.result}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
