export default function ResultCard({ result, pending, children }) {
  return (
    <section aria-labelledby="lab-result-heading">
      <div className="lab-heading">
        <h2 id="lab-result-heading">分析结果</h2>
        {children}
      </div>
      <div role="status">
        {result ? (
          <p className="lab-score">
            <strong>{result.label}</strong>
            <span>情感分数 {result.score.toFixed(2)}</span>
          </p>
        ) : (
          <p className="lab-empty">
            <ruby aria-hidden="true">字<rt>zì</rt></ruby>
            {pending ? "正在分析这段文字…" : "分析后，这里会显示拼音和情感倾向。"}
          </p>
        )}
      </div>
      {result && (
        <dl className="lab-result">
          <dt>拼音</dt>
          <dd lang="zh-Latn">{result.pinyin}</dd>
          <dt>原文</dt>
          <dd>{result.text}</dd>
        </dl>
      )}
    </section>
  );
}
