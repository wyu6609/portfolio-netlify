import { Link } from "react-router-dom";
import ArrowForward from "@mui/icons-material/ArrowForwardRounded";
import Document from "@mui/icons-material/DescriptionOutlined";
import Server from "@mui/icons-material/DnsOutlined";
import Code from "@mui/icons-material/CodeRounded";
import Cloud from "@mui/icons-material/CloudQueueRounded";
import ProfileLinks from "../../dashboard/ProfileLinks";
import portrait from "../../images/avatar-will.webp";
import "./Bio.css";

const skills = [
  [Server, "Backend", "Java, Spring Boot, Node.js, Ruby on Rails, SQL"],
  [Code, "Frontend", "JavaScript, React, Material UI, Bootstrap"],
  [Cloud, "Cloud & tools", "AWS, Git, CI/CD"],
];

export default function Bio({ btnSound }) {
  return (
    <div className="bio">
      <section className="bio-intro" aria-labelledby="bio-name">
        <div className="bio-copy">
          <p className="bio-role">Full-stack developer</p>
          <h1 id="bio-name">William Yu<span>.</span></h1>
          <p className="bio-summary">
            I’m a backend software engineer at <strong>JPMorgan Chase</strong>.
            I build services with Java and Spring Boot on AWS. Outside work,
            I make 3D simulations and games for the web.
          </p>
          <div className="bio-actions">
            <Link to="/projects" onClick={btnSound}>
              View projects <ArrowForward />
            </Link>
            <Link to="/resume" onClick={btnSound}>
              <Document /> Resume
            </Link>
            <div className="bio-profiles" role="group" aria-label="Professional profiles">
              <ProfileLinks btnSound={btnSound} iconButtons />
            </div>
          </div>
        </div>
        <div className="bio-portrait">
          <img src={portrait} alt="William Yu" width="2400" height="2400" />
        </div>
      </section>
      <dl className="bio-skills" aria-label="Technical skills">
        {skills.map(([Icon, category, tools]) => (
          <div key={category}>
            <dt><Icon /> {category}</dt>
            <dd>{tools}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
