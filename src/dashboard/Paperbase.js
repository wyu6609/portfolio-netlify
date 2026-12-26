import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Link, matchPath, useLocation, useNavigationType } from "react-router-dom";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import ProfileLinks from "./ProfileLinks";
import ArrowBack from "@mui/icons-material/ArrowBackRounded";
import Mail from "@mui/icons-material/MailOutlineRounded";
import "./Paperbase.css";
import { apps, routes, contact } from "./Content";
import { readThemeMode } from "./ThemeToggle";
import Header from "./Header";
import { WeatherProvider } from "./Weather";
import NotFound from "../portfolio-content/Error";

const btnSound = () => {};

const simulationOrigin = document.referrer.startsWith("http://127.0.0.1:4187/")
  ? "http://127.0.0.1:4187"
  : "https://wyu6609.github.io";

// Keyboard events cannot bubble from this frame into the apartment.
// Keep normal typing, menu shortcuts and handled keystrokes in the portfolio.
function notifyShortcut(event) {
  const zoom = event.code === "KeyZ";
  if (!zoom && event.key !== "Escape") return;
  if (zoom && (event.target?.isContentEditable ||
      event.target?.closest?.('input, textarea, select, [role="textbox"], [role="searchbox"]'))) return;
  if (event.repeat || event.isComposing ||
      event.altKey || event.ctrlKey || event.metaKey || document.fullscreenElement ||
      document.querySelector('[aria-expanded="true"][aria-controls], dialog[open], [aria-modal="true"]')) return;
  requestAnimationFrame(() => {
    if (!event.defaultPrevented) window.parent.postMessage(zoom ? "simulation:zoom" : "simulation:escape", simulationOrigin);
  });
}

// The apartment plays its own click sound. Only signal the action, never its target.
function notifySimulation({ target }) {
  if (target.closest('button:enabled, a[href], [role="button"]:not([aria-disabled="true"])')) {
    window.parent.postMessage("simulation:click", simulationOrigin);
  }
}

const accent = { main: "#1976d2", light: "#84baf0", dark: "#155eae" };

function getTheme(mode) {
  const dark = mode === "dark";
  return createTheme({
    palette: {
      mode,
      primary: accent,
      text: {
        primary: dark ? "#edf2f8" : "#141b2b",
        secondary: dark ? "#a6b1c2" : "#586273",
      },
      background: {
        default: dark ? "#101722" : "#f9fafc",
        paper: dark ? "#192331" : "#fff",
      },
      divider: dark ? "#303c4d" : "#e1e5eb",
    },
    typography: {
      fontFamily: '"Portfolio Inter", system-ui, sans-serif',
      button: { textTransform: "none", fontWeight: 600 },
    },
    shape: { borderRadius: 9 },
    components: {
      MuiButton: { defaultProps: { disableElevation: true } },
      MuiCard: { defaultProps: { variant: "outlined" } },
    },
  });
}

export default function Paperbase() {
  const { pathname } = useLocation();
  const action = useNavigationType();
  const page = routes.find(route => matchPath(route.url, pathname));
  const View = page?.View || NotFound;
  const [themeMode, setThemeMode] = useState(readThemeMode);
  const theme = useMemo(() => getTheme(themeMode), [themeMode]);
  const main = useRef(null);
  const previousPath = useRef(pathname);

  useEffect(() => {
    document.title = pathname === "/" ? "William Yu" : (page?.label || "Page not found") + " | William Yu";
    if (previousPath.current !== pathname) {
      previousPath.current = pathname;
      if (action !== "POP") window.scrollTo(0, 0);
      main.current.focus({ preventScroll: true });
    }
  }, [pathname, page, action]);

  useEffect(() => {
    document.documentElement.style.colorScheme = themeMode;
  }, [themeMode]);

  useEffect(() => {
    if (window.parent === window) return;
    window.addEventListener("keydown", notifyShortcut, true);
    return () => window.removeEventListener("keydown", notifyShortcut, true);
  }, []);

  function toggleTheme() {
    const next = themeMode === "dark" ? "light" : "dark";
    setThemeMode(next);
    try {
      localStorage.setItem("COLOR_MODE", next);
    } catch {
      // Keep the chosen mode for the session when storage is unavailable.
    }
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <WeatherProvider>
        <div className="work-page" data-theme={themeMode}
          onClickCapture={window.parent === window ? undefined : notifySimulation}
          style={{ "--accent": accent.main, "--active": themeMode === "dark" ? accent.light : accent.dark }}>
          <a className="work-skip" href="#content">Skip to content</a>
          <Header active={page} btnSound={btnSound} themeMode={themeMode} onThemeToggle={toggleTheme} />
          <main tabIndex={-1} ref={main} id="content"
            className={"work-width work-main" + (apps.includes(page) ? " app-content" : "")}>
            {apps.includes(page) && (
              <Link className="work-app-return" to="/projects">
                <ArrowBack /> Back to projects
              </Link>
            )}
            <Suspense fallback={<p role="status">Loading {page?.label}…</p>}>
              <View btnSound={btnSound} />
            </Suspense>
          </main>
          <footer className="work-width work-foot">
            <nav aria-label="Connect">
                {page?.url !== "/" && <ProfileLinks btnSound={btnSound} />}
              <Link to={contact.url} aria-current={page === contact ? "page" : undefined} onClick={btnSound}>
                <Mail /> {contact.label}
              </Link>
            </nav>
          </footer>
        </div>
      </WeatherProvider>
    </ThemeProvider>
  );
}
