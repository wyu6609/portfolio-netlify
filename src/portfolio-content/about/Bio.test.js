import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { MemoryRouter } from "react-router-dom";
import portrait from "../../images/avatar-will.webp";
import Bio from "./Bio";

test("shows William's photo and introduction without playing sounds on CTA links", () => {
  const btnSound = jest.fn();
  render(
    <MemoryRouter>
      <Bio btnSound={btnSound} />
    </MemoryRouter>
  );

  expect(screen.getByRole("img", { name: "William Yu" })).toHaveAttribute("src", portrait);
  expect(screen.getByText("Building out of curiosity.")).toBeVisible();
  expect(screen.getByText(/Building interactive applications and exploring what's possible with AI-assisted development\./)).toBeVisible();
  const simulation = screen.getByRole("link", { name: /Simulation View Explore my 3D apartment/ });
  expect(simulation).toBeVisible();
  expect(simulation).toHaveAttribute("href", "https://wyu6609.github.io/simulation/");
  expect(screen.getByText(/LLM APIs, RAG pipelines/)).toBeVisible();
  expect(screen.getByText(/OpenAI API, streaming AI interfaces/)).toBeVisible();
  const projects = screen.getByRole("link", { name: "View projects" });
  expect(projects).toHaveAttribute("href", "/projects");
  expect(screen.queryByRole("link", { name: "Resume" })).not.toBeInTheDocument();
  fireEvent.click(projects);
  expect(btnSound).not.toHaveBeenCalled();
});

test("adds a subtle mobile portrait parallax and clears it when reduced motion is enabled", () => {
  const originalMatchMedia = window.matchMedia;
  const originalRequestAnimationFrame = window.requestAnimationFrame;
  const originalCancelAnimationFrame = window.cancelAnimationFrame;
  const originalInnerHeight = window.innerHeight;
  let motionChange;
  let top = 100;
  const frames = [];
  const media = {
    matches: true,
    addEventListener: jest.fn((_, listener) => { motionChange = listener; }),
    removeEventListener: jest.fn(),
  };
  window.matchMedia = jest.fn(() => media);
  window.requestAnimationFrame = jest.fn(callback => {
    frames.push(callback);
    return frames.length;
  });
  window.cancelAnimationFrame = jest.fn();
  Object.defineProperty(window, "innerHeight", { configurable: true, value: 600 });
  const originalGetBoundingClientRect = HTMLElement.prototype.getBoundingClientRect;
  const getBoundingClientRect = jest.spyOn(HTMLElement.prototype, "getBoundingClientRect")
    .mockImplementation(function () {
      if (this.classList.contains("bio-portrait")) {
        return { top, height: 200, bottom: top + 200, left: 0, right: 200, width: 200 };
      }
      return originalGetBoundingClientRect.call(this);
    });

  const view = render(
    <MemoryRouter>
      <Bio btnSound={jest.fn()} />
    </MemoryRouter>
  );
  const portraitFrame = view.container.querySelector(".bio-portrait");

  frames.shift()();
  expect(portraitFrame.style.getPropertyValue("--portrait-parallax-y")).toBe("4px");

  top = 0;
  fireEvent.scroll(window);
  frames.shift()();
  expect(portraitFrame.style.getPropertyValue("--portrait-parallax-y")).toBe("8px");

  media.matches = false;
  motionChange();
  expect(portraitFrame.style.getPropertyValue("--portrait-parallax-y")).toBe("");

  view.unmount();
  getBoundingClientRect.mockRestore();
  if (originalMatchMedia) window.matchMedia = originalMatchMedia;
  else delete window.matchMedia;
  if (originalRequestAnimationFrame) window.requestAnimationFrame = originalRequestAnimationFrame;
  else delete window.requestAnimationFrame;
  if (originalCancelAnimationFrame) window.cancelAnimationFrame = originalCancelAnimationFrame;
  else delete window.cancelAnimationFrame;
  Object.defineProperty(window, "innerHeight", { configurable: true, value: originalInnerHeight });
});
