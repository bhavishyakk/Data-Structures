import type { ReactNode } from "react";

export function VizPanel({
  controls,
  visualization,
  info,
}: {
  controls: ReactNode;
  visualization: ReactNode;
  info: ReactNode;
}) {
  return (
    <div
      style={{
        display: "grid",
        gap: "1rem",
        gridTemplateColumns: "minmax(0, 1fr) 320px",
      }}
      className="viz-grid"
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "1rem", minWidth: 0 }}>
        <section className="glass" style={{ padding: "1rem 1.1rem" }}>{controls}</section>
        <section className="glass-strong" style={{ padding: "1.25rem", minHeight: 360 }}>{visualization}</section>
      </div>
      <aside className="glass" style={{ padding: "1.1rem", alignSelf: "start", position: "sticky", top: 80, maxHeight: "calc(100vh - 100px)", overflow: "auto" }}>
        {info}
      </aside>
      <style>{`@media (max-width: 1024px) { .viz-grid { grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
}

export function InfoBlock({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div style={{ marginBottom: "1rem" }}>
      <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--muted-foreground)", marginBottom: 4 }}>{title}</div>
      <div style={{ fontSize: 14, lineHeight: 1.55 }}>{children}</div>
    </div>
  );
}

export function ComplexityRow({ time, space }: { time: string; space: string }) {
  return (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 6 }}>
      <span className="chip">⏱ Time: {time}</span>
      <span className="chip">💾 Space: {space}</span>
    </div>
  );
}