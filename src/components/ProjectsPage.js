import React from "react";
import { useState, useEffect, useRef } from "react";

import Footer from "./Footer";
import "../style/projects.scss";
import DepthCollage from "./DepthCollage";

const projects = require("../projects").default;

const ProjectsPage = () => {
  return (
    <>
      <section className="section2" data-scroll-section id="data-sec2">
        <div className="content_section projectsList" data-scroll data-scroll-speed="0">
          <div className="projects_section --projects" id="direction">
            <h1
              className="section-title --projects"
              data-scroll-call="testEvent1"
              data-scroll-repeat="true"
              data-scroll
              data-scroll-offset="-1000"
            >
              <div
                className="section-title-container"
                data-scroll
                data-scroll-direction="horizontal"
                data-scroll-speed="2"
                data-scroll-target="#title-range"
              >
                <div className="section-title-marquee --loop">
                  {[1, 2, 3, 4, 5, 6].map((copy) => (
                    <div className="section-title-inner" key={copy} aria-hidden={copy > 1 ? "true" : undefined}>
                      <span className="section-title-inner-text">Projects</span>
                    </div>
                  ))}
                </div>
              </div>
            </h1>
            <span id="title-range" className="title_range" aria-hidden="true"></span>
            <DepthCollage projects={projects} />
            <a className="anchor" id="contact" data-scroll></a>
          </div>
          <Footer />
        </div>
      </section>
    </>
  );
};

export default ProjectsPage;
