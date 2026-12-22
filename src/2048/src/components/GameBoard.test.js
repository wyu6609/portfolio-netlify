import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import GameBoard from "./GameBoard";

test("fits a full board, responds to the keyboard, undoes and saves the chosen theme", () => {
  render(<GameBoard />);
  const board = screen.getByRole("group", { name: "Game board" });
  const cells = Array.from(board.children);
  expect(cells).toHaveLength(16);
  const initial = cells.map(cell => cell.textContent);
  const start = initial.findIndex(Boolean);
  expect(start).toBeGreaterThanOrEqual(0);
  fireEvent.keyDown(window, { key: start % 4 === 0 ? "ArrowRight" : "ArrowLeft" });
  expect(cells.filter(cell => cell.textContent)).toHaveLength(2);
  fireEvent.click(screen.getByText("Undo"));
  expect(cells.map(cell => cell.textContent)).toEqual(initial);
  fireEvent.click(screen.getByLabelText("Dark mode"));
  expect(localStorage.getItem("darkMode")).toBe("true");
  expect(screen.getByLabelText("Light mode")).toBeVisible();
});
