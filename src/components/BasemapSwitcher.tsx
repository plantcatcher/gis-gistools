"use client";

import { BASEMAPS, basemapName, type BasemapId } from "@/lib/basemap";
import { useLang, useT } from "@/components/LangProvider";

const copy = {
  zh: { domestic: "国内访问更稳定", global: "全球标准，国内可能偏慢" },
  en: { domestic: "Faster and more reliable in mainland China", global: "Global standard, may be slow in mainland China" },
};

/** 底图切换浮层：绝对定位于地图容器左上角 */
export function BasemapSwitcher({
  value,
  onChange,
}: {
  value: BasemapId;
  onChange: (id: BasemapId) => void;
}) {
  const lang = useLang();
  const t = useT(copy);
  const ids = Object.keys(BASEMAPS) as BasemapId[];
  return (
    <div className="absolute left-2 top-2 z-10 flex overflow-hidden rounded-md border border-slate-200 bg-white/90 shadow-sm backdrop-blur">
      {ids.map((id) => {
        const def = BASEMAPS[id];
        const active = id === value;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            title={def.domestic ? t.domestic : t.global}
            className={
              "px-3 py-1.5 text-xs font-medium transition " +
              (active
                ? "bg-brand-600 text-white"
                : "bg-transparent text-slate-600 hover:bg-slate-100")
            }
          >
            {basemapName(id, lang)}
          </button>
        );
      })}
    </div>
  );
}
