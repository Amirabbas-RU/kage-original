"use client";
import { useState } from "react";
import { editions } from "../lib/content";

export default function Downloads({ t }) {
  const [id, setId] = useState(editions[0].id);
  const [status, setStatus] = useState("");
  const current = editions.find((e) => e.id === id);

  async function copy() {
    try {
      await navigator.clipboard.writeText(current.command);
      setStatus(t.copied);
    } catch {
      // Older method, for browsers that block the clipboard API.
      const box = document.createElement("textarea");
      box.value = current.command;
      document.body.appendChild(box);
      box.select();
      const ok = document.execCommand("copy");
      box.remove();
      setStatus(ok ? t.copied : t.failed);
    }
  }

  return (
    <>
      <div className="editions">
        {editions.map((e) => (
          <article key={e.id} data-on={e.id === id}>
            <h3>{e.name}</h3>
            <p>{t.requirement[e.id]}</p>
            <button className="btn line" aria-pressed={e.id === id} aria-label={`${e.id === id ? t.chosen : t.choose}: ${e.name}`} onClick={() => { setId(e.id); setStatus(""); }}>
              {e.id === id ? t.chosen : t.choose}
            </button>
          </article>
        ))}
      </div>
      <div className="cmd">
        <code tabIndex={0}>{current.command}</code>
        <button className="btn" onClick={copy}>{t.copy}</button>
      </div>
      <p className="status" role="status">{status}</p>
      <ol className="steps">{t.steps.map((s) => <li key={s}>{s}</li>)}</ol>
    </>
  );
}
