import React, { useEffect, useRef, useState } from "react";
import { Document, Page } from "react-pdf/dist/esm/entry.webpack5";
import resumePDF from "./Resume.pdf";
import "./ResumePDFPreview.css";

const maxWidth = 940;

export default function ResumePDFPreview() {
  const frame = useRef(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const element = frame.current;
    if (!element) return;

    function updateWidth() {
      setWidth(Math.min(element.clientWidth || window.innerWidth, maxWidth));
    }

    updateWidth();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", updateWidth);
      return () => window.removeEventListener("resize", updateWidth);
    }

    const observer = new ResizeObserver(updateWidth);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="resume-pdf-viewer" ref={frame} role="region" aria-label="William Yu resume preview">
      <Document
        file={resumePDF}
        loading={<p className="resume-pdf-status" role="status">Loading PDF preview...</p>}
        error={
          <p className="resume-pdf-status" role="alert">
            PDF preview unavailable.{" "}
            <a href={resumePDF} target="_blank" rel="noopener noreferrer">Open PDF in a new tab</a>
          </p>
        }
      >
        {width > 0 && (
          <div className="resume-pdf-page" role="img" aria-label="Resume page 1">
            <Page pageNumber={1} width={width} renderTextLayer={false} renderAnnotationLayer={false} />
          </div>
        )}
      </Document>
    </div>
  );
}
