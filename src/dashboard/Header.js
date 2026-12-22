import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Down from "@mui/icons-material/KeyboardArrowDownRounded";
import Menu from "@mui/icons-material/MenuRounded";
import Close from "@mui/icons-material/CloseRounded";
import { pages, apps } from "./Content";
import WeatherClock from "./WeatherClock";

export default function Header({ btnSound, active }) {
  const [open, setOpen] = useState("");
  const trigger = useRef(null);
  useEffect(() => { setOpen(""); }, [active]);
  const toggle = (event, name) => {
    trigger.current = event.currentTarget;
    btnSound();
    setOpen(open === name ? "" : name);
  };

  useEffect(() => {
    if (!open) return;
    function dismiss(event) {
      const menu = document.getElementById(trigger.current.getAttribute("aria-controls"));
      if (!trigger.current.contains(event.target) && !menu?.contains(event.target)) setOpen("");
    }
    function onKey(event) {
      if (event.key === "Escape") {
        setOpen("");
        trigger.current?.focus();
      }
    }
    const viewport = window.matchMedia?.("(max-width: 865px)");
    const close = () => setOpen("");
    viewport?.addEventListener?.("change", close);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      viewport?.removeEventListener?.("change", close);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, [open]);

  const links = routes => routes.map(({label, url}) => (
    <Link key={url} to={url} aria-current={active?.url === url ? "page" : undefined}
      onClick={() => { setOpen(""); btnSound(); }}>{label}</Link>
  ));
  const pageLinks = links(pages);
  const appLinks = links(apps);

  return (
    <header className="work-header">
      <div className="work-width work-nav">
        <Link className="work-brand" to="/" onClick={() => { setOpen(""); btnSound(); }} aria-label="William Yu">
          <svg viewBox="0 0 48 32" width="45" height="30" aria-hidden="true">
            <path fill="currentColor" d="M0 3h7l5.4 18L18 3h6.3l5.5 18 2-6L25 3h7.4l3.7 7L41 3h7L37.6 18l-4 11h-7.3L21 12.3 15.8 29H8z"/>
          </svg>
          <span>William Yu</span>
        </Link>
        <nav className="work-nav-links" aria-label="Main">
          {pageLinks}
          <button type="button" className={apps.includes(active) ? "work-current" : undefined} aria-expanded={open === "apps"} aria-controls="work-apps"
            onClick={event => toggle(event, "apps")}>Apps <Down /></button>
          <div id="work-apps" className="work-popover" hidden={open !== "apps"}>
            {appLinks}
          </div>
        </nav>
        <div className="work-utilities">
          <WeatherClock btnSound={btnSound} open={open === "weather"}
            onToggle={event => toggle(event, "weather")} />
          <button type="button" className="work-mobile-toggle" aria-label="Navigation"
            aria-expanded={open === "mobile"} aria-controls="work-mobile"
            onClick={event => toggle(event, "mobile")}>{open === "mobile" ? <Close /> : <Menu />}</button>
        </div>
        <nav id="work-mobile" aria-label="Mobile" className="work-popover" hidden={open !== "mobile"}>
          {pageLinks}
          <div className="work-app-links">{appLinks}</div>
        </nav>
      </div>
    </header>
  );
}
