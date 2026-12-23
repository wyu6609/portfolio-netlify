import React, { useEffect, useState } from "react";
import Sun from "@mui/icons-material/WbSunnyRounded";
import Moon from "@mui/icons-material/DarkModeRounded";
import Cloud from "@mui/icons-material/CloudRounded";
import Snow from "@mui/icons-material/AcUnitRounded";
import Rain from "@mui/icons-material/OpacityRounded";
import Storm from "@mui/icons-material/ThunderstormRounded";
import Mist from "@mui/icons-material/AirRounded";
import Offline from "@mui/icons-material/CloudOffRounded";
import Sync from "@mui/icons-material/SyncRounded";
import Locate from "@mui/icons-material/MyLocationRounded";
import Down from "@mui/icons-material/KeyboardArrowDownRounded";
import useWeather from "./Weather";
import "./WeatherClock.css";

const conditions = {
  Clear: Sun, Clouds: Cloud, Drizzle: Rain, Rain, Snow, Thunderstorm: Storm,
};

const conditionClasses = {
  Clear: "weather-sun",
  Clouds: "weather-cloud",
  Drizzle: "weather-rain",
  Rain: "weather-rain",
  Snow: "weather-snow",
  Thunderstorm: "weather-storm",
};

const fullClock = new Intl.DateTimeFormat("en-US", {
  hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true,
});
const mobileClock = new Intl.DateTimeFormat("en-US", {
  hour: "2-digit", minute: "2-digit", hour12: true,
});

// Keep second-by-second updates isolated from the navigation and weather.
function LocalTime() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  return (
    <time dateTime={now.toISOString()}>
      <span className="weather-clock-full">{fullClock.format(now)}</span>
      <span className="weather-clock-mobile">{mobileClock.format(now)}</span>
    </time>
  );
}

export default function WeatherClock({ btnSound, open, onToggle }) {
  const { reading, failed, loading, coords, locating, locationError, locate } = useWeather();
  const { city, temp, main, icon, description } = reading || {};
  const isNight = icon === "01n";
  const Icon = isNight ? Moon : conditions[main] || Mist;
  const iconClass = isNight ? "weather-moon" : conditionClasses[main] || "weather-mist";
  const status = failed ? "Weather unavailable" : "Loading weather";
  const label = reading ? [city, temp + "°F", description].filter(Boolean).join(", ") : status;

  return (
    <div className="weather-clock">
      <LocalTime />
      <button type="button" className="weather-toggle" onClick={onToggle}
        aria-expanded={open} aria-controls="weather-details" aria-label={"Weather, " + label}>
        {reading ? (
          <>
            {loading ? <Sync className="weather-loading" /> : <Icon className={iconClass} />}
            {temp}°F
            <span className="weather-city">{city}</span>
          </>
        ) : failed ? <Offline /> : <Sync className="weather-loading" />}
        <Down className="weather-chevron" />
      </button>
      <div id="weather-details" className="work-popover" hidden={!open}>
        <div role="status">
          <strong>{reading ? city + " · " + temp + "°F" : status}</strong>
          {description && <span>{description}</span>}
          {locationError && !coords && <span>Location unavailable. Showing New York.</span>}
        </div>
        {locate && !coords && (
          <button type="button" disabled={locating} onClick={() => { btnSound(); locate(); }}>
            <Locate /> {locating ? "Locating…" : "Use my location"}
          </button>
        )}
        <a href="https://openweathermap.org/api" target="_blank" rel="noopener noreferrer"
          onClick={btnSound}>Weather by OpenWeather</a>
      </div>
    </div>
  );
}
