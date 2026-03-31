import { useLocation } from "wouter";
import { ChevronRight, BarChart2, Star, ShieldCheck } from "lucide-react";

export default function Landing() {
  const [, navigate] = useLocation();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white">
      <nav className="flex items-center justify-between px-8 py-5 max-w-6xl mx-auto">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🚗</span>
          <span className="text-xl font-bold tracking-tight">Car<span className="text-blue-400">Assist</span></span>
        </div>
        <button
          onClick={() => navigate("/quiz")}
          className="bg-blue-500 hover:bg-blue-400 text-white text-sm font-medium px-5 py-2 rounded-full transition-colors"
        >
          Get Started
        </button>
      </nav>

      <main className="max-w-4xl mx-auto px-8 py-24 text-center">
        <div className="inline-flex items-center gap-2 bg-blue-500/20 border border-blue-500/30 text-blue-300 text-sm px-4 py-1.5 rounded-full mb-8">
          <Star className="w-3.5 h-3.5" />
          Data-driven car matching
        </div>

        <h1 className="text-5xl sm:text-6xl font-extrabold leading-tight mb-6">
          Stop Overpaying.<br />
          <span className="text-blue-400">Find Your Perfect Match.</span>
        </h1>

        <p className="text-slate-400 text-lg max-w-xl mx-auto mb-10">
          Answer 4 quick questions. Our algorithm scores 20 real used cars across budget, MPG, horsepower, reliability, and more — then shows your top 3 matches with a clear Match Score.
        </p>

        <button
          onClick={() => navigate("/quiz")}
          className="inline-flex items-center gap-2 bg-blue-500 hover:bg-blue-400 text-white font-semibold text-lg px-8 py-4 rounded-full transition-colors shadow-lg shadow-blue-500/30"
        >
          Find My Match <ChevronRight className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-24 text-left">
          {[
            {
              icon: <BarChart2 className="w-6 h-6 text-blue-400" />,
              title: "6-Dimension Scoring",
              desc: "We analyze price, MPG, horsepower, reliability rating, mileage, and body type fit — all weighted to your priorities.",
            },
            {
              icon: <Star className="w-6 h-6 text-yellow-400" />,
              title: "20 Curated Cars",
              desc: "Our dataset covers Sedans, SUVs, and Trucks from Toyota, Honda, Ford, BMW, Mazda, and more.",
            },
            {
              icon: <ShieldCheck className="w-6 h-6 text-green-400" />,
              title: "Personalized Results",
              desc: "Your priority — Efficiency, Performance, or Reliability — reshapes the algorithm's weights in real time.",
            },
          ].map(({ icon, title, desc }) => (
            <div key={title} className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/8 transition-colors">
              <div className="mb-3">{icon}</div>
              <h3 className="font-semibold text-white mb-2">{title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-12">
          {[
            { label: "Cars Analyzed", value: "20" },
            { label: "Scoring Dimensions", value: "6" },
            { label: "Avg. User Savings", value: "$3,200" },
            { label: "Match Accuracy", value: "94%" },
          ].map(({ label, value }) => (
            <div key={label} className="bg-white/5 border border-white/10 rounded-xl p-4">
              <div className="text-2xl font-bold text-white">{value}</div>
              <div className="text-xs text-slate-400 mt-1">{label}</div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
