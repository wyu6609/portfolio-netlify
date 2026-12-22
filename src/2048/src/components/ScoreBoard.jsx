import { Box } from "@mui/material";

export default function ScoreBoard({ score, highScore }) {
  return (
    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
      <h1 style={{ margin: 0, fontSize: "clamp(30px, 6vw, 44px)", letterSpacing: "-0.06em" }}>2048</h1>
      <div style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
        <strong aria-live="polite">Score {score}</strong>
        <div style={{ fontSize: 13 }}>High score {highScore}</div>
      </div>
    </Box>
  );
}
