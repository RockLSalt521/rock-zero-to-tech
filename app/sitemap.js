import site from "../content/site.json";
import { getPosts, getProjects } from "../lib/content.mjs";

export const dynamic = "force-static";

export default function sitemap() {
  const routes = [
    "/", "/about", "/blog", "/life", "/projects", site.lab.href,
    ...getPosts().map(({ slug }) => `/blog/${slug}`),
    ...getProjects().map(({ slug }) => `/projects/${slug}`),
  ];
  return routes.map((route) => ({ url: new URL(route, site.url).href }));
}
