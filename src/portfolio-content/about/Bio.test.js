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
  expect(screen.getByText("Engineer-led, AI-assisted")).toBeVisible();
  expect(screen.getByText("JPMorgan Chase")).toBeVisible();
  expect(screen.getByText(/LLM APIs, RAG pipelines/)).toBeVisible();
  expect(screen.getByText(/OpenAI API, streaming AI interfaces/)).toBeVisible();
  const projects = screen.getByRole("link", { name: "View projects" });
  const resume = screen.getByRole("link", { name: "Resume" });
  expect(projects).toHaveAttribute("href", "/projects");
  expect(resume).toHaveAttribute("href", "/resume");
  fireEvent.click(projects);
  fireEvent.click(resume);
  expect(btnSound).not.toHaveBeenCalled();
});
