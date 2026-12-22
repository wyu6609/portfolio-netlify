import { lazy } from "react";
import Bio from "../portfolio-content/about/Bio";
import Projects from "../portfolio-content/Projects";
import Resume from "../portfolio-content/Resume";
import Blog from "../portfolio-content/Blog";
import Contact from "../portfolio-content/Contact";

// The menu, active link, page title and route all use the same entry.
export const pages = [
  { label: "Home", url: "/", View: Bio },
  { label: "Projects", url: "/projects", View: Projects },
  { label: "Resume", url: "/resume", View: Resume },
  { label: "Blog", url: "/blog", View: Blog },
];
export const apps = [
  { label: "2048", url: "/2048", View: lazy(() => import("../2048/src/Game")) },
  { label: "Todo", url: "/Todo", View: lazy(() => import("../todo/src/App")) },
  { label: "Fragments", url: "/fragments", View: lazy(() => import("../portfolio-content/Fragments")) },
  { label: "QR code generator", url: "/qr-code", View: lazy(() => import("../portfolio-content/QRCodeGenerator")) },
  { label: "Device diagnostics", url: "/device-diagnostics", View: lazy(() => import("../portfolio-content/NetworkDetails")) },
  { label: "Weather login", url: "/login", View: lazy(() => import("../portfolio-content/UserLogin")) },
];
export const contact = { label: "Contact", url: "/contact", View: Contact };
export const routes = [...pages, ...apps, contact];
