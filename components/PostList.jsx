"use client";

import { useState } from "react";
import Link from "next/link";

export default function PostList({ posts }) {
  const [active, setActive] = useState("");
  if (!posts.length) return <p>还没有公开的手记。</p>;

  const tags = [...new Set(posts.flatMap((post) => post.tags))];
  const visible = posts.filter((post) => !active || post.tags.includes(active));
  const years = [...new Set(visible.map(({ date }) => date.slice(0, 4)))];

  return (
    <>
      {tags.length > 0 && (
        <div className="filter-links" role="group" aria-label="按标签筛选手记">
          {["", ...tags].map((tag) => (
            <button key={tag} type="button" aria-pressed={active === tag} onClick={() => setActive(tag)}>
              {tag || "全部"}
            </button>
          ))}
        </div>
      )}
      {years.map((year) => (
        <section key={year} className="archive">
          <h2>{year}</h2>
          <ul className="post-list detailed">
            {visible.filter(({ date }) => date.startsWith(year)).map(({ slug, date, title, description }) => (
              <li key={slug}>
                <Link href={`/blog/${slug}`}>
                  <span className="post-title">{title}</span>
                  <time dateTime={date}>{date.slice(5).replace("-", ".")}</time>
                  <span className="post-summary">{description}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
