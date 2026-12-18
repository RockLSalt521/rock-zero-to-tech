import Link from "next/link";
import PostList from "../components/PostList";
import profile from "../content/profile.json";
import site from "../content/site.json";
import { getPosts } from "../lib/content.mjs";

export const metadata = { alternates: { canonical: "/" } };

export default function Home() {
  const posts = getPosts();
  return (
    <>
      <section className="intro">
        <h1>
          <span className="greeting">{profile.greeting}</span>
          <span className="name">{profile.name}<span aria-hidden="true">.</span></span>
        </h1>
        <p className="description">{profile.description}</p>
        {profile.now && (
          <p className="current"><strong>最近在做</strong><span>{profile.now}</span></p>
        )}
      </section>
      {posts.length > 0 && (
        <section className="recent">
          <div className="section-title">
            <h2>最近写的</h2>
            {posts.length > 3 && <Link href="/blog">全部手记 →</Link>}
          </div>
          <PostList posts={posts.slice(0, 3)} />
        </section>
      )}
      <section className="experiment">
        <h2><Link href={site.lab.href}>{site.lab.title} <span className="arrow" aria-hidden="true">↗</span></Link></h2>
        <p>{site.lab.description}</p>
      </section>
    </>
  );
}
