import { useState, useEffect } from "react";

export default function App() {
    const [minutes, setMinutes] = useState<number>(() => {
    return Number(localStorage.getItem("minutes") ?? 0);
  });

  useEffect(() => {
    localStorage.setItem("minutes", String(minutes));
  }, [minutes]);

  function tendPlanters() {
    setMinutes(minutes + 10);
  }

  return (
    <main>
      <h1>Every World</h1>
      <p>Time passed: {minutes} minutes</p>
      {minutes >= 30 && <p>You've tended the planters for 30 minutes!</p>}
      <button onClick={tendPlanters}>Tend the planters</button>
      <button onClick={() => setMinutes(0)}>New life</button>
    </main>
  );
}