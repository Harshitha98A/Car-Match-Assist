export interface Car {
  id: number;
  year: number;
  make: string;
  model: string;
  bodyType: "Sedan" | "SUV" | "Truck";
  price: number;
  mileage: number;
  mpg: number;
  hp: number;
  reliabilityScore: number;
}

export const CAR_DATA: Car[] = [
  { id: 1,  year: 2020, make: "Toyota",     model: "Camry",     bodyType: "Sedan", price: 22000, mileage: 28000, mpg: 32, hp: 203, reliabilityScore: 9.2 },
  { id: 2,  year: 2019, make: "Honda",      model: "Accord",    bodyType: "Sedan", price: 19500, mileage: 35000, mpg: 30, hp: 192, reliabilityScore: 9.0 },
  { id: 3,  year: 2021, make: "Toyota",     model: "RAV4",      bodyType: "SUV",   price: 28500, mileage: 18000, mpg: 28, hp: 203, reliabilityScore: 9.1 },
  { id: 4,  year: 2018, make: "Ford",       model: "F-150",     bodyType: "Truck", price: 31000, mileage: 45000, mpg: 20, hp: 290, reliabilityScore: 7.8 },
  { id: 5,  year: 2020, make: "Chevrolet",  model: "Silverado", bodyType: "Truck", price: 33500, mileage: 32000, mpg: 18, hp: 355, reliabilityScore: 7.5 },
  { id: 6,  year: 2021, make: "Honda",      model: "CR-V",      bodyType: "SUV",   price: 26000, mileage: 22000, mpg: 30, hp: 190, reliabilityScore: 8.8 },
  { id: 7,  year: 2019, make: "Hyundai",    model: "Sonata",    bodyType: "Sedan", price: 16500, mileage: 42000, mpg: 28, hp: 180, reliabilityScore: 8.2 },
  { id: 8,  year: 2022, make: "Toyota",     model: "Highlander",bodyType: "SUV",   price: 37000, mileage: 11000, mpg: 24, hp: 265, reliabilityScore: 9.0 },
  { id: 9,  year: 2020, make: "Mazda",      model: "CX-5",      bodyType: "SUV",   price: 24500, mileage: 28000, mpg: 29, hp: 187, reliabilityScore: 9.3 },
  { id: 10, year: 2018, make: "Ford",       model: "Mustang",   bodyType: "Sedan", price: 27000, mileage: 38000, mpg: 22, hp: 450, reliabilityScore: 7.2 },
  { id: 11, year: 2021, make: "Ram",        model: "1500",      bodyType: "Truck", price: 35000, mileage: 25000, mpg: 19, hp: 305, reliabilityScore: 8.0 },
  { id: 12, year: 2019, make: "Subaru",     model: "Forester",  bodyType: "SUV",   price: 22000, mileage: 40000, mpg: 26, hp: 182, reliabilityScore: 8.5 },
  { id: 13, year: 2022, make: "Honda",      model: "Civic",     bodyType: "Sedan", price: 18500, mileage: 12000, mpg: 36, hp: 158, reliabilityScore: 9.1 },
  { id: 14, year: 2020, make: "GMC",        model: "Canyon",    bodyType: "Truck", price: 27500, mileage: 33000, mpg: 22, hp: 308, reliabilityScore: 7.9 },
  { id: 15, year: 2021, make: "Kia",        model: "Sorento",   bodyType: "SUV",   price: 25000, mileage: 21000, mpg: 27, hp: 191, reliabilityScore: 8.4 },
  { id: 16, year: 2019, make: "BMW",        model: "3 Series",  bodyType: "Sedan", price: 29500, mileage: 36000, mpg: 26, hp: 255, reliabilityScore: 7.0 },
  { id: 17, year: 2020, make: "Nissan",     model: "Rogue",     bodyType: "SUV",   price: 21500, mileage: 30000, mpg: 27, hp: 170, reliabilityScore: 8.0 },
  { id: 18, year: 2018, make: "Toyota",     model: "Tundra",    bodyType: "Truck", price: 34000, mileage: 48000, mpg: 17, hp: 381, reliabilityScore: 8.6 },
  { id: 19, year: 2022, make: "Volkswagen", model: "Jetta",     bodyType: "Sedan", price: 20000, mileage: 9000,  mpg: 34, hp: 147, reliabilityScore: 8.0 },
  { id: 20, year: 2021, make: "Ford",       model: "Explorer",  bodyType: "SUV",   price: 33000, mileage: 19000, mpg: 22, hp: 300, reliabilityScore: 7.6 },
];

