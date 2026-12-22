import React, { useRef, useState } from "react";
import GitHub from "@mui/icons-material/GitHub";
import ArrowOutward from "@mui/icons-material/ArrowOutwardRounded";
import Close from "@mui/icons-material/CloseRounded";
import Grid from "@mui/icons-material/GridViewRounded";
import List from "@mui/icons-material/FormatListBulletedRounded";
import Search from "@mui/icons-material/SearchRounded";
import Cube from "@mui/icons-material/ViewInArOutlined";
import Game from "@mui/icons-material/SportsEsportsOutlined";
import AI from "@mui/icons-material/AutoAwesomeOutlined";
import Web from "@mui/icons-material/LanguageRounded";
import Play from "@mui/icons-material/PlayCircleOutlineRounded";
import { projects } from "./projectData";
import "./Project.css";

const external = { target: "_blank", rel: "noopener noreferrer" };
const github = "https://github.com/wyu6609";
const categories = [
  ["All", "All"],
  ["3D", "3D", Cube],
  ["Games", "Games", Game],
  ["AI", "AI", AI],
  ["Web", "Web apps", Web],
];

function Project({ project, priority, btnSound }) {
  const { title, link, git, demo, offline, img, alt, description, tone } = project;
  return (
    <article className="work-tile">
      <div className={"work-image is-" + tone}>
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
            <a className="work-demo" {...external} onClick={btnSound} href={link} aria-label={"Open " + title}>
              Live demo <ArrowOutward />
            </a>
          )}
          <a className="work-source" {...external} onClick={btnSound} href={git} aria-label={title + " on GitHub"}>
            <GitHub /> GitHub
          </a>
          {demo && (
            <a {...external} onClick={btnSound} href={demo} aria-label={"Watch " + title + " video"}>
              <Play /> Video
            </a>
          )}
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
  const [query, setQuery] = useState("");
  const [layout, setLayout] = useState("grid");
  const input = useRef(null);
  const search = normalize(query.trim());
  const results = projects.filter(project =>
    (category === "All" || category === project.category) &&
    normalize([project.title, project.description, project.category].join(" ")).includes(search)
  );

  function clearSearch() {
    btnSound();
    setQuery("");
    input.current?.focus();
  }

  return (
    <>
      <div className="work-intro">
        <h1>Projects<span>.</span></h1>
        <a {...external} onClick={btnSound} href={github + "?tab=repositories"}>All repositories <ArrowOutward /></a>
      </div>
      <div className="work-tools">
        <div role="group" aria-label="Filter by category" className="work-filters">
          {categories.map(([id, label, Icon]) => (
            <button type="button" key={id} onClick={() => { btnSound(); setCategory(id); }} aria-pressed={category === id}>
              {Icon && <Icon />}{label}{id === "All" && <span>{projects.length}</span>}
            </button>
          ))}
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
            <Project btnSound={btnSound} key={project.git} project={project} priority={index < 3} />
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
