// 英文博客注册表：内容由 blog-en/part-*.ts 翻译生成，slug / date / toolSlug 与中文版一一对应
import type { BlogPost } from "@/lib/blog";
import { postsA } from "@/lib/blog-en/part-a";
import { postsB } from "@/lib/blog-en/part-b";
import { postsC } from "@/lib/blog-en/part-c";

export const blogPostsEn: BlogPost[] = [...postsA, ...postsB, ...postsC];

export function getPostEn(slug: string): BlogPost | undefined {
  return blogPostsEn.find((p) => p.slug === slug);
}
