"use client";

import { useState } from "react";
import InputCard from "./InputCard.jsx";
import ResultCard from "./ResultCard.jsx";
import HistoryModal from "./HistoryModal.jsx";

const apiBase = (process.env.NEXT_PUBLIC_API_BASE_URL || "").replace(/\/+$/, "");

async function request(path, options) {
  const response = await fetch(`${apiBase}/api/${path}`, {
    credentials: "include",
    cache: "no-store",
    signal: AbortSignal.timeout?.(20_000),
    ...options,
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

function isAnalysis(item) {
  return typeof item?.text === "string" && typeof item.label === "string"
    && Number.isFinite(item.score);
}

async function loadHistory() {
  const items = await request("history");
  if (!Array.isArray(items) || !items.every((item) =>
    isAnalysis(item) && item.id != null && Number.isFinite(Date.parse(item.created_at))
  )) {
    throw new Error("历史记录格式有误");
  }
  return items;
}

export default function TextLabView() {
  const [result, setResult] = useState(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  function resetResult() {
    setResult(null);
    setError("");
  }

  async function analyze(text) {
    resetResult();
    setPending(true);
    try {
      const data = await request("analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (!isAnalysis(data) || typeof data.pinyin !== "string") {
        throw new Error("分析结果格式有误");
      }
      setResult(data);
    } catch {
      setError("暂时无法分析，请稍后重试。");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="lab-grid">
      <InputCard onAnalyze={analyze} onEdit={resetResult} pending={pending} error={error} />
      <ResultCard result={result} pending={pending}>
        <HistoryModal loadHistory={loadHistory} disabled={pending} />
      </ResultCard>
    </div>
  );
}
