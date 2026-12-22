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
  expect(screen.getByText("JPMorgan Chase")).toBeVisible();
  expect(screen.getByText(/Outside of work, I enjoy exploring what’s possible with AI agents, 3D simulations, and browser-based games\./)).toBeVisible();
  expect(screen.getByText(/LLM APIs, RAG pipelines/)).toBeVisible();
  expect(screen.getByText(/OpenAI API, streaming AI interfaces/)).toBeVisible();
  const projects = screen.getByRole("link", { name: "View projects" });
  expect(projects).toHaveAttribute("href", "/projects");
  expect(screen.queryByRole("link", { name: "Resume" })).not.toBeInTheDocument();
  fireEvent.click(projects);
  expect(btnSound).not.toHaveBeenCalled();
});
