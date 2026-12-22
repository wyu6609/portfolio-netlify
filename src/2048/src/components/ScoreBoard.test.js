import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import ScoreBoard from "./ScoreBoard";

test("displays separate current and high scores", () => {
  render(<ScoreBoard score={12} highScore={64} />);
  expect(screen.getByText("Score 12")).toBeVisible();
  expect(screen.getByText("High score 64")).toBeVisible();
});
