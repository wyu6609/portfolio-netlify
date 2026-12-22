import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import QRCodeGenerator from "./QRCodeGenerator";
import NetworkDetails from "./NetworkDetails";
import useWeather from "../dashboard/Weather";

jest.mock("../dashboard/Weather");
const originalFetch = global.fetch;
const originalCreate = URL.createObjectURL;
const originalRevoke = URL.revokeObjectURL;

beforeEach(() => {
  global.fetch = jest.fn();
  URL.createObjectURL = jest.fn(() => "blob:test");
  URL.revokeObjectURL = jest.fn();
});

afterEach(() => {
  global.fetch = originalFetch;
  URL.createObjectURL = originalCreate;
  URL.revokeObjectURL = originalRevoke;
  jest.restoreAllMocks();
});

test("QR form handles blank input, offline retry, and revoking a replaced code", async () => {
  global.fetch.mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce({
    ok: true, blob: async () => new Blob(["jpeg"], { type: "image/jpeg" })
  });
  render(<QRCodeGenerator btnSound={jest.fn()} />);
  const input = screen.getByLabelText("Text or URL");
  const button = screen.getByText("Generate");
  fireEvent.click(button);
  expect(global.fetch).not.toHaveBeenCalled();
  expect(input).toHaveFocus();
  fireEvent.change(input, { target: { value: "test&more" } });
  fireEvent.click(button);
  expect(await screen.findByText(/Could not generate/)).toBeVisible();
  expect(input).toHaveValue("test&more");
  fireEvent.click(button);
  expect(await screen.findByRole("img")).toHaveAttribute("src", "blob:test");
  expect(screen.getByRole("link")).toHaveAttribute("download", "qrcode.jpeg");
  expect(global.fetch.mock.calls[1][0]).toContain("test%26more");
  fireEvent.change(input, { target: { value: "different" } });
  expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:test");
  expect(screen.queryByRole("img")).toBeNull();
});

test("device page waits for explicit network and location actions, including on fetch failure", async () => {
  const locate = jest.fn();
  useWeather.mockReturnValue({ locate });
  jest.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  global.fetch.mockRejectedValue(new Error("offline"));
  render(<NetworkDetails btnSound={jest.fn()} />);
  await screen.findByText("CPU cores");
  expect(global.fetch).not.toHaveBeenCalled();
  expect(locate).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Check network" }));
  await waitFor(() => expect(screen.getByText("Public IP")).toBeVisible());
  expect(global.fetch).toHaveBeenCalled();
  expect(locate).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Show my location" }));
  expect(locate).toHaveBeenCalledTimes(1);
});
