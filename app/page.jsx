import Signature from "../components/Signature";
import profile from "../content/profile.json";
import { renderInline } from "../lib/markdown.mjs";

export const metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <section className="intro">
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
    </section>
  );
}
