import Link from "next/link";

/** 404 内容：not-found.tsx（zh 组内 notFound()）与 404-static 页（导出 out/404.html）共用 */
export function NotFoundContent() {
  return (
    <div className="mx-auto max-w-xl py-16 text-center">
      <p className="text-6xl font-bold text-brand-600">404</p>
      <h1 className="mt-4 text-2xl font-semibold text-slate-900">
        页面未找到 <span className="text-slate-400">/ Page not found</span>
      </h1>
      <p className="mt-3 text-sm text-slate-500">
        您访问的页面不存在或已被移动。
        <br />
        The page you are looking for does not exist or has been moved.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-700"
        >
          首页
        </Link>
        <Link
          href="/en/"
          className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
        >
          English home
        </Link>
        <Link
          href="/boundaries/"
          className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
        >
          区划边界
        </Link>
      </div>
    </div>
  );
}
