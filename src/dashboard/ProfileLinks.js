import GitHub from "@mui/icons-material/GitHub";
import LinkedIn from "@mui/icons-material/LinkedIn";

const profiles = [
  { name: "GitHub", Icon: GitHub, url: "https://github.com/wyu6609", color: "#24292f" },
  { name: "LinkedIn", Icon: LinkedIn, url: "https://www.linkedin.com/in/will-yu-56b101a8/", color: "#0a66c2" },
];

export default function ProfileLinks({ btnSound, iconButtons = false }) {
  return profiles.map(({ name, Icon, url, color }) => iconButtons ? (
    <button type="button" key={name} className="fancy_card1 profile-button"
      title={name} aria-label={name} style={{ "--brand": color }}
      onClick={() => {
        btnSound();
        window.open(url, "_blank", "noopener,noreferrer");
      }}>
      <Icon />
    </button>
  ) : (
    <a key={name} href={url} target="_blank" rel="noopener noreferrer" onClick={btnSound}>
      <Icon /> {name}
    </a>
  ));
}
