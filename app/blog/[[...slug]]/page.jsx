import { cache } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import PostList from "../../../components/PostList";
import { getPosts } from "../../../lib/content.mjs";
import { renderMarkdown } from "../../../lib/markdown.mjs";

export const dynamicParams = false;
const readPosts = cache(getPosts);

// 目录和文章共用这条可选路由。即使所有文章都设为草稿，仍能静态生成 /blog。
export function generateStaticParams() {
  return [{ slug: [] }, ...getPosts().map(({ slug }) => ({ slug: [slug] }))];
}

async function findPost(params) {
  const { slug } = await params;
  if (!slug?.length) return null;
  const post = readPosts().find((entry) => entry.slug === slug[0]);
  if (slug.length !== 1 || !post) notFound();
  return post;
}

export async function generateMetadata({ params }) {
  const post = await findPost(params);
  if (!post) {
    return {
      title: "手记",
      description: "关于学习全栈开发、搭建个人网站的记录。",
      alternates: { canonical: "/blog" },
    };
  }
  const { title, description, slug } = post;
  return { title, description, alternates: { canonical: `/blog/${slug}` } };
}

export default async function BlogPage({ params }) {
  const post = await findPost(params);
  if (!post) {
    return (
      <>
        <h1 className="page-title">手记</h1>
        <PostList posts={readPosts().map(({ body, ...summary }) => summary)} />
      </>
    );
  }
  const { title, date, tags, body } = post;
  return (
    <article className="reading">
      <Link className="back-link" href="/blog">← 手记</Link>
      <h1 className="page-title">{title}</h1>
      <div className="byline">
        <time dateTime={date}>{date.replaceAll("-", ".")}</time>
        <span>{tags.join(" · ")}</span>
      </div>
      <div className="prose" dangerouslySetInnerHTML={{ __html: renderMarkdown(body) }} />
      <Link className="back-link" href="/blog">← 返回全部手记</Link>
    </article>
  );
}
