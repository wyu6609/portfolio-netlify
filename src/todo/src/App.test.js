import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import App from "./App";

beforeEach(() => localStorage.clear());
const click = name => fireEvent.click(screen.getByRole("button", { name }));
const type = (name, value) => fireEvent.change(screen.getByLabelText(name), { target: { value } });
const task = (text, completed = false) => ({ text, completed, createdAt: "1/1/2026" });
const saved = () => JSON.parse(localStorage.getItem("todos"));

test("adds and persists a task, exposes details and supports canceling an edit", () => {
  const sound = jest.fn();
  const view = render(<App btnSound={sound} />);
  type("New task", "Walk");
  click("Add");
  expect(sound).toHaveBeenCalledTimes(1);
  click("Edit Walk");
  type("Edit task", "Canceled");
  click("Cancel edit");
  view.unmount();
  render(<App />);
  click("Details for Walk");
  expect(screen.getByText(/^Added /)).toBeVisible();
  expect(saved()[0].text).toBe("Walk");
});

test("edits and toggles only the matching task when searching a filtered list", () => {
  localStorage.setItem("todos", JSON.stringify([task("First"), task("Second", true), task("Third", true)]));
  render(<App />);
  click(/^Completed/);
  click("Search tasks");
  type("Search tasks", "third");
  click("Edit Third");
  type("Edit task", "Third edited");
  click("Save task");
  fireEvent.click(screen.getByRole("checkbox", { name: "Third edited" }));
  expect(screen.getByText("No matching tasks")).toBeVisible();
  click("Show all tasks");
  expect(screen.getByRole("checkbox", { name: "Third edited" })).not.toBeChecked();
  expect(screen.getByRole("checkbox", { name: "Second" })).toBeChecked();
  expect(screen.getByRole("checkbox", { name: "First" })).not.toBeChecked();
});

test("edits and removes the right task on page two and returns to the last valid page", () => {
  const tasks = Array.from({ length: 6 }, (_, i) => task("Task " + i));
  localStorage.setItem("todos", JSON.stringify(tasks));
  render(<App />);
  click("Go to page 2");
  click("Edit Task 5");
  type("Edit task", "Last");
  click("Save task");
  click("Delete Last");
  expect(screen.getByText("Task 0")).toBeVisible();
  expect(saved().map(item => item.text)).toEqual(tasks.slice(0, 5).map(item => item.text));
});
