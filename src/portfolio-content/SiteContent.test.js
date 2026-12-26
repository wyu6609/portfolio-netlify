import {
  fireEvent,
  render,
  screen,
  waitForElementToBeRemoved,
  within,
} from "@testing-library/react";
import "@testing-library/jest-dom";
import { MemoryRouter } from "react-router-dom";
import emailjs from "@emailjs/browser";
import Blog from "./Blog";
import Contact from "./Contact";
import Resume from "./Resume";

jest.mock("@emailjs/browser", () => ({ sendForm: jest.fn() }));
jest.mock("./ResumePDFPreview", () => ({
  __esModule: true,
  default: () => <div data-testid="resume-pdf-preview" />,
}));

afterEach(() => jest.restoreAllMocks());

test("resume keeps both file links and can switch between readable text and PDF", async () => {
  const sound = jest.fn();
  render(<MemoryRouter><Resume btnSound={sound} /></MemoryRouter>);
  expect(screen.getByText("Software Engineer II")).toBeInTheDocument();
  expect(screen.getByText("View projects")).toHaveAttribute("href", "/projects");
  const pdf = screen.getByText("Download PDF");
  expect(pdf).toHaveAttribute("download", "William-Yu-Resume.pdf");
  fireEvent.click(screen.getByText("Preview PDF"));
  expect(await screen.findByTestId("resume-pdf-preview")).toBeInTheDocument();
  expect(screen.getByText("Google Docs").getAttribute("href")).toMatch(/^https:\/\/docs\.google\.com\//);
  fireEvent.click(screen.getByText("View summary"));
  expect(screen.getByText("Software Engineer II")).toBeInTheDocument();
  expect(sound).toHaveBeenCalledTimes(2);
});

test("blog embeds only the video selected by the visitor", () => {
  const sound = jest.fn();
  render(<Blog btnSound={sound} />);
  expect(screen.getAllByRole("article")).toHaveLength(5);
  expect(screen.queryByTitle("Upgrade")).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Play Upgrade" }));
  expect(screen.getByTitle("Upgrade").getAttribute("src")).toContain("youtube-nocookie.com/embed/3xJFgELHOFU");
  fireEvent.click(screen.getByRole("button", { name: "Play Algorithms" }));
  expect(screen.getByTitle("Algorithms")).toBeInTheDocument();
  expect(screen.queryByTitle("Upgrade")).not.toBeInTheDocument();
  expect(sound).toHaveBeenCalledTimes(2);
});

test("contact keeps unsent messages and plays confirmation only after a successful retry", async () => {
  const play = jest.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
  emailjs.sendForm.mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce({});
  render(<Contact />);
  const address = screen.getByRole("textbox", { name: "Your email" });
  const message = screen.getByRole("textbox", { name: "Message" });
  const submit = screen.getByRole("button", { name: "Send message" });
  fireEvent.change(address, { target: { value: "test@example.com" } });
  fireEvent.change(message, { target: { value: "Hello" } });
  fireEvent.click(submit);
  expect(submit).toBeDisabled();
  const failedReceipt = await screen.findByRole("dialog");
  expect(failedReceipt).toHaveTextContent("Message was not sent.");
  expect(failedReceipt).toHaveTextContent("test@example.com");
  expect(failedReceipt).toHaveTextContent("Hello");
  expect(play).not.toHaveBeenCalled();
  expect(message).toHaveValue("Hello");
  fireEvent.click(within(failedReceipt).getByRole("button", { name: "Close" }));
  await waitForElementToBeRemoved(() => screen.queryByRole("dialog"));
  fireEvent.click(submit);
  const sentReceipt = await screen.findByRole("dialog");
  expect(sentReceipt).toHaveTextContent("Message sent successfully.");
  expect(sentReceipt).toHaveTextContent("test@example.com");
  expect(sentReceipt).toHaveTextContent("Hello");
  expect(message).toHaveValue("");
  expect(address).toHaveValue("");
  expect(play).toHaveBeenCalledTimes(1);
});

test.each(["https://wyu6609.github.io", "http://127.0.0.1:4187"])(
  "an embedded player pauses in place only for the enclosing simulation (%s)",
  origin => {
    const host = {};
    jest.spyOn(window, "parent", "get").mockReturnValue(host);
    const { unmount } = render(<Blog btnSound={jest.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Play Upgrade" }));
    const frame = screen.getByTitle("Upgrade");
    const url = new URL(frame.src);
    expect(url.searchParams.get("enablejsapi")).toBe("1");
    expect(url.searchParams.get("origin")).toBe(window.location.origin);
    const post = jest.spyOn(frame.contentWindow, "postMessage").mockImplementation(() => {});
    const stand = (source = host, from = origin, data = "simulation:stand") =>
      window.dispatchEvent(new MessageEvent("message", { source, origin: from, data }));
    stand({}, origin);
    stand(host, "https://example.org");
    stand(host, origin, "other");
    expect(post).not.toHaveBeenCalled();
    stand();
    expect(post).toHaveBeenCalledTimes(1);
    fireEvent.load(frame);
    expect(post).toHaveBeenCalledTimes(2);
    for (const [message, target] of post.mock.calls) {
      expect(target).toBe("https://www.youtube-nocookie.com");
      expect(JSON.parse(message)).toEqual({ event: "command", func: "pauseVideo", args: [] });
    }
    expect(screen.getByTitle("Upgrade")).toBe(frame);
    expect(frame.src).toBe(url.href);
    unmount();
    stand();
    expect(post).toHaveBeenCalledTimes(2);
  }
);
