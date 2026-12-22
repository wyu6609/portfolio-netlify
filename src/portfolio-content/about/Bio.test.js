import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { MemoryRouter } from "react-router-dom";
import portrait from "../../images/avatar-will.webp";
import Bio from "./Bio";

test("shows William's photo and introduction and plays one click per profile action", () => {
  const btnSound = jest.fn();
  render(
    <MemoryRouter>
      <Bio btnSound={btnSound} />
    </MemoryRouter>
  );

  expect(screen.getByRole("img", { name: "William Yu" })).toHaveAttribute("src", portrait);
  expect(screen.getByText("JPMorgan Chase")).toBeVisible();
  const projects = screen.getByRole("link", { name: "View projects" });
  const resume = screen.getByRole("link", { name: "Resume" });
  expect(projects).toHaveAttribute("href", "/projects");
  expect(resume).toHaveAttribute("href", "/resume");
  fireEvent.click(projects);
  expect(btnSound).toHaveBeenCalledTimes(1);
  fireEvent.click(resume);
  expect(btnSound).toHaveBeenCalledTimes(2);
});
