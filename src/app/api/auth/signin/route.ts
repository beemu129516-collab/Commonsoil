import { NextRequest, NextResponse } from "next/server";
import { cleanEmail, createSessionToken, demoUsers, verifyPassword } from "@/lib/auth";
import { ensureListingsTable, getPool } from "@/lib/db";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Send a valid form." }, { status: 400 });
  const email = cleanEmail((body as Record<string, unknown>).email);
  const password = typeof (body as Record<string, unknown>).password === "string" ? (body as Record<string, unknown>).password as string : "";
  const pool = getPool();
  let user: { id: string; name: string; email: string } | null = null;
  if (!pool) {
    const demo = demoUsers.get(email);
    if (demo && verifyPassword(password, demo.passwordHash)) user = { id: demo.id, name: demo.name, email: demo.email };
  } else {
    try {
      await ensureListingsTable(pool);
      const { rows } = await pool.query<{ id: string; name: string; email: string; password_hash: string }>("SELECT id, name, email, password_hash FROM auth_users WHERE email = $1", [email]);
      if (rows[0] && verifyPassword(password, rows[0].password_hash)) user = { id: rows[0].id, name: rows[0].name, email: rows[0].email };
    } catch (error) {
      console.error("Unable to sign in", error);
      return NextResponse.json({ error: "The account service is temporarily unavailable." }, { status: 503 });
    }
  }
  if (!user) return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
  const response = NextResponse.json({ user });
  response.cookies.set("common_soil_session", createSessionToken(user), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 7 * 24 * 60 * 60 });
  return response;
}
