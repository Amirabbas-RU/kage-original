import Link from "next/link";
import { content } from "../../../lib/content";
import { Header, Footer } from "../../../components/Chrome";

export default async function Docs({ params }) {
  const { lang } = await params;
  const t = content[lang];
  return (
    <>
      <Header lang={lang} t={t} path="/docs" />
      <main id="main" className="wrap docs">
        <h1>{t.docs.title}</h1>
        <p className="intro">{t.docs.intro}</p>
        {t.docs.sections.map(([title, text]) => <section key={title}><h2>{title}</h2><p>{text}</p></section>)}
        <Link className="btn line" href={`/${lang}`}>{t.docs.back}</Link>
      </main>
      <Footer lang={lang} t={t} path="/docs" />
    </>
  );
}
