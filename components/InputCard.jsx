import { useEffect, useState } from "react";

const limit = 2000;

export default function InputCard({ onAnalyze, onEdit, pending, error }) {
  const [text, setText] = useState("");
  const [ready, setReady] = useState(false);
  // 静态 HTML 先显示，等 React 接管表单后再允许输入。
  useEffect(() => setReady(true), []);
  // 与 Python 端按 Unicode 码位计数的规则一致，扩展汉字按一字计。
  const count = Array.from(text).length;
  const tooLong = count > limit;
  const canSubmit = !pending && !tooLong && text.trim().length > 0;

  function submit(event) {
    event.preventDefault();
    if (canSubmit) onAnalyze(text.trim());
  }

  return (
    <form onSubmit={submit} aria-labelledby="lab-input-heading">
      <div className="lab-heading">
        <h2 id="lab-input-heading"><label htmlFor="text-input">输入中文</label></h2>
        <span id="lab-count" className="lab-count">{count} / {limit} 字</span>
      </div>
      <textarea
        id="text-input"
        className="lab-input"
        rows={6}
        value={text}
        required
        readOnly={!ready || pending}
        placeholder="例如，今天的风很轻，适合把脑海里的想法慢慢写下来。"
        aria-describedby="lab-count lab-notice lab-error"
        aria-invalid={tooLong}
        onChange={(event) => {
          setText(event.target.value);
          onEdit();
        }}
      />
      <p className="lab-note" id="lab-notice">服务器会保存原文和分析结果，请勿输入敏感信息。</p>
      <p className="lab-error" id="lab-error" role="alert">
        {tooLong ? `最多可输入 ${limit} 字，请删减 ${count - limit} 字。` : error}
      </p>
      <button type="submit" className="lab-submit" disabled={!canSubmit}>
        {pending ? "正在分析…" : "开始分析"}
      </button>
    </form>
  );
}
