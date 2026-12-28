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
  [["Simulation View", "simulation"], ["Gunsmith", "gunsmith"], ["AutoSchema3D", "AutoSchema3D"]].forEach(([title, slug]) => {
    const card = screen.getByRole("heading", { name: title }).closest("article");
    const [live, source] = within(card).getAllByRole("link");
    expect(live).toHaveAttribute("href", "https://wyu6609.github.io/" + slug + "/");
    expect(source).toHaveAttribute("href", "https://github.com/wyu6609/" + slug);
  });
  expect(screen.getAllByText("Demo offline")).toHaveLength(4);
  expect(screen.getAllByText("Live demo")).toHaveLength(14);
  expect(screen.getAllByText("GitHub")).toHaveLength(19);
  const archived = screen.getByRole("heading", { name: "Dream." }).closest("article");
  expect(within(archived).getByText("GitHub")).toHaveAttribute("href", "https://github.com/wyu6609/Dream.");
  expect(within(archived).queryByText("Live demo")).not.toBeInTheDocument();
});

test("features the apartment once, with a decorative preview and one launch link", () => {
  setup();
  const banner = screen.getAllByRole("article")[0];
  const link = within(banner).getByRole("link", { name: "Open Simulation View" });
  const clip = banner.querySelector("video");
  expect(clip).toHaveAttribute("poster", expect.stringContaining("apartment-preview"));
  expect(clip).toHaveAttribute("autoplay");
  expect(clip).not.toHaveAttribute("loop");
  expect(clip).not.toHaveAttribute("controls");
  expect(within(banner).queryByRole("button")).not.toBeInTheDocument();
  fireEvent.error(clip);
  expect(banner.querySelector("img")).toHaveAttribute("src", expect.stringContaining("apartment-preview"));
  expect(link).toBeVisible();
  expect(within(banner).getByText("Step inside my 3D desk setup")).toBeVisible();
  for (const value of ["desk setup", "apartment", "Jersey City"]) {
    fireEvent.change(screen.getByRole("searchbox"), { target: { value } });
    expect(screen.getAllByRole("article")).toHaveLength(1);
    expect(screen.getByRole("heading", { name: "Simulation View" })).toBeVisible();
  }
});

test("project cards omit supplemental video links", () => {
  setup();
  screen.getAllByRole("article").forEach(card => {
    expect(within(card).queryByRole("link", { name: /video/i })).not.toBeInTheDocument();
  });
});

test("the AutoSchema3D card uses the new preview and is discoverable by both vehicles", () => {
  setup();
  const input = screen.getByRole("searchbox");
  for (const value of ["RAV4", "Juniper", "exploded view"]) {
    fireEvent.change(input, { target: { value } });
    const card = screen.getByRole("heading", { name: "AutoSchema3D" }).closest("article");
    expect(within(card).getByAltText(/AutoSchema3D on a MacBook/)).toHaveAttribute(
      "src", expect.stringContaining("/autoschema3d-laptop-transparent.webp")
    );
  }
});

test("Anatomy Atlas matches the 3D project card pattern", () => {
  setup();
  const card = screen.getByRole("heading", { name: "Anatomy Atlas" }).closest("article");
  const [live, source] = within(card).getAllByRole("link");
  const image = within(card).getByRole("img", { name: /Anatomy Atlas/ });

  expect(screen.getAllByRole("article").slice(0, 4).map(project =>
    within(project).getByRole("heading", { level: 2 }).textContent
  )).toEqual(["Simulation View", "AutoSchema3D", "Gunsmith", "Anatomy Atlas"]);
  expect(within(card).getByText("Explore interactive 3D human anatomy, separate cutaway layers, filter body systems, and replay motion studies.")).toBeInTheDocument();
  expect(image.getAttribute("src")).toContain("/anatomy-transparent.webp");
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
  expect(screen.getByRole("heading", { name: "Violet Pocket SP" })).toBeVisible();
  expect(screen.queryByRole("heading", { name: "AutoSchema3D" })).not.toBeInTheDocument();
});

test("keeps the same Simulation banner first in every category and layout", () => {
  setup();
  const banner = screen.getByRole("heading", { name: "Simulation View" }).closest("article");
  for (const layout of ["Grid view", "List view"]) {
    fireEvent.click(screen.getByRole("button", { name: layout }));
    for (const name of ["Games", "3D", "AI", "Web apps", "All"]) {
      fireEvent.click(screen.getByRole("button", { name: /Filter by category, current/ }));
      fireEvent.click(screen.getByRole("button", { name }));
      expect(screen.getAllByRole("article")[0]).toBe(banner);
      expect(screen.getByRole("link", { name: "Open Simulation View" })).toBeVisible();
    }
  }
});

test("projects page omits app links and the app filter-menu shortcut", () => {
  setup();
  fireEvent.click(screen.getByRole("button", { name: "Filter by category, current: All" }));
  expect(screen.queryByRole("link", { name: "Jump to Web apps" })).not.toBeInTheDocument();
  expect(screen.queryByRole("region", { name: "Web apps" })).not.toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "2048" })).not.toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "Todo" })).not.toBeInTheDocument();
  expect(screen.getAllByRole("article")).toHaveLength(19);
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
  expect(screen.getAllByRole("article")).toHaveLength(4);
  expect(screen.getByRole("heading", { name: "Simulation View" })).toBeVisible();
  fireEvent.change(input, { target: { value: "Rav4" } });
  click("List view");
  expect(screen.getByRole("button", { name: "List view" })).toHaveAttribute("aria-pressed", "true");
  expect(screen.getAllByRole("article")).toHaveLength(1);
  expect(screen.getByRole("heading", { name: "AutoSchema3D" })).toBeInTheDocument();
  chooseCategory("Games");
  expect(screen.getByText("No matching projects")).toBeInTheDocument();
  click("Show all projects");
  expect(input).toHaveFocus();
  expect(input).toHaveValue("");
  expect(screen.getAllByRole("article")).toHaveLength(19);
  fireEvent.change(input, { target: { value: "pokedex" } });
  expect(screen.getAllByRole("article")).toHaveLength(2);
});
