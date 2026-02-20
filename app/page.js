"use client";

import { useMemo, useState } from "react";

const MODES = [
  { value: "proofread", label: "Proofread (Default)" },
  { value: "explain_only", label: "Explain Only" },
  { value: "no_correction", label: "Do Not Correct" }
];

export default function HomePage() {
  const [text, setText] = useState("");
  const [mode, setMode] = useState("proofread");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const canSubmit = useMemo(() => text.trim().length > 0 && !loading, [text, loading]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setResult(null);
    setLoading(true);

    try {
      const response = await fetch("/api/proofread", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, mode })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "Unable to process your text.");
      }
      setResult(data);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page-shell">
      <section className="card">
        <h1>Professional Grammar Assistant</h1>
        <p className="muted">
          Default mode proofreads grammar, spelling, sentence structure, and paragraph spacing, then explains changes.
        </p>

        <form onSubmit={handleSubmit} className="stack">
          <label htmlFor="mode">Mode</label>
          <select id="mode" value={mode} onChange={(e) => setMode(e.target.value)}>
            {MODES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>

          <label htmlFor="input">Your text</label>
          <textarea
            id="input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste or type text here..."
            rows={12}
          />

          <button type="submit" disabled={!canSubmit}>
            {loading ? "Processing..." : "Run Assistant"}
          </button>
        </form>

        {error ? <p className="error">{error}</p> : null}

        {result ? (
          <section className="result">
            <h2>Output</h2>
            <h3>Corrected Text</h3>
            <pre>{result.correctedText || "(No corrections applied)"}</pre>

            <h3>Explanation</h3>
            <p>{result.explanation || "No explanation returned."}</p>

            {result.alternatives?.length ? (
              <>
                <h3>Alternative Suggestions</h3>
                <ul>
                  {result.alternatives.map((item, idx) => (
                    <li key={`${item}-${idx}`}>{item}</li>
                  ))}
                </ul>
              </>
            ) : null}
          </section>
        ) : null}
      </section>
    </main>
  );
}
