import { lazy } from "react";

export const apps = [
  { label: "2048", url: "/2048", View: lazy(() => import("../2048/src/Game")) },
  { label: "Todo", url: "/Todo", View: lazy(() => import("../todo/src/App")) },
  { label: "Fragments", url: "/fragments", View: lazy(() => import("../portfolio-content/Fragments")) },
  { label: "QR code generator", url: "/qr-code", View: lazy(() => import("../portfolio-content/QRCodeGenerator")) },
  { label: "Device diagnostics", url: "/device-diagnostics", View: lazy(() => import("../portfolio-content/NetworkDetails")) },
  { label: "Weather login", url: "/login", View: lazy(() => import("../portfolio-content/UserLogin")) },
];
