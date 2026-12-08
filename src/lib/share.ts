// 分享链接携带状态：把工具输入编码进 URL hash（#s=...），
// 打开链接时还原。数据不出浏览器，hash 不发送到服务器。
"use client";

/** 编码状态为 base64url 字符串（compact JSON） */
export function encodeShareState(state: unknown): string {
  const json = JSON.stringify(state);
  // TextEncoder → base64url，支持 Unicode（中文等）
  const bytes = new TextEncoder().encode(json);
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** 解码 base64url 状态，失败返回 null */
export function decodeShareState<T>(encoded: string): T | null {
  try {
    const b64 = encoded.replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const json = new TextDecoder().decode(bytes);
    return JSON.parse(json) as T;
  } catch {
    return null;
  }
}

/** 从当前 URL hash 读取状态（hash 格式 #s=...） */
export function readHashState<T>(): T | null {
  if (typeof window === "undefined") return null;
  const hash = window.location.hash;
  const match = hash.match(/[#&]s=([A-Za-z0-9_-]+)/);
  if (!match) return null;
  return decodeShareState<T>(match[1]);
}

/** 把状态写入当前 URL hash（不触发导航、不进历史栈） */
export function writeHashState(state: unknown): void {
  if (typeof window === "undefined") return;
  const encoded = encodeShareState(state);
  const url = `${window.location.pathname}${window.location.search}#s=${encoded}`;
  window.history.replaceState(null, "", url);
}

/** 生成当前状态的完整分享链接 */
export function shareUrlFor(state: unknown): string {
  if (typeof window === "undefined") return "";
  const encoded = encodeShareState(state);
  return `${window.location.origin}${window.location.pathname}${window.location.search}#s=${encoded}`;
}
