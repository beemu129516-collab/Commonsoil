import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Common Soil — Good things grow together",
  description: "Share your backyard harvest with neighbours nearby. Good food deserves a second backyard.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
