import Navbar from "./components/Navbar";
import Home from "./components/Home";
import ProjectsPage from "./components/ProjectsPage";
import ProjectPage from "./components/ProjectPage";
import { BlogPage, PostPage } from "./components/BlogPage";
import AboutPage from "./components/AboutPage";
import NoMatchPage from "./components/NoMatchPage";

import React from 'react';
import { BrowserRouter as Router, Route, Switch, useLocation } from "react-router-dom";

import "./style/main.scss";

const projects = require("./projects").default;

// An unknown project shows the "not found" page instead of an empty one.
function ProjectRoute() {
  const id = new URLSearchParams(useLocation().search).get("id");
  return projects.some((p) => p.id === id) ? <ProjectPage /> : <NoMatchPage />;
}

function App() {
  return (
    <Router>
      <header>
        <Navbar />
      </header>
          <div className="loader"></div>
    <div className="loader-trans"></div>


      <main data-scroll-container>
        <Switch>
          <Route exact path="/">
            <Home />
          </Route>
          <Route exact path="/projects">
            <ProjectsPage />
          </Route>
          <Route exact path="/project">
            <ProjectRoute/>
          </Route>
          <Route exact path="/blog">
            <BlogPage/>
          </Route>
          <Route exact path="/about">
            <AboutPage/>
          </Route>
          <Route exact path="/post">
            <PostPage/>
          </Route>
          <Route>
            <NoMatchPage/>
          </Route>
        </Switch>
      </main>
    </Router>
  );
}

export default App;
