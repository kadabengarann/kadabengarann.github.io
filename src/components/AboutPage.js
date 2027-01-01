import React from "react";
import parse from "html-react-parser";
import DOMPurify from "dompurify";

import "../style/blog.scss";
import { BlogFooter } from "./BlogPage";

const about = require("../about").default;

const AboutPage = () => (
  <div className="blog">
    <h1 className="post_title">About Ardhy Satrio</h1>
    <div className="post_body about_body">{parse(DOMPurify.sanitize(about))}</div>
    <BlogFooter />
  </div>
);

export default AboutPage;
