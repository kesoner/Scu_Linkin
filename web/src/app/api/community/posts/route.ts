import { createCommunityPost, listCommunityPosts, type CommunityPost } from "@/lib/community-store";
import { clientKey, isRateLimited } from "@/lib/rate-limit";

const limits = { title: 120, content: 5000, authorName: 50, authorDepartment: 50 };

export async function GET() {
  return Response.json(listCommunityPosts());
}

export async function POST(request: Request) {
  if (isRateLimited("community-post", clientKey(request), 5, 10 * 60 * 1000)) {
    return Response.json({ error: "發文太頻繁，請稍後再試。" }, { status: 429 });
  }
  const input = await request.json() as Partial<Omit<CommunityPost, "id" | "createdAt" | "updatedAt" | "status">>;
  if (!input.kind || !input.title?.trim() || !input.content?.trim() || !input.authorRole || !input.authorDepartment) {
    return Response.json({ error: "請完成貼文內容與基本身分資料。" }, { status: 400 });
  }
  if (input.title.trim().length > limits.title || input.content.trim().length > limits.content
    || (input.authorName?.trim().length ?? 0) > limits.authorName || String(input.authorDepartment).length > limits.authorDepartment) {
    return Response.json({ error: `標題最多 ${limits.title} 字、內文最多 ${limits.content} 字。` }, { status: 400 });
  }
  if (!(["交流", "活動", "徵才"] as string[]).includes(input.kind) || !(["學生", "校友", "教職員"] as string[]).includes(input.authorRole)) {
    return Response.json({ error: "貼文資料格式不正確。" }, { status: 400 });
  }
  return Response.json(createCommunityPost({
    kind: input.kind as CommunityPost["kind"], title: input.title.trim(), content: input.content.trim(),
    authorName: input.anonymous ? "東吳同學" : input.authorName?.trim() || "未具名使用者",
    authorDepartment: input.authorDepartment, authorRole: input.authorRole as CommunityPost["authorRole"],
    authorVerified: false, anonymous: Boolean(input.anonymous),
  }), { status: 201 });
}
