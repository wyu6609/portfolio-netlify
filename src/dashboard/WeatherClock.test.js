import React from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import WeatherClock from "./WeatherClock";
import { WeatherProvider } from "./Weather";
import UserLogin from "../portfolio-content/UserLogin";

const originalFetch = global.fetch;
const position = jest.fn();
const permission = jest.fn();
const btnSound = jest.fn();
const renderWidget = () =>
  render(
    <WeatherProvider>
      <WeatherClock open btnSound={btnSound} onToggle={jest.fn()} />
    </WeatherProvider>
  );

beforeEach(() => {
  navigator.geolocation = { getCurrentPosition: position };
  navigator.permissions = { query: permission.mockResolvedValue({ state: "prompt" }) };
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({
      name: "New York", main: { temp: 41.1, feels_like: 40, humidity: 56, pressure: 1021 },
      wind: { speed: 7.7, deg: 270 }, visibility: 10000, timezone: -18000,
      sys: { country: "US", sunrise: 43200, sunset: 79200 },
      weather: [{ description: "clear sky", main: "Clear", icon: "01d" }],
    }),
  });
});

afterEach(() => {
  delete navigator.geolocation;
  delete navigator.permissions;
  global.fetch = originalFetch;
  localStorage.clear();
  jest.useRealTimers();
  jest.resetAllMocks();
});

test("uses New York without prompting, preserving it when a location request is denied", async () => {
  position.mockImplementation((success, deny) => deny());
  renderWidget();
  const current = await screen.findByRole("button", { name: /New York, 41°F, clear sky/ });
  expect(current.querySelector(".weather-sun")).toBeInTheDocument();
  expect(position).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Use my location" }));
  expect(btnSound).toHaveBeenCalledTimes(1);
  expect(position).toHaveBeenCalledTimes(1);
  expect(current).toHaveTextContent("41°F");
  expect(screen.getByText(/Location unavailable/)).toBeVisible();
  expect(global.fetch).toHaveBeenCalledTimes(1);
});

test("shows a loading icon while the initial weather request is pending", async () => {
  renderWidget();
  const weather = screen.getByRole("button", { name: /Loading weather/ });
  expect(weather.querySelector(".weather-loading")).toBeInTheDocument();
  expect(weather.querySelector(".weather-cloud")).not.toBeInTheDocument();
  await screen.findByRole("button", { name: /New York, 41°F/ });
});

test("with permission it requests the local forecast once using rounded coordinates", async () => {
  permission.mockResolvedValue({ state: "granted" });
  position.mockImplementation(success =>
    success({ coords: { latitude: 51.5054, longitude: -0.1276 } })
  );
  renderWidget();
  await screen.findByText("41°F");
  expect(global.fetch).toHaveBeenCalledTimes(1);
  const query = new URL(global.fetch.mock.calls[0][0]).searchParams;
  expect(query.get("lat")).toBe("51.51");
  expect(query.get("lon")).toBe("-0.13");
});

test("uses a neutral gray moon for nighttime clear weather", async () => {
  global.fetch.mockResolvedValueOnce({
    ok: true,
    json: async () => ({
      name: "New York", main: { temp: 41.1 }, sys: { country: "US" },
      weather: [{ description: "clear sky", main: "Clear", icon: "01n" }],
    }),
  });
  renderWidget();
  const weather = await screen.findByRole("button", { name: /New York, 41°F, clear sky/ });
  expect(weather.querySelector(".weather-moon")).toBeInTheDocument();
});

test.each([
  ["Clouds", "04d", "weather-cloud"],
  ["Drizzle", "09d", "weather-rain"],
  ["Rain", "10d", "weather-rain"],
  ["Snow", "13d", "weather-snow"],
  ["Thunderstorm", "11d", "weather-storm"],
  ["Mist", "50d", "weather-mist"],
])("uses a natural color for %s", async (main, icon, className) => {
  global.fetch.mockResolvedValueOnce({
    ok: true,
    json: async () => ({
      name: "New York", main: { temp: 41.1 }, sys: { country: "US" },
      weather: [{ description: main, main, icon }],
    }),
  });
  renderWidget();
  const weather = await screen.findByRole("button", { name: /New York, 41°F/ });
  expect(weather.querySelector("." + className)).toBeInTheDocument();
});

test("a missing forecast does not break the clock or future refreshes", async () => {
  jest.useFakeTimers();
  jest.setSystemTime(new Date(2026, 0, 1, 11, 59, 59));
  global.fetch.mockResolvedValueOnce({ ok: true, json: async () => ({}) });
  const { unmount } = renderWidget();
  await screen.findByText("Weather unavailable");
  expect(screen.getByText("11:59:59 AM")).toBeVisible();
  expect(screen.getByText("11:59 AM")).toHaveClass("weather-clock-mobile");
  act(() => jest.advanceTimersByTime(1000));
  expect(screen.getByText("12:00:00 PM")).toBeVisible();
  expect(screen.getByText("12:00 PM")).toHaveClass("weather-clock-mobile");
  act(() => jest.advanceTimersByTime(15 * 60 * 1000));
  await screen.findByText("41°F");
  unmount();
  act(() => jest.advanceTimersByTime(15 * 60 * 1000));
  expect(global.fetch).toHaveBeenCalledTimes(2);
});

test("the login demo shares weather with the header and only refreshes on request", async () => {
  render(
    <WeatherProvider>
      <WeatherClock open={false} btnSound={btnSound} onToggle={jest.fn()} />
      <UserLogin btnSound={btnSound} />
    </WeatherProvider>
  );
  await screen.findByRole("button", { name: /Weather, New York/ });
  const click = name => fireEvent.click(screen.getByRole("button", { name }));
  fireEvent.click(screen.getByRole("tab", { name: "Register" }));
  fireEvent.click(screen.getByRole("tab", { name: "Sign in" }));
  fireEvent.change(screen.getByLabelText(/Username/), { target: { value: "admin" } });
  fireEvent.change(screen.getByLabelText(/Password/), { target: { value: "admin" } });
  click("View weather");
  expect(screen.getByText("8 mph W")).toBeVisible();
  expect(screen.getByText("7:00 AM")).toBeVisible();
  expect(screen.getByText("5:00 PM")).toBeVisible();
  expect(global.fetch).toHaveBeenCalledTimes(1);
  let finishRefresh;
  global.fetch.mockImplementationOnce(() => new Promise(resolve => { finishRefresh = resolve; }));
  click("Refresh");
  await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(2));
  const weather = screen.getByRole("button", { name: /Weather, New York/ });
  expect(weather.querySelector(".weather-loading")).toBeInTheDocument();
  await act(async () => {
    finishRefresh({
      ok: true,
      json: async () => ({
        name: "New York", main: { temp: 42 }, weather: [{ main: "Clear", icon: "01d" }],
      }),
    });
  });
  await screen.findByRole("button", { name: "Refresh" });
  expect(weather.querySelector(".weather-loading")).not.toBeInTheDocument();
  click("Log out");
  expect(btnSound).toHaveBeenCalledTimes(5);
  expect(localStorage.getItem("portfolioCurrentUser")).toBeNull();
});
