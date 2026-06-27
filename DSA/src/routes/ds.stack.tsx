import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { AppShell } from "../components/AppShell";
import { VizPanel, InfoBlock, ComplexityRow } from "../components/VizPanel";

export const Route = createFileRoute("/ds/stack")({
  head: () => ({
    meta: [
      { title: "Stack Visualizer — AlgoLab" },
      { name: "description", content: "Push and pop with LIFO animations and a live top pointer." },
    ],
  }),
  component: StackPage,
});

let UID = 1;
type Item = { id: number; value: number };

function StackPage() {
  const [stack, setStack] = useState<Item[]>([{ id: UID++, value: 10 }, { id: UID++, value: 22 }, { id: UID++, value: 5 }]);
  const [val, setVal] = useState("");
  const [step, setStep] = useState("Ready.");
  const [busy, setBusy] = useState(false);
  const [peeking, setPeeking] = useState(false);
  const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
  const cancel = useRef(false);

  const push = async () => {
    const v = parseInt(val);
    if (Number.isNaN(v)) { setStep("Enter a number to push."); return; }
    setBusy(true);
    setStep(`Pushing ${v} onto the top of the stack…`);
    await sleep(250);
    setStack((s) => [...s, { id: UID++, value: v }]);
    setVal("");
    setStep(`Pushed ${v}. Top is now ${v}.`);
    setBusy(false);
  };
  const pop = async () => {
    if (!stack.length) { setStep("Stack is empty — cannot pop."); return; }
    setBusy(true);
    const top = stack[stack.length - 1];
    setStep(`Popping top element ${top.value}…`);
    await sleep(350);
    setStack((s) => s.slice(0, -1));
    setStep(`Popped ${top.value}.`);
    setBusy(false);
  };
  const peek = async () => {
    if (!stack.length) { setStep("Stack is empty."); return; }
    setPeeking(true);
    setStep(`Peek → ${stack[stack.length - 1].value}`);
    await sleep(700);
    setPeeking(false);
  };
  const clear = () => { cancel.current = true; setStack([]); setStep("Cleared."); };

  return (
    <AppShell title="Stack Visualizer" subtitle="Last In, First Out — watch the top pointer move.">
      <VizPanel
        controls={
          <div style={{ display: "grid", gap: 10, gridTemplateColumns: "repeat(auto-fit,minmax(120px,1fr))" }}>
            <input className="input-glass" placeholder="value" value={val} onChange={(e) => setVal(e.target.value)} />
            <button className="btn-primary" onClick={push} disabled={busy}>Push</button>
            <button className="btn-ghost" onClick={pop} disabled={busy}>Pop</button>
            <button className="btn-ghost" onClick={peek} disabled={busy}>Peek</button>
            <button className="btn-ghost" onClick={clear}>Clear</button>
          </div>
        }
        visualization={
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
            <div style={{ display: "flex", flexDirection: "column-reverse", gap: 6, minHeight: 280, justifyContent: "flex-end" }}>
              {stack.length === 0 && <div style={{ color: "var(--muted-foreground)" }}>Stack is empty</div>}
              {stack.map((it, i) => {
                const top = i === stack.length - 1;
                return (
                  <div key={it.id} className="animate-pop" style={{ position: "relative", display: "flex", alignItems: "center", gap: 12 }}>
                    <div
                      style={{
                        width: 180, height: 48, borderRadius: 12,
                        display: "grid", placeItems: "center",
                        fontWeight: 700,
                        background: top ? "var(--gradient-primary)" : "var(--glass-strong)",
                        color: top ? "var(--primary-foreground)" : "var(--foreground)",
                        border: "1px solid var(--color-border)",
                        boxShadow: top ? "var(--shadow-elegant)" : "var(--shadow-glass)",
                        transform: top && peeking ? "scale(1.05)" : "scale(1)",
                        transition: "transform 0.25s ease",
                      }}
                    >{it.value}</div>
                    {top && <span className="chip">← TOP</span>}
                  </div>
                );
              })}
              <div style={{ width: 200, height: 6, background: "var(--glass-strong)", borderRadius: 4, marginTop: 4 }} />
            </div>
            <div className="glass" style={{ padding: "0.7rem 1rem", fontSize: 14 }}>{step}</div>
          </div>
        }
        info={
          <div>
            <InfoBlock title="LIFO">Last element pushed is the first to come out. Only the top is accessible.</InfoBlock>
            <InfoBlock title="Operations"><div>Push: O(1)</div><div>Pop: O(1)</div><div>Peek: O(1)</div><ComplexityRow time="O(1)" space="O(n)" /></InfoBlock>
            <InfoBlock title="Uses">Function call stack, undo/redo, expression parsing, DFS traversal, backtracking.</InfoBlock>
          </div>
        }
      />
    </AppShell>
  );
}