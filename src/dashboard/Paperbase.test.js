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

test("a first visit starts blue and both homepage profile buttons open the right profiles", async () => {
  const open = jest.spyOn(window, "open").mockImplementation(() => null);
  await setup("/");
  expect(screen.queryByRole("button", { name: "Back to top" })).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Blue" })).toHaveAttribute("aria-pressed", "true");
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
  expect(play).toHaveBeenCalledTimes(2);
  fireEvent.click(screen.getByRole("link", { name: "View projects" }));
  expect(screen.queryByRole("button", { name: "Back to top" })).not.toBeInTheDocument();
  const footer = screen.getByRole("contentinfo");
  expect(within(footer).getByRole("link", { name: "GitHub" })).toBeVisible();
  expect(within(footer).getByRole("link", { name: "LinkedIn" })).toBeVisible();
  const accentColors = within(screen.getByRole("banner")).getByRole("group", { name: "Accent color" });
  expect(accentColors).toBeVisible();
  expect(within(screen.getByRole("banner")).queryByText("Accent")).not.toBeInTheDocument();
  expect(within(footer).queryByRole("group", { name: "Accent color" })).not.toBeInTheDocument();
  expect(within(accentColors).queryByText("Theme")).not.toBeInTheDocument();
});

test("site navigation keeps the clock, weather, theme and click sound across pages", async () => {
  localStorage.setItem("MAIN_COLOR", JSON.stringify("#c2185b"));
  await setup("/");
  expect(screen.getByRole("button", { name: "Pink" })).toHaveAttribute("aria-pressed", "true");
  const header = screen.getByRole("banner");
  fireEvent.click(screen.getByRole("link", { name: "View projects" }));
  expect(screen.getAllByRole("article")).toHaveLength(18);
  expect(screen.getByRole("main")).toHaveFocus();
  expect(screen.getByRole("banner")).toBe(header);
  expect(global.fetch).toHaveBeenCalledTimes(1);
  expect(play).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Purple" }));
  expect(play.mock.instances[0].src).toMatch(/\/sounds\/water_drop.mp3$/);
  expect(localStorage.getItem("MAIN_COLOR")).toBe(JSON.stringify("#5048e5"));
  expect(localStorage.getItem("SECONDARY_COLOR")).toBe(JSON.stringify("#a7a3f1"));
  fireEvent.click(screen.getByRole("link", { name: "Contact" }));
  expect(screen.getByRole("button", { name: "Purple" })).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByRole("textbox", { name: "Message" })).toBeVisible();
  expect(screen.getAllByRole("main")).toHaveLength(1);
});

test("direct project links and keyboard menus restore focus and close on outside interaction", async () => {
  await setup("/projects/");
  expect(screen.getAllByRole("article")).toHaveLength(18);
  expect(screen.queryByRole("button", { name: "Apps" })).not.toBeInTheDocument();
  expect(screen.queryByRole("region", { name: "Web apps" })).not.toBeInTheDocument();
  const weather = screen.getByRole("button", { name: /Weather, New York/ });
  fireEvent.click(weather);
  expect(weather).toHaveAttribute("aria-expanded", "true");
  fireEvent.pointerDown(screen.getByRole("main"));
  expect(weather).toHaveAttribute("aria-expanded", "false");
  fireEvent.click(screen.getByRole("button", { name: "Navigation" }));
  const menu = screen.getByRole("navigation", { name: "Mobile" });
  const mobileColors = within(menu).getByRole("group", { name: "Accent color" });
  expect(menu.lastElementChild).toContainElement(mobileColors);
  expect(within(menu).queryByText("Accent color")).not.toBeInTheDocument();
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

test("unknown paths and invalid saved colors recover without a blank screen", async () => {
  localStorage.setItem("MAIN_COLOR", "{bad data");
  await setup("/missing");
  expect(screen.getByRole("button", { name: "Blue" })).toHaveAttribute("aria-pressed", "true");
  fireEvent.click(screen.getByRole("link", { name: "Return home" }));
  expect(screen.getByRole("img", { name: "William Yu" })).toBeVisible();
});
