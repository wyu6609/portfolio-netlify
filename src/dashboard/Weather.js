import { createContext, useContext, useEffect, useState } from "react";

const apiKey = "2efac6464a3c82a53742c450a59a383d";
const newYork = { latitude: 40.71, longitude: -74.01 };
const refreshEvery = 15 * 60 * 1000;

const WeatherContext = createContext(null);

export async function currentWeather({ latitude, longitude }, signal) {
  const query = new URLSearchParams({
    lat: latitude.toFixed(2), lon: longitude.toFixed(2), units: "imperial", appid: apiKey,
  });
  const response = await fetch("https://api.openweathermap.org/data/2.5/weather?" + query, { signal });
  if (!response.ok) throw new Error("Weather unavailable");
  const { main, weather, name, sys, visibility, wind, timezone } = await response.json();
  if (!Number.isFinite(main?.temp)) throw new Error("Missing temperature");
  const localTime = seconds => seconds && new Date((seconds + (timezone || 0)) * 1000)
    .toLocaleTimeString("en-US", { timeZone: "UTC", hour: "numeric", minute: "2-digit" });
  return {
    ...weather?.[0], city: name || "Local weather", country: sys?.country,
    temp: Math.round(main.temp), feelsLike: Math.round(main.feels_like),
    humidity: main.humidity, pressure: main.pressure, visibility: Math.round(visibility / 1000),
    windSpeed: Math.round(wind?.speed), windDirection: wind?.deg,
    sunrise: localTime(sys?.sunrise), sunset: localTime(sys?.sunset),
  };
}

// Only ask for a new permission in response to a visitor's explicit choice.
async function hasLocationAccess() {
  if (!navigator.geolocation || !navigator.permissions?.query) return false;
  try {
    return (await navigator.permissions.query({ name: "geolocation" })).state === "granted";
  } catch {
    return false;
  }
}

export function WeatherProvider({ children }) {
  const [place, setPlace] = useState(null);
  const [reading, setReading] = useState(null);
  const [loading, setLoading] = useState(true);
  const [version, setVersion] = useState(0);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState(false);
  const [failed, setFailed] = useState(false);

  function locate() {
    setLocating(true);
    setLocationError(false);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setReading(null);
        setPlace(coords);
        setLocating(false);
      },
      () => {
        setPlace(previous => previous || newYork);
        setLocating(false);
        setLocationError(true);
      },
      { timeout: 7000, maximumAge: refreshEvery }
    );
  }

  useEffect(() => {
    let active = true;
    hasLocationAccess().then(granted => {
      if (!active) return;
      if (granted) locate();
      else setPlace(newYork);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!place) return;
    const controller = new AbortController();
    const { signal } = controller;
    async function update() {
      setLoading(true);
      setFailed(false);
      try {
        const data = await currentWeather(place, signal);
        if (signal.aborted) return;
        setReading(data);
      } catch {
        if (signal.aborted) return;
        setReading(null);
        setFailed(true);
      } finally {
        if (!signal.aborted) setLoading(false);
      }
    }
    update();
    const timer = setInterval(update, refreshEvery);
    return () => {
      controller.abort();
      clearInterval(timer);
    };
  }, [place, version]);

  const value = {
    reading, failed, loading, locating, locationError,
    coords: place === newYork ? null : place,
    locate: navigator.geolocation ? locate : null,
    refresh: () => setVersion(n => n + 1),
  };
  return <WeatherContext.Provider value={value}>{children}</WeatherContext.Provider>;
}

export default function useWeather() {
  return useContext(WeatherContext);
}
