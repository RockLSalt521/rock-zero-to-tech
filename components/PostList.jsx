import Link from "next/link";

export default function PostList({ posts, detailed = false }) {
  if (!posts.length) return <p>还没有公开的手记。</p>;
  return (
    <ul className={detailed ? "post-list detailed" : "post-list"}>
      {posts.map(({ slug, date, title, description, tags }) => (
        <li key={slug}>
          <Link href={`/blog/${slug}`}>
            <span className="post-title">{title}</span>
            <time dateTime={date}>{date.replaceAll("-", ".")}</time>
            {detailed && <span className="post-summary">{description}</span>}
            {detailed && tags.length > 0 && <span className="post-tags">{tags.join(" · ")}</span>}
          </Link>
        </li>
      ))}
    </ul>
  );
}
