import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { AppShell } from "../components/AppShell";
import { VizPanel, InfoBlock, ComplexityRow } from "../components/VizPanel";

export const Route = createFileRoute("/ds/array")({
  head: () => ({
    meta: [
      { title: "Array Visualizer — AlgoLab" },
      { name: "description", content: "Insert, delete, search, traverse and rotate arrays with animated index pointers." },
    ],
  }),
  component: ArrayPage,
});

type Cell = { id: number; value: number; state?: "default" | "compare" | "match" | "inserted" | "removed" };

let UID = 1;
const mkCells = (vals: number[]): Cell[] => vals.map((v) => ({ id: UID++, value: v }));

function ArrayPage() {
  const [cells, setCells] = useState<Cell[]>(() => mkCells([4, 12, 7, 9, 23, 15, 2]));
  const [insertVal, setInsertVal] = useState("");
  const [insertIdx, setInsertIdx] = useState("");
  const [searchVal, setSearchVal] = useState("");
  const [pointer, setPointer] = useState<number | null>(null);
  const [step, setStep] = useState("Ready. Choose an operation.");
  const [speed, setSpeed] = useState(500);
  const [busy, setBusy] = useState(false);
  const cancelRef = useRef(false);

  const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

  const reset = () => {
    cancelRef.current = true;
    setBusy(false);
    setCells(mkCells([4, 12, 7, 9, 23, 15, 2]));
    setPointer(null);
    setStep("Reset.");
  };

  const randomize = () => {
    cancelRef.current = true;
    const n = 6 + Math.floor(Math.random() * 5);
    setCells(mkCells(Array.from({ length: n }, () => Math.floor(Math.random() * 90) + 1)));
    setPointer(null);
    setStep("Generated a new random array.");
  };

  const insert = async () => {
    const v = parseInt(insertVal);
    if (Number.isNaN(v)) return setStep("Enter a numeric value to insert.");
    let idx = parseInt(insertIdx);
    if (Number.isNaN(idx) || idx < 0 || idx > cells.length) idx = cells.length;
    setBusy(true); cancelRef.current = false;
    setStep(`Inserting ${v} at index ${idx}. Shifting elements right…`);
    for (let i = cells.length - 1; i >= idx; i--) {
      if (cancelRef.current) { setBusy(false); return; }
      setPointer(i);
      await sleep(speed);
    }
    const next = [...cells];
    const newCell: Cell = { id: UID++, value: v, state: "inserted" };
    next.splice(idx, 0, newCell);
    setCells(next);
    setPointer(idx);
    await sleep(speed);
    setCells(next.map((c) => ({ ...c, state: "default" })));
    setPointer(null);
    setStep(`Inserted ${v} at index ${idx}.`);
    setBusy(false);
  };

  const remove = async () => {
    let idx = parseInt(insertIdx);
    if (Number.isNaN(idx) || idx < 0 || idx >= cells.length) idx = cells.length - 1;
    setBusy(true); cancelRef.current = false;
    setStep(`Removing index ${idx}. Shifting elements left…`);
    setCells((cs) => cs.map((c, i) => (i === idx ? { ...c, state: "removed" } : c)));
    setPointer(idx);
    await sleep(speed);
    setCells((cs) => cs.filter((_, i) => i !== idx).map((c) => ({ ...c, state: "default" })));
    setPointer(null);
    setStep(`Removed element at index ${idx}.`);
    setBusy(false);
  };

  const search = async () => {
    const v = parseInt(searchVal);
    if (Number.isNaN(v)) return setStep("Enter a numeric value to search.");
    setBusy(true); cancelRef.current = false;
    setCells((cs) => cs.map((c) => ({ ...c, state: "default" })));
    for (let i = 0; i < cells.length; i++) {
      if (cancelRef.current) { setBusy(false); return; }
      setPointer(i);
      setStep(`Comparing arr[${i}] = ${cells[i].value} with ${v}`);
      setCells((cs) => cs.map((c, j) => (j === i ? { ...c, state: "compare" } : { ...c, state: "default" })));
      await sleep(speed);
      if (cells[i].value === v) {
        setCells((cs) => cs.map((c, j) => (j === i ? { ...c, state: "match" } : { ...c, state: "default" })));
        setStep(`Found ${v} at index ${i}.`);
        setBusy(false);
        return;
      }
    }
    setStep(`${v} not found.`);
    setCells((cs) => cs.map((c) => ({ ...c, state: "default" })));
    setPointer(null);
    setBusy(false);
  };

  const reverse = async () => {
    setBusy(true); cancelRef.current = false;
    const arr = [...cells];
    let l = 0, r = arr.length - 1;
    while (l < r) {
      if (cancelRef.current) { setBusy(false); return; }
      setPointer(l);
      setStep(`Swap index ${l} ↔ ${r}`);
      [arr[l], arr[r]] = [arr[r], arr[l]];
      setCells([...arr]);
      await sleep(speed);
      l++; r--;
    }
    setStep("Array reversed.");
    setPointer(null);
    setBusy(false);
  };

  const rotate = async () => {
    setBusy(true); cancelRef.current = false;
    const arr = [...cells];
    setStep("Rotating left by 1…");
    const first = arr.shift();
    if (first) arr.push(first);
    setCells([...arr]);
    await sleep(speed);
    setStep("Rotated by 1.");
    setBusy(false);
  };

  return (
    <AppShell title="Array Visualizer" subtitle="Watch indices shift as you insert, delete and search.">
      <VizPanel
        controls={
          <div style={{ display: "grid", gap: "0.75rem" }}>
            <div style={{ display: "grid", gap: 8, gridTemplateColumns: "repeat(auto-fit,minmax(120px,1fr))" }}>
              <input className="input-glass" placeholder="value" value={insertVal} onChange={(e) => setInsertVal(e.target.value)} />
              <input className="input-glass" placeholder="index (optional)" value={insertIdx} onChange={(e) => setInsertIdx(e.target.value)} />
              <button className="btn-primary" onClick={insert} disabled={busy}>Insert</button>
              <button className="btn-ghost" onClick={remove} disabled={busy}>Delete</button>
            </div>
            <div style={{ display: "grid", gap: 8, gridTemplateColumns: "repeat(auto-fit,minmax(120px,1fr))" }}>
              <input className="input-glass" placeholder="search value" value={searchVal} onChange={(e) => setSearchVal(e.target.value)} />
              <button className="btn-primary" onClick={search} disabled={busy}>Search</button>
              <button className="btn-ghost" onClick={reverse} disabled={busy}>Reverse</button>
              <button className="btn-ghost" onClick={rotate} disabled={busy}>Rotate ←</button>
            </div>
            <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
              <button className="btn-ghost" onClick={randomize} disabled={busy}>🎲 Random</button>
              <button className="btn-ghost" onClick={reset}>Reset</button>
              <label style={{ display: "flex", alignItems: "center", gap: 8, marginLeft: "auto", fontSize: 12, color: "var(--muted-foreground)" }}>
                Speed
                <input type="range" min={80} max={1200} step={20} value={1280 - speed} onChange={(e) => setSpeed(1280 - parseInt(e.target.value))} />
              </label>
            </div>
          </div>
        }
        visualization={
          <div style={{ display: "flex", flexDirection: "column", gap: 24, minHeight: 280, justifyContent: "center" }}>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
              {cells.map((c, i) => (
                <div key={c.id} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }} className="animate-pop">
                  <div
                    style={{
                      width: 64, height: 64, borderRadius: 14,
                      display: "grid", placeItems: "center",
                      fontWeight: 700, fontSize: 20,
                      background:
                        c.state === "match" ? "var(--success)" :
                        c.state === "compare" ? "var(--warning)" :
                        c.state === "inserted" ? "var(--gradient-primary)" :
                        c.state === "removed" ? "var(--destructive)" :
                        "var(--glass-strong)",
                      color: c.state ? "var(--primary-foreground)" : "var(--foreground)",
                      border: "1px solid var(--color-border)",
                      transition: "all 0.3s ease",
                      transform: pointer === i ? "translateY(-8px) scale(1.05)" : "none",
                      boxShadow: pointer === i ? "var(--shadow-elegant)" : "var(--shadow-glass)",
                    }}
                  >
                    {c.value}
                  </div>
                  <div style={{ fontSize: 11, color: "var(--muted-foreground)" }}>[{i}]</div>
                  {pointer === i && <div style={{ fontSize: 10, color: "var(--primary)", fontWeight: 700 }}>▲ ptr</div>}
                </div>
              ))}
            </div>
            <div className="glass" style={{ padding: "0.75rem 1rem", fontSize: 14 }}>
              <span className="chip" style={{ marginRight: 8 }}>Step</span>{step}
            </div>
          </div>
        }
        info={
          <div>
            <InfoBlock title="What's happening">
              An array stores elements in contiguous memory. Each cell has a fixed index. Insertion and deletion in the middle require shifting every following element.
            </InfoBlock>
            <InfoBlock title="Complexity">
              <div>Access: O(1)</div>
              <div>Search (linear): O(n)</div>
              <div>Insert / Delete: O(n)</div>
              <ComplexityRow time="O(n)" space="O(n)" />
            </InfoBlock>
            <InfoBlock title="Pseudo-code (insert)">
              <pre style={{ margin: 0, fontSize: 12, color: "var(--muted-foreground)" }}>{`for i from n-1 down to idx:\n  arr[i+1] = arr[i]\narr[idx] = value`}</pre>
            </InfoBlock>
            <InfoBlock title="Real-world uses">
              Image pixels, lookup tables, dynamic buffers, base for stacks/queues, sorting input.
            </InfoBlock>
          </div>
        }
      />
    </AppShell>
  );
}