import React, { useEffect, useRef } from "react";
import "../style/collage.scss";

// Per project: the part of the picture to show (left, top, right, bottom, 0 to 1),
// and the flat colour behind it. "fade" is the deep colour the picture melts into behind the name.
// It is only as tall as the name itself (see collage.scss), so most of the picture stays clean.
// One rule for every name: black outside the picture, white inside it.
const LOOK = {
  narasource: { cut: [0.124, 0.243, 0.884, 0.757], tone: "#cfe0fb", fade: "#1c5fd1" },
  wastecreative: { cut: [0.063, 0.251, 0.936, 0.751], tone: "#c6ecd0", fade: "#12803f" },
  quizpancasila: { tone: "#f3c9d2", fade: "#5a2450" },
  "story-app": { tone: "#ccd3fa", fade: "#4453b8" },
  "useful-app-review-classification": { cut: [0.03, 0.15, 0.97, 0.81], tone: "#e4e4e2", fade: "#2a2fb0" },
  "si-akre": { cut: [0.112, 0.246, 0.888, 0.755], tone: "#ead8bd", fade: "#333333" },
  "bookshelf-app": { tone: "#9fd6da", fade: "#3b407f" },
  "todo-app": { tone: "#d5cdec", fade: "#3559b0" },
  "osom-game": { tone: "#ecd6ca", fade: "#3b4a82" },
};
// How far each layer stands in front of (+) or behind (-) the picture. Further apart = more depth.
const DEPTH = { tone: -0.16, title: 0.07, small: 0.17, badge: 0.27 };
const KIND = { internship: "Internship", capstone: "Capstone project", personal: "Personal project", thesis: "Thesis" };
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

const firstLine = (html) => {
  const text = html.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
  const end = text.search(/[.!?]\s/);
  return end > 0 ? text.slice(0, end + 1) : text;
};

