import { Link, useRouterState } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";

type NavItem = { to: string; label: string; icon: string };
type NavGroup = { title: string; items: NavItem[] };

const NAV: NavGroup[] = [
  {
    title: "Overview",
    items: [{ to: "/", label: "Home", icon: "🏠" }],
  },
  {
    title: "Data Structures",
    items: [
      { to: "/ds/array", label: "Arrays", icon: "▦" },
      { to: "/ds/linked-list", label: "Linked List", icon: "⛓" },
      { to: "/ds/stack", label: "Stack", icon: "≣" },
      { to: "/ds/queue", label: "Queue", icon: "⇆" },
      { to: "/ds/bst", label: "Binary Search Tree", icon: "🌳" },
    ],
  },
  {
    title: "Algorithms",
    items: [
      { to: "/algo/sorting", label: "Sorting", icon: "↕" },
      { to: "/algo/searching", label: "Searching", icon: "🔎" },
    ],
  },
];

export function AppShell({ children, title, subtitle }: { children: ReactNode; title?: string; subtitle?: string }) {
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      {/* Sidebar */}
      <aside
        className="glass-strong"
        style={{
          width: 264,
          padding: "1.25rem 0.9rem",
          position: "sticky",
          top: 0,
          height: "100vh",
          flexShrink: 0,
          borderRadius: 0,
          borderRight: "1px solid var(--color-border)",
          borderTop: 0,
          borderBottom: 0,
          borderLeft: 0,
          display: "flex",
          flexDirection: "column",
          gap: "1.2rem",
          transform: open ? "translateX(0)" : undefined,
          zIndex: 40,
        }}
        data-open={open}
        aria-label="Primary navigation"
      >
        <Link to="/" style={{ display: "flex", alignItems: "center", gap: 10, padding: "0 0.5rem", textDecoration: "none" }}>
          <div
            style={{
              width: 36, height: 36, borderRadius: 12,
              background: "var(--gradient-primary)",
              display: "grid", placeItems: "center", fontWeight: 800, color: "var(--primary-foreground)",
              boxShadow: "var(--shadow-elegant)",
            }}
          >Δ</div>
          <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.1 }}>
            <span style={{ fontWeight: 800, fontSize: 16 }}>AlgoLab</span>
            <span style={{ fontSize: 11, color: "var(--muted-foreground)" }}>Visualize DSA</span>
          </div>
        </Link>

        <nav style={{ display: "flex", flexDirection: "column", gap: "1rem", overflow: "auto" }}>
          {NAV.map((group) => (
            <div key={group.title}>
              <div style={{ padding: "0 0.6rem 0.4rem", fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--muted-foreground)" }}>
                {group.title}
              </div>
              <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 2 }}>
                {group.items.map((it) => {
                  const active = pathname === it.to;
                  return (
                    <li key={it.to}>
                      <Link
                        to={it.to}
                        onClick={() => setOpen(false)}
                        style={{
                          display: "flex", alignItems: "center", gap: 10,
                          padding: "0.55rem 0.7rem",
                          borderRadius: 12,
                          textDecoration: "none",
                          color: active ? "var(--foreground)" : "var(--muted-foreground)",
                          background: active ? "var(--glass-strong)" : "transparent",
                          border: active ? "1px solid var(--color-border)" : "1px solid transparent",
                          transition: "background 0.2s ease, color 0.2s ease, transform 0.2s ease",
                          fontWeight: active ? 600 : 500,
                        }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = "var(--glass)"; e.currentTarget.style.color = "var(--foreground)"; }}
                        onMouseLeave={(e) => { if (!active) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "var(--muted-foreground)"; } }}
                      >
                        <span aria-hidden style={{ width: 22, textAlign: "center" }}>{it.icon}</span>
                        <span>{it.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="glass" style={{ marginTop: "auto", padding: "0.9rem", fontSize: 12, color: "var(--muted-foreground)" }}>
          <div style={{ fontWeight: 600, color: "var(--foreground)", marginBottom: 4 }}>Pro tip</div>
          Use the speed slider to slow down any animation and read the step explanation.
        </div>
      </aside>

      <main style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        {/* Top bar */}
        <header
          className="glass"
          style={{
            position: "sticky", top: 0, zIndex: 30,
            display: "flex", alignItems: "center", gap: "0.75rem",
            padding: "0.7rem 1.1rem",
            borderRadius: 0,
            borderLeft: 0, borderRight: 0, borderTop: 0,
          }}
        >
          <button
            className="btn-ghost"
            onClick={() => setOpen((o) => !o)}
            aria-label="Toggle menu"
            style={{ padding: "0.45rem 0.7rem" }}
          >☰</button>
          <input className="input-glass" placeholder="Search topics, algorithms…" style={{ maxWidth: 360 }} />
          <div style={{ flex: 1 }} />
          <span className="chip">🔥 Daily streak · 3</span>
        </header>

        <div style={{ padding: "1.5rem 1.25rem 3rem", maxWidth: 1280, margin: "0 auto", width: "100%" }}>
          {(title || subtitle) && (
            <div className="animate-fade-up" style={{ marginBottom: "1.25rem" }}>
              {title && <h1 style={{ fontSize: "clamp(1.5rem, 2.4vw, 2.2rem)", margin: 0 }} className="gradient-text">{title}</h1>}
              {subtitle && <p style={{ margin: "0.35rem 0 0", color: "var(--muted-foreground)" }}>{subtitle}</p>}
            </div>
          )}
          {children}
        </div>
      </main>

      <style>{`
        @media (max-width: 900px) {
          aside[aria-label="Primary navigation"] {
            position: fixed; left: 0; top: 0;
            transform: translateX(-100%);
            transition: transform 0.25s ease;
          }
          aside[aria-label="Primary navigation"][data-open="true"] {
            transform: translateX(0);
          }
        }
      `}</style>
    </div>
  );
}