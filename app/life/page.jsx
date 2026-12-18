import { getLife } from "../../lib/content.mjs";
import { renderMarkdown } from "../../lib/markdown.mjs";

export const metadata = {
  title: "生活",
  description: "照片、日常和随笔。",
  alternates: { canonical: "/life" },
};

export default function LifePage() {
  const entries = getLife();
  return (
    <section className="reading">
      <h1 className="page-title">生活</h1>
      {entries.length === 0 && (
        <div className="life-empty">
          <svg viewBox="0 0 220 110" fill="none" stroke="currentColor" strokeWidth="1.8"
            strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <g transform="rotate(-8 95 54)">
              <rect x="58" y="17" width="91" height="74" rx="2" />
              <path d="M66 25h75v50H66zM66 64l21-22 18 17 13-10 23 21" />
              <circle cx="120" cy="38" r="5" />
            </g>
            <path d="M161 29l6-9m0 18 12-4M43 74l-9 6m17 7-3 8" />
          </svg>
          <p>留给照片、日常，还有没写成长文的几句话。</p>
          <p>暂时还没有公开的记录。</p>
        </div>
      )}
      {entries.map(({ slug, date, title, body }) => (
        <article key={slug} id={slug} className="life-entry">
          <time dateTime={date}>{date.replaceAll("-", ".")}</time>
          {title && <h2>{title}</h2>}
          <div className="prose" dangerouslySetInnerHTML={{ __html: renderMarkdown(body) }} />
        </article>
      ))}
    </section>
  );
}
