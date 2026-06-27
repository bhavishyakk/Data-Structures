import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { AppShell } from "../components/AppShell";
import { VizPanel, InfoBlock, ComplexityRow } from "../components/VizPanel";

export const Route = createFileRoute("/algo/searching")({
  head: () => ({
    meta: [
      { title: "Searching Visualizer — AlgoLab" },
      { name: "description", content: "Compare linear and binary search step by step." },
    ],
  }),
  component: SearchPage,
});

type Mode = "linear" | "binary";

function SearchPage() {
  const [arr, setArr] = useState<number[]>(() => Array.from({ length: 16 }, (_, i) => (i + 1) * 5 + Math.floor(Math.random() * 3)));
  const [target, setTarget] = useState("45");
  const [mode, setMode] = useState<Mode>("binary");
  const [low, setLow] = useState<number | null>(null);
  const [high, setHigh] = useState<number | null>(null);
  const [mid, setMid] = useState<number | null>(null);
  const [found, setFound] = useState<number | null>(null);
  const [step, setStep] = useState("Ready.");
  const cancel = useRef(false);
  const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

  const reset = () => { setLow(null); setHigh(null); setMid(null); setFound(null); };

  const run = async () => {
    cancel.current = false;
    reset();
    const t = parseInt(target);
    if (Number.isNaN(t)) { setStep("Enter a numeric target."); return; }
    if (mode === "linear") {
      for (let i = 0; i < arr.length; i++) {
        if (cancel.current) return;
        setMid(i);
        setStep(`Compare a[${i}] = ${arr[i]} with ${t}`);
        await sleep(350);
        if (arr[i] === t) { setFound(i); setStep(`Found ${t} at index ${i}.`); return; }
      }
      setStep(`${t} not found.`);
    } else {
      let l = 0, h = arr.length - 1;
      while (l <= h) {
        if (cancel.current) return;
        const m = (l + h) >> 1;
        setLow(l); setHigh(h); setMid(m);
        setStep(`low=${l}, high=${h}, mid=${m} (a[${m}]=${arr[m]})`);
        await sleep(700);
        if (arr[m] === t) { setFound(m); setStep(`Found ${t} at index ${m}.`); return; }
        if (arr[m] < t) l = m + 1; else h = m - 1;
      }
      setStep(`${t} not found.`);
    }
  };

  const newArr = () => {
    setArr(Array.from({ length: 16 }, (_, i) => (i + 1) * 5 + Math.floor(Math.random() * 3)));
    reset();
    setStep("New sorted array.");
  };

  return (
    <AppShell title="Searching Visualizer" subtitle="Compare linear and binary search on a sorted array.">
      <VizPanel
        controls={
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
            <select className="input-glass" value={mode} onChange={(e) => setMode(e.target.value as Mode)} style={{ maxWidth: 200 }}>
              <option value="linear" style={{ background: "var(--background)" }}>Linear Search</option>
              <option value="binary" style={{ background: "var(--background)" }}>Binary Search</option>
            </select>
            <input className="input-glass" placeholder="target" value={target} onChange={(e) => setTarget(e.target.value)} style={{ maxWidth: 140 }} />
            <button className="btn-primary" onClick={run}>Search</button>
            <button className="btn-ghost" onClick={newArr}>🎲 New array</button>
            <button className="btn-ghost" onClick={() => { cancel.current = true; reset(); setStep("Reset."); }}>Reset</button>
          </div>
        }
        visualization={
          <div style={{ display: "flex", flexDirection: "column", gap: 14, alignItems: "center" }}>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center" }}>
              {arr.map((v, i) => {
                const inWindow = mode === "binary" && low != null && high != null && i >= low && i <= high;
                const isMid = mid === i;
                const isFound = found === i;
                const dim = mode === "binary" && low != null && !inWindow;
                return (
                  <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                    <div
                      style={{
                        width: 48, height: 48, borderRadius: 12,
                        display: "grid", placeItems: "center", fontWeight: 700,
                        background: isFound ? "var(--success)" : isMid ? "var(--gradient-primary)" : inWindow ? "var(--glass-strong)" : "var(--glass)",
                        color: isFound || isMid ? "var(--primary-foreground)" : "var(--foreground)",
                        border: "1px solid var(--color-border)",
                        opacity: dim ? 0.35 : 1,
                        transition: "all 0.25s ease",
                        transform: isMid ? "translateY(-4px) scale(1.05)" : "none",
                      }}
                    >{v}</div>
                    <div style={{ fontSize: 10, color: "var(--muted-foreground)" }}>[{i}]</div>
                  </div>
                );
              })}
            </div>
            <div className="glass" style={{ padding: "0.7rem 1rem", fontSize: 14 }}>{step}</div>
          </div>
        }
        info={
          <div>
            <InfoBlock title={mode === "binary" ? "Binary Search" : "Linear Search"}>
              {mode === "binary"
                ? "Halve the search window each step by comparing target with the middle element. Requires the array to be sorted."
                : "Walk the array from left to right comparing each element to the target. Works on any array."}
            </InfoBlock>
            <InfoBlock title="Complexity">
              <ComplexityRow time={mode === "binary" ? "O(log n)" : "O(n)"} space="O(1)" />
            </InfoBlock>
            <InfoBlock title="When to use">
              Use binary search whenever data is sorted — it's exponentially faster. Use linear search for tiny or unsorted data.
            </InfoBlock>
          </div>
        }
      />
    </AppShell>
  );
}