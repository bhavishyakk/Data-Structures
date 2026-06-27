import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { AppShell } from "../components/AppShell";
import { VizPanel, InfoBlock, ComplexityRow } from "../components/VizPanel";

export const Route = createFileRoute("/algo/sorting")({
  head: () => ({
    meta: [
      { title: "Sorting Visualizer — AlgoLab" },
      { name: "description", content: "Bubble, Selection, Insertion, Merge and Quick sort with live animations." },
    ],
  }),
  component: SortingPage,
});

type Algo = "bubble" | "selection" | "insertion" | "quick" | "merge";
const ALGO_LABEL: Record<Algo, string> = {
  bubble: "Bubble Sort",
  selection: "Selection Sort",
  insertion: "Insertion Sort",
  quick: "Quick Sort",
  merge: "Merge Sort",
};
const COMPLEXITY: Record<Algo, { t: string; s: string; desc: string }> = {
  bubble: { t: "O(n²)", s: "O(1)", desc: "Repeatedly swap adjacent out-of-order pairs. Largest bubbles to the end each pass." },
  selection: { t: "O(n²)", s: "O(1)", desc: "Pick the smallest from the unsorted region and place it at the front." },
  insertion: { t: "O(n²)", s: "O(1)", desc: "Grow a sorted prefix by inserting each new element into its correct place." },
  quick: { t: "O(n log n) avg", s: "O(log n)", desc: "Pick a pivot, partition smaller/larger around it, recurse." },
  merge: { t: "O(n log n)", s: "O(n)", desc: "Split in half, sort each half, merge them back together." },
};

