import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import "@testing-library/jest-dom";
import { MemoryRouter } from "react-router-dom";
import Projects from "./Projects";

function setup() {
  render(
    <MemoryRouter initialEntries={["/projects"]}>
      <Projects btnSound={jest.fn()} />
    </MemoryRouter>
  );
}

test("preserves all projects, featured destinations and independent source links", () => {
  setup();
  const cards = screen.getAllByRole("article");
  expect(cards).toHaveLength(19);
  ["gunsmith", "pearl-garage"].forEach((slug, i) => {
    const [live, source] = within(cards[i]).getAllByRole("link");
    expect(live).toHaveAttribute("href", "https://wyu6609.github.io/" + slug + "/");
    expect(source).toHaveAttribute("href", "https://github.com/wyu6609/" + slug);
  });
  expect(screen.getAllByText("Demo offline")).toHaveLength(4);
  expect(screen.getAllByText("Live demo")).toHaveLength(15);
  expect(screen.getAllByText("GitHub")).toHaveLength(19);
  const archived = screen.getByRole("heading", { name: "Dream." }).closest("article");
  expect(within(archived).getByText("Video")).toHaveAttribute("href", "https://youtu.be/bSJZU5kbhbM");
  expect(within(archived).getByText("GitHub")).toHaveAttribute("href", "https://github.com/wyu6609/Dream.");
  expect(within(archived).queryByText("Live demo")).not.toBeInTheDocument();
});

test("search, categories and layout work together and the empty state resets the filters", () => {
  setup();
  const click = name => fireEvent.click(screen.getByRole("button", { name }));
  const input = screen.getByRole("searchbox");
  click("3D");
  expect(screen.getAllByRole("article")).toHaveLength(2);
  fireEvent.change(input, { target: { value: "Rav4" } });
  click("List view");
  expect(screen.getByRole("button", { name: "List view" })).toHaveAttribute("aria-pressed", "true");
  expect(screen.getAllByRole("article")).toHaveLength(1);
  expect(screen.getByRole("heading", { name: "Pearl Garage" })).toBeInTheDocument();
  click("Games");
  expect(screen.getByText("No matching projects")).toBeInTheDocument();
  click("Show all projects");
  expect(input).toHaveFocus();
  expect(input).toHaveValue("");
  expect(screen.getAllByRole("article")).toHaveLength(19);
  fireEvent.change(input, { target: { value: "pokedex" } });
  expect(screen.getAllByRole("article")).toHaveLength(2);
});
