import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { readSessionToken } from "@/lib/auth";
import { ensureListingsTable, getPool, toListing } from "@/lib/db";
import { seedListings, type Listing } from "@/lib/listings";

const categories = new Set(["Vegetables", "Fruit", "Herbs", "Garden bits"]);
const units = new Set(["bags", "bunches", "jars", "pots"]);
const images: Record<string, string> = {
  Vegetables: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=900&q=80",
  Fruit: "https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=900&q=80",
  Herbs: "https://images.unsplash.com/photo-1466637574441-749b8f19452f?w=900&q=80",
  "Garden bits": "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=900&q=80",
};

type ListingInput = Omit<Listing, "id" | "badge" | "claimed">;
type ListingRow = Omit<Listing, "badge"> & { badge: string | null };

function cleanText(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

export async function GET() {
  const pool = getPool();
  if (!pool) return NextResponse.json({ listings: seedListings, mode: "demo" });
  try {
    await ensureListingsTable(pool);
    const { rows } = await pool.query<ListingRow>(
      "SELECT id, title, description, amount, unit, category, donor, neighborhood, pickup, image, badge, claimed FROM produce_listings WHERE amount > 0 ORDER BY created_at DESC LIMIT 50",
    );
    return NextResponse.json({ listings: rows.map(toListing), mode: "database" });
  } catch (error) {
    console.error("Unable to load produce listings", error);
    return NextResponse.json({ error: "The harvest board is temporarily unavailable." }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  const user = readSessionToken(request.cookies.get("common_soil_session")?.value);
  if (!user) return NextResponse.json({ error: "Sign in to share a harvest." }, { status: 401 });
  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json({ error: "Send a valid listing." }, { status: 400 });
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Send a valid listing." }, { status: 400 });
  }

  const input: ListingInput = {
    title: cleanText(body.title, 70),
    description: cleanText(body.description, 160),
    amount: Number(body.amount),
    unit: cleanText(body.unit, 12),
    category: cleanText(body.category, 20),
    donor: user.name,
    neighborhood: cleanText(body.neighborhood, 60),
    pickup: cleanText(body.pickup, 100),
    image: "",
  };

  if (!input.title || !input.neighborhood || !input.pickup || !Number.isInteger(input.amount) || input.amount < 1 || input.amount > 99 || !units.has(input.unit) || !categories.has(input.category)) {
    return NextResponse.json({ error: "Check the title, quantity, category, neighbourhood and pickup note." }, { status: 400 });
  }

  const listing: Listing = { ...input, id: randomUUID(), image: images[input.category], badge: "JUST SHARED", claimed: 0 };
  const pool = getPool();
  if (!pool) return NextResponse.json({ listing, mode: "demo" }, { status: 201 });

  try {
    await ensureListingsTable(pool);
    const { rows } = await pool.query<ListingRow>(
      `INSERT INTO produce_listings (id, title, description, amount, unit, category, donor, neighborhood, pickup, image, badge)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING id, title, description, amount, unit, category, donor, neighborhood, pickup, image, badge, claimed`,
      [listing.id, listing.title, listing.description, listing.amount, listing.unit, listing.category, listing.donor, listing.neighborhood, listing.pickup, listing.image, listing.badge],
    );
    return NextResponse.json({ listing: toListing(rows[0]), mode: "database" }, { status: 201 });
  } catch (error) {
    console.error("Unable to save produce listing", error);
    return NextResponse.json({ error: "The harvest board is temporarily unavailable." }, { status: 503 });
  }
}