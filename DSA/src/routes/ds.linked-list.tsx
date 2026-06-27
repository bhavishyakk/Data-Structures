import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "../components/AppShell";
import { VizPanel, InfoBlock, ComplexityRow } from "../components/VizPanel";

export const Route = createFileRoute("/ds/linked-list")({
  head: () => ({
    meta: [
      { title: "Linked List Visualizer — AlgoLab" },
      { name: "description", content: "Visualize insertions, deletions and pointer rewiring in a singly linked list." },
    ],
  }),
  component: LinkedListPage,
});

let UID = 1;
type Node = { id: number; value: number };

function LinkedListPage() {
  const [list, setList] = useState<Node[]>([{ id: UID++, value: 4 }, { id: UID++, value: 9 }, { id: UID++, value: 13 }]);
  const [val, setVal] = useState("");
  const [step, setStep] = useState("Ready.");
  const [highlight, setHighlight] = useState<number | null>(null);
  const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

  const insertHead = () => {
    const v = parseInt(val); if (Number.isNaN(v)) { setStep("Enter a value."); return; }
    setList((l) => [{ id: UID++, value: v }, ...l]);
    setStep(`Inserted ${v} at head. New head.next points to previous head.`);
    setVal("");
  };
  const insertTail = () => {
    const v = parseInt(val); if (Number.isNaN(v)) { setStep("Enter a value."); return; }
    setList((l) => [...l, { id: UID++, value: v }]);
    setStep(`Walked to tail and linked new node ${v}.`);
    setVal("");
  };
  const deleteHead = () => {
    if (!list.length) { setStep("List is empty."); return; }
    setStep(`Deleting head ${list[0].value}. New head = old head.next.`);
    setList((l) => l.slice(1));
  };
  const search = async () => {
    const v = parseInt(val);
    if (Number.isNaN(v)) { setStep("Enter a value to search."); return; }
    for (let i = 0; i < list.length; i++) {
      setHighlight(list[i].id);
      setStep(`Visiting node ${i} (value ${list[i].value})…`);
      await sleep(550);
      if (list[i].value === v) { setStep(`Found ${v} at position ${i}.`); return; }
    }
    setStep(`${v} not in list.`);
    setHighlight(null);
  };
  const reverse = () => {
    setList((l) => [...l].reverse());
    setStep("Reversed all next pointers.");
  };

  return (
    <AppShell title="Linked List Visualizer" subtitle="See pointer rewiring as nodes change.">
      <VizPanel
        controls={
          <div style={{ display: "grid", gap: 10, gridTemplateColumns: "repeat(auto-fit,minmax(140px,1fr))" }}>
            <input className="input-glass" placeholder="value" value={val} onChange={(e) => setVal(e.target.value)} />
            <button className="btn-primary" onClick={insertHead}>Insert Head</button>
            <button className="btn-ghost" onClick={insertTail}>Insert Tail</button>
            <button className="btn-ghost" onClick={deleteHead}>Delete Head</button>
            <button className="btn-ghost" onClick={search}>Search</button>
            <button className="btn-ghost" onClick={reverse}>Reverse</button>
          </div>
        }
        visualization={
          <div style={{ display: "flex", flexDirection: "column", gap: 18, alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", justifyContent: "center", minHeight: 120 }}>
              <span className="chip">HEAD</span>
              <span style={{ color: "var(--muted-foreground)" }}>→</span>
              {list.length === 0 && <span style={{ color: "var(--muted-foreground)" }}>null</span>}
              {list.map((n, i) => (
                <div key={n.id} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <div
                    className="animate-pop"
                    style={{
                      display: "flex", borderRadius: 12, overflow: "hidden",
                      border: "1px solid var(--color-border)",
                      boxShadow: highlight === n.id ? "var(--shadow-elegant)" : "var(--shadow-glass)",
                      transform: highlight === n.id ? "translateY(-4px) scale(1.05)" : "none",
                      transition: "all 0.25s ease",
                    }}
                  >
                    <div style={{ padding: "0.7rem 1rem", fontWeight: 700, background: highlight === n.id ? "var(--gradient-primary)" : "var(--glass-strong)", color: highlight === n.id ? "var(--primary-foreground)" : "var(--foreground)" }}>{n.value}</div>
                    <div style={{ padding: "0.7rem 0.6rem", fontSize: 11, color: "var(--muted-foreground)", background: "var(--glass)" }}>next</div>
                  </div>
                  <span style={{ color: "var(--muted-foreground)" }}>{i === list.length - 1 ? "→ null" : "→"}</span>
                </div>
              ))}
            </div>
            <div className="glass" style={{ padding: "0.7rem 1rem", fontSize: 14 }}>{step}</div>
          </div>
        }
        info={
          <div>
            <InfoBlock title="Structure">Each node holds a value and a pointer to the next node. The list ends when next = null.</InfoBlock>
            <InfoBlock title="Operations"><div>Insert head: O(1)</div><div>Insert tail: O(n)</div><div>Search: O(n)</div><ComplexityRow time="O(n)" space="O(n)" /></InfoBlock>
            <InfoBlock title="Uses">Dynamic memory, adjacency lists, undo history, building blocks for stacks and queues.</InfoBlock>
          </div>
        }
      />
    </AppShell>
  );
}