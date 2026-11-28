import { NextRequest, NextResponse } from "next/server";
import { readSessionToken } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const user = readSessionToken(request.cookies.get("common_soil_session")?.value);
  return NextResponse.json({ user });
}
