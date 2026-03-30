import { useState } from "react";
import { Switch, Route } from "wouter";
import Landing from "./pages/Landing";
import Quiz from "./pages/Quiz";
import Results from "./pages/Results";
import type { UserPrefs } from "./data/cars";

export default function App() {
  const [prefs, setPrefs] = useState<UserPrefs | null>(null);

  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/quiz">
        {() => <Quiz onComplete={setPrefs} />}
      </Route>
      <Route path="/results">
        {() => <Results prefs={prefs} />}
      </Route>
    </Switch>
  );
}
