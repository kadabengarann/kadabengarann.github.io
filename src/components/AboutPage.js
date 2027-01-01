import React from "react";
import parse from "html-react-parser";
import DOMPurify from "dompurify";

import "../style/blog.scss";
import { BlogFooter } from "./BlogPage";

const about = require("../about").default;

const AboutPage = () => (
  <div className="blog">
    <div className="cover -about" aria-hidden="true">
      <span className="cover_frame">
        <img
          src={require("../img/small/bg-jumbo-4-wide.webp")}
          srcSet={`${require("../img/small/bg-jumbo-4-wide-phone.webp")} 720w, ${require("../img/small/bg-jumbo-4-wide.webp")} 1280w`}
          sizes="(max-width: 768px) 92vw, 680px"
          alt=""
        />
        <span className="cover_ink">Hi, I'm Ardi.</span>
      </span>
    </div>
    <h1 className="cover_title">Hi, I'm Ardi.</h1>
    <div className="post_body about_body">{parse(DOMPurify.sanitize(about))}</div>
    <BlogFooter />
  </div>
);

export default AboutPage;
