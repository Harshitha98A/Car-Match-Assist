import { useLocation } from "wouter";
import { ChevronLeft, RefreshCw } from "lucide-react";
import type { ScoredCar, UserPrefs } from "../data/cars";
import { scoreCars } from "../data/cars";

interface ResultsProps {
  prefs: UserPrefs | null;
}

const MEDALS = ["🥇", "🥈", "🥉"];
const MEDAL_COLORS = ["#FFD700", "#C0C0C0", "#CD7F32"];
const MEDAL_BG = ["bg-yellow-500/10 border-yellow-500/30", "bg-slate-400/10 border-slate-400/30", "bg-amber-700/10 border-amber-700/30"];

function ScoreRing({ percent, color }: { percent: number; color: string }) {
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <svg width={88} height={88} viewBox="0 0 88 88">
        <circle cx={44} cy={44} r={radius} fill="none" stroke="#1e293b" strokeWidth={8} />
        <circle
          cx={44} cy={44} r={radius} fill="none"
          stroke={color} strokeWidth={8}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform="rotate(-90 44 44)"
          className="transition-all duration-700"
        />
        <text x={44} y={44} textAnchor="middle" dominantBaseline="central" fill="white" fontSize={16} fontWeight="bold">
          {percent}%
        </text>
      </svg>
      <span className="text-xs text-slate-400 mt-1">Match Score</span>
    </div>
  );
}

export default function Results({ prefs }: ResultsProps) {
  const [, navigate] = useLocation();

  if (!prefs) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-400 mb-4">No preferences found. Please complete the quiz first.</p>
          <button onClick={() => navigate("/quiz")} className="bg-blue-500 hover:bg-blue-400 px-6 py-3 rounded-xl font-semibold transition-colors">
            Take the Quiz
          </button>
        </div>
      </div>
    );
  }

  const ranked: ScoredCar[] = scoreCars(prefs);
  const top3 = ranked.slice(0, 3);

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <nav className="flex items-center justify-between px-8 py-5 max-w-6xl mx-auto border-b border-slate-800">
        <button onClick={() => navigate("/quiz")} className="flex items-center gap-1 text-slate-400 hover:text-white text-sm transition-colors">
          <ChevronLeft className="w-4 h-4" /> Edit Preferences
        </button>
        <div className="flex items-center gap-2">
          <span className="text-xl">🚗</span>
          <span className="text-lg font-bold">Car<span className="text-blue-400">Assist</span></span>
        </div>
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-1.5 text-slate-400 hover:text-white text-sm transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Start Over
        </button>
      </nav>

      <div className="max-w-5xl mx-auto px-6 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Your Top Matches</h1>
          <p className="text-slate-400 text-sm">
            Based on a <span className="text-white font-medium">${prefs.budget.toLocaleString()}</span> budget &middot;{" "}
            <span className="text-white font-medium">{prefs.commute} mi/day</span> commute &middot;{" "}
            <span className="text-white font-medium">{prefs.bodyType}</span> &middot;{" "}
            <span className="text-white font-medium">{prefs.priority}</span> priority
          </p>
        </div>

        <div className="space-y-4 mb-12">
          {top3.map((car, i) => (
            <div
              key={car.id}
              className={`rounded-2xl border p-6 ${MEDAL_BG[i]} flex flex-col sm:flex-row gap-6 items-start sm:items-center`}
            >
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-3xl">{MEDALS[i]}</span>
                  <div>
                    <h2 className="text-xl font-bold">{car.year} {car.make} {car.model}</h2>
                    <span className="text-xs text-slate-400 bg-slate-800 px-2 py-0.5 rounded-full">{car.bodyType}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-4">
                  {[
                    { label: "Price", value: `$${car.price.toLocaleString()}` },
                    { label: "Mileage", value: `${car.mileage.toLocaleString()} mi` },
                    { label: "MPG", value: `${car.mpg}` },
                    { label: "HP", value: `${car.hp}` },
                    { label: "Reliability", value: `${car.reliabilityScore}/10` },
                  ].map(({ label, value }) => (
                    <div key={label} className="bg-slate-900/60 rounded-lg p-2.5 text-center">
                      <div className="text-xs text-slate-500 mb-0.5">{label}</div>
                      <div className="text-white font-semibold text-sm">{value}</div>
                    </div>
                  ))}
                </div>

                <p className="text-slate-300 text-sm bg-blue-500/10 border border-blue-500/20 rounded-lg px-3 py-2">
                  💡 {car.why}
                </p>
              </div>

              <div className="shrink-0">
                <ScoreRing percent={car.matchPercent} color={MEDAL_COLORS[i]} />
              </div>
            </div>
          ))}
        </div>

        <div>
          <h2 className="text-xl font-bold mb-4">All 20 Cars Ranked</h2>
          <div className="rounded-2xl border border-slate-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-900 text-slate-400 text-xs uppercase tracking-wide">
                    <th className="text-left px-4 py-3">#</th>
                    <th className="text-left px-4 py-3">Car</th>
                    <th className="text-left px-4 py-3">Type</th>
                    <th className="text-right px-4 py-3">Price</th>
                    <th className="text-right px-4 py-3">Miles</th>
                    <th className="text-right px-4 py-3">MPG</th>
                    <th className="text-right px-4 py-3">HP</th>
                    <th className="text-right px-4 py-3">Reliability</th>
                    <th className="text-right px-4 py-3">Match</th>
                  </tr>
                </thead>
                <tbody>
                  {ranked.map((car, i) => (
                    <tr
                      key={car.id}
                      className={`border-t border-slate-800 hover:bg-slate-800/50 transition-colors ${i < 3 ? "bg-slate-800/20" : ""}`}
                    >
                      <td className="px-4 py-3 text-slate-500">
                        {i < 3 ? MEDALS[i] : i + 1}
                      </td>
                      <td className="px-4 py-3 font-medium text-white whitespace-nowrap">
                        {car.year} {car.make} {car.model}
                      </td>
                      <td className="px-4 py-3 text-slate-400">{car.bodyType}</td>
                      <td className="px-4 py-3 text-right text-slate-300">${car.price.toLocaleString()}</td>
                      <td className="px-4 py-3 text-right text-slate-300">{car.mileage.toLocaleString()}</td>
                      <td className="px-4 py-3 text-right text-slate-300">{car.mpg}</td>
                      <td className="px-4 py-3 text-right text-slate-300">{car.hp}</td>
                      <td className="px-4 py-3 text-right text-slate-300">{car.reliabilityScore}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <div className="w-16 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-blue-500 rounded-full"
                              style={{ width: `${car.matchPercent}%` }}
                            />
                          </div>
                          <span className="text-white font-semibold">{car.matchPercent}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
