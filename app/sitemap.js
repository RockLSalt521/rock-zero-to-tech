import site from "../content/site.json";
import { getPosts } from "../lib/content.mjs";

export const dynamic = "force-static";

export default function sitemap() {
  const routes = ["/", "/about", "/blog", site.lab.href, ...getPosts().map(({ slug }) => `/blog/${slug}`)];
  return routes.map((route) => ({ url: new URL(route, site.url).href }));
}
