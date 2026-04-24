import React from "react";

export function GlassCard({ children, t, style = {}, onClick }) {
  return (
    <div
      onClick={onClick}
      style={{
        background: t.surface,
        backdropFilter: t.glassBlur,
        WebkitBackdropFilter: t.glassBlur,
        border: `1px solid ${t.border}`,
        borderRadius: 20,
        padding: "16px 18px",
        boxShadow: `0 2px 12px ${t.shadow}, inset 0 1px 0 rgba(255,255,255,0.15)`,
        transition: "background 0.4s ease",
        cursor: onClick ? "pointer" : "default",
        ...style,
      }}
    >
      {children}
    </div>
  );
}
