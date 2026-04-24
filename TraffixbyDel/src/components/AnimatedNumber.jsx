import { useState, useEffect, useRef } from "react";

export function AnimatedNumber({ value, style }) {
  const [display, setDisplay] = useState(value ?? 0);
  const prev = useRef(value ?? 0);

  useEffect(() => {
    if (value == null || value === prev.current) return;
    const start = prev.current;
    const end = value;
    const steps = 20;
    let step = 0;
    const id = setInterval(() => {
      step++;
      const t = step / steps;
      const eased = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
      setDisplay(Math.round(start + (end - start) * eased));
      if (step >= steps) {
        clearInterval(id);
        prev.current = end;
      }
    }, 30);
    return () => clearInterval(id);
  }, [value]);

  return <span style={style}>{display}</span>;
}
