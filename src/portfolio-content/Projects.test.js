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
  expect(cards).toHaveLength(20);
  [["Gunsmith", "gunsmith"], ["Pearl Garage", "pearl-garage"]].forEach(([title, slug]) => {
    const card = screen.getByRole("heading", { name: title }).closest("article");
    const [live, source] = within(card).getAllByRole("link");
    expect(live).toHaveAttribute("href", "https://wyu6609.github.io/" + slug + "/");
    expect(source).toHaveAttribute("href", "https://github.com/wyu6609/" + slug);
  });
  expect(screen.getAllByText("Demo offline")).toHaveLength(4);
  expect(screen.getAllByText("Live demo")).toHaveLength(16);
  expect(screen.getAllByText("GitHub")).toHaveLength(20);
  const archived = screen.getByRole("heading", { name: "Dream." }).closest("article");
  expect(within(archived).getByText("Video")).toHaveAttribute("href", "https://youtu.be/bSJZU5kbhbM");
  expect(within(archived).getByText("GitHub")).toHaveAttribute("href", "https://github.com/wyu6609/Dream.");
  expect(within(archived).queryByText("Live demo")).not.toBeInTheDocument();
});

test("Anatomy Atlas matches the 3D project card pattern", () => {
  setup();
  const card = screen.getByRole("heading", { name: "Anatomy Atlas" }).closest("article");
  const [live, source] = within(card).getAllByRole("link");
  const image = within(card).getByRole("img", { name: /Anatomy Atlas/ });

  expect(screen.getAllByRole("article")[0]).toBe(card);
  expect(within(card).getByText("Explore interactive 3D human anatomy, separate cutaway layers, filter body systems, and replay motion studies.")).toBeInTheDocument();
  expect(image.getAttribute("src")).toContain("/anatomy.jpeg");
  expect(image).toHaveAttribute("width", "960");
  expect(image).toHaveAttribute("height", "540");
  expect(live).toHaveAttribute("href", "https://wyu6609.github.io/anatomy-atlas/");
  expect(source).toHaveAttribute("href", "https://github.com/wyu6609/anatomy-atlas");
});

test("category filters open as a menu and apply the selected category", () => {
  setup();
  const trigger = screen.getByRole("button", { name: "Filter by category, current: All" });
  expect(trigger).toHaveAttribute("aria-expanded", "false");
  fireEvent.click(trigger);
  fireEvent.keyDown(document, { key: "Escape" });
  expect(trigger).toHaveAttribute("aria-expanded", "false");
  expect(trigger).toHaveFocus();
  fireEvent.click(trigger);
  const options = screen.getByRole("group", { name: "Filter by category" });
  const games = within(options).getByRole("button", { name: "Games" });
  expect(games).toHaveAttribute("aria-pressed", "false");
  fireEvent.click(games);
  expect(screen.getByRole("button", { name: "Filter by category, current: Games" })).toHaveAttribute("aria-expanded", "false");
  expect(screen.getAllByRole("article")).toHaveLength(3);
});

test("site apps are presented as compact name-only cards", () => {
  setup();
  const section = screen.getByRole("region", { name: "Web apps" });
  fireEvent.click(screen.getByRole("button", { name: "Filter by category, current: All" }));
  expect(screen.getByRole("link", { name: "Jump to Web apps" })).toHaveAttribute("href", "#work-apps");
  expect(section).toHaveAttribute("id", "work-apps");
  const appLinks = within(section).getAllByRole("link");
  expect(appLinks).toHaveLength(6);
  [
    ["2048", "/2048"],
    ["Todo", "/Todo"],
    ["Fragments", "/fragments"],
    ["QR code generator", "/qr-code"],
    ["Device diagnostics", "/device-diagnostics"],
    ["Weather login", "/login"],
  ].forEach(([name, path]) => {
    expect(within(section).getByRole("link", { name })).toHaveAttribute("href", path);
  });
  expect(within(section).queryByRole("img")).not.toBeInTheDocument();
});

test("project card CTA links do not play button sounds", () => {
  const btnSound = jest.fn();
  render(
    <MemoryRouter initialEntries={["/projects"]}>
      <Projects btnSound={btnSound} />
    </MemoryRouter>
  );

  fireEvent.click(screen.getByRole("link", { name: "Open Anatomy Atlas" }));
  expect(btnSound).not.toHaveBeenCalled();
});

test("search, categories and layout work together and the empty state resets the filters", () => {
  setup();
  const click = name => fireEvent.click(screen.getByRole("button", { name }));
  const chooseCategory = name => {
    click(/Filter by category/);
    click(name);
  };
  const input = screen.getByRole("searchbox");
  chooseCategory("3D");
  expect(screen.getAllByRole("article")).toHaveLength(3);
  fireEvent.change(input, { target: { value: "Rav4" } });
  click("List view");
  expect(screen.getByRole("button", { name: "List view" })).toHaveAttribute("aria-pressed", "true");
  expect(screen.getAllByRole("article")).toHaveLength(1);
  expect(screen.getByRole("heading", { name: "Pearl Garage" })).toBeInTheDocument();
  chooseCategory("Games");
  expect(screen.getByText("No matching projects")).toBeInTheDocument();
  click("Show all projects");
  expect(input).toHaveFocus();
  expect(input).toHaveValue("");
  expect(screen.getAllByRole("article")).toHaveLength(20);
  fireEvent.change(input, { target: { value: "pokedex" } });
  expect(screen.getAllByRole("article")).toHaveLength(2);
});
