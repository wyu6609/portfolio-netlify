import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import ResumePDFPreview from "./ResumePDFPreview";

jest.mock("react-pdf/dist/esm/entry.webpack5", () => {
  const React = require("react");
  return {
    Document: ({ children }) => React.createElement("div", { "data-testid": "pdf-document" }, children),
    Page: ({ width }) => React.createElement("canvas", { "data-testid": "pdf-page", "data-width": width }),
  };
});

const originalWidth = window.innerWidth;

afterEach(() => {
  Object.defineProperty(window, "innerWidth", { configurable: true, value: originalWidth });
});

test("renders the resume page at the available mobile width", async () => {
  Object.defineProperty(window, "innerWidth", { configurable: true, value: 360 });
  render(<ResumePDFPreview />);
  expect(await screen.findByTestId("pdf-page")).toHaveAttribute("data-width", "360");
});

test("caps the resume preview at its desktop maximum width", async () => {
  Object.defineProperty(window, "innerWidth", { configurable: true, value: 1200 });
  render(<ResumePDFPreview />);
  expect(await screen.findByTestId("pdf-page")).toHaveAttribute("data-width", "940");
});
