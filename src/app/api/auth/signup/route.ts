import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { cleanEmail, cleanName, createSessionToken, demoUsers, hashPassword } from "@/lib/auth";
import { ensureListingsTable, getPool } from "@/lib/db";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Send a valid form." }, { status: 400 });
  const name = cleanName((body as Record<string, unknown>).name);
  const email = cleanEmail((body as Record<string, unknown>).email);
  const password = typeof (body as Record<string, unknown>).password === "string" ? (body as Record<string, unknown>).password as string : "";
  if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8) {
    return NextResponse.json({ error: "Use a name, valid email, and password of at least 8 characters." }, { status: 400 });
  }
  const id = randomUUID();
  const passwordHash = hashPassword(password);
  const pool = getPool();
  if (!pool) {
    if (demoUsers.has(email)) return NextResponse.json({ error: "An account already exists with that email." }, { status: 409 });
    demoUsers.set(email, { id, name, email, passwordHash });
  } else {
    try {
      await ensureListingsTable(pool);
      await pool.query("INSERT INTO auth_users (id, name, email, password_hash) VALUES ($1, $2, $3, $4)", [id, name, email, passwordHash]);
    } catch (error) {
      if (typeof error === "object" && error && "code" in error && error.code === "23505") return NextResponse.json({ error: "An account already exists with that email." }, { status: 409 });
      console.error("Unable to create account", error);
      return NextResponse.json({ error: "The account service is temporarily unavailable." }, { status: 503 });
    }
  }
  const user = { id, name, email };
  const response = NextResponse.json({ user });
  response.cookies.set("common_soil_session", createSessionToken(user), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 7 * 24 * 60 * 60 });
  return response;
}
