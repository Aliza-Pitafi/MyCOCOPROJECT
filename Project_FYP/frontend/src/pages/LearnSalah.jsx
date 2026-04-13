import { BookOpen } from "lucide-react";

const salahSteps = [
  {
    title: "Takbir (Standing Position)",
    desc: "Raise your hands near your ears and say 'Allahu Akbar'.",
    img: "/posture1.png"
  },
  {
    title: "Qiyam (Standing, Recitation)",
    desc: "Place right hand over left hand and recite Surah Fatiha.",
    img: "/posture2.png"
  },
  {
    title: "Ruku (Bowing)",
    desc: "Bow with back straight and hands on knees.",
    img: "/posture3.png"
  },
  {
    title: "Sajdah (Prostration)",
    desc: "Place forehead, nose, palms, knees, and toes on the ground.",
    img: "/posture4.png"
  },
  {
    title: "Tashahhud (Sitting)",
    desc: "Sit on your legs and recite the Tashahhud.",
    img: "/posture5.png"
  }
];

export default function LearnSalah() {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-6 flex items-center gap-3">
        <BookOpen size={32} className="text-green-300" /> Learn Salah
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {salahSteps.map((step, index) => (
          <div
            key={index}
            className="bg-[#083032] rounded-xl p-4 shadow hover:shadow-lg transition"
          >
            <img
              src={step.img}
              alt={step.title}
              className="w-full h-48 object-cover rounded-lg mb-4"
            />
            <h2 className="text-xl font-semibold mb-2">{step.title}</h2>
            <p className="text-gray-300 text-sm">{step.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
