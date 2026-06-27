import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "../components/AppShell";
import { VizPanel, InfoBlock, ComplexityRow } from "../components/VizPanel";

export const Route = createFileRoute("/ds/queue")({
  head: () => ({
    meta: [
      { title: "Queue Visualizer — AlgoLab" },
      { name: "description", content: "Enqueue and dequeue with animated front and rear pointers." },
    ],
  }),
  component: QueuePage,
});

let UID = 1;
type Item = { id: number; value: number };

function QueuePage() {
  const [q, setQ] = useState<Item[]>([{ id: UID++, value: 3 }, { id: UID++, value: 11 }, { id: UID++, value: 7 }]);
  const [val, setVal] = useState("");
  const [step, setStep] = useState("Ready.");
  const enqueue = () => {
    const v = parseInt(val);
    if (Number.isNaN(v)) { setStep("Enter a number."); return; }
    setQ((arr) => [...arr, { id: UID++, value: v }]);
    setVal("");
    setStep(`Enqueued ${v} at the rear.`);
  };
  const dequeue = () => {
    if (!q.length) { setStep("Queue is empty."); return; }
    setStep(`Dequeued ${q[0].value} from the front.`);
    setQ((arr) => arr.slice(1));
  };
  const clear = () => { setQ([]); setStep("Cleared."); };

  return (
    <AppShell title="Queue Visualizer" subtitle="First In, First Out — front leaves, rear arrives.">
      <VizPanel
        controls={
          <div style={{ display: "grid", gap: 10, gridTemplateColumns: "repeat(auto-fit,minmax(120px,1fr))" }}>
            <input className="input-glass" placeholder="value" value={val} onChange={(e) => setVal(e.target.value)} />
            <button className="btn-primary" onClick={enqueue}>Enqueue</button>
            <button className="btn-ghost" onClick={dequeue}>Dequeue</button>
            <button className="btn-ghost" onClick={clear}>Clear</button>
          </div>
        }
        visualization={
          <div style={{ display: "flex", flexDirection: "column", gap: 18, alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 4, minHeight: 110 }}>
              {q.length === 0 && <div style={{ color: "var(--muted-foreground)" }}>Queue is empty</div>}
              {q.map((it, i) => (
                <div key={it.id} className="animate-pop" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                  <div style={{ fontSize: 10, color: "var(--muted-foreground)", height: 14 }}>
                    {i === 0 ? "FRONT" : i === q.length - 1 ? "REAR" : ""}
                  </div>
                  <div
                    style={{
                      minWidth: 62, height: 62, padding: "0 12px",
                      display: "grid", placeItems: "center", fontWeight: 700,
                      borderRadius: 14,
                      background: i === 0 ? "var(--gradient-primary)" : i === q.length - 1 ? "var(--gradient-accent)" : "var(--glass-strong)",
                      color: (i === 0 || i === q.length - 1) ? "var(--primary-foreground)" : "var(--foreground)",
                      border: "1px solid var(--color-border)",
                      boxShadow: "var(--shadow-glass)",
                    }}
                  >{it.value}</div>
                </div>
              ))}
            </div>
            <div className="glass" style={{ padding: "0.7rem 1rem", fontSize: 14 }}>{step}</div>
          </div>
        }
        info={
          <div>
            <InfoBlock title="FIFO">Elements leave in the same order they arrived. Two ends: front and rear.</InfoBlock>
            <InfoBlock title="Operations"><div>Enqueue: O(1)</div><div>Dequeue: O(1)</div><ComplexityRow time="O(1)" space="O(n)" /></InfoBlock>
            <InfoBlock title="Uses">Task scheduling, BFS traversal, print spoolers, message buffers.</InfoBlock>
          </div>
        }
      />
    </AppShell>
  );
}