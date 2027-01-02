// Runs after "parcel build". Writes one HTML file per page with its own title, description and share tags,
// plus robots.txt and sitemap.xml. Texts come from src/projects.js and src/posts.js. vercel.json maps the URLs.
const fs = require("fs");
const crypto = require("crypto");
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
const about = load("about.js");
const techNames = Object.fromEntries(load("TechStacks.js").map((t) => [t.id, t.name]));

const plain = (html) =>
  html.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, " ").trim();
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const short = (s, n = 155) => (s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…");
const link = (href, text) => `<a href="${href}">${esc(text)}</a>`;

// When the content of the pages last really changed, for sitemap.xml. Raise it by hand with the content; not on every build.
const UPDATED = "2027-01-02";

// The published address of a file from src: the build adds a code to its name, so look it up by content.
const sum = (file) => crypto.createHash("md5").update(fs.readFileSync(file)).digest("hex");
const built = Object.fromEntries(fs.readdirSync(dist).filter((f) => /\.(webp|pdf)$/.test(f)).map((f) => [sum(path.join(dist, f)), "/" + f]));
const asset = (file) => {
  const url = built[sum(path.join(root, "src", file))];
  if (!url) throw new Error("seo.js: not in the build: " + file);
  return url;
};
// The same picture files, chosen the same way, as the page itself uses: nothing is downloaded twice.
const pictures = (p) =>
  `<p><img src="${asset(p.thumb)}" srcset="${asset(p.thumbSmall)} 720w, ${asset(p.thumb)} 1200w" sizes="(max-width: 1024px) 110vw, 90vh" alt="${esc(p.name + ": " + p.alt)}"><img src="${asset(p.img2Small)}" alt="${esc(p.name + ": " + p.alt2)}"></p>`;

const person = {
  "@type": "Person",
  "@id": SITE + "/#person",
  name: NAME,
  alternateName: "Muhammad Ardhy Satrio Jati",
  url: SITE + "/",
  description: "Web and mobile developer from South Kalimantan, Indonesia. Builds Android apps, web apps and machine learning projects.",
  knowsAbout: ["Android development", "Kotlin", "Web development", "JavaScript", "React", "Laravel", "Machine learning"],
  alumniOf: { "@type": "CollegeOrUniversity", name: "Universitas Lambung Mangkurat", alternateName: ["Lambung Mangkurat University", "ULM"] },
  jobTitle: "Software Developer",
  worksFor: { "@type": "Organization", name: "WerkDone" },
  email: "mailto:hey@ardhysatrio.com",
  address: { "@type": "PostalAddress", addressRegion: "South Kalimantan", addressCountry: "ID" },
  sameAs: [
    "https://github.com/kadabengarann",
    "https://huggingface.co/kadabengaran",
    "https://www.linkedin.com/in/ardhysatrio/",
    "https://scholar.google.com/citations?user=DIapnlIAAAAJ",
    "https://www.instagram.com/ardhy.satrio/",
    "https://x.com/kadabengarannn",
  ],
};

// "Home > Projects > Narasource" for search results.
const trail = (...steps) => ({
  "@type": "BreadcrumbList",
  itemListElement: [["Home", "/"], ...steps].map(([name, url], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE + url })),
});
const menu = `<p>${link("/", "Home")} ${link("/projects", "Projects")} ${link("/blog", "Blog")} ${link("/about", "Info")}</p>`;
// Home has its own contact line; every other page gets this one.
const contact = `<p>${NAME}, web and mobile developer in Indonesia. Contact: ${link("mailto:hey@ardhysatrio.com", "hey@ardhysatrio.com")} ${link("https://www.linkedin.com/in/ardhysatrio/", "LinkedIn")} ${link("https://github.com/kadabengarann", "GitHub")}</p>`;
const projectList = projects.map((p) => `<li>${link("/project?id=" + p.id, p.name)}: ${esc(p.searchDesc || short(plain(p.desc)))}</li>`).join("");