// "single" is the version on a project's own page: clean picture without the name, and the badge opens the project itself.
const DepthCollage = ({ projects, single = false }) => {
  const wall = useRef(null);

  useEffect(() => {
    const root = wall.current;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const small = window.matchMedia("(max-width: 1024px)");
    const spreads = [...root.querySelectorAll(".spread")].map((el) => {
      const get = (n) => el.querySelector(`.spread_${n}`);
      return { el, frame: get("frame"), img: get("frame img"), ink: get("ink"), title: get("title"),
        layers: Object.keys(DEPTH).map((n) => ({ n, el: get(n), d: DEPTH[n] })).filter((l) => l.el) };
    });
    const mouse = { x: 0, y: 0 }, eye = { x: 0, y: 0 };
    let frame, last = null, speed = 0, seen = "";

    // Places inside the collage only change with the window size: measure once, not every frame.
    const measure = () => {
      const box = root.getBoundingClientRect();
      spreads.forEach((s) => {
        const b = s.el.getBoundingClientRect();
        s.x = b.left - box.left; s.y = b.top - box.top; s.w = b.width; s.h = b.height;
        if (s.title) s.inkX = s.title.offsetLeft - s.frame.offsetLeft;
        if (s.title) s.inkY = s.title.offsetTop - s.frame.offsetTop;
      });
      seen = "";
    };
    const sizes = new ResizeObserver(measure);
    sizes.observe(root);
    measure();
    document.fonts.ready.then(measure);

    const draw = () => {
      frame = requestAnimationFrame(draw);
      const vw = window.innerWidth, vh = window.innerHeight, up = small.matches;
      const box = root.getBoundingClientRect(), pos = up ? box.top : box.left;
      speed += ((last === null ? 0 : pos - last) - speed) * 0.12;
      last = pos;
      eye.x += (mouse.x - eye.x) * 0.07; eye.y += (mouse.y - eye.y) * 0.07;
      const now = [pos, speed, eye.x * 100, eye.y * 100].map((n) => n.toFixed(1)).join();
      if (now === seen) return;
      seen = now;

      const turn = still.matches || up ? 0 : clamp(speed * -0.22, -7, 7);
      spreads.forEach((s, i) => {
        const from = up ? box.top + s.y : box.left + s.x, size = up ? s.h : s.w, view = up ? vh : vw;
        const near = from < view * 1.5 && from + size > -view * 0.5;
        if (near !== s.near) { s.near = near; s.el.classList.toggle("near", near); }
        if (!near) return;
        // The first one hardly moves while it comes in, so it never slides over the "Projects" title before it.
        const off = still.matches ? 0 : clamp(from + size / 2 - view / 2, -view, view * (i ? 1 : 0.14)) * (up ? 0.45 : 1);
        const at = (d) => (up ? [0, off * d] : [off * d - eye.x * d * 190, eye.y * d * -120]);
        s.layers.forEach((l) => {
          const [x, y] = at(up && l.n === "title" ? 0.02 : l.d);
          if (l.n === "title") s.ink.style.transform = `translate3d(${(s.inkX + x).toFixed(1)}px,${(s.inkY + y).toFixed(1)}px,0)`;
          l.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
        });
        // The picture drifts inside its frame, like looking through a window.
        const drift = (clamp(off / view, -1, 1) * 4).toFixed(2);
        s.img.style.transform = up ? `scale(1.1) translate3d(0,${drift}%,0)` : `scale(1.1) translate3d(${drift}%,0,0)`;
        s.frame.style.transform = turn ? `perspective(1400px) rotateY(${turn.toFixed(2)}deg)` : "none";
      });
    };
    frame = requestAnimationFrame(draw);

    const shown = new IntersectionObserver((list) => list.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("shown"); shown.unobserve(e.target); }
    }), { threshold: 0.25 });
    spreads.forEach((s) => shown.observe(s.el));

    const move = (e) => {
      if (e.pointerType !== "mouse" || still.matches) return;
      mouse.x = e.clientX / window.innerWidth - 0.5; mouse.y = e.clientY / window.innerHeight - 0.5;
    };
    const back = (e) => {
      if (!e.persisted) return;
      document.querySelectorAll(".collage_zoom").forEach((n) => n.remove());
      document.querySelector(".loader-trans").classList.remove("visible");
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pageshow", back);
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      shown.disconnect();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pageshow", back);
    };
  }, []);

  // The picture grows until it fills the screen, then the project page opens.
  const enter = (e) => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    if (document.querySelector(".collage_zoom")) return;
    const href = e.currentTarget.href;
    const pic = e.currentTarget.closest(".spread").querySelector(".spread_frame");
    const b = pic.getBoundingClientRect(), vw = window.innerWidth, vh = window.innerHeight;
    const zoom = document.createElement("div");
    zoom.className = "collage_zoom";
    zoom.setAttribute("aria-hidden", "true");
    zoom.appendChild(pic.querySelector("img").cloneNode());
    Object.assign(zoom.style, { left: `${b.left}px`, top: `${b.top}px`, width: `${b.width}px`, height: `${b.height}px` });
    document.body.appendChild(zoom);
    zoom.getBoundingClientRect();
    zoom.style.transform = `translate(${vw / 2 - b.left - b.width / 2}px,${vh / 2 - b.top - b.height / 2}px) scale(${Math.max(vw / b.width, vh / b.height) * 1.04})`;
    setTimeout(() => document.querySelector(".loader-trans").classList.add("visible"), 620);
    setTimeout(() => { window.location.href = href; }, 900);
  };

  return (
    <div className={`collage${single ? " -single" : ""}`} ref={wall}>
      {projects.map((project, i) => {
        const { cut: [l, t, r, b] = [0, 0, 1, 1], tone, fade } = LOOK[project.id] || { tone: "#e4e4e2" };
        const ratio = ((r - l) * 1120) / ((b - t) * 950);
        const url = `/project?id=${project.id}`;
        const name = project.shortName || project.name;
        const h = ratio > 1.4 ? 47 : i % 3 === 2 ? 50 : 54;
        // In the first composition the title must end before the small picture on its right.
        const type = Math.min(14, 190 / name.length, i % 3 ? 99 : (h * ratio * 1.5) / name.length);
        const look = { "--ratio": ratio, "--h": h, "--tone": tone, "--fade": `${fade}eb`, "--fade-end": `${fade}c4`, "--type": type };
        const cut = {
          left: `${(-l / (r - l)) * 100}%`, top: `${(-t / (b - t)) * 100}%`,
          width: `${100 / (r - l)}%`, height: `${100 / (b - t)}%`,
          transformOrigin: `${((l + r) / 2) * 100}% ${((t + b) / 2) * 100}%`,
        };
        const picture = (
          <img style={cut} src={project.thumb} srcSet={`${project.thumbSmall} 720w, ${project.thumb} 1200w`}
            sizes="(max-width: 1024px) 110vw, 90vh" loading={i < 2 ? "eager" : "lazy"}
            alt={`${project.name}: ${project.alt}`} draggable="false" />
        );
        const small = (
          <div className="spread_small">
            <img src={project.img2Small} loading={i < 2 ? "eager" : "lazy"} alt={`${project.name}: ${project.alt2}`} draggable="false" />
          </div>
        );
        if (single) return (
          <article className="spread --a" key={project.id} style={look}>
            <div className="spread_tone" aria-hidden="true"></div>
            <div className="spread_frame">{picture}</div>
            {small}
            {project.demo && project.demo !== "#" && (
              <a className="spread_badge" href={project.demo} target="_blank" rel="noopener" aria-label={`Open ${project.name}`}><span>Open</span></a>
            )}
          </article>
        );
        return (
          <article className={`spread --${"abc"[i % 3]}`} key={project.id} style={look}>
            <div className="spread_tone" aria-hidden="true"></div>
            <h2 className="spread_title">{name}</h2>
            <a className="spread_frame" href={url} onClick={enter} aria-label={`View ${project.name}`}>
              {picture}
              {/* Same name, same place, but only visible inside the picture: lets the letters change colour there. */}
              <span className="spread_ink" aria-hidden="true">{name}</span>
            </a>
            {small}
            <div className="spread_text">
              <p className="spread_kind">{project.category}, {(KIND[project.type] || project.type).toLowerCase()}</p>
              <p>{firstLine(project.desc)}</p>
            </div>
            <a className="spread_badge" href={url} onClick={enter} aria-label={`View details of ${project.name}`}><span>View</span></a>
          </article>
        );
      })}
    </div>
  );
};

export default DepthCollage;
