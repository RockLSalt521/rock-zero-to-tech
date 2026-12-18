import profile from "../../content/profile.json";
import { getAbout } from "../../lib/content.mjs";
import { renderMarkdown } from "../../lib/markdown.mjs";

export const metadata = { title: "关于", alternates: { canonical: "/about" } };

export default function AboutPage() {
  return (
    <article className="reading">
      <h1 className="page-title">关于我</h1>
      <p className="lead">{profile.greeting}{profile.name}。{profile.description}</p>
      {profile.now && <p className="current"><strong>最近在做</strong><span>{profile.now}</span></p>}
      <div className="prose" dangerouslySetInnerHTML={{ __html: renderMarkdown(getAbout()) }} />
    </article>
  );
}
