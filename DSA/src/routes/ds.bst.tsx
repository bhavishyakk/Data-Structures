import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useRef, useState } from "react";
import { AppShell } from "../components/AppShell";
import { VizPanel, InfoBlock, ComplexityRow } from "../components/VizPanel";

export const Route = createFileRoute("/ds/bst")({
  head: () => ({
    meta: [
      { title: "BST Visualizer — AlgoLab" },
      { name: "description", content: "Insert and search a Binary Search Tree with animated node placement." },
    ],
  }),
  component: BSTPage,
});

type TNode = { v: number; l: TNode | null; r: TNode | null };
const insert = (n: TNode | null, v: number): TNode => {
  if (!n) return { v, l: null, r: null };
  if (v < n.v) n.l = insert(n.l, v);
  else if (v > n.v) n.r = insert(n.r, v);
  return n;
};

type Pos = { node: TNode; x: number; y: number; depth: number };

function layout(root: TNode | null): { positions: Pos[]; width: number; height: number } {
  if (!root) return { positions: [], width: 0, height: 0 };
  const positions: Pos[] = [];
  let counter = 0;
  const inorder = (n: TNode | null, depth: number) => {
    if (!n) return;
    inorder(n.l, depth + 1);
    positions.push({ node: n, x: counter++, y: depth, depth });
    inorder(n.r, depth + 1);
  };
  inorder(root, 0);
  const maxDepth = positions.reduce((m, p) => Math.max(m, p.depth), 0) + 1;
  return { positions, width: counter, height: maxDepth };
}

function BSTPage() {
  const [root, setRoot] = useState<TNode | null>(() => {
    let r: TNode | null = null;
    [30, 15, 45, 7, 22, 38, 55, 18, 40].forEach((v) => (r = insert(r, v)));
    return r;
  });
  const [val, setVal] = useState("");
  const [path, setPath] = useState<number[]>([]);
  const [step, setStep] = useState("Ready.");
  const cancel = useRef(false);
  const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

  const { positions, width, height } = useMemo(() => layout(root), [root]);
  const W = Math.max(560, width * 70);
  const H = Math.max(280, height * 90);
  const posOf = (n: TNode) => {
    const p = positions.find((p) => p.node === n)!;
    const x = width <= 1 ? W / 2 : 40 + (p.x / (width - 1)) * (W - 80);
    const y = 40 + p.y * 80;
    return { x, y };
  };

  const handleInsert = () => {
    const v = parseInt(val);
    if (Number.isNaN(v)) { setStep("Enter a number."); return; }
    setRoot((r) => insert(r ? { ...r } : null, v));
    setStep(`Inserted ${v}. Smaller values go left, larger go right.`);
    setVal("");
  };

  const handleSearch = async () => {
    const v = parseInt(val);
    if (Number.isNaN(v)) { setStep("Enter a number."); return; }
    setPath([]);
    cancel.current = false;
    let cur = root; const trace: number[] = [];
    while (cur) {
      if (cancel.current) return;
      trace.push(cur.v); setPath([...trace]);
      setStep(`Visiting ${cur.v}. ${v === cur.v ? "Found ✅" : v < cur.v ? "Go left." : "Go right."}`);
      await sleep(600);
      if (cur.v === v) return;
      cur = v < cur.v ? cur.l : cur.r;
    }
    setStep(`${v} not found.`);
  };

  const random = () => {
    let r: TNode | null = null;
    const used = new Set<number>();
    while (used.size < 9) used.add(Math.floor(Math.random() * 90) + 5);
    used.forEach((v) => (r = insert(r, v)));
    setRoot(r);
    setPath([]);
    setStep("Generated a random BST.");
  };

  return (
    <AppShell title="Binary Search Tree" subtitle="Left < parent < right. Search and insert follow the same path.">
      <VizPanel
        controls={
          <div style={{ display: "grid", gap: 10, gridTemplateColumns: "repeat(auto-fit,minmax(120px,1fr))" }}>
            <input className="input-glass" placeholder="value" value={val} onChange={(e) => setVal(e.target.value)} />
            <button className="btn-primary" onClick={handleInsert}>Insert</button>
            <button className="btn-ghost" onClick={handleSearch}>Search</button>
            <button className="btn-ghost" onClick={random}>🎲 Random</button>
            <button className="btn-ghost" onClick={() => { setRoot(null); setPath([]); setStep("Cleared."); }}>Clear</button>
          </div>
        }
        visualization={
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
            <div style={{ width: "100%", overflow: "auto" }}>
              <svg width={W} height={H} style={{ display: "block", margin: "0 auto" }}>
                <defs>
                  <linearGradient id="bstg" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="oklch(0.78 0.18 195)" />
                    <stop offset="100%" stopColor="oklch(0.7 0.2 320)" />
                  </linearGradient>
                </defs>
                {positions.map(({ node }) => {
                  const { x, y } = posOf(node);
                  return (
                    <g key={`edges-${node.v}`}>
                      {node.l && (
                        <line x1={x} y1={y} x2={posOf(node.l).x} y2={posOf(node.l).y} stroke="currentColor" strokeOpacity={0.35} strokeWidth={1.5} />
                      )}
                      {node.r && (
                        <line x1={x} y1={y} x2={posOf(node.r).x} y2={posOf(node.r).y} stroke="currentColor" strokeOpacity={0.35} strokeWidth={1.5} />
                      )}
                    </g>
                  );
                })}
                {positions.map(({ node }) => {
                  const { x, y } = posOf(node);
                  const onPath = path.includes(node.v);
                  const last = path[path.length - 1] === node.v;
                  return (
                    <g key={node.v}>
                      <circle
                        cx={x} cy={y} r={22}
                        fill={last ? "url(#bstg)" : onPath ? "oklch(0.75 0.19 60)" : "oklch(0.22 0.035 270)"}
                        stroke="oklch(0.97 0.01 270 / 0.25)"
                        style={{ transition: "all 0.3s ease" }}
                      />
                      <text x={x} y={y + 5} textAnchor="middle" fontSize={14} fontWeight={700} fill={onPath || last ? "oklch(0.18 0.03 270)" : "oklch(0.97 0.01 270)"}>{node.v}</text>
                    </g>
                  );
                })}
              </svg>
            </div>
            <div className="glass" style={{ padding: "0.7rem 1rem", fontSize: 14 }}>{step}</div>
          </div>
        }
        info={
          <div>
            <InfoBlock title="Property">Every left descendant is less than the node, every right descendant is greater. Average tree height is O(log n).</InfoBlock>
            <InfoBlock title="Complexity"><div>Search / insert / delete: O(log n) avg, O(n) worst (unbalanced)</div><ComplexityRow time="O(log n)" space="O(n)" /></InfoBlock>
            <InfoBlock title="Uses">Ordered sets, range queries, autocomplete tries, database indexes (balanced variants).</InfoBlock>
          </div>
        }
      />
    </AppShell>
  );
}