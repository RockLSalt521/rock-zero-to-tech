import { useRef, useState } from "react";

function formatTime(iso) {
  return new Date(iso).toLocaleString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function HistoryModal({ loadHistory, disabled }) {
  const dialog = useRef(null);
  const requestId = useRef(0);
  const [items, setItems] = useState(null);
  const [error, setError] = useState(false);

  async function openHistory() {
    dialog.current.showModal();
    const id = ++requestId.current;
    try {
      const records = await loadHistory();
      if (requestId.current === id) setItems(records);
    } catch {
      if (requestId.current === id) setError(true);
    }
  }

  return (
    <>
      <button
        type="button"
        className="lab-link"
        aria-haspopup="dialog"
        onClick={openHistory}
        disabled={disabled}
      >
        历史记录
      </button>
      <dialog
        className="lab-dialog"
        ref={dialog}
        aria-labelledby="lab-history-heading"
        onClose={() => {
          requestId.current += 1;
          setItems(null);
          setError(false);
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current.close();
        }}
      >
        <div className="lab-history">
          <div className="lab-heading">
            <h2 id="lab-history-heading">历史记录</h2>
            <button type="button" className="lab-link" onClick={() => dialog.current.close()}>
              关闭
            </button>
          </div>
          <p className="lab-note">按当前浏览器的 Cookie 显示最近 10 次分析。</p>
          <div role="status">
            {error ? "暂时无法读取历史记录，请稍后重试。"
              : !items ? "正在加载…"
              : items.length === 0 ? "还没有分析记录。" : null}
          </div>
          {items?.length > 0 && (
            <ol className="lab-history-list" tabIndex={0} aria-label="最近的分析">
              {items.map((item) => (
                <li key={item.id}>
                  <p>{item.text}</p>
                  <div className="lab-history-meta">
                    <span>{item.label} · {item.score.toFixed(2)}</span>
                    <time dateTime={item.created_at}>{formatTime(item.created_at)}</time>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>
      </dialog>
    </>
  );
}
