"use client";

// 「复制分享链接」按钮：把当前工具状态编码进 URL 并复制到剪贴板。
// 接收 getState 回调（而非状态本体），点击时取最新状态，避免反序列化竞态。
import { useState } from "react";
import { shareUrlFor } from "@/lib/share";
import { useT } from "@/components/LangProvider";

const copy = {
  zh: { share: "复制分享链接", copied: "链接已复制", failed: "链接已在地址栏，请手动复制" },
  en: { share: "Copy share link", copied: "Link copied", failed: "Link is in the address bar" },
};

export function ShareButton({ getState }: { getState: () => unknown }) {
  const t = useT(copy);
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  const handleShare = async () => {
    try {
      const url = shareUrlFor(getState());
      // 先更新地址栏：即便剪贴板权限被拒，用户也能从地址栏复制链接
      window.history.replaceState(null, "", url);
      try {
        await navigator.clipboard.writeText(url);
        setState("copied");
      } catch {
        // 剪贴板不可用（权限/非安全上下文）：退化为 execCommand 或仅更新地址栏
        const textarea = document.createElement("textarea");
        textarea.value = url;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(textarea);
        setState(ok ? "copied" : "failed");
      }
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("idle"), 2000);
  };

  return (
    <button
      type="button"
      onClick={handleShare}
      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition ${
        state === "copied"
          ? "border-emerald-300 bg-emerald-50 text-emerald-700"
          : "border-slate-300 bg-white text-slate-600 hover:bg-slate-50"
      }`}
      title="链接中包含当前输入，打开即还原"
    >
      <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244" />
      </svg>
      {state === "copied" ? t.copied : state === "failed" ? t.failed : t.share}
    </button>
  );
}
