import { useState } from "react";
import { Link } from "react-router-dom";
import Download from "@mui/icons-material/DownloadRounded";
import ArrowOut from "@mui/icons-material/ArrowOutwardRounded";
import ArrowForward from "@mui/icons-material/ArrowForwardRounded";
import resumePDF from "./Resume.pdf";
import "./Resume.css";

const resumeLink =
  "https://docs.google.com/document/d/1yT5g5qLfffm5N2rtVY4ryuQgEpu9_L9wLoU5pW948E8/edit?usp=sharing";

const experience = [
  {
    title: "Software Engineer II",
    dates: "Feb 2024 to present",
    city: "Jersey City, NJ",
    highlights: [
      "Built and maintained APIs for customer onboarding and identity verification.",
      "Developed Spring Boot microservices that process data securely on AWS.",
      "Optimized SQL queries and worked with other teams on API documentation and deployment pipelines.",
    ],
  },
  {
    title: "Software Engineer I",
    dates: "Sep 2022 to Apr 2024",
    city: "Wilmington, DE",
    highlights: [
      "Built financial services APIs with Spring Boot, AWS Lambda, S3 and API Gateway.",
      "Implemented authentication with OAuth 2.0 and JSON Web Tokens.",
      "Monitored production services with Splunk and CloudWatch.",
    ],
  },
];

function ResumeOverview({ btnSound }) {
  return (
    <div className="resume-layout">
      <section>
        <h2>Experience</h2>
        <p className="resume-employer">JPMorgan Chase &amp; Co.</p>
        {experience.map(({ title, dates, city, highlights }) => (
          <article key={title} className="resume-role">
            <h3>{title}</h3>
            <p className="resume-meta">{dates} · {city}</p>
            <ul>{highlights.map(line => <li key={line}>{line}</li>)}</ul>
          </article>
        ))}
        <Link to="/projects" className="resume-work" onClick={btnSound}>
          View projects <ArrowForward />
        </Link>
      </section>
      <div className="resume-details">
        <section>
          <h2>Technical skills</h2>
          <h3>Languages &amp; frameworks</h3>
          <p>Java, JavaScript, Python, Spring Boot, React, Ruby on Rails</p>
          <h3>Cloud &amp; tools</h3>
          <p>AWS (S3, Lambda, API Gateway, SQS), Docker, Kubernetes, Git, Splunk, Postman</p>
          <h3>Databases</h3>
          <p>MySQL, PostgreSQL, DynamoDB</p>
        </section>
        <section>
          <h2>Education</h2>
          <h3>Flatiron School</h3>
          <p>Full Stack Software Engineering Bootcamp</p>
          <p className="resume-meta">Jan to May 2022 · New York, NY</p>
          <h3>NYU Tandon School of Engineering</h3>
          <p>BS in Chemical Engineering</p>
          <p className="resume-meta">May 2017 · New York, NY</p>
        </section>
      </div>
    </div>
  );
}

export default function Resume({ btnSound }) {
  const [showPDF, setShowPDF] = useState(false);
  return (
    <>
      <div className="work-intro resume-header">
        <h1>Resume<span>.</span></h1>
        <div className="resume-controls">
          <button type="button" onClick={() => { setShowPDF(!showPDF); btnSound(); }}>
            {showPDF ? "View summary" : "Preview PDF"}
          </button>
          <a href={resumeLink} target="_blank" rel="noopener noreferrer" onClick={btnSound}>
            Google Docs <ArrowOut />
          </a>
          <a className="resume-download" href={resumePDF} download="William-Yu-Resume.pdf" onClick={btnSound}>
            <Download /> Download PDF
          </a>
        </div>
      </div>
      {showPDF ? (
        <object className="resume-pdf" aria-label="William Yu resume" type="application/pdf"
          data={resumePDF + "#toolbar=0&navpanes=0&zoom=page-width"}>
          <a href={resumePDF} target="_blank" rel="noopener noreferrer" onClick={btnSound}>
            Open PDF in a new tab <ArrowOut />
          </a>
        </object>
      ) : <ResumeOverview btnSound={btnSound} />}
    </>
  );
}
