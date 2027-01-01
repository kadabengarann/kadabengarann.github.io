import React from "react";

import { useLocation } from "react-router-dom";
import parse from 'html-react-parser';
import DOMPurify from 'dompurify';

import Footer from "./Footer";
import "../style/project.scss";
import NoMatchPage from "./NoMatchPage";
import DepthCollage from "./DepthCollage";
import SlidingTitle from "./SlidingTitle";
const TechStacks = require("../TechStacks").default;

const projects = require("../projects").default;
function filterById(jsonObject, id) {
  return jsonObject.filter(function (jsonObject) {
    return jsonObject["id"] == id;
  })[0];
}
const ProjectPage = () => {
  const query = new URLSearchParams(useLocation().search);
  const id = query.get("id");
  const project = projects.find((p) => p.id == id);
  console.log(project);

  const currentIndex = projects.findIndex(object => {
    return object.id == id;
  });
  console.log("curret index = "+currentIndex);
  const prevIndex = currentIndex == 0 ? projects.length-1: Number(currentIndex)-1;
  const nextIndex = currentIndex == projects.length-1 ? 0: Number(currentIndex)+1;
  const prev = projects.at(prevIndex)
  const next = projects.at(nextIndex)
  // const prevId = id == 1 ? projects.length: Number(id)-1;
  console.log(prev.id);
  // const nextId = id == projects.length ? 1: Number(id)+1;
  console.log(next.id);
  let techs = [];
  // let selectedObject = filterById(TechStacks, project.tech[0])
  // console.log(selectedObject);
  // techs.push(selectedObject)
  // techs.push(selectedObject)
  // project.tech.map((techs, index) => (
  //   techs.push(techs)
  // ));
  project.tech.forEach((item) => {
    let selectedObject = filterById(TechStacks, item);
    techs.push(selectedObject);
  });
  console.log("eh");

  techs.forEach((item) => {
    console.log(item);
  });
  console.log("eh");
  //  selectedObject = filterById(TechStacks, project.tech[0]);
  const descFromJSON = project.desc;

  const htmlFrom  = (htmlString) => {
          const cleanHtmlString = DOMPurify.sanitize(htmlString,
            { USE_PROFILES: { html: true } });
          const html = parse(cleanHtmlString);
          return html;
  }

  return (
    <>
      {project ? (
        <section className="section2" data-scroll-section id="data-sec2">
          <div className="content_section" data-scroll data-scroll-speed="0">
            <div className="projects_section -detail" id="direction">
              <SlidingTitle text={project.name} className="project" range={2600} />
              <DepthCollage projects={[project]} single />
              <div className="project_content bottom">
                <div className="project_content_inner" data-scroll>
                  <p className="project_content_text">
                     {descFromJSON && htmlFrom(descFromJSON)}
                     </p>
                  <div>
                    <h2 className="project_role_title">
                      Role
                    </h2>
                    <p className="project_role_text">
                      {project.role}
                    </p>
                     <h2 className="project_place_title">
                      {project.type =="personal" ?("Type"):("At")}
                    </h2>
                    <p className="project_place_text">
                      {project.type =="personal" ?("Personal Project"):(project.place)}
                    </p>
                    {project.repo && (
                      <div>
                        <h2 className="project_role_title">
                          Repository
                        </h2>
                        <a className="project_repo_text"
                          href={project.repo}
                          target="_blank">
                          {project.repo}
                        </a>
                      </div>
                    )}
                    {project.paper && (
                      <div style={{ marginTop: "18px" }}>
                        <h2 className="project_role_title">
                          Published paper
                        </h2>
                        <a className="project_repo_text"
                          href={project.paper.url}
                          target="_blank">
                          {project.paper.title}
                        </a>
                      </div>
                    )}
                  </div>
                  <div>
                    <h2 className="project_content_title">
                      Tech stack used in this project
                    </h2>
                    <p className="project_content_text">
                      In this project, I employed the following technologies:
                    </p>
                    <div className="project_content_tech-stack">
                      {techs.map((techs, index) => (
                        <div key={index} className="tech-stack_item">
                          <img src={techs.image} alt="" />
                          <span>{techs.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              <div className="project_content-footer">
                <div className="other-works-container">
                <a
                  href={`/project?id=` + prev.id}
                  aria-label={`Previous project: ${prev.name}`}
                  className="cta a-move"
                >
                  <div className="previous">
                    <img
                      src={require("../img/arrow-left.png")}
                      alt="previous work icon"
                      className="arrow-icon"
                    />
                    <div className="previous-content">
                      <span>Previous Project:</span>
                      <p>{prev.name}</p>
                    </div>
                  </div>
                </a>
                <a href={`/projects`} className="all-works cta o-link a-move">Back to all projects</a>
<a href={`/project?id=` + next.id} aria-label={`Next project: ${next.name}`} className="cta a-move">
            <div className="next">
              <div className="next-content">
                <span>Next Project:</span>
                  <p>{next.shortName}</p>
              </div>
              <img src={require("../img/arrow-right.png")} alt="next work icon" className="arrow-icon"/>
            </div>
          </a> 
                </div>
             </div>
              <a className="anchor" id="contact" data-scroll></a>
            </div>
            <Footer />
          </div>
        </section>
      ) : (
        <NoMatchPage />
      )}
    </>
  );
};

export default ProjectPage;
