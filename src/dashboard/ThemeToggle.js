import React from "react";

export function readThemeMode() {
  try {
    return localStorage.getItem("COLOR_MODE") === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

export default function ThemeToggle({ mode, onToggle }) {
  const dark = mode === "dark";
  return (
    <button type="button" role="switch" className="work-theme-toggle" aria-label="Night contrast"
      aria-checked={dark} title={dark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={onToggle}>
      <span className="work-theme-switch" aria-hidden="true" />
    </button>
  );
}
