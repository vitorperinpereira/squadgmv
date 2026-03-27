import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "GMV AI Company — Control Plane",
  description: "Sistema Operacional AI-First da GMV AI Company. Centro de comando para missões, agentes, handoffs e KPIs executivos.",
  keywords: ["GMV AI", "IA", "dashboard", "operations", "mission control"],
  authors: [{ name: "GMV AI Company" }],
  openGraph: {
    title: "GMV AI Company — Control Plane",
    description: "Sistema Operacional AI-First da GMV AI Company",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={inter.variable}>
      <body className={inter.className}>
        {children}
      </body>
    </html>
  );
}