const pages = [
  {
    file: "index.html",
    url: "/",
    title: `${NAME} | Web and Mobile Developer in Indonesia`,
    description: `${NAME} is a web and mobile developer in Indonesia who builds Android apps with Kotlin and web apps with JavaScript and Laravel. See projects and blog.`,
    data: [
      { "@type": "WebSite", "@id": SITE + "/#website", name: NAME, url: SITE + "/" },
      { "@type": "ProfilePage", url: SITE + "/", mainEntity: { "@id": person["@id"] } },
      person,
    ],
    text: `<h1>${NAME}</h1><p>My friends call me Ardi. Web and Mobile Developer based in Indonesia who loves to craft attractive experiences for applications &amp; solving problems creatively with a slight addiction to coffee and music.</p><p>${link("/about", "More about me")} ${link(asset("pdf/Resume-Ardhy-Satrio.pdf"), "Resume (PDF)")}</p><h2>Projects</h2><ul>${projectList}</ul><p>${link("https://github.com/kadabengarann", "GitHub")} ${link("https://www.linkedin.com/in/ardhysatrio/", "LinkedIn")} ${link("mailto:hey@ardhysatrio.com", "hey@ardhysatrio.com")}</p>`,
  },
  {
    file: "about.html",
    url: "/about",
    title: `Hi, I'm Ardi | ${NAME}, Android and Web Developer`,
    description: `${NAME} (Muhammad Ardhy Satrio Jati, kadabengaran) is a software developer at WerkDone from South Kalimantan, Indonesia. ULM graduate and Bangkit mentor.`,
    data: [{ "@type": "AboutPage", url: SITE + "/about", mainEntity: { "@id": person["@id"] } }, person, trail(["Info", "/about"])],
    text: `<h1>Hi, I'm Ardi.</h1>${about}`,
  },
  {
    file: "projects.html",
    url: "/projects",
    title: `Projects | ${NAME}`,
    description: `Android and web projects by ${NAME}, including ${projects.slice(0, 3).map((p) => p.shortName).join(", ")}.`,
    data: [trail(["Projects", "/projects"])],
    text: `<h1>Projects by ${NAME}</h1><ul>${projectList}</ul>`,
  },
  {
    file: "blog.html",
    url: "/blog",
    title: `Blog | ${NAME}`,
    description: `Posts by ${NAME} about Android, web development and learning.`,
    data: [trail(["Blog", "/blog"])],
    text: `<h1>Blog</h1><ul>${posts.map((p) => `<li>${link("/post?id=" + p.id, p.title)}: ${esc(p.summary)}</li>`).join("")}</ul>`,
  },
  ...projects.map((p) => ({
    file: `project-${p.id}.html`,
    url: "/project?id=" + p.id,
    title: `${p.searchTitle || p.name} | ${NAME}`,
    description: p.searchDesc || short(plain(p.desc)),
    image: { name: p.id, alt: p.name + ": " + p.alt },
    data: [
      {
        "@type": p.repo ? "SoftwareSourceCode" : "CreativeWork",
        name: p.name,
        description: p.searchDesc || short(plain(p.desc)),
        url: SITE + "/project?id=" + p.id,
        image: `${SITE}/share-${p.id}.jpg`,
        author: { "@id": person["@id"] },
        ...(p.repo && { codeRepository: p.repo }),
      },
      ...(p.paper
        ? [{
            "@type": "ScholarlyArticle",
            headline: p.paper.title,
            url: p.paper.url,
            sameAs: "https://doi.org/" + p.paper.doi,
            datePublished: p.paper.date,
            isPartOf: { "@type": "PublicationIssue", name: p.paper.venue },
            publisher: { "@type": "Organization", name: "IEEE" },
            author: p.paper.authors.map((name) => (name === person.alternateName ? { "@id": person["@id"] } : { "@type": "Person", name })),
          }]
        : []),
      person,
      trail(["Projects", "/projects"], [p.name, "/project?id=" + p.id]),
    ],
    text: `<h1>${esc(p.name)}</h1><p>${esc(p.searchDesc || "")}</p><p>${esc(p.role)}${p.place ? ", " + esc(p.place) : ""}</p><p>${esc(plain(p.desc))}</p>${
      p.tech.length ? `<p>Tech stack: ${esc(p.tech.map((t) => techNames[t] || t).join(", "))}</p>` : ""
    }${p.paper ? `<p>Published paper: ${link(p.paper.url, p.paper.title)}, ${esc(p.paper.venue)}, IEEE. Authors: ${esc(p.paper.authors.join(", "))}.</p>` : ""}<p>${p.repo ? link(p.repo, "Code on GitHub") : ""} ${p.demo && p.demo !== "#" && p.demo !== p.repo ? link(p.demo, "Demo or download") : ""} ${link("/projects", "All projects")}</p>${pictures(p)}`,
  })),
  ...posts.map((p) => ({
    file: `post-${p.id}.html`,
    url: "/post?id=" + p.id,
    title: `${p.searchTitle || p.title} | ${NAME}`,
    description: p.searchDesc || short(p.summary),
    image: { name: p.id, alt: p.title },
    type: "article",
    updated: p.updated || p.date,
    data: [
      { "@type": "BlogPosting", headline: p.title, description: p.searchDesc || p.summary, image: `${SITE}/share-${p.id}.jpg`, datePublished: p.date + "T00:00:00+08:00", dateModified: (p.updated || p.date) + "T00:00:00+08:00", url: `${SITE}/post?id=${p.id}`, author: { "@id": person["@id"] } },
      person,
      trail(["Blog", "/blog"], [p.title, "/post?id=" + p.id]),
    ],
    text: `<h1>${esc(p.title)}</h1><p>${p.date}</p>${p.body.replace(/<img\b([^>]*?)src="([^"]+)"/g, (all, rest, src) => `<img loading="lazy"${rest}src="${asset(src)}"`)}${(p.projects || []).map((id) => `<p>${link("/project?id=" + id, projects.find((x) => x.id === id).name)}</p>`).join("")}<p>${link("/blog", "All posts")}</p>`,
  })),
];

