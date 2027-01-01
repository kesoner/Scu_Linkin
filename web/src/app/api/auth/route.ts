import { clearAdminSession, createAdminSession, isAdmin, isAuthConfigured, passwordMatches } from "@/lib/auth";
import { clientKey, isRateLimited } from "@/lib/rate-limit";

export async function GET() {
  return Response.json({ configured: isAuthConfigured(), admin: await isAdmin() });
}

export async function POST(request: Request) {
  if (isRateLimited("login", clientKey(request), 5, 15 * 60 * 1000)) {
    return Response.json({ error: "登入嘗試次數過多，請 15 分鐘後再試。" }, { status: 429 });
  }
  const { password } = await request.json() as { password?: string };
  if (!isAuthConfigured()) return Response.json({ error: "尚未設定管理員帳號。" }, { status: 503 });
  if (typeof password !== "string" || !password || !passwordMatches(password)) return Response.json({ error: "密碼錯誤。" }, { status: 401 });
  await createAdminSession();
  return Response.json({ ok: true });
}

export async function DELETE() {
  await clearAdminSession();
  return Response.json({ ok: true });
}
