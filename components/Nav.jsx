"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

function ThemeSwitch() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const system = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = () => {
      const choice = document.documentElement.dataset.theme;
      setDark(choice ? choice === "dark" : system.matches);
    };
    const onStorage = (event) => {
      if (event.key && event.key !== "theme") return;
      if (["dark", "light"].includes(event.newValue)) {
        document.documentElement.dataset.theme = event.newValue;
      } else {
        delete document.documentElement.dataset.theme;
      }
      sync();
    };
    sync();
    system.addEventListener("change", sync);
    window.addEventListener("storage", onStorage);
    return () => {
      system.removeEventListener("change", sync);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  function toggle() {
    const theme = dark ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    setDark(!dark);
    try {
      localStorage.setItem("theme", theme);
    } catch {
      // 隐私模式下仍可切换当前页面的主题。
    }
  }

  return (
    <button type="button" className="theme-switch" role="switch" aria-label="深色模式"
      aria-checked={dark} title={dark ? "切换浅色模式" : "切换深色模式"} onClick={toggle}>
      <span className="sun" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
          <circle cx="12" cy="12" r="5" />
          <path d="M12 1v3m0 16v3M1 12h3m16 0h3M4.22 4.22l2.12 2.12m11.32 11.32 2.12 2.12m0-15.56-2.12 2.12M6.34 17.66l-2.12 2.12" />
        </svg>
      </span>
      <span className="moon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
          <path d="M21.1 14.1A9.5 9.5 0 0 1 9.9 2.9 9.4 9.4 0 1 0 21.1 14.1Z" />
        </svg>
      </span>
    </button>
  );
}

export default function Nav({ items }) {
  const pathname = usePathname();
  return (
    <>
      <nav aria-label="主导航" className="main-nav">
        {items.map(({ label, href, icon }) => {
          if (href.startsWith("https://")) {
            return (
              <a key={href} href={href} target="_blank" rel="noopener noreferrer"
                className={icon ? "nav-icon" : undefined}
                aria-label={icon ? `${label}（在新标签页打开）` : undefined}
                title={icon ? label : undefined}>
                {icon ? <img src={icon} width="24" height="24" alt="" /> : (
                  <>{label} <span className="arrow" aria-hidden="true">↗</span></>
                )}
              </a>
            );
          }
          const current = pathname === href || (href !== "/" && pathname.startsWith(href + "/"));
          return <Link href={href} key={href} aria-current={current ? "page" : undefined}>{label}</Link>;
        })}
      </nav>
      <ThemeSwitch />
    </>
  );
}
