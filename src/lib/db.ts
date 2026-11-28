import { Pool } from "pg";
import { seedListings, type Listing } from "@/lib/listings";

type ListingRow = Omit<Listing, "badge"> & { badge: string | null };

const globalForPool = globalThis as typeof globalThis & { commonSoilPool?: Pool };
const initializedPools = new WeakSet<Pool>();

export function getPool() {
  if (!process.env.DATABASE_URL) return null;
  const maxConnections = Number.parseInt(process.env.DB_POOL_MAX ?? "5", 10);
  globalForPool.commonSoilPool ??= new Pool({
    connectionString: process.env.DATABASE_URL,
    max: Number.isInteger(maxConnections) && maxConnections > 0 ? Math.min(maxConnections, 20) : 5,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 5_000,
  });
  return globalForPool.commonSoilPool;
}

export async function ensureListingsTable(pool: Pool) {
  if (initializedPools.has(pool)) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS auth_users (
      id TEXT PRIMARY KEY,
      name VARCHAR(80) NOT NULL,
      email VARCHAR(254) UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS produce_listings (
      id TEXT PRIMARY KEY,
      title VARCHAR(70) NOT NULL,
      description VARCHAR(160) NOT NULL DEFAULT '',
      amount INTEGER NOT NULL CHECK (amount >= 0),
      unit VARCHAR(12) NOT NULL,
      category VARCHAR(20) NOT NULL,
      donor VARCHAR(80) NOT NULL,
      neighborhood VARCHAR(60) NOT NULL,
      pickup VARCHAR(100) NOT NULL,
      image TEXT NOT NULL,
      badge VARCHAR(30),
      claimed INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  await pool.query("CREATE INDEX IF NOT EXISTS produce_listings_created_at_idx ON produce_listings (created_at DESC)");
  for (const listing of seedListings) {
    await pool.query(
      `INSERT INTO produce_listings (id, title, description, amount, unit, category, donor, neighborhood, pickup, image, badge, claimed)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       ON CONFLICT (id) DO NOTHING`,
      [listing.id, listing.title, listing.description, listing.amount, listing.unit, listing.category, listing.donor, listing.neighborhood, listing.pickup, listing.image, listing.badge ?? null, listing.claimed],
    );
  }
  initializedPools.add(pool);
}

export function toListing(row: ListingRow): Listing {
  const { badge, ...listing } = row;
  return badge ? { ...listing, badge } : listing;
}