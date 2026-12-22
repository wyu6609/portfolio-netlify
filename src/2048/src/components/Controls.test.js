import { fireEvent, render, screen } from "@testing-library/react";
import Controls from "./Controls";

test("reset, undo, and theme buttons activate their own actions", () => {
  const onReset = jest.fn(), onUndo = jest.fn(), toggleTheme = jest.fn();
  render(<Controls {...{onReset, onUndo, toggleTheme}} />);
  for (const name of ["Reset", "Undo", "Dark mode"]) {
    fireEvent.click(screen.getByRole("button", { name }));
  }
  for (const handler of [onReset, onUndo, toggleTheme]) expect(handler).toHaveBeenCalledTimes(1);
});
