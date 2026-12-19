import Signature from "../components/Signature";
import profile from "../content/profile.json";
import { getAbout } from "../lib/content.mjs";
import { renderInline, renderMarkdown } from "../lib/markdown.mjs";

export const metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <article className="intro">
      <div className="signature">
        <h1>
          <span className="greeting">{profile.greeting}</span>
          <span className="name">{profile.name}<span aria-hidden="true">.</span></span>
        </h1>
        <Signature />
      </div>
      <p className="description">
        {profile.description}
        {profile.signature && <><br /><span dangerouslySetInnerHTML={{ __html: renderInline(profile.signature) }} /></>}
      </p>
      {profile.now && <p className="current"><strong>最近在做</strong><span>{profile.now}</span></p>}
      <div className="prose" dangerouslySetInnerHTML={{ __html: renderMarkdown(getAbout()) }} />
    </article>
  );
}
