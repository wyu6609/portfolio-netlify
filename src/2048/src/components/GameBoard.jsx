import React, { useState, useRef, useEffect, useCallback } from "react";
import { Box } from "@mui/material";
import anime from "animejs";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Tile from "./Tile";
import ScoreBoard from "./ScoreBoard";
import Controls from "./Controls";
import { generateEmptyBoard, addRandomTile, moveTiles } from "../utils/gameLogic";

const startBoard = () => addRandomTile(generateEmptyBoard());
const keys = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down" };
const isOver = board => !board.flat().includes(null) &&
  Object.values(keys).every(direction => !moveTiles(board, direction).moved);

export default function GameBoard({ btnSound = () => {} }) {
  const [board, setBoard] = useState(startBoard);
  const [history, setHistory] = useState([]);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => Number(localStorage.getItem("highScore")) || 0);
  const [isDarkMode, setDark] = useState(() => localStorage.getItem("darkMode") === "true");
  const touch = useRef(null);
  const grid = useRef(null);

  const saveScore = useCallback(points => {
    if (points > highScore) {
      setHighScore(points);
      localStorage.setItem("highScore", String(points));
      toast.success("New high score! " + points + " points.");
    } else if (points) {
      toast.info("You scored " + points + " points.");
    }
  }, [highScore]);

  const move = useCallback(direction => {
    const { newBoard, score: gain, moved } = moveTiles(board, direction);
    if (!moved) return;
    setHistory(past => [...past, { board, score }]);
    const next = addRandomTile(newBoard);
    setBoard(next);
    setScore(score + gain);
    if (!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      anime({ targets: grid.current.children, scale: [0.9, 1], duration: 160, easing: "easeOutQuad" });
    }
    if (isOver(next)) {
      saveScore(score + gain);
      toast.info("Game over. No moves left.");
    }
  }, [board, score, saveScore]);

  useEffect(() => {
    function onKey(event) {
      if (!keys[event.key] || event.altKey || event.metaKey || event.ctrlKey ||
          document.querySelector('header [aria-expanded="true"]')) return;
      event.preventDefault();
      move(keys[event.key]);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [move]);

  function swipe(event) {
    if (!touch.current) return;
    const dx = event.changedTouches[0].clientX - touch.current.clientX;
    const dy = event.changedTouches[0].clientY - touch.current.clientY;
    touch.current = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 30) return;
    if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? "right" : "left");
    else move(dy > 0 ? "down" : "up");
  }

  function undo() {
    const previous = history[history.length - 1];
    if (!previous) return;
    btnSound();
    setBoard(previous.board);
    setScore(previous.score);
    setHistory(history.slice(0, -1));
  }

  function reset() {
    btnSound();
    if (!isOver(board)) saveScore(score);
    setBoard(startBoard());
    setHistory([]);
    setScore(0);
  }

  function toggleTheme() {
    btnSound();
    setDark(!isDarkMode);
    localStorage.setItem("darkMode", String(!isDarkMode));
  }

  return (
    <Box sx={{
      display: "flex", flexDirection: "column", alignItems: "center", gap: 1.5,
      width: "min(100%, 420px)", mx: "auto", p: { xs: 1.5, sm: 2.5 },
      borderRadius: "18px", border: "1px solid var(--edge)",
      backgroundColor: isDarkMode ? "#202838" : "#fff", color: isDarkMode ? "#fff" : "var(--ink)",
    }}>
      <ToastContainer autoClose={3000} />
      <ScoreBoard score={score} highScore={highScore} />
      <Box ref={grid} role="group" aria-label="Game board"
        onTouchStart={event => { touch.current = event.touches.length === 1 ? event.touches[0] : null; }}
        onTouchEnd={swipe} onTouchCancel={() => { touch.current = null; }}
        sx={{
          touchAction: "none", width: "100%", display: "grid", gridTemplateColumns: "repeat(4,minmax(0,1fr))",
          gap: 1, padding: 1, backgroundColor: isDarkMode ? "#48526a" : "#b5a99c", borderRadius: "14px",
        }}>
        {board.flat().map((value, i) => <Tile key={i} value={value} />)}
      </Box>
      <small>Swipe or use the arrow keys to merge tiles.</small>
      <Controls onReset={reset} onUndo={undo} canUndo={!!history.length}
        isDarkMode={isDarkMode} toggleTheme={toggleTheme} />
    </Box>
  );
}
