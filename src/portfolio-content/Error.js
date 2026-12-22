import { Link } from "react-router-dom";

export default function NotFound({ btnSound }) {
  return (
    <>
      <div className="work-intro">
        <h1>Page not found<span>.</span></h1>
      </div>
      <Link className="work-return" to="/" onClick={btnSound}>Return home</Link>
    </>
  );
}
