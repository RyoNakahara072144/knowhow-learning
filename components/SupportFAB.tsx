"use client";
import { useState } from "react";
import { useService } from "@/contexts/ServiceContext";

const ALL_OPTIONS = [
  { icon: "💬", label: "質問する", key: "showQuestion" },
  { icon: "📝", label: "課題を確認", key: "showAssignment" },
  { icon: "🎧", label: "サポートに連絡", key: "showSupport" },
  { icon: "📚", label: "参考資料を見る", key: "always" },
];

export default function SupportFAB() {
  const [open, setOpen] = useState(false);
  const { themeColor, service } = useService();

  const visibleOptions = ALL_OPTIONS.filter(
    o => o.key === "always" || (service as unknown as Record<string, unknown>)?.[o.key]
  );

  if (!service || visibleOptions.length === 0) return null;

  return (
    <div className="fab-wrap">
      {open && (
        <div className="fab-options">
          {visibleOptions.map((opt, i) => (
            <button
              key={opt.key}
              className="fab-option"
              style={{ animationDelay: `${i * 0.04}s` }}
              onClick={() => setOpen(false)}
            >
              <span className="fab-option__icon">{opt.icon}</span>
              {opt.label}
            </button>
          ))}
        </div>
      )}
      {open && (
        <div
          style={{ position: "fixed", inset: 0, zIndex: -1 }}
          onClick={() => setOpen(false)}
        />
      )}
      <button
        className={`fab-btn ${open ? "fab-btn--open" : ""}`}
        style={{ background: themeColor, boxShadow: `0 8px 28px ${themeColor}55` }}
        onClick={() => setOpen(v => !v)}
        aria-label="学習サポート"
      >
        {open ? "✕" : "🎧"}
      </button>
    </div>
  );
}