function SortingPage() {
  const [arr, setArr] = useState<number[]>(() => Array.from({ length: 28 }, () => Math.floor(Math.random() * 90) + 5));
  const [algo, setAlgo] = useState<Algo>("bubble");
  const [compare, setCompare] = useState<number[]>([]);
  const [sorted, setSorted] = useState<Set<number>>(new Set());
  const [step, setStep] = useState("Pick an algorithm and press Play.");
  const [busy, setBusy] = useState(false);
  const [speed, setSpeed] = useState(40);
  const cancel = useRef(false);
  const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

  const newArray = () => {
    cancel.current = true;
    setBusy(false);
    setSorted(new Set()); setCompare([]);
    setArr(Array.from({ length: 28 }, () => Math.floor(Math.random() * 90) + 5));
    setStep("New array generated.");
  };

  useEffect(() => () => { cancel.current = true; }, []);

  const wait = () => sleep(speed);

  const run = async () => {
    if (busy) return;
    cancel.current = false;
    setBusy(true);
    setSorted(new Set());
    const a = [...arr];
    const setA = (next: number[]) => setArr([...next]);
    try {
      if (algo === "bubble") {
        for (let i = 0; i < a.length; i++) {
          for (let j = 0; j < a.length - i - 1; j++) {
            if (cancel.current) return;
            setCompare([j, j + 1]);
            setStep(`Compare a[${j}]=${a[j]} and a[${j+1}]=${a[j+1]}`);
            await wait();
            if (a[j] > a[j + 1]) { [a[j], a[j + 1]] = [a[j + 1], a[j]]; setA(a); }
          }
          setSorted((s) => new Set([...s, a.length - i - 1]));
        }
      } else if (algo === "selection") {
        for (let i = 0; i < a.length; i++) {
          let min = i;
          for (let j = i + 1; j < a.length; j++) {
            if (cancel.current) return;
            setCompare([min, j]); await wait();
            if (a[j] < a[min]) min = j;
          }
          [a[i], a[min]] = [a[min], a[i]]; setA(a);
          setSorted((s) => new Set([...s, i]));
        }
      } else if (algo === "insertion") {
        for (let i = 1; i < a.length; i++) {
          let j = i;
          while (j > 0 && a[j - 1] > a[j]) {
            if (cancel.current) return;
            setCompare([j - 1, j]); await wait();
            [a[j - 1], a[j]] = [a[j], a[j - 1]]; setA(a);
            j--;
          }
        }
      } else if (algo === "quick") {
        const qs = async (lo: number, hi: number) => {
          if (lo >= hi) { if (lo === hi) setSorted((s) => new Set([...s, lo])); return; }
          const pivot = a[hi]; let i = lo;
          for (let j = lo; j < hi; j++) {
            if (cancel.current) return;
            setCompare([j, hi]); setStep(`Pivot=${pivot}; compare a[${j}]=${a[j]}`); await wait();
            if (a[j] < pivot) { [a[i], a[j]] = [a[j], a[i]]; setA(a); i++; }
          }
          [a[i], a[hi]] = [a[hi], a[i]]; setA(a);
          setSorted((s) => new Set([...s, i]));
          await qs(lo, i - 1); await qs(i + 1, hi);
        };
        await qs(0, a.length - 1);
      } else if (algo === "merge") {
        const ms = async (lo: number, hi: number) => {
          if (lo >= hi) return;
          const mid = (lo + hi) >> 1;
          await ms(lo, mid); await ms(mid + 1, hi);
          const merged: number[] = [];
          let i = lo, j = mid + 1;
          while (i <= mid && j <= hi) {
            if (cancel.current) return;
            setCompare([i, j]); await wait();
            if (a[i] <= a[j]) merged.push(a[i++]); else merged.push(a[j++]);
          }
          while (i <= mid) merged.push(a[i++]);
          while (j <= hi) merged.push(a[j++]);
          for (let k = 0; k < merged.length; k++) a[lo + k] = merged[k];
          setA(a);
        };
        await ms(0, a.length - 1);
      }
      setCompare([]);
      setStep("Sorted ✓");
      setSorted(new Set(a.map((_, i) => i)));
    } finally {
      setBusy(false);
    }
  };

  const max = Math.max(...arr, 1);

  return (
    <AppShell title="Sorting Visualizer" subtitle="Pick an algorithm and watch comparisons & swaps live.">
      <VizPanel
        controls={
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
            <select
              className="input-glass"
              value={algo}
              onChange={(e) => setAlgo(e.target.value as Algo)}
              disabled={busy}
              style={{ maxWidth: 200 }}
            >
              {(Object.keys(ALGO_LABEL) as Algo[]).map((k) => (
                <option key={k} value={k} style={{ background: "var(--background)" }}>{ALGO_LABEL[k]}</option>
              ))}
            </select>
            <button className="btn-primary" onClick={run} disabled={busy}>▶ Play</button>
            <button className="btn-ghost" onClick={() => { cancel.current = true; setBusy(false); setStep("Stopped."); }} disabled={!busy}>■ Stop</button>
            <button className="btn-ghost" onClick={newArray}>🎲 New array</button>
            <label style={{ display: "flex", alignItems: "center", gap: 6, marginLeft: "auto", fontSize: 12, color: "var(--muted-foreground)" }}>
              Speed
              <input type="range" min={5} max={200} value={205 - speed} onChange={(e) => setSpeed(205 - parseInt(e.target.value))} />
            </label>
          </div>
        }
        visualization={
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 280, padding: "0 4px" }}>
              {arr.map((v, i) => {
                const isCmp = compare.includes(i);
                const isSorted = sorted.has(i);
                return (
                  <div
                    key={i}
                    style={{
                      flex: 1,
                      height: `${(v / max) * 100}%`,
                      borderRadius: 6,
                      background: isCmp ? "var(--gradient-accent)" : isSorted ? "var(--success)" : "var(--gradient-primary)",
                      transition: "height 0.12s ease, background 0.15s ease",
                      boxShadow: isCmp ? "0 0 0 2px var(--ring)" : "none",
                    }}
                    title={String(v)}
                  />
                );
              })}
            </div>
            <div className="glass" style={{ padding: "0.7rem 1rem", fontSize: 14 }}>{step}</div>
          </div>
        }
        info={
          <div>
            <InfoBlock title={ALGO_LABEL[algo]}>{COMPLEXITY[algo].desc}</InfoBlock>
            <InfoBlock title="Complexity"><ComplexityRow time={COMPLEXITY[algo].t} space={COMPLEXITY[algo].s} /></InfoBlock>
            <InfoBlock title="Color legend">
              <div style={{ display: "grid", gap: 4 }}>
                <span><span style={{ display: "inline-block", width: 10, height: 10, background: "var(--gradient-primary)", borderRadius: 2, marginRight: 6 }} />Unsorted</span>
                <span><span style={{ display: "inline-block", width: 10, height: 10, background: "var(--gradient-accent)", borderRadius: 2, marginRight: 6 }} />Being compared</span>
                <span><span style={{ display: "inline-block", width: 10, height: 10, background: "var(--success)", borderRadius: 2, marginRight: 6 }} />Sorted</span>
              </div>
            </InfoBlock>
          </div>
        }
      />
    </AppShell>
  );
}