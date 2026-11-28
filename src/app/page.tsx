"use client";

import { FormEvent, useDeferredValue, useEffect, useMemo, useState } from "react";
import AuthModal, { type AuthUser } from "@/components/AuthModal";
import ShareModal from "@/components/ShareModal";
import type { Listing } from "@/lib/listings";

export default function Home() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [mode, setMode] = useState("demo");
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authMode, setAuthMode] = useState<"signin" | "signup" | null>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const [category, setCategory] = useState("All produce");
  const [toast, setToast] = useState("");

  useEffect(() => {
    Promise.all([fetch("/api/listings").then((r) => r.json()), fetch("/api/auth/session").then((r) => r.json())]).then(([board, session]) => {
      if (board.listings) setListings(board.listings);
      if (board.mode) setMode(board.mode);
      if (session.user) setUser(session.user);
    }).catch(() => setToast("The board could not be reached."));
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(""), 2800);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const counts = useMemo(() => {
    const result: Record<string, number> = { "All produce": listings.length };
    listings.forEach((listing) => { result[listing.category] = (result[listing.category] ?? 0) + 1; });
    return result;
  }, [listings]);

  const filtered = listings.filter((listing) => {
    const matchesCategory = category === "All produce" || listing.category === category;
    const needle = deferredSearch.trim().toLowerCase();
    const matchesSearch = !needle || `${listing.title} ${listing.description} ${listing.donor} ${listing.neighborhood}`.toLowerCase().includes(needle);
    return matchesCategory && matchesSearch;
  });

  function openShare() {
    if (!user) setAuthMode("signin");
    else setShareOpen(true);
  }

  async function signOut() {
    await fetch("/api/auth/signout", { method: "POST" });
    setUser(null);
    setToast("You have been signed out.");
  }

  async function claim(id: string) {
    if (!user) {
      setAuthMode("signin");
      return;
    }
    try {
      const response = await fetch(`/api/listings/${id}/claim`, { method: "POST" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to claim this harvest.");
      setListings((current) => current.map((listing) => listing.id === id ? { ...listing, amount: data.amount, claimed: listing.claimed + 1 } : listing).filter((listing) => listing.amount > 0));
      setToast("Harvest claimed — the neighbour will be in touch.");
    } catch (error) {
      setToast(error instanceof Error ? error.message : "Unable to claim this harvest.");
    }
  }

  async function submitListing(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    const form = new FormData(event.currentTarget);
    const payload = {
      title: String(form.get("title") ?? ""),
      amount: Number(form.get("amount") ?? 0),
      unit: String(form.get("unit") ?? "bags"),
      category: String(form.get("category") ?? "Vegetables"),
      neighborhood: String(form.get("neighborhood") ?? ""),
      pickup: String(form.get("pickup") ?? ""),
      description: String(form.get("description") ?? ""),
    };
    try {
      const response = await fetch("/api/listings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to share this harvest.");
      setListings((current) => [data.listing, ...current]);
      setShareOpen(false);
      setToast("Your harvest is now on the board.");
    } catch (error) {
      setToast(error instanceof Error ? error.message : "Unable to share this harvest.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="shell">
      <header className="topbar">
        <a className="wordmark" href="#"><span className="seed-mark">✦</span><b>COMMON</b><span>SOIL</span></a>
        <div className="place-label"><i /> Vancouver <span>/ 49.26° N</span></div>
        <div className="account">
          <span className={`board-status ${mode === "database" ? "database" : ""}`}>{mode === "database" ? "● LIVE BOARD" : "● DEMO BOARD"}</span>
          {user ? <><span className="avatar" title={user.email}>{user.name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase()}</span><button className="auth-account" onClick={signOut}>Sign out</button></> : <button className="auth-account" onClick={() => setAuthMode("signin")}>Sign in</button>}
        </div>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow"><span>✳</span> NEIGHBOURHOOD HARVEST BOARD</p>
          <h1>Good things<br /><em>grow together.</em></h1>
          <p className="hero-intro">A place for backyard extra — sharing fresh produce and garden finds with people close to home.</p>
          <div className="hero-actions"><button className="primary-button" onClick={openShare}>SHARE SOMETHING <span>↗</span></button><div className="nearby"><b>JR</b><b>AC</b><b>RT</b><span>14 neighbours nearby</span></div></div>
        </div>
        <div className="hero-image"><img src="https://images.unsplash.com/photo-1597362925123-77861d3fbac7?w=1200&q=82" alt="Fresh vegetables at a local garden harvest" /><div className="image-stamp">THIS<br />WEEK&apos;S<br />BEST</div><div className="image-caption"><b>SUMMER TABLE / 04</b><span>Fresh from the garden</span></div></div>
      </section>

      <div className="board-layout">
        <aside className="rail">
          <h3 className="rail-title">YOU&apos;RE BROWSING</h3>
          <div className="location"><span>⌖</span><div><strong>Vancouver</strong><small>Local harvests</small></div><b>›</b></div>
          <h3 className="rail-title browse-label">BROWSE THE BOARD</h3>
          <div className="filters">{["All produce", "Vegetables", "Fruit", "Herbs", "Garden bits"].map((item) => <button key={item} className={`filter ${category === item ? "active" : ""}`} onClick={() => setCategory(item)}><i />{item}<span>{counts[item] ?? 0}</span></button>)}</div>
          <div className="aside-note"><span>✦</span><p>Take what you need.<br />Share what you can.</p><small>A SIMPLE NEIGHBOURHOOD EXCHANGE</small></div>
          <div className="impact"><small>THIS MONTH&apos;S GOOD</small><strong>186 <i>KG</i></strong><span>kept from the compost</span></div>
        </aside>

        <section className="board">
          <div className="board-heading"><div><span className="muted">FRESHLY PICKED / CLOSE TO HOME</span><h2>On the board <small>{filtered.length.toString().padStart(2, "0")}</small></h2></div><label className="search"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search the board" /><kbd>/</kbd></label></div>
          <div className="board-meta"><span>AVAILABLE THIS WEEK</span><span>SORT: NEWEST <i /></span></div>
          {filtered.length ? <div className="listing-grid">{filtered.map((listing, index) => (
            <article className="listing" key={listing.id} style={{ "--order": index } as React.CSSProperties}>
              <div className="listing-image">{listing.badge && <span className="badge">{listing.badge}</span>}<img src={listing.image} alt={listing.title} loading="lazy" /></div>
              <div className="listing-body"><div className="listing-head"><div><small>{listing.category.toUpperCase()} / {listing.neighborhood}</small><h3>{listing.title}</h3></div><div className="amount">{listing.amount}<i> {listing.unit}</i></div></div>
              <p className="description">{listing.description}</p><div className="listing-footer"><div className="donor"><b>{listing.donor.split(" ").map((part) => part[0]).join("").slice(0, 2)}</b><div><strong>{listing.donor}</strong><small>{listing.pickup}</small></div></div><button className="claim-button" onClick={() => claim(listing.id)}>CLAIM <span>＋</span></button></div></div>
            </article>
          ))}</div> : <div className="empty"><span>✳</span><h3>Nothing here yet.</h3><p>Try another category or share a little of your own.</p><button className="primary-button" onClick={openShare}>SHARE SOMETHING</button></div>}
          <div className="board-end"><span>Showing {filtered.length} of {listings.length} listings</span><b>✦</b></div>
        </section>
      </div>
      <footer className="footer"><a className="wordmark" href="#"><span className="seed-mark">✦</span><b>COMMON</b><span>SOIL</span></a><p>Food moves better when we move it together.</p><small>VANCOUVER / EST. 2024</small></footer>
      {authMode && <AuthModal mode={authMode} onClose={() => setAuthMode(null)} onSwitch={setAuthMode} onSuccess={(signedIn) => { setUser(signedIn); setAuthMode(null); setToast(`Welcome, ${signedIn.name.split(" ")[0]}!`); }} />}
      {shareOpen && <ShareModal onClose={() => setShareOpen(false)} onSubmit={submitListing} isSaving={saving} />}
      {toast && <div className="toast"><span>✦</span>{toast}</div>}
    </main>
  );
}
