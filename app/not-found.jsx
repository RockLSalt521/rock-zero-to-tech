import Link from "next/link";

export default function NotFound() {
  return (
    <>
      <h1 className="page-title">404 · 没找到这一页</h1>
      <Link className="back-link" href="/">← 回到首页</Link>
    </>
  );
}
