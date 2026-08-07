"use client";

import { BASEMAPS, type BasemapId } from "@/lib/basemap";

/** 底图切换浮层：绝对定位于地图容器左上角 */
export function BasemapSwitcher({
  value,
  onChange,
}: {
  value: BasemapId;
  onChange: (id: BasemapId) => void;
}) {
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
            title={def.domestic ? "国内访问更稳定" : "全球标准，国内可能偏慢"}
            className={
              "px-3 py-1.5 text-xs font-medium transition " +
              (active
                ? "bg-brand-600 text-white"
                : "bg-transparent text-slate-600 hover:bg-slate-100")
            }
          >
            {def.name}
          </button>
        );
      })}
    </div>
  );
}