const template = fs.readFileSync(path.join(dist, "index.html"), "utf8");
const image = fs.readdirSync(dist).find((f) => /^share\.[^.]+\.jpg$/.test(f)) || "share.jpg";
if (image === "share.jpg") fs.copyFileSync(path.join(root, "src/img/share/share.jpg"), path.join(dist, image));

const swap = (html, from, to) => {
  if (!from.test(html)) throw new Error("seo.js: not found in the built page: " + from);
  return html.replace(from, () => to);
};

// Each project and post has its own share picture: src/img/share/<id>.jpg, 1200x630.
pages.filter((p) => p.image).forEach((p) => fs.copyFileSync(path.join(root, "src/img/share", p.image.name + ".jpg"), path.join(dist, `share-${p.image.name}.jpg`)));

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
    `<meta property="og:image" content="${SITE}/${page.image ? `share-${page.image.name}.jpg` : image}">`,
    `<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">`,
    `<meta property="og:image:alt" content="${esc(page.image ? page.image.alt : NAME)}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    page.data &&
      `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": page.data }).replace(/</g, "\\u003c")}</script>`,
  ].filter(Boolean).join("");
  let html = swap(template, /<title>[^<]*<\/title>/, head);
  // Search engines and AI assistants read this text without running JavaScript. React replaces it on load;
  // until then the dark loading screen covers it, as it covers the page itself.
  html = swap(html, /<noscript>[\s\S]*?<\/noscript>/, "<noscript><style>.loader{display:none}body{overflow:auto!important;width:auto!important}</style></noscript>");
  html = swap(html, /<div id="root">\s*<\/div>/, `<div id="root"><div class="loader"></div>${page.text}${page.url === "/" ? "" : contact}${menu}</div>`);
  fs.writeFileSync(path.join(dist, page.file), html);
});

// Any other address: Vercel serves 404.html with status 404.
fs.writeFileSync(
  path.join(dist, "404.html"),
  swap(
    swap(template, /<title>[^<]*<\/title>/, `<title>Page not found | ${NAME}</title><meta name="robots" content="noindex">`),
    /<div id="root">\s*<\/div>/,
    `<div id="root"><div class="loader"></div><h1>Page not found</h1>${contact}${menu}</div>`
  )
);

// The resume at an address that never changes. vercel.json sends /resume, /cv and older resume addresses here.
fs.copyFileSync(path.join(root, "src/pdf/Resume-Ardhy-Satrio.pdf"), path.join(dist, "resume.pdf"));

// Google Search Console ownership file: keep it, or the site loses its verified status.
fs.writeFileSync(path.join(dist, "googlebd80fac580be5f94.html"), "google-site-verification: googlebd80fac580be5f94.html");
// IndexNow key: proves to Bing and others that a "please read again" notice comes from this site. Public by design.
fs.writeFileSync(path.join(dist, "db2999c299af8feed10419f0138ae5f7.txt"), "db2999c299af8feed10419f0138ae5f7");
fs.copyFileSync(path.join(root, "src/img/favicon.ico"), path.join(dist, "favicon.ico"));
fs.writeFileSync(path.join(dist, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
fs.writeFileSync(
  path.join(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    pages.map((p) => `  <url><loc>${esc(SITE + p.url)}</loc><lastmod>${p.updated || UPDATED}</lastmod></url>`).join("\n") +
    `\n</urlset>\n`
);
console.log(`seo.js: ${pages.length} pages, robots.txt and sitemap.xml written`);
