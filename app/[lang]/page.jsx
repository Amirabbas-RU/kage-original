import { content, links } from "../../lib/content";
import Engraving from "../../components/Engraving";
import Downloads from "../../components/Downloads";
import { Header, Footer } from "../../components/Chrome";

export default async function Home({ params }) {
  const { lang } = await params;
  const t = content[lang];
  return (
    <>
      <Header lang={lang} t={t} />
      <main id="main">
        <section className="hero" id="overview">
          <Engraving label={t.hero.art} />
          <div className="wrap copy">
            <h1>{t.hero.title}</h1>
            <p>{t.hero.text}</p>
            <div className="actions">
              <a className="btn" href="#downloads">{t.hero.primary}</a>
              <a className="btn line" href="#features">{t.hero.secondary}</a>
            </div>
            <dl className="facts">
              {t.hero.facts.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
            </dl>
          </div>
        </section>

        <section className="wrap" id="features">
          <h2>{t.story.title}</h2>
          <ol className="story">
            {t.story.items.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}
          </ol>
        </section>

        <section className="wrap" id="downloads">
          <h2>{t.start.title}</h2>
          <p className="intro">{t.start.intro}</p>
          <Downloads t={t.start} />
        </section>

        <section className="wrap" id="requirements">
          <h2>{t.needs.title}</h2>
          <table>
            <thead><tr>{t.needs.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
            <tbody>{t.needs.rows.map(([name, min, rec]) => <tr key={name}><th scope="row">{name}</th><td>{min}</td><td>{rec}</td></tr>)}</tbody>
          </table>
        </section>

        <section className="wrap" id="community">
          <h2>{t.community.title}</h2>
          <p className="intro">{t.community.credit}</p>
          <div className="people">
            {t.community.items.map(([key, title, text]) => <a key={key} href={links[key]}><h3>{title} →</h3><p>{text}</p></a>)}
          </div>
        </section>
      </main>
      <Footer lang={lang} t={t} />
    </>
  );
}
