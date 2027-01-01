// Runs after "parcel build". Writes one HTML file per page with its own title, description and share tags,
// plus robots.txt and sitemap.xml. Texts come from src/projects.js and src/posts.js. vercel.json maps the URLs.
const fs = require("fs");
const path = require("path");

const SITE = "https://ardhysatrio.com";
const NAME = "Ardhy Satrio";
const root = path.join(__dirname, "..");
const dist = path.join(root, "dist");

const load = (file) =>
  new Function(
    "require",
    fs.readFileSync(path.join(root, "src", file), "utf8").replace(/export default (\w+);?/, "return $1;")
  )((p) => p);
const projects = load("projects.js");
const posts = load("posts.js");

const plain = (html) =>
  html.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, " ").trim();
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const short = (s, n = 155) => (s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…");
const link = (href, text) => `<a href="${href}">${esc(text)}</a>`;

const person = {
  "@type": "Person",
  "@id": SITE + "/#person",
  name: NAME,
  alternateName: "Muhammad Ardhy Satrio Jati",
  url: SITE + "/",
  jobTitle: "Web and Mobile Developer",
  email: "mailto:hey@ardhysatrio.com",
  address: { "@type": "PostalAddress", addressCountry: "ID" },
  sameAs: [
    "https://github.com/kadabengarann",
    "https://www.linkedin.com/in/ardhysatrio/",
    "https://www.instagram.com/ardhy.satrio/",
    "https://x.com/kadabengarannn",
  ],
};

const pages = [
  {
    file: "index.html",
    url: "/",
    title: `${NAME} | Web and Mobile Developer in Indonesia`,
    description: `${NAME} is a web and mobile developer based in Indonesia. See Android and web projects, read the blog and get in touch.`,
    data: [
      { "@type": "WebSite", "@id": SITE + "/#website", name: NAME, url: SITE + "/" },
      { "@type": "ProfilePage", url: SITE + "/", mainEntity: { "@id": person["@id"] } },
      person,
    ],
    text: `<h1>${NAME}</h1><p>Web and Mobile Developer based in Indonesia.</p><p>${link("/projects", "Projects")} ${link("/blog", "Blog")}</p>`,
  },
  {
    file: "projects.html",
    url: "/projects",
    title: `Projects | ${NAME}`,
    description: `Android and web projects by ${NAME}, including ${projects.slice(0, 3).map((p) => p.shortName).join(", ")}.`,
    text: `<h1>Projects by ${NAME}</h1><ul>${projects.map((p) => `<li>${link("/project?id=" + p.id, p.name)}</li>`).join("")}</ul>`,
  },
  {
    file: "blog.html",
    url: "/blog",
    title: `Blog | ${NAME}`,
    description: `Posts by ${NAME} about Android, web development and learning.`,
    text: `<h1>Blog</h1><ul>${posts.map((p) => `<li>${link("/post?id=" + p.id, p.title)}: ${esc(p.summary)}</li>`).join("")}</ul>`,
  },
  ...projects.map((p) => ({
    file: `project-${p.id}.html`,
    url: "/project?id=" + p.id,
    title: `${p.searchTitle || p.name} | ${NAME}`,
    description: p.searchDesc || short(plain(p.desc)),
    text: `<h1>${esc(p.name)}</h1><p>${esc(p.role)}</p><p>${esc(plain(p.desc))}</p><p>${link("/projects", "All projects")}</p>`,
  })),
  ...posts.map((p) => ({
    file: `post-${p.id}.html`,
    url: "/post?id=" + p.id,
    title: `${p.searchTitle || p.title} | ${NAME}`,
    description: short(p.summary),
    type: "article",
    date: p.date,
    data: [
      { "@type": "BlogPosting", headline: p.title, description: p.summary, datePublished: p.date, url: `${SITE}/post?id=${p.id}`, author: { "@id": person["@id"] } },
      person,
    ],
    text: `<h1>${esc(p.title)}</h1><p>${p.date}</p>${p.body.replace(/<img\b[^>]*>/g, "")}${(p.projects || []).map((id) => `<p>${link("/project?id=" + id, projects.find((x) => x.id === id).name)}</p>`).join("")}<p>${link("/blog", "All posts")}</p>`,
  })),
];

const template = fs.readFileSync(path.join(dist, "index.html"), "utf8");
const image = fs.readdirSync(dist).find((f) => /^share\.[^.]+\.jpg$/.test(f)) || "share.jpg";
if (image === "share.jpg") fs.copyFileSync(path.join(root, "src/img/share/share.jpg"), path.join(dist, image));

const swap = (html, from, to) => {
  if (!from.test(html)) throw new Error("seo.js: not found in the built page: " + from);
  return html.replace(from, () => to);
};

pages.forEach((page) => {
  const url = SITE + page.url;
  const head = [
    `<title>${esc(page.title)}</title>`,
    `<meta name="description" content="${esc(page.description)}">`,
    `<link rel="canonical" href="${url}">`,
    `<meta property="og:type" content="${page.type || "website"}">`,
    `<meta property="og:site_name" content="${NAME}">`,
    `<meta property="og:title" content="${esc(page.title)}">`,
    `<meta property="og:description" content="${esc(page.description)}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${SITE}/${image}">`,
    `<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    page.data &&
      `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": page.data }).replace(/</g, "\\u003c")}</script>`,
  ].filter(Boolean).join("");
  let html = swap(template, /<title>[^<]*<\/title>/, head);
  html = swap(html, /<noscript>[\s\S]*?<\/noscript>/, `<noscript>${page.text}</noscript>`);
  fs.writeFileSync(path.join(dist, page.file), html);
});

// Any other address: same app, but search engines should not list it.
fs.writeFileSync(
  path.join(dist, "not-found.html"),
  swap(template, /<title>[^<]*<\/title>/, `<title>Page not found | ${NAME}</title><meta name="robots" content="noindex">`)
);

// Google Search Console ownership file: keep it, or the site loses its verified status.
fs.writeFileSync(path.join(dist, "googlebd80fac580be5f94.html"), "google-site-verification: googlebd80fac580be5f94.html");
fs.writeFileSync(path.join(dist, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
fs.writeFileSync(
  path.join(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    pages.map((p) => `  <url><loc>${esc(SITE + p.url)}</loc>${p.date ? `<lastmod>${p.date}</lastmod>` : ""}</url>`).join("\n") +
    `\n</urlset>\n`
);
console.log(`seo.js: ${pages.length} pages, robots.txt and sitemap.xml written`);
