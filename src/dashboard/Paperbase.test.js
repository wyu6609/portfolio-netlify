import { fireEvent, render, screen, within } from "@testing-library/react";
import "@testing-library/jest-dom";
import { MemoryRouter } from "react-router-dom";
import Paperbase from "./Paperbase";

const fetchBefore = global.fetch;
let play;

beforeEach(() => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: true, json: async () => ({ name: "New York", main: { temp: 42 }, weather: [{ main: "Clouds" }] })
  });
  play = jest.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
  jest.spyOn(window, "scrollTo").mockImplementation(() => {});
});

afterEach(() => {
  global.fetch = fetchBefore;
  jest.restoreAllMocks();
  localStorage.clear();
});

async function setup(url) {
  const result = render(<MemoryRouter initialEntries={[url]}><Paperbase /></MemoryRouter>);
  await screen.findByRole("button", { name: /Weather, New York/ });
  return result;
}

test("only an embedded, unhandled Escape requests a simulation exit", async () => {
  const postMessage = jest.fn();
  const frame = jest.spyOn(window, "requestAnimationFrame").mockImplementation(fn => { fn(); return 1; });
  const standalone = await setup("/");
  fireEvent.keyDown(window, { key: "Escape" });
  expect(frame).not.toHaveBeenCalled();
  standalone.unmount();
  jest.spyOn(window, "parent", "get").mockReturnValue({ postMessage });
  const embedded = await setup("/");
  fireEvent.click(screen.getByRole("button", { name: "Navigation" }));
  postMessage.mockClear();
  fireEvent.keyDown(document, { key: "Escape" });
  fireEvent.keyDown(document, { key: "Escape", repeat: true });
  fireEvent.keyDown(document, { key: "Enter" });
  expect(postMessage).not.toHaveBeenCalled();
  fireEvent.keyDown(document, { key: "Escape" });
  expect(postMessage.mock.calls).toEqual([["simulation:escape", "https://wyu6609.github.io"]]);
  embedded.unmount();
  fireEvent.keyDown(document, { key: "Escape" });
  expect(postMessage).toHaveBeenCalledTimes(1);
});

test("embedded Z toggles the reader without intercepting typing, repeat, menus or undo", async () => {
  const postMessage = jest.fn();
  jest.spyOn(window, "requestAnimationFrame").mockImplementation(fn => { fn(); return 1; });
  jest.spyOn(window, "parent", "get").mockReturnValue({ postMessage });
  const { container } = await setup("/");
  const field = document.createElement("input");
  container.appendChild(field);
  const z = { key: "z", code: "KeyZ" };
  fireEvent.keyDown(field, z);
  fireEvent.keyDown(window, { ...z, repeat: true });
  fireEvent.keyDown(window, { ...z, ctrlKey: true });
  fireEvent.keyDown(window, { ...z, metaKey: true });
  expect(postMessage).not.toHaveBeenCalled();
  fireEvent.keyDown(window, z);
  expect(postMessage.mock.calls).toEqual([["simulation:zoom", "https://wyu6609.github.io"]]);
  fireEvent.click(screen.getByRole("button", { name: "Navigation" }));
  postMessage.mockClear();
  fireEvent.keyDown(window, z);
  expect(postMessage).not.toHaveBeenCalled();
});

test("only embedded buttons and links signal a click to the simulation", async () => {
  const postMessage = jest.spyOn(window, "postMessage").mockImplementation(() => {});
  const standalone = await setup("/");
  fireEvent.click(screen.getByRole("switch", { name: "Night contrast" }));
  expect(postMessage).not.toHaveBeenCalled();
  standalone.unmount();

  jest.spyOn(window, "parent", "get").mockReturnValue({ postMessage });
  await setup("/");
  fireEvent.click(screen.getByRole("main"));
  fireEvent.click(screen.getByRole("switch", { name: "Night contrast" }).firstElementChild);
  fireEvent.click(screen.getByRole("link", { name: "View projects" }));
  expect(postMessage.mock.calls).toEqual([
    ["simulation:click", "https://wyu6609.github.io"],
    ["simulation:click", "https://wyu6609.github.io"],
  ]);
  expect(screen.getByRole("heading", { name: /Projects/ })).toBeVisible();
});

