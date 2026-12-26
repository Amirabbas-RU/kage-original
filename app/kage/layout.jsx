import { Cormorant_Garamond, Inter, IBM_Plex_Mono } from "next/font/google";
import "./kage.css";

const display = Cormorant_Garamond({ subsets: ["latin"], weight: ["300", "400", "500"], style: ["normal", "italic"], variable: "--k-display" });
const text = Inter({ subsets: ["latin"], variable: "--k-text" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400"], variable: "--k-mono" });

export const metadata = {
  title: "KAGE — an archive of masks and shadow",
  description: "Hand-carved Japanese masks in the old manner: cypress, shell gesso and lacquer. A fictional atelier.",
};

export const viewport = { themeColor: "#e8dcc4" };

export default function KageLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable} ${mono.variable}`}>
      <body className="k-body">
        <noscript><style>{".kage.is-loading *{opacity:1!important;transform:none!important;clip-path:none!important}"}</style></noscript>
        {children}
      </body>
    </html>
  );
}
