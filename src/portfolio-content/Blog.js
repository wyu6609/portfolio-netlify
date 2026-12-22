import { useState } from "react";
import ArrowOut from "@mui/icons-material/ArrowOutwardRounded";
import Play from "@mui/icons-material/PlayArrowRounded";
import "./Blog.css";

const posts = [
  { title: "Upgrade", date: "2025-11-01T16:50", id: "3xJFgELHOFU" },
  { title: "Algorithms", date: "2024-01-20T13:15", id: "mRS7GluvBLo" },
  { title: "Nocturne", date: "2023-07-15T12:55", id: "DBpKZhytozs" },
  { title: "iPhone 16 Pro camera zoom", date: "2023-03-06T13:25", id: "Yn7W7wdY7I8" },
  { title: "Cruising down to NY", date: "2023-02-12T23:15", id: "dH8WjfOkmZo" },
];
const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", day: "numeric" });

export default function Blog({ btnSound }) {
  const [playing, setPlaying] = useState(null);
  return (
    <>
      <div className="work-intro">
        <h1>Blog<span>.</span></h1>
      </div>
      <div className="blog-feed">
        {posts.map(({ title, date, id }, index) => (
          <article className="blog-post" key={id}>
            {playing === id ? (
              <iframe
                className="blog-video"
                src={"https://www.youtube-nocookie.com/embed/" + id + "?rel=0&autoplay=1&playsinline=1"}
                title={title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            ) : (
              <button className="blog-video" type="button" aria-label={"Play " + title}
                onClick={() => { setPlaying(id); btnSound(); }}>
                <img loading={index < 2 ? "eager" : "lazy"} alt="" src={"https://i.ytimg.com/vi/" + id + "/hqdefault.jpg"}
                  onError={event => { event.currentTarget.hidden = true; }} />
                <Play />
              </button>
            )}
            <div className="blog-caption">
              <div>
                <h2>{title}</h2>
                <time dateTime={date}>{dateFormat.format(new Date(date))}</time>
              </div>
              <a href={"https://www.youtube.com/watch?v=" + id}
                aria-label={"Watch " + title + " on YouTube"} target="_blank" rel="noopener noreferrer"
                onClick={btnSound}><ArrowOut /></a>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
