import type { ReactNode } from "react";
import "./globals.css";

export const metadata = { title: "Grocery price tracker", description: "Australian supermarket prices with history, from the Cannonball API." };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header><a href="/">Grocery price tracker</a></header>
        <main>{children}</main>
        <footer>
          {/* The Free plan's attribution rule: keep this visible wherever the data shows. */}
          Data: <a href="https://cannonballdata.com">Cannonball</a>. Prices are read daily from each retailer&apos;s
          website and may differ in store.
        </footer>
      </body>
    </html>
  );
}