export type Priority = "Fuel Efficiency" | "Performance" | "Reliability";
export type BodyType = "Sedan" | "SUV" | "Truck";

export interface UserPrefs {
  budget: number;
  commute: number;
  bodyType: BodyType;
  priority: Priority;
}

export interface ScoredCar extends Car {
  matchPercent: number;
  why: string;
}

export function scoreCars(prefs: UserPrefs): ScoredCar[] {
  const { budget, commute, bodyType, priority } = prefs;

  const maxMpg = Math.max(...CAR_DATA.map(c => c.mpg));
  const minMpg = Math.min(...CAR_DATA.map(c => c.mpg));
  const maxHp  = Math.max(...CAR_DATA.map(c => c.hp));
  const minHp  = Math.min(...CAR_DATA.map(c => c.hp));
  const maxMi  = Math.max(...CAR_DATA.map(c => c.mileage));
  const minMi  = Math.min(...CAR_DATA.map(c => c.mileage));

  const normalize = (val: number, min: number, max: number) =>
    max === min ? 1 : (val - min) / (max - min);

  let weights: Record<string, number>;
  if (priority === "Fuel Efficiency") {
    weights = { budget: 0.30, body: 0.15, mpg: commute > 50 ? 0.30 : 0.20, hp: 0.05, reliability: 0.15, mileage: 0.10 };
  } else if (priority === "Performance") {
    weights = { budget: 0.25, body: 0.15, mpg: 0.08, hp: 0.30, reliability: 0.12, mileage: 0.10 };
  } else {
    weights = { budget: 0.25, body: 0.15, mpg: commute > 50 ? 0.15 : 0.10, hp: 0.05, reliability: 0.35, mileage: 0.10 };
  }

  const scored = CAR_DATA.map(car => {
    const budgetScore   = car.price <= budget ? Math.max(0, 1 - (car.price - budget * 0.7) / (budget * 0.3)) : 0;
    const bodyScore     = car.bodyType === bodyType ? 1.0 : 0.2;
    const mpgScore      = normalize(car.mpg, minMpg, maxMpg);
    const hpScore       = normalize(car.hp, minHp, maxHp);
    const relScore      = (car.reliabilityScore - 1) / 9;
    const mileageScore  = 1 - normalize(car.mileage, minMi, maxMi);

    const total =
      Math.min(budgetScore, 1) * weights.budget +
      bodyScore   * weights.body +
      mpgScore    * weights.mpg +
      hpScore     * weights.hp +
      relScore    * weights.reliability +
      mileageScore * weights.mileage;

    const matchPercent = Math.round(Math.min(total, 1) * 100);

    const savings = budget - car.price;
    const reasons: string[] = [];
    if (savings > 0) reasons.push(`$${savings.toLocaleString()} under budget`);
    if (priority === "Fuel Efficiency" && car.mpg >= 28) {
      const annualFuel = Math.round((commute * 250 / car.mpg) * 3.5);
      reasons.push(`${car.mpg} MPG saves ~$${annualFuel.toLocaleString()}/yr in fuel`);
    } else if (priority === "Performance" && car.hp >= 250) {
      reasons.push(`powerful ${car.hp} HP engine`);
    } else if (priority === "Reliability") {
      reasons.push(`top reliability rating of ${car.reliabilityScore}/10`);
    }
    if (car.mileage < 25000) reasons.push(`low ${car.mileage.toLocaleString()} miles`);
    if (reasons.length === 0) reasons.push(`strong overall value at $${car.price.toLocaleString()}`);

    const why = "Stands out for its " + reasons.join(", ") + ".";

    return { ...car, matchPercent, why };
  });

  return scored.sort((a, b) => b.matchPercent - a.matchPercent);
}
