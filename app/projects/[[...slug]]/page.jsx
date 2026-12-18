import { cache } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import site from "../../../content/site.json";
import { getProjects } from "../../../lib/content.mjs";
import { renderMarkdown } from "../../../lib/markdown.mjs";
import WatchDemo from "../../../components/WatchDemo";
import "../../../css/watch.css";

export const dynamicParams = false;
const readProjects = cache(getProjects);

export function generateStaticParams() {
  return [{ slug: [] }, ...getProjects().map(({ slug }) => ({ slug: [slug] }))];
}

async function findProject(params) {
  const { slug } = await params;
  if (!slug?.length) return null;
  const project = readProjects().find((item) => item.slug === slug[0]);
  if (!project || slug.length !== 1) notFound();
  return project;
}

export async function generateMetadata({ params }) {
  const project = await findProject(params);
  if (!project) return { title: "项目", alternates: { canonical: "/projects" } };
  const { title, description, slug } = project;
  return { title, description, alternates: { canonical: `/projects/${slug}` } };
}

export default async function ProjectsPage({ params }) {
  const project = await findProject(params);
  if (!project) {
    const projects = [...readProjects(), site.lab];
    return (
      <>
        <h1 className="page-title">项目</h1>
        <ul className="post-list detailed projects">
          {projects.map(({ slug, href, title, description, tags }) => (
            <li key={slug ?? href}>
              <Link href={href ?? `/projects/${slug}`}>
                <span className="post-title">{title}</span>
                <span className="arrow" aria-hidden="true">→</span>
                <span className="post-summary">{description}</span>
                {tags?.length > 0 && <span className="post-tags">{tags.join(" · ")}</span>}
              </Link>
            </li>
          ))}
        </ul>
      </>
    );
  }
  const { slug, title, description, body, tags } = project;
  return (
    <article className="reading project">
      <Link href="/projects" className="back-link">← 全部项目</Link>
      <h1 className="page-title">{title}</h1>
      <p className="lead">{description}</p>
      <p className="post-tags">{tags.join(" · ")}</p>
      {slug === "aiwatch" && <WatchDemo />}
      <div className="prose" dangerouslySetInnerHTML={{ __html: renderMarkdown(body) }} />
      <Link href="/projects" className="back-link">← 返回全部项目</Link>
    </article>
  );
}
