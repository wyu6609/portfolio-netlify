import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import ArrowForward from "@mui/icons-material/ArrowForwardRounded";
import PlayArrow from "@mui/icons-material/PlayArrowRounded";
import Server from "@mui/icons-material/DnsOutlined";
import Code from "@mui/icons-material/CodeRounded";
import Cloud from "@mui/icons-material/CloudQueueRounded";
import ProfileLinks from "../../dashboard/ProfileLinks";
import portrait from "../../images/avatar-will.webp";
import apartmentPreview from "../../images/apartment-preview.jpg";
import "./Bio.css";

const skills = [
  [
    Server,
    "Backend",
    "Java, Spring Boot, Node.js, SQL, LLM APIs, RAG pipelines",
  ],
  [
    Code,
    "Frontend",
    "JavaScript, React, TypeScript, Material UI, OpenAI API, streaming AI interfaces",
  ],
  [Cloud, "Cloud & tools", "AWS, Git, CI/CD"],
];

export default function Bio({ btnSound }) {
  const portraitFrame = useRef(null);

  useEffect(() => {
    const element = portraitFrame.current;
    if (!element || !window.matchMedia) return undefined;

    const mobileMotion = window.matchMedia(
      "(max-width: 680px) and (prefers-reduced-motion: no-preference)",
    );
    let frame = null;

    function updatePosition() {
      frame = null;
      if (!mobileMotion.matches) {
        element.style.removeProperty("--portrait-parallax-y");
        return;
      }

      const bounds = element.getBoundingClientRect();
      const distanceFromCenter =
        window.innerHeight / 2 - (bounds.top + bounds.height / 2);
      const offset = Math.max(-18, Math.min(18, distanceFromCenter * 0.04));
      element.style.setProperty("--portrait-parallax-y", `${offset}px`);
    }

    function scheduleUpdate() {
      if (!mobileMotion.matches || frame !== null) return;
      frame = window.requestAnimationFrame(updatePosition);
    }

    function handleMotionChange() {
      if (mobileMotion.matches) {
        scheduleUpdate();
      } else {
        if (frame !== null) window.cancelAnimationFrame(frame);
        frame = null;
        element.style.removeProperty("--portrait-parallax-y");
      }
    }

    scheduleUpdate();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    mobileMotion.addEventListener?.("change", handleMotionChange);

    return () => {
      if (frame !== null) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      mobileMotion.removeEventListener?.("change", handleMotionChange);
      element.style.removeProperty("--portrait-parallax-y");
    };
  }, []);

  return (
    <div className="bio">
      {/* The apartment also displays this page on its in-world monitor. */}
      {window.self === window.top && (
        <a
          className="bio-simulation"
          href="https://wyu6609.github.io/simulation/"
        >
          <img src={apartmentPreview} alt="" width="1540" height="426" />
          <span className="bio-play"><PlayArrow /></span>
          <span>
            <strong>Simulation View</strong>
            Explore my 3D apartment
          </span>
        </a>
      )}
      <section className="bio-intro" aria-labelledby="bio-name">
        <div className="bio-copy">
          <p className="bio-role">Building out of curiosity.</p>
          <h1 id="bio-name">
            William Yu<span>.</span>
          </h1>
          <p className="bio-summary">
            Building interactive applications and exploring what's possible with
            AI-assisted development.
          </p>
          <div className="bio-actions">
            <Link to="/projects">
              View projects <ArrowForward />
            </Link>
            <div
              className="bio-profiles"
              role="group"
              aria-label="Professional profiles"
            >
              <ProfileLinks btnSound={btnSound} iconButtons />
            </div>
          </div>
        </div>
        <div className="bio-portrait" ref={portraitFrame}>
          <img src={portrait} alt="William Yu" width="2400" height="2400" />
        </div>
      </section>
      <dl className="bio-skills" aria-label="Technical skills">
        {skills.map(([Icon, category, tools]) => (
          <div key={category}>
            <dt>
              <Icon /> {category}
            </dt>
            <dd>{tools}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
