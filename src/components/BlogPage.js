import React, { useEffect } from "react";
import { useLocation } from "react-router-dom";
import parse from "html-react-parser";
import DOMPurify from "dompurify";

import "../style/blog.scss";
import NoMatchPage from "./NoMatchPage";

const posts = require("../posts").default;
const projects = require("../projects").default;

const showDate = (date) =>
  new Date(date + "T00:00:00").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

export const BlogFooter = () => (
  <footer className="blog_footer">
    <p>Let’s talk about your next project!</p>
    <a href="mailto:hey@ardhysatrio.com?subject=Hi" className="o-link">
      hey@ardhysatrio.com
    </a>
  </footer>
);

export const BlogPage = () => {
  useEffect(() => {
    document.title = "Blog | Ardhy Satrio";
  }, []);

  return (
    <div className="blog">
      <h1 className="blog_heading">Blog</h1>
      <ul className="blog_list">
        {posts.map((post) => (
          <li className="blog_item" key={post.id}>
            <a href={`/post?id=` + post.id} className="cover a-move" aria-hidden="true" tabIndex="-1">
              <span className="cover_frame">
                <img src={post.cover} alt="" />
                <span className="cover_ink">{post.title}</span>
              </span>
            </a>
            <h2 className="cover_title">
              <a href={`/post?id=` + post.id} className="a-move">
                {post.title}
              </a>
            </h2>
            <time dateTime={post.date}>{showDate(post.date)}</time>
            <p>{post.summary}</p>
            <a href={`/post?id=` + post.id} className="o-link a-move">
              Read post
            </a>
          </li>
        ))}
      </ul>
      <BlogFooter />
    </div>
  );
};

export const PostPage = () => {
  const id = new URLSearchParams(useLocation().search).get("id");
  const post = posts.find((p) => p.id === id);

  useEffect(() => {
    if (post) document.title = (post.searchTitle || post.title) + " | Ardhy Satrio";
  }, [post]);

  if (!post) return <NoMatchPage />;
  const related = projects.filter((p) => (post.projects || []).includes(p.id));

  return (
    <div className="blog">
      <a href="/blog" className="o-link a-move blog_back">
        All posts
      </a>
      <article className="post">
        <time dateTime={post.date}>{showDate(post.date)}</time>
        <h1 className="post_title">{post.title}</h1>
        <div className="post_body">{parse(DOMPurify.sanitize(post.body))}</div>
        {related.length > 0 && (
          <p className="post_projects">
            Projects in this story:{" "}
            {related.map((p, i) => (
              <React.Fragment key={p.id}>
                {i > 0 && ", "}
                <a href={"/project?id=" + p.id}>{p.name}</a>
              </React.Fragment>
            ))}
          </p>
        )}
      </article>
      <BlogFooter />
    </div>
  );
};
