import type { Metadata } from "next";
import { NotFoundContent } from "@/components/NotFoundContent";

// 专供静态导出：scripts/build-404.mjs 把本页产物脱壳成 out/404.html
// （多 root layout 下 Next 不会用 not-found.tsx 生成 out/404.html）
export const metadata: Metadata = {
  title: "页面未找到",
  robots: { index: false, follow: false },
};

export default function Static404Page() {
  return <NotFoundContent />;
}
