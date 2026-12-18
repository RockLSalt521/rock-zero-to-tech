"use client";

import { useState } from "react";

// 两个小图标共用文字颜色，切换主题也不用加载图片。
export default function Signature() {
  const [pinned, setPinned] = useState(false);
  return (
    <button type="button" className="signature-mark" aria-label="固定小头像"
      aria-pressed={pinned} onClick={() => setPinned(!pinned)}>
      <svg className="glasses" viewBox="0 0 124 76" aria-hidden="true"
        fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path strokeWidth="2.6" d="M6 28Q26 21 43 14q6-2 10 0l6 5M80 48l32-17q5-3 9 4" />
        <path strokeWidth="2.1" d="M5 28q-2 1-1 8l3 10q1 3 6 5l13 4q6 1 7-4l1-10q0-4-5-6L8 28Z
          M48 42q-4-1-4 5l1 10q0 4 6 6l18 5q6 1 8-5l2-10q1-4-5-5Z
          M34 42q5-3 10 3M6 28l-3-1m75 23 3-2"/>
        <path strokeWidth="3.4" d="M5 28l10 3m55 16 8 2M56 16l3 3m59 13 3 3" />
      </svg>
      <svg className="portrait" viewBox="0 0 96 96" aria-hidden="true" fill="none"
        stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 51C8 45 8 66 21 66Q24 80 41 85Q47 88 55 85Q72 80 75 66C88 65 88 46 78 51"/>
        <path fill="currentColor" d="M18 53Q8 45 12 33L5 37Q11 19 26 15L19 13Q33 4 50 10Q52 4 61 4L57 9Q78 6 87 27L81 24Q89 37 79 53L75 40Q59 37 52 22Q44 36 28 40L33 32Q21 39 18 53Z"/>
        <path stroke="var(--bg)" strokeWidth="1.6" d="M42 16Q33 17 25 25M60 16Q70 18 74 25"/>
        <path strokeWidth="3" d="M20 49Q32 47 43 50Q45 68 31 66Q21 65 20 49ZM53 50Q64 47 76 49Q75 65 65 66Q51 68 53 50ZM43 52q5-3 10 0"/>
        <path strokeWidth="4" d="M33 55v3m30-3v3"/>
        <path d="M42 73q6 5 12 0M27 43l7-1m28 0 7 1"/>
      </svg>
    </button>
  );
}
