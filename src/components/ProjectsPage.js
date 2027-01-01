import React from "react";
import { useState, useEffect, useRef } from "react";

import Footer from "./Footer";
import "../style/projects.scss";
import DepthCollage from "./DepthCollage";
import SlidingTitle from "./SlidingTitle";

const projects = require("../projects").default;

const ProjectsPage = () => {
  return (
    <>
      <section className="section2" data-scroll-section id="data-sec2">
        <div className="content_section projectsList" data-scroll data-scroll-speed="0">
          <div className="projects_section --projects" id="direction">
            <SlidingTitle text="Projects" className="--projects" offset="-1000" />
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
