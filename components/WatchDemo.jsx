"use client";

import { useEffect, useState } from "react";

const pad = (value) => String(value).padStart(2, "0");

function Dial({ now }) {
  // 静态导出时先绘制同一张表盘，挂载后才读取访客的本地时区。
  const date = now == null ? null : new Date(now);
  const seconds = date?.getSeconds() ?? 35;
  const minutes = date?.getMinutes() ?? 10;
  const hours = date?.getHours() ?? 10;
  const clock = `${pad(hours)}:${pad(minutes)}`;
  const day = date && [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join("-");
  return (
    <div className="watch-dial">
      <svg viewBox="-84 -84 168 168" aria-hidden="true" strokeLinecap="round">
        <circle r="83" fill="#192b40" stroke="#3d7089" strokeWidth="2" />
        {Array.from({ length: 12 }, (_, index) => (
          <g key={index} transform={`rotate(${index * 30})`}>
            {index % 3 === 0
              ? <path d="M0 -76v8" stroke="#62a8bd" strokeWidth="2" />
              : <circle cy="-72" r="1.7" fill="#62a8bd" />}
          </g>
        ))}
        <path d="M0 0V-42" stroke="#f3f4f6" strokeWidth="5" transform={`rotate(${hours * 30 + minutes / 2})`} />
        <path d="M0 0V-60" stroke="#ccdde6" strokeWidth="3" transform={`rotate(${minutes * 6 + seconds / 10})`} />
        <path d="M0 0V-67" stroke="#8debd8" strokeWidth="2" transform={`rotate(${seconds * 6})`} />
        <circle r="4" fill="#8debd8" />
      </svg>
      <div>{clock} <small>{day}</small></div>
    </div>
  );
}

const moods = ["待机", "专注", "暂停", "庆祝"];
function Expression() {
  const [index, setIndex] = useState(0);
  return (
    <button type="button" className="watch-expression" onClick={() => setIndex((index + 1) % moods.length)}>
      <svg viewBox="0 0 160 160" aria-hidden="true">
        <circle cx="80" cy="80" r="80" fill={["#244e75", "#175d59", "#654c83", "#b86c25"][index]} />
        {[53, 107].map((x) => (
          <rect className={index === 0 ? "blinking" : undefined} key={x} x={x - 10}
            y={index === 2 ? 62 : 51} width="20" height={index === 2 ? 7 : 28} rx="10" fill="white" />
        ))}
        {index === 3
          ? <path d="M52 98Q80 137 108 98Z" fill="#8debd8" />
          : <rect x="60" y="98" width="40" height={[15, 7, 11][index]} rx="8" fill="#8debd8" />}
      </svg>
      {moods[index]} · 轻点换表情
    </button>
  );
}

export default function WatchDemo() {
  const [mode, setMode] = useState("表盘");
  const [now, setNow] = useState(null);
  const [minutes, setMinutes] = useState(25);
  const [deadline, setDeadline] = useState(null);
  const [paused, setPaused] = useState(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);

  // 用截止时间计算余量，切回表盘或浏览器后台限频都不会拉长计时。
  const remaining = deadline == null ? (paused ?? minutes * 60000) : Math.max(0, deadline - now);
  const seconds = Math.ceil(remaining / 1000);
  const running = deadline != null && remaining > 0;

  function reset() {
    setPaused(null);
    setDeadline(null);
  }

  function toggle() {
    const time = Date.now();
    setNow(time);
    if (running) {
      setPaused(Math.max(0, deadline - time));
      setDeadline(null);
    } else {
      setDeadline(time + (remaining || minutes * 60000));
      setPaused(null);
    }
  }

  return (
    <section className="watch" aria-label="AIWatch 网页演示">
      <div className="watch-screen">
        {mode === "表盘" && <Dial now={now} />}
        {mode === "表情" && <Expression />}
        {mode === "专注" && (
          <div className="watch-focus">
            <div className="durations" role="group" aria-label="选择专注时长（分钟）">
              {[10, 25, 30, 60].map((value) => (
                <button key={value} type="button" disabled={running || paused > 0}
                  aria-pressed={minutes === value} onClick={() => { reset(); setMinutes(value); }}>
                  {value}
                </button>
              ))}
            </div>
            <output role="timer" aria-label="剩余时间">{pad(Math.floor(seconds / 60))}:{pad(seconds % 60)}</output>
            <div>
              <button type="button" onClick={toggle}>{running ? "暂停" : paused ? "继续" : "开始"}</button>
              <button type="button" onClick={reset}>重置</button>
            </div>
          </div>
        )}
      </div>
      <div className="filter-links" role="group" aria-label="切换演示界面">
        {["表盘", "专注", "表情"].map((item) => (
          <button key={item} type="button" aria-pressed={mode === item} onClick={() => setMode(item)}>{item}</button>
        ))}
      </div>
      <p role="status">{seconds === 0 ? "本次专注已完成。" : "网页演示 · 仅在本页运行"}</p>
    </section>
  );
}
