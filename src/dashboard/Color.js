import React from "react";

const defaultTheme = { name: "Blue", mainColor: "#1976d2", secondaryColor: "#84baf0", ink: "#155eae" };
export const colorPalette = [
  defaultTheme,
  { name: "Green", mainColor: "#00ab55", secondaryColor: "#55ffa9", ink: "#047443" },
  { name: "Orange", mainColor: "#f57c00", secondaryColor: "#ffbd7a", ink: "#ac4f02" },
  { name: "Pink", mainColor: "#c2185b", secondaryColor: "#ee7da9", ink: "#a4124c" },
  { name: "Purple", mainColor: "#5048e5", secondaryColor: "#a7a3f1", ink: "#443bca" },
];

export function readTheme() {
  try {
    const saved = JSON.parse(localStorage.getItem("MAIN_COLOR"));
    return colorPalette.find(color => color.mainColor === saved) || defaultTheme;
  } catch {
    return defaultTheme;
  }
}

export default function Color({ selected, onChange }) {
  return (
    <div role="group" aria-label="Accent color">
      <span className="theme-label">Theme</span>
      {colorPalette.map(color => (
        <button key={color.name} type="button" aria-label={color.name}
          title={color.name} aria-pressed={selected === color}
          style={{ "--swatch": color.mainColor }} onClick={() => onChange(color)} />
      ))}
    </div>
  );
}
