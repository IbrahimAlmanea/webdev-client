"use client";

import { useState } from "react";

type Operation = "add" | "subtract" | "multiply" | "divide";

export default function Calculator() {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [operation, setOperation] = useState<Operation>("add");
  const [result, setResult] = useState<number | null>(null);
  const [error, setError] = useState("");

  const calculate = async () => {
    setError("");
    setResult(null);

    const searchParams = new URLSearchParams({ a, b, operation });
    try {
      const response = await fetch(`/api/lab5/calculator?${searchParams}`);
      const data = await response.json();
      if (!response.ok) {
        setError(typeof data.error === "string" ? data.error : "Calculation failed");
        return;
      }
      setResult(data.result);
    } catch {
      setError("Unable to reach the calculator.");
    }
  };

  return (
    <div id="wd-lab5-calculator">
      <h2>Calculator (Next.js Web API)</h2>
      <p>
        A:{" "}
        <input
          aria-label="A"
          type="number"
          value={a}
          onChange={(e) => setA(e.target.value)}
          placeholder="A"
        />
      </p>
      <p>
        B:{" "}
        <input
          aria-label="B"
          type="number"
          value={b}
          onChange={(e) => setB(e.target.value)}
          placeholder="B"
        />
      </p>
      <p>
        Operation:{" "}
        <select
          aria-label="Operation"
          value={operation}
          onChange={(e) => setOperation(e.target.value as Operation)}
        >
          <option value="add">+</option>
          <option value="subtract">-</option>
          <option value="multiply">*</option>
          <option value="divide">/</option>
        </select>
      </p>
      <button type="button" onClick={calculate}>Calculate</button>
      <hr />
      {result !== null && <p>Result: {result}</p>}
      {error && <p role="alert">Error: {error}</p>}
    </div>
  );
}
