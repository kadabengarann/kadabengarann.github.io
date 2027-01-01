import React from "react";

// The big title that slides without end. Six copies move by exactly one, so there is never an empty gap.
// It also drifts with the scroll in proportion to its target's length: "range" keeps that length fixed,
// whatever the length of the page (see .title_range in collage.scss).
const SlidingTitle = ({ text, className = "", range = 4700, offset }) => (
  <>
    <h1 className={`section-title ${className}`} data-scroll-call="testEvent1" data-scroll-repeat="true" data-scroll data-scroll-offset={offset}>
      <div className="section-title-container" data-scroll data-scroll-direction="horizontal" data-scroll-speed="2" data-scroll-target="#title-range">
        <div className="section-title-marquee --loop" style={{ animationDuration: `${Math.max(7, text.length * 1.3)}s` }}>
          {[1, 2, 3, 4, 5, 6].map((copy) => (
            <div className="section-title-inner" key={copy} aria-hidden={copy > 1 ? "true" : undefined}>
              <span className="section-title-inner-text">{text}</span>
            </div>
          ))}
        </div>
      </div>
    </h1>
    <span id="title-range" className="title_range" style={{ width: `${range}px` }} aria-hidden="true"></span>
  </>
);

export default SlidingTitle;
