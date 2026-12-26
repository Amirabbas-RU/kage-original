import Link from "next/link";
import Engraving from "./Engraving";
import { PRODUCT, languages, links } from "../lib/content";

export function Mark() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="14" cy="14" r="12.5" />
      <path d="M11 22 12.5 10h3L17 22M11 8.5h6M5 11l4 1M23 11l-4 1" />
    </svg>
  );
}

function navItems(lang, t) {
  return [
    [`/${lang}#overview`, t.nav.overview],
    [`/${lang}#features`, t.nav.features],
    [`/${lang}#downloads`, t.nav.downloads],
    [`/${lang}/docs`, t.nav.docs],
  ];
}

export function LanguageLinks({ lang, label, path = "" }) {
  return (
    <div className="langs" role="group" aria-label={label}>
      {Object.entries(languages).map(([code, name]) => (
        <a key={code} href={`/${code}${path}`} hrefLang={code} lang={code} aria-current={code === lang ? "true" : undefined}>{name}</a>
      ))}
    </div>
  );
}

export function Header({ lang, t, path }) {
  return (
    <header className="bar">
      <Link href={`/${lang}`} className="brand"><Mark />{PRODUCT}</Link>
      <nav aria-label="Primary">
        {navItems(lang, t).map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
      </nav>
      <LanguageLinks lang={lang} label={t.language} path={path} />
    </header>
  );
}

export function Footer({ lang, t, path }) {
  const f = t.footer;
  return (
    <footer className="foot">
      <div className="wrap">
      <p className="closing">{f.closing}</p>
      <p className="by">{t.community.credit}</p>
      <div className="cols">
        <div><h2>{f.explore}</h2>{navItems(lang, t).map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}</div>
        <div><h2>{f.community}</h2>{["chat", "source", "support"].map((k) => <a key={k} href={links[k]}>{f[k]}</a>)}</div>
        <div><h2>{f.follow}</h2><a href={links.social}>{f.social}</a></div>
      </div>
      </div>
      <Engraving scene="frieze" className="band" label={f.art} />
      <div className="wrap">
        <div className="legal"><span>{f.rights}</span><a href="#top">{f.top}</a></div>
        <LanguageLinks lang={lang} label={t.language} path={path} />
      </div>
    </footer>
  );
}
