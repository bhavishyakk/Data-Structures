import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { AppShell } from "../components/AppShell";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AlgoLab — Interactive DSA Visualizations" },
      { name: "description", content: "Learn data structures and algorithms by watching them happen. Step-by-step animations for arrays, trees, sorting, and more." },
      { property: "og:title", content: "AlgoLab — Interactive DSA Visualizations" },
      { property: "og:description", content: "Step-by-step DSA visualizations: arrays, linked lists, trees, sorting, searching and more." },
    ],
  }),
  component: Index,
});

const FEATURED = [
  { to: "/ds/array", title: "Arrays", desc: "Insert, delete, rotate, traverse — watch indices shift.", icon: "▦", tone: "var(--primary)" },
  { to: "/algo/sorting", title: "Sorting", desc: "Bubble, Quick, Merge & more with comparison highlights.", icon: "↕", tone: "var(--secondary)" },
  { to: "/ds/bst", title: "Binary Search Tree", desc: "Insert and search with animated node placement.", icon: "🌳", tone: "var(--accent)" },
  { to: "/ds/linked-list", title: "Linked List", desc: "Pointer rewiring made visible, step by step.", icon: "⛓", tone: "var(--primary)" },
  { to: "/ds/stack", title: "Stack", desc: "Push and pop with LIFO animations.", icon: "≣", tone: "var(--secondary)" },
  { to: "/ds/queue", title: "Queue", desc: "Enqueue / dequeue with moving front & rear pointers.", icon: "⇆", tone: "var(--accent)" },
  { to: "/algo/searching", title: "Searching", desc: "Linear vs Binary search side by side.", icon: "🔎", tone: "var(--primary)" },
];

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <div className="glass" style={{ padding: "1rem 1.1rem" }}>
      <div style={{ fontSize: 24, fontWeight: 800 }} className="gradient-text">{v}</div>
      <div style={{ fontSize: 12, color: "var(--muted-foreground)" }}>{k}</div>
    </div>
  );
}

function Index() {
  return (
    <AppShell>
      {/* Hero */}
      <section
        className="glass-strong animate-fade-up"
        style={{
          padding: "clamp(1.5rem, 4vw, 3rem)",
          marginBottom: "1.5rem",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          aria-hidden
          style={{
            position: "absolute", inset: 0, pointerEvents: "none",
            background:
              "radial-gradient(600px 200px at 80% 10%, var(--ring), transparent 60%), radial-gradient(500px 200px at 10% 90%, var(--secondary), transparent 60%)",
            opacity: 0.18,
          }}
        />
        <div style={{ position: "relative", display: "grid", gap: "1.25rem", gridTemplateColumns: "minmax(0,1fr) 280px", alignItems: "center" }} className="hero-grid">
          <div>
            <span className="chip" style={{ marginBottom: 12 }}>✨ Learn by watching</span>
            <h1 style={{ fontSize: "clamp(2rem, 4.4vw, 3.4rem)", lineHeight: 1.05, margin: "0 0 0.6rem" }}>
              See <span className="gradient-text">algorithms</span> as they think.
            </h1>
            <p style={{ margin: 0, color: "var(--muted-foreground)", maxWidth: 620, fontSize: "1.05rem" }}>
              Interactive, animated, step-by-step visualizations for every core data structure and algorithm. Built for curious learners and serious interview prep.
            </p>
            <div style={{ display: "flex", gap: 10, marginTop: 18, flexWrap: "wrap" }}>
              <Link to="/ds/array" className="btn-primary" style={{ textDecoration: "none" }}>Start with Arrays</Link>
              <Link to="/algo/sorting" className="btn-ghost" style={{ textDecoration: "none" }}>Watch Sorting</Link>
            </div>
          </div>
          <div style={{ position: "relative", height: 240 }} aria-hidden>
            {["▦","⛓","≣","⇆","🌳","↕","🔎"].map((g, i) => (
              <div
                key={i}
                className="glass animate-float"
                style={{
                  position: "absolute",
                  left: `${(i * 37) % 80}%`,
                  top: `${(i * 53) % 70}%`,
                  padding: "0.7rem 0.9rem",
                  fontSize: 22,
                  animationDelay: `${i * 0.4}s`,
                }}
              >{g}</div>
            ))}
          </div>
        </div>
        <style>{`@media (max-width: 800px){.hero-grid{grid-template-columns:1fr !important}.hero-grid > div:last-child{display:none}}`}</style>
      </section>

      {/* Stats */}
      <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: "0.75rem", marginBottom: "1.5rem" }}>
        <Stat k="Visualizers" v="13+" />
        <Stat k="Animations" v="60fps" />
        <Stat k="Step explanations" v="✓" />
        <Stat k="Open source feel" v="100%" />
      </section>

      {/* Featured */}
      <section>
        <h2 style={{ fontSize: "1.4rem", margin: "0 0 0.9rem" }}>Featured visualizers</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))", gap: "0.9rem" }}>
          {FEATURED.map((f, i) => (
            <Link
              key={f.to}
              to={f.to}
              className="glass animate-fade-up"
              style={{
                padding: "1.1rem",
                textDecoration: "none",
                color: "inherit",
                display: "flex", flexDirection: "column", gap: 8,
                transition: "transform 0.25s ease, box-shadow 0.25s ease",
                animationDelay: `${i * 60}ms`,
              }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "var(--shadow-elegant)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "var(--shadow-glass)"; }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 40, height: 40, borderRadius: 12, display: "grid", placeItems: "center", background: "var(--glass-strong)", fontSize: 20, color: f.tone }}>{f.icon}</div>
                <div style={{ fontWeight: 700 }}>{f.title}</div>
              </div>
              <p style={{ margin: 0, color: "var(--muted-foreground)", fontSize: 13 }}>{f.desc}</p>
              <span className="chip" style={{ alignSelf: "flex-start", marginTop: 4 }}>Open →</span>
            </Link>
          ))}
        </div>
      </section>

      <footer style={{ marginTop: "2.5rem", padding: "1rem 0", color: "var(--muted-foreground)", fontSize: 13, borderTop: "1px solid var(--color-border)" }}>
        © {new Date().getFullYear()} AlgoLab. Built for learners.
      </footer>
    </AppShell>
  );
}
