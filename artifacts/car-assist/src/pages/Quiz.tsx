import { useState } from "react";
import { useLocation } from "wouter";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { BodyType, Priority, UserPrefs } from "../data/cars";

interface QuizProps {
  onComplete: (prefs: UserPrefs) => void;
}

export default function Quiz({ onComplete }: QuizProps) {
  const [, navigate] = useLocation();
  const [step, setStep] = useState(0);
  const [prefs, setPrefs] = useState<UserPrefs>({
    budget: 25000,
    commute: 30,
    bodyType: "Sedan",
    priority: "Reliability",
  });

  const steps = [
    {
      key: "budget",
      label: "What's your maximum budget?",
      sublabel: "We'll only show cars at or below this price.",
    },
    {
      key: "commute",
      label: "How far is your daily commute?",
      sublabel: "Round-trip miles per day helps us weight fuel efficiency.",
    },
    {
      key: "bodyType",
      label: "What body style do you prefer?",
      sublabel: "Choose the vehicle type that fits your lifestyle.",
    },
    {
      key: "priority",
      label: "What matters most to you?",
      sublabel: "This directly shapes how we score each car.",
    },
  ];

  const progress = ((step + 1) / steps.length) * 100;

  function handleNext() {
    if (step < steps.length - 1) setStep(s => s + 1);
    else {
      onComplete(prefs);
      navigate("/results");
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col">
      <nav className="flex items-center justify-between px-8 py-5 max-w-6xl mx-auto w-full">
        <button onClick={() => navigate("/")} className="flex items-center gap-1 text-slate-400 hover:text-white text-sm transition-colors">
          <ChevronLeft className="w-4 h-4" /> Back
        </button>
        <div className="flex items-center gap-2">
          <span className="text-xl">🚗</span>
          <span className="text-lg font-bold">Car<span className="text-blue-400">Assist</span></span>
        </div>
        <span className="text-slate-500 text-sm">{step + 1} / {steps.length}</span>
      </nav>

      <div className="w-full h-1 bg-slate-800">
        <div
          className="h-1 bg-blue-500 transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-lg">
          <p className="text-blue-400 text-sm font-medium mb-3">Step {step + 1} of {steps.length}</p>
          <h2 className="text-3xl font-bold mb-2">{steps[step].label}</h2>
          <p className="text-slate-400 mb-10">{steps[step].sublabel}</p>

          {step === 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="text-slate-400 text-sm w-6">$</span>
                <input
                  type="range"
                  min={10000}
                  max={60000}
                  step={500}
                  value={prefs.budget}
                  onChange={e => setPrefs(p => ({ ...p, budget: Number(e.target.value) }))}
                  className="flex-1 accent-blue-500"
                />
              </div>
              <div className="flex justify-between text-sm text-slate-500">
                <span>$10,000</span>
                <span className="text-2xl font-bold text-white">${prefs.budget.toLocaleString()}</span>
                <span>$60,000</span>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <input
                type="range"
                min={5}
                max={150}
                step={5}
                value={prefs.commute}
                onChange={e => setPrefs(p => ({ ...p, commute: Number(e.target.value) }))}
                className="w-full accent-blue-500"
              />
              <div className="flex justify-between text-sm text-slate-500">
                <span>5 mi</span>
                <span className="text-2xl font-bold text-white">{prefs.commute} miles/day</span>
                <span>150 mi</span>
              </div>
              {prefs.commute > 50 && (
                <p className="text-yellow-400 text-sm bg-yellow-400/10 border border-yellow-400/20 rounded-lg px-4 py-2">
                  Long commute — we'll weight fuel efficiency higher for you.
                </p>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="grid grid-cols-3 gap-4">
              {(["Sedan", "SUV", "Truck"] as BodyType[]).map(type => {
                const icons: Record<BodyType, string> = { Sedan: "🚗", SUV: "🚙", Truck: "🛻" };
                const descs: Record<BodyType, string> = {
                  Sedan: "City-friendly, fuel-efficient",
                  SUV: "Spacious, versatile family vehicle",
                  Truck: "Heavy-duty hauling & towing",
                };
                return (
                  <button
                    key={type}
                    onClick={() => setPrefs(p => ({ ...p, bodyType: type }))}
                    className={`flex flex-col items-center gap-3 p-5 rounded-2xl border-2 transition-all ${
                      prefs.bodyType === type
                        ? "border-blue-500 bg-blue-500/10 text-white"
                        : "border-slate-700 bg-slate-900 text-slate-400 hover:border-slate-500"
                    }`}
                  >
                    <span className="text-4xl">{icons[type]}</span>
                    <span className="font-semibold text-sm">{type}</span>
                    <span className="text-xs text-center leading-tight opacity-70">{descs[type]}</span>
                  </button>
                );
              })}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-3">
              {([
                { key: "Fuel Efficiency", icon: "⛽", desc: "Maximize MPG to cut running costs" },
                { key: "Performance",     icon: "🏎️", desc: "Horsepower and driving experience" },
                { key: "Reliability",     icon: "🛡️", desc: "Longevity and fewer repair bills" },
              ] as { key: Priority; icon: string; desc: string }[]).map(({ key, icon, desc }) => (
                <button
                  key={key}
                  onClick={() => setPrefs(p => ({ ...p, priority: key }))}
                  className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-all ${
                    prefs.priority === key
                      ? "border-blue-500 bg-blue-500/10"
                      : "border-slate-700 bg-slate-900 hover:border-slate-500"
                  }`}
                >
                  <span className="text-2xl">{icon}</span>
                  <div>
                    <div className="font-semibold text-white">{key}</div>
                    <div className="text-sm text-slate-400">{desc}</div>
                  </div>
                  {prefs.priority === key && (
                    <div className="ml-auto w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs">✓</span>
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}

          <div className="flex gap-3 mt-10">
            {step > 0 && (
              <button
                onClick={() => setStep(s => s - 1)}
                className="flex items-center gap-1 px-6 py-3 rounded-xl border border-slate-700 text-slate-300 hover:bg-slate-800 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
            )}
            <button
              onClick={handleNext}
              className="flex-1 flex items-center justify-center gap-2 bg-blue-500 hover:bg-blue-400 text-white font-semibold py-3 rounded-xl transition-colors"
            >
              {step < steps.length - 1 ? "Continue" : "Find My Match"}
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
