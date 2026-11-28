"use client";

import type { FormEventHandler } from "react";

type Props = {
  onClose: () => void;
  onSubmit: FormEventHandler<HTMLFormElement>;
  isSaving: boolean;
};

export default function ShareModal({ onClose, onSubmit, isSaving }: Props) {
  return (
    <div className="backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="share-modal" role="dialog" aria-modal="true" aria-labelledby="share-title">
        <button className="close-button" onClick={onClose} aria-label="Close form">×</button>
        <p className="eyebrow"><span>✳</span> PASS THE GOODNESS ON</p>
        <h2 id="share-title">Share a harvest.</h2>
        <p className="modal-intro">Let your neighbours know what’s ready to find a new home.</p>
        <form className="share-form" onSubmit={onSubmit}>
          <label>What are you sharing?<input name="title" placeholder="e.g. Backyard tomatoes" required maxLength={70} /></label>
          <div className="form-row"><label>How many?<input name="amount" type="number" min="1" max="99" defaultValue="3" required /></label><label>Unit<select name="unit" defaultValue="bags"><option value="bags">bags</option><option value="bunches">bunches</option><option value="jars">jars</option><option value="pots">pots</option></select></label></div>
          <label>Category<select name="category" defaultValue="Vegetables"><option>Vegetables</option><option>Fruit</option><option>Herbs</option><option>Garden bits</option></select></label>
          <label>Neighbourhood<input name="neighborhood" placeholder="e.g. Commercial Drive" required maxLength={60} /></label>
          <label>Pickup note<input name="pickup" placeholder="e.g. Porch pickup, after 4pm" required maxLength={100} /></label>
          <label>A little more about it<textarea name="description" placeholder="Anything neighbours should know?" rows={2} maxLength={160} /></label>
          <button className="primary-button submit-button" disabled={isSaving}>{isSaving ? "Sharing..." : "Put it on the board"}<span>↗</span></button>
        </form>
      </section>
    </div>
  );
}