import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "AquaLink | Bacolod City", description: "Find and order from water refilling stations in Bacolod City." };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="en"><body>{children}</body></html>; }