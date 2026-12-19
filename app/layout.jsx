import Link from "next/link";
import Nav from "../components/Nav";
import profile from "../content/profile.json";
import site from "../content/site.json";
import "@fontsource-variable/inter";
import "../css/globals.css";
import "../css/prose.css";

export const metadata = {
  metadataBase: new URL(site.url),
  title: { default: profile.name, template: `%s · ${profile.name}` },
  description: profile.description,
};

// 在第一次绘制前选定配色，避免刷新时闪白。禁用存储时跟随系统。
const initialTheme = `(() => {
  let choice;
  try { choice = localStorage.getItem("theme"); } catch {}
  if (choice === "dark" || choice === "light") {
    document.documentElement.dataset.theme = choice;
  }
})();`;

// 保留正式站的 Google Tag Manager。本地开发、构建预览不计入访问量。
const analytics = `(() => {
  if (!["rocklsalt.top", "www.rocklsalt.top"].includes(location.hostname)) return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({"gtm.start": Date.now(), event: "gtm.js"});
  const script = document.createElement("script");
  script.async = true;
  script.src = "https://www.googletagmanager.com/gtm.js?id=GTM-56DXQPB4";
  document.head.appendChild(script);
})();`;

export default function RootLayout({ children }) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: initialTheme }} />
        <script dangerouslySetInnerHTML={{ __html: analytics }} />
      </head>
      <body>
        <a className="skip-link" href="#content">跳到正文</a>
        <header className="site-header">
          <Link href="/" className="brand" aria-label={`${profile.name} 首页`}>
            <img className="brand-mark" src={site.logo} width="56" height="56" alt="" />
            <span className="domain">{new URL(site.url).hostname}</span>
          </Link>
          <Nav items={site.navigation} />
        </header>
        <main className="container" id="content">{children}</main>
        <footer className="container site-footer">
          <span>© {new Date().getFullYear()} {profile.name}</span>
          <a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer">
            {site.icp}
          </a>
        </footer>
      </body>
    </html>
  );
}
