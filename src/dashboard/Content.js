import Bio from "../portfolio-content/about/Bio";
import Projects from "../portfolio-content/Projects";
import Resume from "../portfolio-content/Resume";
import Blog from "../portfolio-content/Blog";
import Contact from "../portfolio-content/Contact";
import { apps } from "./Apps";

export { apps };

// The menu, active link, page title and route all use the same entry.
export const pages = [
  { label: "Home", url: "/", View: Bio },
  { label: "Projects", url: "/projects", View: Projects },
  { label: "Resume", url: "/resume", View: Resume },
  { label: "Blog", url: "/blog", View: Blog },
];
export const contact = { label: "Contact", url: "/contact", View: Contact };
export const routes = [...pages, ...apps, contact];
