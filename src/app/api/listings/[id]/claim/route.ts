import { NextRequest, NextResponse } from "next/server";
import { readSessionToken } from "@/lib/auth";
import { ensureListingsTable, getPool } from "@/lib/db";

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const user = readSessionToken(request.cookies.get("common_soil_session")?.value);
  if (!user) return NextResponse.json({ error: "Sign in to claim a harvest." }, { status: 401 });
  const { id } = await context.params;
  const pool = getPool();
  if (!pool) return NextResponse.json({ mode: "demo" });

  try {
    await ensureListingsTable(pool);
    const { rows } = await pool.query(
      "UPDATE produce_listings SET amount = amount - 1, claimed = claimed + 1 WHERE id = $1 AND amount > 0 RETURNING amount",
      [id],
    );
    if (rows.length === 0) return NextResponse.json({ error: "That harvest has already been claimed." }, { status: 409 });
    return NextResponse.json({ amount: rows[0].amount, mode: "database" });
  } catch (error) {
    console.error("Unable to claim produce listing", error);
    return NextResponse.json({ error: "The harvest board is temporarily unavailable." }, { status: 503 });
  }
}