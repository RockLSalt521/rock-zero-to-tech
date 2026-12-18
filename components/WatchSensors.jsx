import { useEffect, useState } from "react";

// 按实机记录的时间顺序播放样例。没有采集访客的数据。
const samples = [
  { bpm: 72, oxygen: 98 },
  { bpm: 74, oxygen: 97 },
  { bpm: 71, oxygen: 98 },
  { bpm: 73, oxygen: 98 },
];

function readingAt(seconds) {
  const index = Math.max(0, Math.floor((seconds - 8) / 6)) % samples.length;
  return {
    bpm: seconds >= 6 ? samples[index].bpm : null,
    oxygen: seconds >= 8 ? samples[index].oxygen : null,
  };
}

export function HealthDemo() {
  const [started, setStarted] = useState(null);
  const [seconds, setSeconds] = useState(0);
  const [last, setLast] = useState(null);
  const [moving, setMoving] = useState(false);
  const contact = started !== null;

  useEffect(() => {
    if (started === null) return;
    const timer = setInterval(() => setSeconds(Math.floor((Date.now() - started) / 1000)), 250);
    return () => clearInterval(timer);
  }, [started]);

  useEffect(() => {
    if (!last) return;
    const timer = setTimeout(() => setLast(null), 4000);
    return () => clearTimeout(timer);
  }, [last]);

  const { bpm, oxygen } = last ?? readingAt(seconds);
  function toggleContact() {
    setLast(contact && bpm ? { bpm, oxygen } : null);
    setMoving(false);
    setSeconds(0);
    setStarted(contact ? null : Date.now());
  }

  let status = "等待放上指尖";
  if (last) status = "Last · 上次读数";
  if (contact) {
    if (seconds < 6) status = `采集中 · ${6 - seconds} 秒后显示心率`;
    else if (seconds < 8) status = "正在估算血氧…";
    else status = "持续采样 · 每 6 秒更新";
  }

  return (
    <>
      <div className="watch-screen">
        <div className="sensor-screen">
          <div className="sensor-label"><strong>Health</strong>模拟数据</div>
          <svg className="pulse-trace" viewBox="0 0 192 46" aria-hidden="true">
            {contact ? (
              <g className="pulse-wave" style={{ animationDuration: `${60 / (bpm ?? 72)}s` }}>
                {[0, 48, 96, 144, 192].map((x) => (
                  <path key={x} transform={`translate(${x} 0)`}
                    d="M0 39C9 39 8 6 15 6S24 30 29 25S35 38 48 39" />
                ))}
              </g>
            ) : <path d="M0 32H192" strokeDasharray="3 5" />}
          </svg>
          <dl className="watch-vitals" aria-live="polite" aria-atomic="true">
            <div><dt>心率</dt><dd>{bpm ?? "—"} <small>BPM</small></dd></div>
            <div><dt>估算血氧</dt><dd>{oxygen ?? "—"} <small>%</small></dd></div>
          </dl>
          <div className={moving ? "watch-warning" : "watch-signal"} aria-live={moving ? "polite" : "off"}>
            {moving ? "检测到晃动 · 请保持静止" : status}
          </div>
        </div>
      </div>
      <div className="watch-guide">
        <small>MAX30102 · 光学传感器</small>
        <h2>心率与估算血氧</h2>
        <p>模拟放上指尖，约 6 秒后出现心率，约 8 秒后出现血氧。移开后，最后一次有效读数保留 4 秒。</p>
        <div className="watch-actions health-actions">
          <button type="button" onClick={toggleContact}>{contact ? "移开手指" : "模拟放上手指"}</button>
          <button type="button" disabled={!contact} aria-pressed={moving} onClick={() => setMoving(!moving)}>
            {moving ? "恢复静止" : "模拟晃动"}
          </button>
        </div>
        <p className="watch-note">波形和数值均为示例。网页不测量身体数据。</p>
      </div>
    </>
  );
}

