import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "$HOODIEHub — Community Dashboard",
  description: "Live price, PnL calculator, meme generator, and whale watch for $HOODIE on Robinhood Chain.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
