import { notFound } from "next/navigation";
import { Cormorant_Garamond, Inter } from "next/font/google";
import { PRODUCT, content } from "../../lib/content";
import "../globals.css";

const serif = Cormorant_Garamond({ subsets: ["latin"], weight: ["500", "600"], variable: "--serif" });
const sans = Inter({ subsets: ["latin"], variable: "--sans" });

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(content).map((lang) => ({ lang }));
export const metadata = { title: PRODUCT, description: "[One-sentence description of your product.]" };

export default async function Layout({ children, params }) {
  const { lang } = await params;
  if (!content[lang]) notFound();
  return (
    <html lang={lang} className={`${serif.variable} ${sans.variable}`}>
      <body id="top">
        <a href="#main" className="skip">{content[lang].skip}</a>
        {children}
      </body>
    </html>
  );
}
