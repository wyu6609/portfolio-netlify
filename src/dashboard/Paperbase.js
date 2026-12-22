import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Link, matchPath, useLocation, useNavigationType } from "react-router-dom";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import ProfileLinks from "./ProfileLinks";
import Mail from "@mui/icons-material/MailOutlineRounded";
import ArrowUp from "@mui/icons-material/ArrowUpwardRounded";
import "./Paperbase.css";
import { apps, routes, contact } from "./Content";
import Color, { readTheme } from "./Color";
import Header from "./Header";
import { WeatherProvider } from "./Weather";
import NotFound from "../portfolio-content/Error";

function playSound(file) {
  const audio = new Audio("/sounds/" + file + ".mp3");
  audio.play().catch(() => {}); // Navigation still works with media playback disabled.
}

const btnSound = () => playSound("buttonclick");

function getTheme(color) {
  return createTheme({
    palette: {
      primary: { main: color.mainColor, light: color.secondaryColor, dark: color.ink },
      text: { primary: "#141b2b", secondary: "#586273" },
      background: { default: "#f9fafc" },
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
  const [color, setColor] = useState(readTheme);
  const theme = useMemo(() => getTheme(color), [color]);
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

  function chooseColor(next) {
    playSound("water_drop");
    setColor(next);
    try {
      localStorage.setItem("MAIN_COLOR", JSON.stringify(next.mainColor));
      localStorage.setItem("SECONDARY_COLOR", JSON.stringify(next.secondaryColor));
    } catch {
      // Keep the chosen color for the session when storage is unavailable.
    }
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <WeatherProvider>
        <div className="work-page" style={{ "--accent": color.mainColor, "--active": color.ink }}>
          <a className="work-skip" href="#content">Skip to content</a>
          <Header active={page} btnSound={btnSound} />
          <main tabIndex={-1} ref={main} id="content"
            className={"work-width work-main" + (apps.includes(page) ? " app-content" : "")}>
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
            <Color selected={color} onChange={chooseColor} />
            <button type="button" onClick={() => {
              btnSound();
              window.scrollTo(0, 0);
              main.current.focus({ preventScroll: true });
            }}>Back to top <ArrowUp /></button>
          </footer>
        </div>
      </WeatherProvider>
    </ThemeProvider>
  );
}
