import React, { useEffect, useRef } from "react";
import "../style/gallery.scss";

// Size (share of the screen height) and how high each painting hangs, so the wall is not a plain row.
const HANG = [
  { h: 45, y: 0 }, { h: 34, y: -5 }, { h: 46, y: 3 }, { h: 54, y: -1 },
  { h: 40, y: 4 }, { h: 38, y: -3 }, { h: 38, y: 5 }, { h: 50, y: 0 }, { h: 42, y: -4 },
];
// Pictures with a wide white border are cut to the artwork: left, top, right, bottom (0 to 1).
const CROP = {
  narasource: [0.124, 0.243, 0.884, 0.757],
  wastecreative: [0.063, 0.251, 0.936, 0.751],
  "useful-app-review-classification": [0.03, 0.15, 0.97, 0.81],
  "si-akre": [0.112, 0.246, 0.888, 0.755],
};
// Wall colour while a painting is in front of you: a pale shade of its own picture.
const TINT = {
  narasource: "#dfeafa", wastecreative: "#dcf1e1", quizpancasila: "#f8e4e6", "story-app": "#e3e6fb",
  "useful-app-review-classification": "#eeeeee", "si-akre": "#efe7dc", "bookshelf-app": "#dfe0f1",
  "todo-app": "#dbe6fb", "osom-game": "#e6e1f0",
};
const KIND = { internship: "Internship", capstone: "Capstone project", personal: "Personal project", thesis: "Thesis" };
const DEPTH = 34; // how thick the canvases are; same as $depth in gallery.scss
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

// The label shows only the first sentence; the project page has the rest.
const firstLine = (html) => {
  const text = html.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
  const end = text.search(/[.!?]\s/);
  return end > 0 ? text.slice(0, end + 1) : text;
};

