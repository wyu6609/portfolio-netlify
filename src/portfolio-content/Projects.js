import React, { useEffect, useRef, useState } from "react";
import GitHub from "@mui/icons-material/GitHub";
import ArrowOutward from "@mui/icons-material/ArrowOutwardRounded";
import Close from "@mui/icons-material/CloseRounded";
import Grid from "@mui/icons-material/GridViewRounded";
import List from "@mui/icons-material/FormatListBulletedRounded";
import FilterList from "@mui/icons-material/FilterListRounded";
import Search from "@mui/icons-material/SearchRounded";
import Cube from "@mui/icons-material/ViewInArOutlined";
import Game from "@mui/icons-material/SportsEsportsOutlined";
import AI from "@mui/icons-material/AutoAwesomeOutlined";
import Web from "@mui/icons-material/LanguageRounded";
import Down from "@mui/icons-material/KeyboardArrowDownRounded";
import Play from "@mui/icons-material/PlayArrowRounded";
import Pause from "@mui/icons-material/PauseRounded";
import useMediaQuery from "@mui/material/useMediaQuery";
import { projects } from "./projectData";
import "./Project.css";

const external = { target: "_blank", rel: "noopener noreferrer" };
const github = "https://github.com/wyu6609";
const categories = [
  ["All", "All", Grid],
  ["3D", "3D", Cube],
  ["Games", "Games", Game],
  ["AI", "AI", AI],
  ["Web", "Web apps", Web],
];

function FeaturedProject({ project }) {
  const { title, description, img, preview, link, git } = project;
  const video = useRef(null);
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [unavailable, setUnavailable] = useState(false);
  const [playing, setPlaying] = useState(false);

  function togglePreview() {
    const clip = video.current;
    if (clip.paused) clip.play().catch(() => setUnavailable(true));
    else clip.pause();
  }

  return (
    <article className="work-feature">
      {reducedMotion || unavailable ? (
        <img className="work-feature-media" src={img} alt="" />
      ) : (
        <>
          <video className="work-feature-media" ref={video} aria-hidden="true"
            src={preview} poster={img} autoPlay muted playsInline loop
            onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)}
            onError={() => setUnavailable(true)} />
          <button type="button" className="work-preview-toggle" onClick={togglePreview}
            aria-label={playing ? "Pause apartment preview" : "Play apartment preview"}>
            {playing ? <Pause /> : <Play />}
          </button>
        </>
      )}
      <h2>{title}</h2>
      <p>{description}</p>
      <div className="work-actions">
        <a className="work-demo" href={link} aria-label={"Open " + title}>
          <Play /> Launch
        </a>
        <a className="work-source" {...external} href={git} aria-label={title + " on GitHub"}>
          <GitHub /> GitHub
        </a>
      </div>
    </article>
  );
}

function Project({ project, priority }) {
  if (project.preview) return <FeaturedProject project={project} />;
  const { title, link, git, offline, img, alt, description } = project;
  return (
    <article className="work-tile">
      <div className="work-image">
        <img src={img} width="960" height="540" alt={alt || title + " project preview"}
          loading={priority ? "eager" : "lazy"} decoding="async" />
      </div>
      <div className="work-body">
        <h2>{title}</h2>
        <p>{description}</p>
        <div className="work-actions">
          {offline ? (
            <span className="work-offline">Demo offline</span>
          ) : (
            <a className="work-demo" {...external} href={link} aria-label={"Open " + title}>
              Live demo <ArrowOutward />
            </a>
          )}
          <a className="work-source" {...external} href={git} aria-label={title + " on GitHub"}>
            <GitHub /> GitHub
          </a>
        </div>
      </div>
    </article>
  );
}

function normalize(str) {
  return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export default function Projects({ btnSound }) {
  const [category, setCategory] = useState("All");
  const [filterOpen, setFilterOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [layout, setLayout] = useState("grid");
  const input = useRef(null);
  const filterMenu = useRef(null);
  const filterTrigger = useRef(null);
  const selectedCategory = categories.find(([id]) => id === category)?.[1] || "All";
  const search = normalize(query.trim());
  // The simulation's own monitor embeds this portfolio.
  const catalog = window.self === window.top ? projects : projects.filter(project => !project.standaloneOnly);
  const results = catalog.filter(project =>
    (category === "All" || category === project.category) &&
    normalize([project.title, project.description, project.category].join(" ")).includes(search)
  );

  useEffect(() => {
    if (!filterOpen) return;
    function dismiss(event) {
      if (!filterMenu.current?.contains(event.target)) setFilterOpen(false);
    }
    function closeOnEscape(event) {
      if (event.key === "Escape") {
        setFilterOpen(false);
        filterTrigger.current?.focus();
      }
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [filterOpen]);

  function clearSearch() {
    btnSound();
    setQuery("");
    input.current?.focus();
  }

  return (
    <>
      <div className="work-intro">
        <h1>Projects<span>.</span></h1>
        <a {...external} href={github + "?tab=repositories"}>All repositories <ArrowOutward /></a>
      </div>
      <div className="work-tools">
        <div className="work-filter-menu" ref={filterMenu}>
          <button ref={filterTrigger} type="button" className="work-filter-trigger"
            aria-label={"Filter by category, current: " + selectedCategory}
            aria-expanded={filterOpen} aria-controls="project-filter-options"
            onClick={() => setFilterOpen(open => !open)}>
            <FilterList /> <span className="work-filter-prefix">Filter: </span>
            {selectedCategory} <Down className="work-filter-chevron" />
          </button>
          <div id="project-filter-options" className="work-filter-options"
            hidden={!filterOpen}>
            <div className="work-filter-categories" role="group" aria-label="Filter by category">
              {categories.map(([id, label, Icon]) => (
                <button type="button" key={id} aria-label={label} aria-pressed={category === id}
                  onClick={() => { btnSound(); setCategory(id); setFilterOpen(false); }}>
                  {Icon && <Icon />}
                  <span>{label}</span>
                  {id === "All" && <span className="work-filter-count">{catalog.length}</span>}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="work-display">
          <div className="work-search">
            <Search />
            <input ref={input} type="search" aria-label="Search projects" placeholder="Search projects"
              value={query} onChange={event => setQuery(event.target.value)} />
            {query && <button type="button" onClick={clearSearch} aria-label="Clear search"><Close /></button>}
          </div>
          <div role="group" aria-label="Project layout" className="work-layout">
            {[[Grid, "grid"], [List, "list"]].map(([Icon, key]) => (
              <button type="button" key={key} aria-label={key === "grid" ? "Grid view" : "List view"}
                aria-pressed={key === layout} onClick={() => { btnSound(); setLayout(key); }}><Icon /></button>
            ))}
          </div>
        </div>
      </div>
      <span className="work-sr" role="status">{results.length} {results.length === 1 ? "project" : "projects"}</span>
      {results.length ? (
        <div className={"work-results is-" + layout}>
          {results.map((project, index) => (
            <Project key={project.git} project={project} priority={index < 3} />
          ))}
        </div>
      ) : (
        <div className="work-empty">
          <Search />
          <h2>No matching projects</h2>
          <button type="button" onClick={() => { setCategory("All"); clearSearch(); }}>Show all projects</button>
        </div>
      )}
    </>
  );
}