// 固定的一小段六轴样本按步态交替显示。角度来自示例姿态，不使用设备权限。
const poses = {
  still:  ["0.00", "0.00", "1.00", 0, 0, 0, 0, 0],
  left:   ["−0.22", "0.15", "1.16", 36, -12, 6, 10, 7],
  right:  ["0.18", "−0.11", "1.13", -32, 14, -8, -9, -6],
  swing:  ["−0.34", "0.48", "0.93", 61, 8, -23, 18, 27],
  raised: ["−0.42", "0.12", "0.90", 0, 0, 0, 25, 8],
};

export function MotionDemo({ steps, setSteps }) {
  const [action, setAction] = useState("still");
  const [peaks, setPeaks] = useState(0);
  const walking = action === "walk";
  const raising = action === "raise";

  useEffect(() => {
    if (action === "walk") {
      let count = 0;
      const timer = setInterval(() => {
        count += 1;
        setPeaks(count);
        // 前两个峰只作候选，第三个峰确认时把三步一并计入。
        if (count >= 3) {
          const increment = count === 3 ? 3 : 1;
          setSteps((total) => total + increment);
        }
      }, 600);
      return () => clearInterval(timer);
    }
    if (action === "swing" || action === "raise") {
      const timer = setTimeout(() => setAction(action === "raise" ? "raised" : "still"),
        action === "raise" ? 1200 : 950);
      return () => clearTimeout(timer);
    }
  }, [action, setSteps]);

  function changeAction(next) {
    setPeaks(0);
    setAction(next);
  }

  const pose = walking ? (peaks % 2 ? "left" : "right") : raising ? "still" : action;
  const [x, y, z, gx, gy, gz, pitch, roll] = poses[pose];
  const moving = walking || action === "swing";
  let hint = "静止";
  if (walking) hint = peaks < 3 ? `确认起步 ${peaks}/3` : "运动中";
  if (action === "swing") hint = "单次挥动";
  if (action === "raised") hint = "抬腕已亮屏";

  return (
    <>
      <div className={`watch-screen${raising ? " watch-raising" : ""}`}>
        <div className="sensor-screen motion-screen" aria-hidden={raising}>
          <div className="sensor-label"><strong>Motion</strong>模拟数据</div>
          <div className="step-line">
            <span><b>{steps}</b> 步</span>
            <span className={moving ? "moving" : ""}>{hint}</span>
          </div>
          <table aria-label="模拟三轴加速度与角速度">
            <thead><tr><th>轴</th><th>X</th><th>Y</th><th>Z</th></tr></thead>
            <tbody>
              <tr><th>g</th><td>{x}</td><td>{y}</td><td>{z}</td></tr>
              <tr><th>°/s</th><td>{gx}</td><td>{gy}</td><td>{gz}</td></tr>
            </tbody>
          </table>
          <div className="tilt-line"><span>俯仰 {pitch}°</span><span>横滚 {roll}°</span></div>
        </div>
      </div>
      <div className="watch-guide">
        <small>MPU6050 · 六轴运动传感器</small>
        <h2>计步与抬腕亮屏</h2>
        <p>先挥一次手，再模拟步行。观察三轴读数，看看步数怎样从 0 跳到 3。</p>
        <div className="watch-actions motion-actions">
          <button type="button" disabled={raising} onClick={() => changeAction(walking ? "still" : "walk")}>
            {walking ? "停止步行" : "模拟步行"}
          </button>
          <button type="button" disabled={raising || action === "swing"} onClick={() => changeAction("swing")}>挥一次手</button>
          <button type="button" disabled={raising} onClick={() => changeAction("raise")}>抬腕亮屏</button>
          <button type="button" disabled={raising} onClick={() => { changeAction("still"); setSteps(0); }}>步数清零</button>
        </div>
        <p className="watch-note" role="status">
          {raising ? "模拟熄屏，手腕转向读表位置…" : action === "raised" ? "手腕停稳，背光已点亮。" : "网页回放示例动作，不读取设备传感器。"}
        </p>
      </div>
    </>
  );
}
