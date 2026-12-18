"use client";

import { useEffect, useState } from "react";
import { HealthDemo, MotionDemo } from "./WatchSensors";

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
function Expression({ auto }) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (!auto) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % moods.length), 2000);
    return () => clearInterval(timer);
  }, [auto]);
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

const modes = ["表盘", "健康", "运动", "专注", "问答", "表情"];

function HomeDemo({ now, open, menu }) {
  return (
    <>
      <div className="watch-screen">
        {menu ? (
          <div className="watch-menu">
            <strong>应用</strong>
            <div>
              {["健康", "运动", "专注", "计时", "问答", "表情"].map((item) => (
                <button type="button" key={item} onClick={() => open(item)}>{item}</button>
              ))}
            </div>
            <button type="button" onClick={() => open("表盘")}>返回表盘</button>
          </div>
        ) : (
          <button type="button" className="open-menu" aria-label="轻点表盘打开应用" onClick={() => open("应用")}>
            <Dial now={now} />
          </button>
        )}
      </div>
      <div className="watch-guide">
        <small>网页演示 · 240 × 280</small>
        <h2>{menu ? "选择一个应用" : "从表盘开始"}</h2>
        <p>{menu ? "网页把常用功能排在一屏。实机上左右滑动翻页，返回时还在原来的位置。" : "轻点表盘打开应用，或直接体验两颗传感器，看看手表怎样识别脉搏和脚步。"}</p>
        <div className="watch-actions">
          <button type="button" onClick={() => open("健康")}>心率与血氧</button>
          <button type="button" onClick={() => open("运动")}>运动监测</button>
        </div>
        <p className="watch-note">表盘跟随本地时间，传感器使用模拟数据。</p>
      </div>
    </>
  );
}

const questions = ["现在几点了", "今天星期几", "今天几号"];
function QuestionDemo() {
  const [reply, setReply] = useState(null);
  function ask(index) {
    const date = new Date();
    const answers = [
      `现在是${date.getHours()}点${pad(date.getMinutes())}分。`,
      `今天是星期${"日一二三四五六"[date.getDay()]}。`,
      `今天是${date.getMonth() + 1}月${date.getDate()}日。`,
    ];
    setReply({ question: questions[index], answer: answers[index] });
  }
  return (
    <>
      <div className="watch-screen">
        <div className="watch-answer" role="status">
          <svg width="100" height="62" viewBox="0 0 100 62" aria-hidden="true">
            {[8, 20, 40, 23, 54, 34, 16, 27, 10].map((h, i) => (
              <rect key={i} x={7 + 10 * i} y={31 - h / 2} width="6" height={h} rx="3" fill="#8debd8" />
            ))}
          </svg>
          <span>{reply ? reply.question + "？" : "Voice"}</span>
          <strong>{reply ? reply.answer : "选一句话问我"}</strong>
        </div>
      </div>
      <div className="watch-guide">
        <small>Vosk · eSpeak NG</small>
        <h2>离线问答</h2>
        <p>实机在本地识别中文，再把答案读出来。这里用预设问题演示识别后的回答。</p>
        <div className="watch-actions watch-questions">
          {questions.map((question, index) => (
            <button type="button" key={question} onClick={() => ask(index)}>{question}？</button>
          ))}
        </div>
        <p className="watch-note">仅使用浏览器的本地时间，不录音。</p>
      </div>
    </>
  );
}

// 与实机一样，专注钟和一分钟计时器分别保留进度。用截止时间避免后台限频造成累积误差。
function useCountdown(initialMinutes, now, setNow) {
  const [minutes, setMinutes] = useState(initialMinutes);
  const [deadline, setDeadline] = useState(null);
  const [paused, setPaused] = useState(null);
  const remaining = deadline == null ? (paused ?? minutes * 60000) : Math.max(0, deadline - now);
  const seconds = Math.ceil(remaining / 1000);
  const running = deadline !== null && remaining > 0;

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
  return { minutes, setMinutes, seconds, running, paused, reset, toggle };
}

function CountdownDemo({ focus, timer, open }) {
  const { minutes, setMinutes, seconds, running, paused, reset, toggle } = timer;
  return (
    <>
      <div className="watch-screen">
        <div className="watch-focus">
          {focus ? (
            <div className="durations" role="group" aria-label="选择专注时长（分钟）">
              {[10, 25, 30, 60].map((value) => (
                <button key={value} type="button" disabled={running || paused > 0}
                  aria-pressed={minutes === value} onClick={() => { reset(); setMinutes(value); }}>
                  {value}
                </button>
              ))}
            </div>
          ) : <strong>1 分钟计时</strong>}
          <output role="timer" aria-label="剩余时间">{pad(Math.floor(seconds / 60))}:{pad(seconds % 60)}</output>
          <div>
            <button type="button" onClick={toggle}>{running ? "暂停" : paused ? "继续" : "开始"}</button>
            <button type="button" onClick={reset}>重置</button>
          </div>
        </div>
      </div>
      <div className="watch-guide">
        <small>Focus · Timer</small>
        <h2>{focus ? "专注钟" : "一分钟计时器"}</h2>
        <p>{focus ? "选择分钟数，轻点开始。暂停会保留进度，重置后就可以换时长了。" : "可以用它单独计时一分钟。即使已经开启了专注钟，两个倒计时也能同时运行。"}</p>
        <div className="watch-actions">
          <button type="button" onClick={() => open(focus ? "计时" : "专注")}>
            {focus ? "试试一分钟计时" : "返回专注钟"}
          </button>
        </div>
        <p className="watch-note">切换表内功能会继续计时，离开或刷新网页会重置。</p>
      </div>
    </>
  );
}

function FaceDemo() {
  const [auto, setAuto] = useState(false);
  return (
    <>
      <div className="watch-screen"><Expression auto={auto} /></div>
      <div className="watch-guide">
        <small>Face · LVGL</small>
        <h2>会眨眼的小表情</h2>
        <p>轻点小脸，试试待机、专注、暂停和庆祝四种表情。开启轮播后，每两秒切换一次。</p>
        <div className="watch-actions">
          <button type="button" onClick={() => setAuto(!auto)}>{auto ? "停止轮播" : "自动轮播"}</button>
        </div>
      </div>
    </>
  );
}

export default function WatchDemo() {
  const [mode, setMode] = useState("表盘");
  const [now, setNow] = useState(null);
  const [steps, setSteps] = useState(0);
  const focus = useCountdown(25, now, setNow);
  const timer = useCountdown(1, now, setNow);
  const selected = mode === "计时" ? "专注" : mode === "应用" ? "表盘" : mode;

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="watch" aria-label="AIWatch 网页演示">
      <div className="filter-links" role="group" aria-label="切换演示界面">
        {modes.map((item) => (
          <button key={item} type="button" aria-pressed={selected === item}
            onClick={() => setMode(item)}>{item}</button>
        ))}
      </div>
      <div className="watch-stage">
        {selected === "表盘" && <HomeDemo now={now} open={setMode} menu={mode === "应用"} />}
        {mode === "健康" && <HealthDemo />}
        {mode === "运动" && <MotionDemo steps={steps} setSteps={setSteps} />}
        {mode === "问答" && <QuestionDemo />}
        {mode === "表情" && <FaceDemo />}
        {selected === "专注" && (
          <CountdownDemo focus={mode === "专注"} timer={mode === "专注" ? focus : timer} open={setMode} />
        )}
      </div>
      <div className="watch-finished" role="status">
        {focus.seconds === 0 && "本次专注已完成。"}
        {timer.seconds === 0 && "一分钟计时结束。"}
      </div>
    </section>
  );
}
