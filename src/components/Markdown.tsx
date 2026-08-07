// 轻量 Markdown 渲染组件（不依赖第三方库）
// 支持：标题(h2-h4)、段落、列表、代码块、行内代码、粗体、链接、引用

import React from "react";

type Props = {
  content: string;
};

export function Markdown({ content }: Props) {
  const blocks = parseBlocks(content);
  return (
    <div className="prose-custom space-y-4 text-sm leading-relaxed text-slate-700">
      {blocks.map((block, i) => renderBlock(block, i))}
    </div>
  );
}

type Block =
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "h4"; text: string }
  | { type: "p"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "code"; lang: string; text: string }
  | { type: "quote"; text: string };

function parseBlocks(md: string): Block[] {
  const lines = md.split("\n");
  const blocks: Block[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // 跳过空行
    if (line.trim() === "") {
      i++;
      continue;
    }

    // 代码块
    if (line.trim().startsWith("```")) {
      const lang = line.trim().substring(3);
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // 跳过结束的 ```
      blocks.push({ type: "code", lang, text: codeLines.join("\n") });
      continue;
    }

    // 标题
    if (line.startsWith("## ")) {
      blocks.push({ type: "h2", text: line.substring(3).trim() });
      i++;
      continue;
    }
    if (line.startsWith("### ")) {
      blocks.push({ type: "h3", text: line.substring(4).trim() });
      i++;
      continue;
    }
    if (line.startsWith("#### ")) {
      blocks.push({ type: "h4", text: line.substring(5).trim() });
      i++;
      continue;
    }

    // 引用
    if (line.startsWith("> ")) {
      const quoteLines: string[] = [line.substring(2)];
      i++;
      while (i < lines.length && lines[i].startsWith("> ")) {
        quoteLines.push(lines[i].substring(2));
        i++;
      }
      blocks.push({ type: "quote", text: quoteLines.join("\n") });
      continue;
    }

    // 有序列表
    if (/^\d+\.\s/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s/.test(lines[i])) {
        items.push(lines[i].replace(/^\d+\.\s/, "").trim());
        i++;
      }
      blocks.push({ type: "ol", items });
      continue;
    }

    // 无序列表
    if (line.startsWith("- ") || line.startsWith("* ")) {
      const items: string[] = [];
      while (
        i < lines.length &&
        (lines[i].startsWith("- ") || lines[i].startsWith("* "))
      ) {
        items.push(lines[i].substring(2).trim());
        i++;
      }
      blocks.push({ type: "ul", items });
      continue;
    }

    // 普通段落
    const paraLines: string[] = [line];
    i++;
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !lines[i].startsWith("#") &&
      !lines[i].startsWith("- ") &&
      !lines[i].startsWith("* ") &&
      !lines[i].startsWith("> ") &&
      !lines[i].trim().startsWith("```") &&
      !/^\d+\.\s/.test(lines[i])
    ) {
      paraLines.push(lines[i]);
      i++;
    }
    blocks.push({ type: "p", text: paraLines.join(" ") });
  }

  return blocks;
}

function renderInline(text: string): React.ReactNode[] {
  // 处理行内代码 `code`、粗体 **text**、链接 [text](url)
  const nodes: React.ReactNode[] = [];
  let remaining = text;
  let key = 0;

  while (remaining.length > 0) {
    // 行内代码
    const codeMatch = remaining.match(/`([^`]+)`/);
    // 粗体
    const boldMatch = remaining.match(/\*\*([^*]+)\*\*/);
    // 链接
    const linkMatch = remaining.match(/\[([^\]]+)\]\(([^)]+)\)/);

    // 找到最早匹配的位置
    const matches = [
      codeMatch ? { type: "code", match: codeMatch, index: codeMatch.index! } : null,
      boldMatch ? { type: "bold", match: boldMatch, index: boldMatch.index! } : null,
      linkMatch ? { type: "link", match: linkMatch, index: linkMatch.index! } : null,
    ].filter(Boolean) as { type: string; match: RegExpMatchArray; index: number }[];

    if (matches.length === 0) {
      nodes.push(remaining);
      break;
    }

    matches.sort((a, b) => a.index - b.index);
    const first = matches[0];

    if (first.index > 0) {
      nodes.push(remaining.substring(0, first.index));
    }

    if (first.type === "code") {
      nodes.push(
        <code
          key={key++}
          className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-mono text-brand-700"
        >
          {first.match[1]}
        </code>
      );
    } else if (first.type === "bold") {
      nodes.push(
        <strong key={key++} className="font-semibold text-slate-900">
          {first.match[1]}
        </strong>
      );
    } else if (first.type === "link") {
      const url = first.match[2];
      const isExternal = url.startsWith("http");
      nodes.push(
        isExternal ? (
          <a
            key={key++}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-brand-600 underline hover:text-brand-700"
          >
            {first.match[1]}
          </a>
        ) : (
          <a
            key={key++}
            href={url}
            className="text-brand-600 underline hover:text-brand-700"
          >
            {first.match[1]}
          </a>
        )
      );
    }

    remaining = remaining.substring(first.index + first.match[0].length);
  }

  return nodes;
}

function renderBlock(block: Block, key: number): React.ReactNode {
  switch (block.type) {
    case "h2":
      return (
        <h2 key={key} className="mt-6 text-xl font-bold text-slate-900">
          {block.text}
        </h2>
      );
    case "h3":
      return (
        <h3 key={key} className="mt-5 text-lg font-semibold text-slate-900">
          {block.text}
        </h3>
      );
    case "h4":
      return (
        <h4 key={key} className="mt-4 text-base font-semibold text-slate-800">
          {block.text}
        </h4>
      );
    case "p":
      return <p key={key}>{renderInline(block.text)}</p>;
    case "ul":
      return (
        <ul key={key} className="list-disc space-y-1.5 pl-5">
          {block.items.map((item, i) => (
            <li key={i}>{renderInline(item)}</li>
          ))}
        </ul>
      );
    case "ol":
      return (
        <ol key={key} className="list-decimal space-y-1.5 pl-5">
          {block.items.map((item, i) => (
            <li key={i}>{renderInline(item)}</li>
          ))}
        </ol>
      );
    case "code":
      return (
        <pre
          key={key}
          className="overflow-x-auto rounded-lg bg-slate-900 p-4 text-xs text-slate-100"
        >
          <code>{block.text}</code>
        </pre>
      );
    case "quote":
      return (
        <blockquote
          key={key}
          className="border-l-4 border-brand-300 bg-brand-50 py-2 pl-4 text-sm italic text-slate-600"
        >
          {block.text}
        </blockquote>
      );
  }
}