const GalleryWall = ({ projects }) => {
  const wall = useRef(null);

  useEffect(() => {
    const root = wall.current;
    const floor = root.querySelector(".gallery_view");
    const plane = root.querySelector(".gallery_floor-plane");
    const tint = root.querySelector(".gallery_tint");
    let front = -1;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const small = window.matchMedia("(max-width: 1024px)");
    const pieces = [...root.querySelectorAll(".piece")].map((el) => ({
      el, hang: el.querySelector(".piece_hang"), canvas: el.querySelector(".piece_canvas"),
      shadow: el.querySelector(".piece_shadow"),
      faces: ["front", "left", "right", "top", "bottom"].map((n) => el.querySelector(n === "front" ? ".piece_front" : `.piece_side.--${n}`)), rx: 0, ry: 0, lift: 0, seen: "", sides: "",
    }));
    const mouse = { x: -9999, y: -9999 };
    let frame, last = null, speed = 0, floorAt = null;

    // Positions on the wall only change with the window size, so measure them once, not every frame.
    const measure = () => {
      const wallBox = root.getBoundingClientRect();
      pieces.forEach((p) => {
        const b = p.hang.getBoundingClientRect();
        p.x = b.left - wallBox.left; p.y = b.top - wallBox.top; p.w = b.width; p.h = b.height; p.seen = "";
      });
      floorAt = null;
    };
    const sizes = new ResizeObserver(measure);
    sizes.observe(root);
    measure();

    const draw = () => {
      frame = requestAnimationFrame(draw);
      const vw = window.innerWidth, vh = window.innerHeight, isSmall = small.matches;
      // Read every position first, then write, so the browser lays the page out only once.
      const wallBox = root.getBoundingClientRect();
      const boxes = pieces.map((p) => {
        const left = wallBox.left + p.x, top = wallBox.top + p.y;
        return { left, top, width: p.w, height: p.h, right: left + p.w, bottom: top + p.h };
      });
      const pos = isSmall ? wallBox.top : wallBox.left;
      speed += ((last === null ? 0 : pos - last) - speed) * 0.12;
      last = pos;

      if (!isSmall && wallBox.left !== floorAt) {
        floorAt = wallBox.left;
        floor.style.transform = `translate3d(${-wallBox.left}px,0,0)`;
        plane.style.transform = `rotateX(90deg) translateX(${wallBox.left % 170}px)`;
      }
      let closest = 0, gap = Infinity;
      boxes.forEach((b, i) => {
        const d = isSmall ? Math.abs(b.top + b.height / 2 - vh / 2) : Math.abs(b.left + b.width / 2 - vw / 2);
        if (d < gap) { gap = d; closest = i; }
      });
      if (closest !== front) {
        front = closest;
        tint.style.backgroundColor = TINT[pieces[front].el.dataset.id] || "";
      }
      pieces.forEach((p, i) => {
        const b = boxes[i];
        const near = b.right > -vw * 0.4 && b.left < vw * 1.5 && b.bottom > -vh * 0.5 && b.top < vh * 1.5;
        if (near !== p.near) { p.near = near; p.el.classList.toggle("near", near); }
        if (!near) return;
        const cx = b.left + b.width / 2, cy = b.top + b.height / 2;
        let ry = 0, rx = 0, lift = 0;
        if (!still.matches) {
          if (isSmall) {
            rx = clamp((vh / 2 - cy) / vh, -0.6, 0.6) * 22;
          } else {
            ry = clamp((cx - vw / 2) / vw, -0.7, 0.7) * 46 + clamp(speed * -0.35, -9, 9);
            const dx = (mouse.x - cx) / b.width, dy = (mouse.y - cy) / b.height;
            if (Math.abs(dx) < 0.6 && Math.abs(dy) < 0.6) {
              ry += dx * 16; rx = dy * -14; lift = 36;
            }
          }
        }
        p.rx += (rx - p.rx) * 0.1; p.ry += (ry - p.ry) * 0.14; p.lift += (lift - p.lift) * 0.1;
        // Nothing moved since the last frame: leave the painting alone.
        const now = [b.left, b.top, p.rx, p.ry, p.lift].map((n) => n.toFixed(1)).join();
        if (now === p.seen) return;
        p.seen = now;
        // One shared viewpoint: every painting is seen from the middle of the screen.
        p.canvas.style.perspectiveOrigin = `${vw / 2 - b.left}px ${vh / 2 - b.top}px`;
        // Each face is placed on its own instead of inside one shared 3D box: browsers can drop
        // parts of a picture when they have to sort the touching faces of a box.
        const turn = `translate(${p.w / 2}px,${p.h / 2}px) translateZ(${p.lift.toFixed(2)}px) rotateX(${p.rx.toFixed(2)}deg) rotateY(${p.ry.toFixed(2)}deg) translate(${-p.w / 2}px,${-p.h / 2}px) `;
        const [front, left, right, top, bottom] = p.faces;
        front.style.transform = `${turn}translateZ(${DEPTH}px)`;
        left.style.transform = `${turn}rotateY(-90deg)`;
        right.style.transform = `${turn}translateX(${p.w}px) rotateY(90deg) translateX(${-DEPTH}px)`;
        top.style.transform = `${turn}rotateX(90deg)`;
        bottom.style.transform = `${turn}translateY(${p.h}px) rotateX(-90deg) translateY(${-DEPTH}px)`;
        // Draw only the edges that can be seen from here.
        const sides = `piece_canvas${cx + p.ry * 30 > vw / 2 ? " see-left" : " see-right"}${cy - p.rx * 30 > vh / 2 ? " see-top" : " see-bottom"}`;
        if (sides !== p.sides) { p.sides = sides; p.canvas.className = sides; }
        p.shadow.style.transform = `translate3d(${(p.ry * 0.5).toFixed(1)}px,${(22 + p.lift * 0.5).toFixed(1)}px,0) scaleX(${Math.cos((p.ry * Math.PI) / 180).toFixed(3)})`;
      });
    };
    frame = requestAnimationFrame(draw);

    // A label fades in the first time its painting comes into view.
    const lamps = new IntersectionObserver((list) => list.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("lit"); lamps.unobserve(e.target); }
    }), { threshold: 0.2 });
    pieces.forEach((p) => lamps.observe(p.el));

    const move = (e) => { if (e.pointerType === "mouse") { mouse.x = e.clientX; mouse.y = e.clientY; } };
    const leave = () => { mouse.x = mouse.y = -9999; };
    // Coming back with the browser's back button can restore the page mid-zoom: clean that up.
    const back = (e) => {
      if (!e.persisted) return;
      document.querySelectorAll(".gallery_zoom").forEach((n) => n.remove());
      document.querySelector(".loader-trans").classList.remove("visible");
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    window.addEventListener("pageshow", back);
    return () => {
      cancelAnimationFrame(frame);
      lamps.disconnect();
      sizes.disconnect();
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      window.removeEventListener("pageshow", back);
    };
  }, []);

  // Step closer until the painting fills the screen, then open the project page.
  const enter = (e) => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    if (document.querySelector(".gallery_zoom")) return;
    const href = e.currentTarget.href;
    const front = e.currentTarget.closest(".piece").querySelector(".piece_front");
    const b = front.getBoundingClientRect();
    const zoom = document.createElement("div");
    zoom.className = "gallery_zoom";
    zoom.setAttribute("aria-hidden", "true");
    zoom.appendChild(front.querySelector("img").cloneNode());
    Object.assign(zoom.style, { left: `${b.left}px`, top: `${b.top}px`, width: `${b.width}px`, height: `${b.height}px` });
    document.body.appendChild(zoom);
    const vw = window.innerWidth, vh = window.innerHeight;
    const scale = Math.max(vw / b.width, vh / b.height) * 1.04;
    zoom.getBoundingClientRect();
    zoom.style.transform = `translate(${vw / 2 - b.left - b.width / 2}px,${vh / 2 - b.top - b.height / 2}px) scale(${scale})`;
    setTimeout(() => document.querySelector(".loader-trans").classList.add("visible"), 620);
    setTimeout(() => { window.location.href = href; }, 900);
  };

  return (
    <div className="gallery" ref={wall}>
      <div className="gallery_back" aria-hidden="true">
        <div className="gallery_view">
          <div className="gallery_tint"></div>
          <div className="gallery_floor"><div className="gallery_floor-plane"></div></div>
        </div>
      </div>
      {projects.map((project, i) => {
        const { h, y } = HANG[i % HANG.length];
        const url = `/project?id=${project.id}`;
        const art = { backgroundImage: `url(${project.thumbSmall})` };
        const [l, t, r, b] = CROP[project.id] || [0, 0, 1, 1];
        const look = {
          "--h": h, "--y": y, "--cl": l, "--ct": t, "--cr": r, "--cb": b,
          "--ratio": ((r - l) * 1120) / ((b - t) * 950),
        };
        const cut = {
          left: `${(-l / (r - l)) * 100}%`, top: `${(-t / (b - t)) * 100}%`,
          width: `${100 / (r - l)}%`, height: `${100 / (b - t)}%`,
        };
        return (
          <article className="piece" key={project.id} data-id={project.id} style={look}>
            <div className="piece_hang">
              <div className="piece_shadow" aria-hidden="true"></div>
              <a className="piece_canvas" href={url} onClick={enter} aria-label={`View ${project.name}`}>
                <span className="piece_side --left" style={art}></span>
                <span className="piece_side --right" style={art}></span>
                <span className="piece_side --top" style={art}></span>
                <span className="piece_side --bottom" style={art}></span>
                <span className="piece_front">
                  <img style={cut} src={project.thumb} srcSet={`${project.thumbSmall} 720w, ${project.thumb} 1200w`}
                    sizes="(max-width: 1024px) 110vw, 80vh" loading={i < 3 ? "eager" : "lazy"}
                    alt={`${project.name}: ${project.alt}`} draggable="false" />
                </span>
              </a>
            </div>
            <div className="piece_label">
              <h2 className="piece_name">{project.name}</h2>
              <p className="piece_kind">{project.category}, {(KIND[project.type] || project.type).toLowerCase()}</p>
              <p className="piece_line">{firstLine(project.desc)}</p>
              <a href={url} onClick={enter} className="o-link" aria-label={`View details of ${project.name}`}>View details</a>
            </div>
          </article>
        );
      })}
    </div>
  );
};

export default GalleryWall;