test("a first visit uses the blue accent and the theme toggle while both profiles open correctly", async () => {
  const open = jest.spyOn(window, "open").mockImplementation(() => null);
  await setup("/");
  expect(screen.queryByRole("button", { name: "Back to top" })).not.toBeInTheDocument();
  const page = document.querySelector(".work-page");
  expect(page).toHaveAttribute("data-theme", "light");
  expect(page.style.getPropertyValue("--accent")).toBe("#1976d2");
  expect(screen.getByRole("switch", { name: "Night contrast" })).toHaveAttribute("aria-checked", "false");
  expect(screen.queryByRole("group", { name: "Accent color" })).not.toBeInTheDocument();
  const brand = screen.getByRole("link", { name: "William Yu" });
  expect(brand).toHaveAttribute("href", "/");
  expect(brand).not.toHaveTextContent("William Yu");
  const profiles = screen.getByRole("group", { name: "Professional profiles" });
  expect(screen.getByRole("main")).toContainElement(profiles);
  for (const [name, href] of [
    ["GitHub", "https://github.com/wyu6609"],
    ["LinkedIn", "https://www.linkedin.com/in/will-yu-56b101a8/"],
  ]) {
    const button = screen.getByRole("button", { name });
    expect(profiles).toContainElement(button);
    expect(screen.queryByRole("link", { name })).toBeNull();
    fireEvent.click(button);
    expect(open).toHaveBeenLastCalledWith(href, "_blank", "noopener,noreferrer");
  }
  expect(play).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("link", { name: "View projects" }));
  expect(screen.queryByRole("button", { name: "Back to top" })).not.toBeInTheDocument();
  const footer = screen.getByRole("contentinfo");
  expect(within(footer).getByRole("link", { name: "GitHub" })).toBeVisible();
  expect(within(footer).getByRole("link", { name: "LinkedIn" })).toBeVisible();
  expect(within(screen.getByRole("banner")).getByRole("switch", { name: "Night contrast" })).toBeVisible();
  expect(within(footer).queryByRole("switch", { name: "Night contrast" })).not.toBeInTheDocument();
});

test("theme preference persists through navigation while the blue accent remains fixed", async () => {
  localStorage.setItem("MAIN_COLOR", JSON.stringify("#c2185b"));
  await setup("/");
  const themeToggle = screen.getByRole("switch", { name: "Night contrast" });
  fireEvent.click(themeToggle);
  expect(themeToggle).toHaveAttribute("aria-checked", "true");
  expect(document.querySelector(".work-page")).toHaveAttribute("data-theme", "dark");
  expect(localStorage.getItem("COLOR_MODE")).toBe("dark");
  expect(document.querySelector(".work-page").style.getPropertyValue("--accent")).toBe("#1976d2");
  const header = screen.getByRole("banner");
  fireEvent.click(screen.getByRole("link", { name: "View projects" }));
  expect(screen.getAllByRole("article")).toHaveLength(19);
  expect(screen.getByRole("main")).toHaveFocus();
  expect(screen.getByRole("banner")).toBe(header);
  expect(global.fetch).toHaveBeenCalledTimes(1);
  expect(play).not.toHaveBeenCalled();
  expect(document.querySelector(".work-page")).toHaveAttribute("data-theme", "dark");
  fireEvent.click(themeToggle);
  expect(document.querySelector(".work-page")).toHaveAttribute("data-theme", "light");
  expect(localStorage.getItem("COLOR_MODE")).toBe("light");
  expect(play).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("link", { name: "Contact" }));
  expect(document.querySelector(".work-page")).toHaveAttribute("data-theme", "light");
  expect(screen.getByRole("textbox", { name: "Message" })).toBeVisible();
  expect(screen.getAllByRole("main")).toHaveLength(1);
  expect(play).not.toHaveBeenCalled();
});

test("direct project links and keyboard menus restore focus and close on outside interaction", async () => {
  await setup("/projects/");
  expect(screen.getAllByRole("article")).toHaveLength(19);
  expect(screen.queryByRole("button", { name: "Apps" })).not.toBeInTheDocument();
  expect(screen.queryByRole("region", { name: "Web apps" })).not.toBeInTheDocument();
  const weather = screen.getByRole("button", { name: /Weather, New York/ });
  fireEvent.click(weather);
  expect(weather).toHaveAttribute("aria-expanded", "true");
  fireEvent.pointerDown(screen.getByRole("main"));
  expect(weather).toHaveAttribute("aria-expanded", "false");
  fireEvent.click(screen.getByRole("button", { name: "Navigation" }));
  const menu = screen.getByRole("navigation", { name: "Mobile" });
  expect(within(menu).queryByRole("group", { name: "Accent color" })).not.toBeInTheDocument();
  expect(within(menu).queryByRole("switch", { name: "Night contrast" })).not.toBeInTheDocument();
  expect(screen.getByRole("switch", { name: "Night contrast" })).toBeVisible();
  fireEvent.keyDown(menu, { key: "Escape" });
  expect(menu).not.toBeVisible();
  expect(screen.getByRole("button", { name: "Navigation" })).toHaveFocus();
  fireEvent.click(screen.getByRole("button", { name: "Navigation" }));
  fireEvent.click(within(menu).getByRole("link", { name: "Blog" }));
  expect(menu).not.toBeVisible();
  expect(screen.getAllByRole("article")).toHaveLength(5);
});

test("app pages provide a link back to Projects", async () => {
  await setup("/2048");
  const returnLink = screen.getByRole("link", { name: "Back to projects" });
  expect(returnLink).toHaveAttribute("href", "/projects");
  fireEvent.click(returnLink);
  expect(await screen.findByRole("heading", { name: /Projects/ })).toBeVisible();
});

test("unknown paths and invalid saved theme modes recover without a blank screen", async () => {
  localStorage.setItem("COLOR_MODE", "ultraviolet");
  await setup("/missing");
  expect(document.querySelector(".work-page")).toHaveAttribute("data-theme", "light");
  expect(screen.getByRole("switch", { name: "Night contrast" })).toHaveAttribute("aria-checked", "false");
  fireEvent.click(screen.getByRole("link", { name: "Return home" }));
  expect(screen.getByRole("img", { name: "William Yu" })).toBeVisible();
});
